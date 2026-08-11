/**
 * ContextPanel — chat session history panel (shown next to ActivityRail on Chat).
 * Extracted from the former combined Sidebar.
 */
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, Trash2, AlertCircle, PanelLeftClose } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settings';
import { useChatStore, type ChatSession } from '@/stores/chat';
import { useGatewayStore } from '@/stores/gateway';
import { useAgentsStore } from '@/stores/agents';
import { Button, IconButton } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { InlineSpinner } from '@/components/common/LoadingSpinner';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useTranslation } from 'react-i18next';

type SessionBucketKey =
  | 'today'
  | 'yesterday'
  | 'withinWeek'
  | 'withinTwoWeeks'
  | 'withinMonth'
  | 'older';

function getSessionBucket(activityMs: number, nowMs: number): SessionBucketKey {
  if (!activityMs || activityMs <= 0) return 'older';

  const now = new Date(nowMs);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;

  if (activityMs >= startOfToday) return 'today';
  if (activityMs >= startOfYesterday) return 'yesterday';

  const daysAgo = (startOfToday - activityMs) / (24 * 60 * 60 * 1000);
  if (daysAgo <= 7) return 'withinWeek';
  if (daysAgo <= 14) return 'withinTwoWeeks';
  if (daysAgo <= 30) return 'withinMonth';
  return 'older';
}

const INITIAL_NOW_MS = Date.now();

function getAgentLabelFromSession(session: ChatSession): string {
  const parts = session.key.split(':');
  return parts[1] || 'LawClaw';
}

/** Bootstrap chat sessions/history when the gateway is ready (layout-level, not panel-only). */
export function useChatSessionBootstrap() {
  const loadSessions = useChatStore((state) => state.loadSessions);
  const loadHistory = useChatStore((state) => state.loadHistory);
  const gatewayStatus = useGatewayStore((state) => state.status);
  const isGatewayRunning = gatewayStatus.state === 'running';
  const isGatewayReady = isGatewayRunning && gatewayStatus.gatewayReady !== false;
  const gatewayRuntimeKey = `${gatewayStatus.pid ?? 'none'}:${gatewayStatus.connectedAt ?? 'none'}:${gatewayStatus.port ?? 'none'}`;

  useEffect(() => {
    if (!isGatewayReady) return;
    let cancelled = false;
    const hasExistingMessages = useChatStore.getState().messages.length > 0;
    (async () => {
      const sessionsPromise = loadSessions();
      const historyPromise = loadHistory(hasExistingMessages, { force: true });
      await Promise.allSettled([sessionsPromise, historyPromise]);
      if (cancelled) return;
    })();
    return () => {
      cancelled = true;
    };
  }, [gatewayRuntimeKey, isGatewayReady, loadHistory, loadSessions]);
}

export function ContextPanel() {
  const setContextPanelOpen = useSettingsStore((state) => state.setContextPanelOpen);

  const sessions = useChatStore((state) => state.sessions);
  const sessionsLoading = useChatStore((state) => state.sessionsLoading);
  const sessionsError = useChatStore((state) => state.sessionsError);
  const currentSessionKey = useChatStore((state) => state.currentSessionKey);
  const sessionLabels = useChatStore((state) => state.sessionLabels);
  const sessionLastActivity = useChatStore((state) => state.sessionLastActivity);
  const switchSession = useChatStore((state) => state.switchSession);
  const newSession = useChatStore((state) => state.newSession);
  const deleteSession = useChatStore((state) => state.deleteSession);

  const agents = useAgentsStore((state) => state.agents);
  const fetchAgents = useAgentsStore((state) => state.fetchAgents);

  const navigate = useNavigate();
  const isOnChat = useLocation().pathname === '/';
  const { t } = useTranslation(['common', 'chat']);

  const [sessionToDelete, setSessionToDelete] = useState<{ key: string; label: string } | null>(null);
  const [nowMs, setNowMs] = useState(INITIAL_NOW_MS);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    void fetchAgents();
  }, [fetchAgents]);

  const getSessionLabel = (key: string, displayName?: string, label?: string) =>
    sessionLabels[key] ?? label ?? displayName ?? key;

  const agentNameById = useMemo(
    () => Object.fromEntries((agents ?? []).map((agent) => [agent.id, agent.name])),
    [agents],
  );

  const sessionBuckets: Array<{ key: SessionBucketKey; label: string; sessions: ChatSession[] }> = [
    { key: 'today', label: t('chat:historyBuckets.today'), sessions: [] },
    { key: 'yesterday', label: t('chat:historyBuckets.yesterday'), sessions: [] },
    { key: 'withinWeek', label: t('chat:historyBuckets.withinWeek'), sessions: [] },
    { key: 'withinTwoWeeks', label: t('chat:historyBuckets.withinTwoWeeks'), sessions: [] },
    { key: 'withinMonth', label: t('chat:historyBuckets.withinMonth'), sessions: [] },
    { key: 'older', label: t('chat:historyBuckets.older'), sessions: [] },
  ];
  const sessionBucketMap = Object.fromEntries(sessionBuckets.map((bucket) => [bucket.key, bucket])) as Record<
    SessionBucketKey,
    (typeof sessionBuckets)[number]
  >;

  for (const session of [...sessions].sort(
    (left, right) => (sessionLastActivity[right.key] ?? 0) - (sessionLastActivity[left.key] ?? 0),
  )) {
    const bucketKey = getSessionBucket(sessionLastActivity[session.key] ?? 0, nowMs);
    sessionBucketMap[bucketKey].sessions.push(session);
  }

  return (
    <aside
      className="flex w-[272px] shrink-0 flex-col overflow-hidden border-r border-border/60 bg-sidebar text-sidebar-foreground"
      aria-label={t('sidebar.sessionPanel')}
    >
      <div className="flex h-12 items-center justify-between border-b border-border/60 px-3">
        <span className="truncate text-[14px] font-semibold tracking-tight text-foreground/90">
          {t('sidebar.sessionPanel')}
        </span>
        <IconButton
          variant="ghost"
          size="icon-sm"
          icon={PanelLeftClose}
          className="shrink-0 rounded-lg text-muted-foreground"
          onClick={() => setContextPanelOpen(false)}
          title={t('sidebar.collapseSessionPanel')}
          aria-label={t('sidebar.collapseSessionPanel')}
        />
      </div>

      <div className="px-3 pt-3">
        <Button
          type="button"
          variant="secondary"
          className="mb-1.5 h-auto w-full justify-start rounded-xl border border-border/60 px-3 py-2.5 text-[14px] font-medium shadow-sm"
          leftIcon={Plus}
          onClick={() => {
            const { messages } = useChatStore.getState();
            if (messages.length > 0) newSession();
            navigate('/');
          }}
          title={t('sidebar.newChat')}
          aria-label={t('sidebar.newChat')}
        >
          <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-left">
            {t('sidebar.newChat')}
          </span>
        </Button>
      </div>

      <div className="min-h-0 flex-1 px-3 pb-3">
        {sessions.length === 0 && (sessionsLoading || sessionsError) && (
          <div className="px-1 pt-3">
            <div className="rounded-xl border border-border/60 bg-muted/35 px-3 py-3">
              <div className="flex items-start gap-2.5">
                {sessionsLoading ? (
                  <InlineSpinner size="md" className="mt-0.5 text-primary" />
                ) : (
                  <Icon icon={AlertCircle} size="md" className="mt-0.5 text-muted-foreground" />
                )}
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-foreground/85">
                    {t(
                      sessionsLoading
                        ? 'chat:historyLoading.sidebarTitle'
                        : 'chat:historyLoading.sidebarRetryTitle',
                    )}
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
                    {t(
                      sessionsLoading
                        ? 'chat:historyLoading.sidebarSubtitle'
                        : 'chat:historyLoading.sidebarRetrySubtitle',
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {sessions.length > 0 && (
          <div className="h-full space-y-2 overflow-y-auto overflow-x-hidden pt-1">
            {sessionBuckets.map((bucket) =>
              bucket.sessions.length > 0 ? (
                <div key={bucket.key} className="pt-1">
                  <div className="px-1 pb-1.5 text-[11px] font-semibold tracking-tight text-muted-foreground/70">
                    {bucket.label}
                  </div>
                  {bucket.sessions.map((session) => {
                    const agentId = getAgentLabelFromSession(session);
                    const agentLabel =
                      agentNameById[agentId] || (agentId === 'lawclaw-main' ? 'LawClaw' : agentId);
                    const label = getSessionLabel(session.key, session.displayName, session.label);

                    return (
                      <div key={session.key} className="group relative flex items-center">
                        <button
                          type="button"
                          onClick={() => {
                            switchSession(session.key);
                            navigate('/');
                          }}
                          className={cn(
                            'w-full rounded-xl border border-transparent px-2.5 py-2 pr-8 text-left text-[13px] transition-colors duration-150',
                            'hover:border-border/60 hover:bg-muted/60',
                            isOnChat && currentSessionKey === session.key
                              ? 'border-border/70 bg-muted/85 font-medium text-foreground shadow-sm'
                              : 'text-foreground/75',
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span className="shrink-0 rounded-full border border-border/60 bg-background px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground">
                              {agentLabel}
                            </span>
                            <span className="truncate">{label}</span>
                          </div>
                        </button>

                        <IconButton
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          icon={Trash2}
                          aria-label="Delete session"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSessionToDelete({
                              key: session.key,
                              label,
                            });
                          }}
                          className={cn(
                            'absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2',
                            'opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100',
                            'text-muted-foreground hover:bg-destructive/10 hover:text-destructive',
                          )}
                        />
                      </div>
                    );
                  })}
                </div>
              ) : null,
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!sessionToDelete}
        title={t('actions.confirm')}
        message={t('sidebar.deleteSessionConfirm', { label: sessionToDelete?.label })}
        confirmLabel={t('actions.delete')}
        cancelLabel={t('actions.cancel')}
        variant="destructive"
        onConfirm={async () => {
          if (!sessionToDelete) return;
          await deleteSession(sessionToDelete.key);
          if (currentSessionKey === sessionToDelete.key) navigate('/');
          setSessionToDelete(null);
        }}
        onCancel={() => setSessionToDelete(null)}
      />
    </aside>
  );
}
