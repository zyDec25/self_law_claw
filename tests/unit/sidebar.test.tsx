import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ActivityRail } from '@/components/layout/ActivityRail';
import { ContextPanel, useChatSessionBootstrap } from '@/components/layout/ContextPanel';
import { ChatToolbar } from '@/pages/Chat/ChatToolbar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useChatStore } from '@/stores/chat';
import { useGatewayStore } from '@/stores/gateway';
import { useSettingsStore } from '@/stores/settings';
import { useAgentsStore } from '@/stores/agents';

vi.mock('react-i18next', async () => {
  const actual = await vi.importActual<typeof import('react-i18next')>('react-i18next');
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string) => key,
    }),
  };
});

function BootstrapHost() {
  useChatSessionBootstrap();
  return null;
}

function renderShell(initialPath = '/') {
  return render(
    <TooltipProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<div>chat-main</div>} />
            <Route path="/dashboard" element={<div>dashboard-main</div>} />
            <Route path="/agents" element={<div>agents-main</div>} />
            <Route path="/channels" element={<div>channels-main</div>} />
            <Route path="/skills" element={<div>skills-main</div>} />
            <Route path="/cron" element={<div>cron-main</div>} />
            <Route path="/settings/*" element={<div>settings-main</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </TooltipProvider>,
  );
}

describe('activity rail layout', () => {
  beforeEach(() => {
    useSettingsStore.setState({
      contextPanelOpen: true,
      sidebarCollapsed: false,
      devModeUnlocked: false,
    });

    useGatewayStore.setState({
      status: { state: 'running', port: 18789 },
      isInitialized: true,
      lastError: null,
    });

    useAgentsStore.setState({
      agents: [
        {
          id: 'lawclaw-main',
          name: 'LawClaw',
          isDefault: true,
          modelDisplay: 'Not configured',
          modelRef: null,
          overrideModelRef: null,
          inheritedModel: false,
          workspace: '~/.openclaw/workspace-lawclaw-main',
          agentDir: '~/.openclaw/agents/lawclaw-main/agent',
          mainSessionKey: 'agent:lawclaw-main:main',
          channelTypes: [],
        },
      ],
      defaultAgentId: 'lawclaw-main',
      defaultModelRef: null,
      configuredChannelTypes: [],
      loading: false,
      error: null,
      fetchAgents: vi.fn().mockResolvedValue(undefined),
      createAgent: vi.fn().mockResolvedValue(undefined),
      updateAgent: vi.fn().mockResolvedValue(undefined),
      updateAgentModel: vi.fn().mockResolvedValue(undefined),
      deleteAgent: vi.fn().mockResolvedValue(undefined),
      clearError: vi.fn(),
    });

    useChatStore.setState({
      sessions: [
        { key: 'agent:lawclaw-main:main' },
        { key: 'agent:lawclaw-main:session-1' },
      ],
      sessionsLoading: false,
      sessionsError: null,
      currentSessionKey: 'agent:lawclaw-main:session-1',
      currentAgentId: 'lawclaw-main',
      sessionLabels: {
        'agent:lawclaw-main:session-1': 'Draft memo',
      },
      sessionLastActivity: {
        'agent:lawclaw-main:session-1': 1_000,
      },
      messages: [],
      loading: false,
      showThinking: false,
      loadSessions: vi.fn().mockResolvedValue(undefined),
      loadHistory: vi.fn().mockResolvedValue(undefined),
      refresh: vi.fn().mockResolvedValue(undefined),
      toggleThinking: vi.fn(),
      newSession: vi.fn(),
      switchSession: vi.fn(),
      deleteSession: vi.fn().mockResolvedValue(undefined),
    });
  });

  it('shows activity rail + session panel on chat with history and module links', () => {
    renderShell('/');

    expect(screen.getByLabelText('sidebar.activityRail')).toBeInTheDocument();
    expect(screen.getByLabelText('sidebar.sessionPanel')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'sidebar.newChat' })).toBeInTheDocument();
    expect(screen.getByText('chat:historyBuckets.older')).toBeInTheDocument();
    expect(screen.getByText('Draft memo')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Delete session' }).length).toBeGreaterThan(0);

    // Rail module links (icon-only, labels via aria-label)
    expect(screen.getByRole('link', { name: 'sidebar.chat' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'sidebar.agents' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'sidebar.channels' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'sidebar.skills' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'sidebar.cronTasks' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'sidebar.dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'sidebar.settings' })).toBeInTheDocument();
  });

  it('hides session panel on non-chat routes so main stage is full width', () => {
    renderShell('/dashboard');

    expect(screen.getByLabelText('sidebar.activityRail')).toBeInTheDocument();
    expect(screen.queryByLabelText('sidebar.sessionPanel')).not.toBeInTheDocument();
    expect(screen.getByText('dashboard-main')).toBeInTheDocument();
  });

  it('hides session panel when contextPanelOpen is false even on chat', () => {
    useSettingsStore.setState({ contextPanelOpen: false, sidebarCollapsed: true });
    renderShell('/');

    expect(screen.getByLabelText('sidebar.activityRail')).toBeInTheDocument();
    expect(screen.queryByLabelText('sidebar.sessionPanel')).not.toBeInTheDocument();
  });

  it('shows the current conversation target in the chat toolbar', () => {
    render(
      <TooltipProvider>
        <ChatToolbar />
      </TooltipProvider>,
    );

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.getByText('toolbar.currentAgent')).toBeInTheDocument();
    expect(screen.getByText('LawClaw')).toBeInTheDocument();
  });

  it('waits for gatewayReady before loading sessions and history', async () => {
    let resolveSessions: (() => void) | null = null;
    const sessionsPromise = new Promise<void>((resolve) => {
      resolveSessions = resolve;
    });
    const loadSessions = vi.fn(() => sessionsPromise);
    const loadHistory = vi.fn().mockResolvedValue(undefined);

    useGatewayStore.setState({
      status: { state: 'starting', port: 18789, gatewayReady: false },
    });
    useChatStore.setState({
      loadSessions,
      loadHistory,
    });

    render(
      <TooltipProvider>
        <MemoryRouter>
          <BootstrapHost />
        </MemoryRouter>
      </TooltipProvider>,
    );

    await waitFor(() => {
      expect(loadSessions).not.toHaveBeenCalled();
      expect(loadHistory).not.toHaveBeenCalled();
    });

    await act(async () => {
      useGatewayStore.setState({
        status: { state: 'running', port: 18789, gatewayReady: false, connectedAt: 1 },
      });
    });

    await waitFor(() => {
      expect(loadSessions).not.toHaveBeenCalled();
      expect(loadHistory).not.toHaveBeenCalled();
    });

    await act(async () => {
      useGatewayStore.setState({
        status: { state: 'running', port: 18789, gatewayReady: true, connectedAt: 1 },
      });
    });

    await waitFor(() => {
      expect(loadSessions).toHaveBeenCalledTimes(1);
      expect(loadHistory).toHaveBeenCalledTimes(1);
      expect(loadHistory).toHaveBeenCalledWith(false, { force: true });
    });

    act(() => {
      resolveSessions?.();
    });
  });

  it('shows a history sync hint while sessions are still loading', () => {
    useChatStore.setState({
      sessions: [],
      sessionsLoading: true,
      sessionsError: null,
    });

    render(
      <TooltipProvider>
        <MemoryRouter initialEntries={['/']}>
          <ContextPanel />
        </MemoryRouter>
      </TooltipProvider>,
    );

    expect(screen.getByText('chat:historyLoading.sidebarTitle')).toBeInTheDocument();
    expect(screen.getByText('chat:historyLoading.sidebarSubtitle')).toBeInTheDocument();
  });

  it('loads history quietly on non-chat routes via layout bootstrap', async () => {
    const loadSessions = vi.fn().mockResolvedValue(undefined);
    const loadHistory = vi.fn().mockResolvedValue(undefined);

    useGatewayStore.setState({
      status: { state: 'running', port: 18789, gatewayReady: true },
    });
    useChatStore.setState({
      messages: [{ role: 'assistant', content: '已有历史', id: 'msg-1' }],
      loadSessions,
      loadHistory,
    });

    renderShell('/dashboard');

    await waitFor(() => {
      expect(loadSessions).toHaveBeenCalledTimes(1);
      expect(loadHistory).toHaveBeenCalledWith(true, { force: true });
    });
  });

  it('renders ActivityRail icon links without text labels', () => {
    render(
      <TooltipProvider>
        <MemoryRouter>
          <ActivityRail />
        </MemoryRouter>
      </TooltipProvider>,
    );

    const chatLink = screen.getByRole('link', { name: 'sidebar.chat' });
    expect(chatLink.textContent?.trim()).toBe('');
  });
});
