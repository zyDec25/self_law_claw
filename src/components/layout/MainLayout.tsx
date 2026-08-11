/**
 * Main Layout — Activity Rail shell (scheme A).
 * TitleBar + [ActivityRail | ContextPanel? | Main stage]
 */
import { Outlet, useLocation } from 'react-router-dom';
import { ActivityRail } from './ActivityRail';
import { ContextPanel, useChatSessionBootstrap } from './ContextPanel';
import { TitleBar } from './TitleBar';
import { useSettingsStore } from '@/stores/settings';

export function MainLayout() {
  const location = useLocation();
  const isChatRoute = location.pathname === '/';
  const contextPanelOpen = useSettingsStore((s) => s.contextPanelOpen);

  // Keep session/history bootstrap alive on every main-app route.
  useChatSessionBootstrap();

  const showContextPanel = isChatRoute && contextPanelOpen;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-canvas">
      <TitleBar />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ActivityRail />
        {showContextPanel && <ContextPanel />}
        <main
          className={
            isChatRoute
              ? 'flex min-h-0 flex-1 flex-col overflow-hidden p-0'
              : 'min-h-0 flex-1 overflow-auto p-6'
          }
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
