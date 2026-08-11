/**
 * Settings State Store
 * Manages application settings
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '@/i18n';

type Theme = 'light' | 'dark' | 'system';
type UpdateChannel = 'stable' | 'beta' | 'dev';

interface SettingsState {
  // General
  theme: Theme;
  language: string;
  startMinimized: boolean;
  launchAtStartup: boolean;

  // Gateway
  gatewayAutoStart: boolean;
  gatewayPort: number;

  // Update
  updateChannel: UpdateChannel;
  autoCheckUpdate: boolean;
  autoDownloadUpdate: boolean;

  // UI State — Activity Rail layout
  /** Whether the chat ContextPanel (session history) is open. Only shown on Chat route. */
  contextPanelOpen: boolean;
  /**
   * @deprecated Prefer contextPanelOpen. Kept as inverse mirror for older callers/tests.
   * true means the session panel is hidden (legacy "collapsed sidebar").
   */
  sidebarCollapsed: boolean;
  devModeUnlocked: boolean;

  // Setup
  setupComplete: boolean;

  // Actions
  setTheme: (theme: Theme) => void;
  setLanguage: (language: string) => void;
  setStartMinimized: (value: boolean) => void;
  setLaunchAtStartup: (value: boolean) => void;
  setGatewayAutoStart: (value: boolean) => void;
  setGatewayPort: (port: number) => void;
  setUpdateChannel: (channel: UpdateChannel) => void;
  setAutoCheckUpdate: (value: boolean) => void;
  setAutoDownloadUpdate: (value: boolean) => void;
  setContextPanelOpen: (value: boolean) => void;
  /** @deprecated Prefer setContextPanelOpen. Maps true → panel closed. */
  setSidebarCollapsed: (value: boolean) => void;
  setDevModeUnlocked: (value: boolean) => void;
  markSetupComplete: () => void;
  markSetupIncomplete: () => void;
  resetSettings: () => void;
}

function normalizeLanguage(input: unknown): string {
  const language = String(input || '').toLowerCase();
  if (language.startsWith('zh')) return 'zh';
  return 'en';
}

function panelState(open: boolean): Pick<SettingsState, 'contextPanelOpen' | 'sidebarCollapsed'> {
  return {
    contextPanelOpen: open,
    sidebarCollapsed: !open,
  };
}

const defaultSettings = {
  theme: 'system' as Theme,
  language: normalizeLanguage(navigator.language),
  startMinimized: false,
  launchAtStartup: false,
  gatewayAutoStart: true,
  gatewayPort: 18789,
  updateChannel: 'stable' as UpdateChannel,
  autoCheckUpdate: true,
  autoDownloadUpdate: false,
  contextPanelOpen: true,
  sidebarCollapsed: false,
  devModeUnlocked: false,
  setupComplete: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,

      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => {
        const normalized = normalizeLanguage(language);
        i18n.changeLanguage(normalized);
        set({ language: normalized });
      },
      setStartMinimized: (startMinimized) => set({ startMinimized }),
      setLaunchAtStartup: (launchAtStartup) => set({ launchAtStartup }),
      setGatewayAutoStart: (gatewayAutoStart) => set({ gatewayAutoStart }),
      setGatewayPort: (gatewayPort) => set({ gatewayPort }),
      setUpdateChannel: (updateChannel) => set({ updateChannel }),
      setAutoCheckUpdate: (autoCheckUpdate) => set({ autoCheckUpdate }),
      setAutoDownloadUpdate: (autoDownloadUpdate) => set({ autoDownloadUpdate }),
      setContextPanelOpen: (contextPanelOpen) => set(panelState(contextPanelOpen)),
      setSidebarCollapsed: (sidebarCollapsed) => set(panelState(!sidebarCollapsed)),
      setDevModeUnlocked: (devModeUnlocked) => set({ devModeUnlocked }),
      markSetupComplete: () => set({ setupComplete: true }),
      markSetupIncomplete: () => set({ setupComplete: false }),
      resetSettings: () => set(defaultSettings),
    }),
    {
      name: 'clawx-settings',
      merge: (persistedState, currentState) => {
        const persisted = (persistedState || {}) as Partial<SettingsState> & {
          sidebarCollapsed?: boolean;
          contextPanelOpen?: boolean;
        };

        // Migrate legacy sidebarCollapsed → contextPanelOpen when panel flag is missing.
        let contextPanelOpen = currentState.contextPanelOpen;
        if (typeof persisted.contextPanelOpen === 'boolean') {
          contextPanelOpen = persisted.contextPanelOpen;
        } else if (typeof persisted.sidebarCollapsed === 'boolean') {
          contextPanelOpen = !persisted.sidebarCollapsed;
        }

        return {
          ...currentState,
          ...persisted,
          language: normalizeLanguage(persisted.language ?? currentState.language),
          ...panelState(contextPanelOpen),
        };
      },
    }
  )
);
