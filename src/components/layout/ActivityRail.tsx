/**
 * ActivityRail — narrow icon strip for module navigation (layout scheme A).
 * Chat is the primary activity; other modules open full-width main stages.
 */
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Bot,
  Puzzle,
  Clock,
  Settings as SettingsIcon,
  MessageSquare,
  Radio,
  PanelLeft,
  PanelLeftClose,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settings';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Icon, iconStrokeRail } from '@/components/ui/icon';

interface RailItem {
  to: string;
  icon: LucideIcon;
  label: string;
  /** Exact match for `/` so other routes do not highlight chat. */
  end?: boolean;
}

function RailNavButton({ to, icon, label, end }: RailItem) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <NavLink
          to={to}
          end={end}
          aria-label={label}
          className={({ isActive }) =>
            cn(
              'interactive-chrome relative flex h-10 w-10 items-center justify-center rounded-lg',
              'text-muted-foreground hover:bg-muted/80 hover:text-foreground',
              isActive &&
                'bg-muted text-foreground shadow-sm before:absolute before:left-0 before:top-1/2 before:h-5 before:w-0.5 before:-translate-y-1/2 before:rounded-full before:bg-primary'
            )
          }
        >
          <Icon icon={icon} size="lg" strokeWidth={iconStrokeRail} />
        </NavLink>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function ActivityRail() {
  const { t } = useTranslation('common');
  const location = useLocation();
  const navigate = useNavigate();
  const isChatRoute = location.pathname === '/';
  const contextPanelOpen = useSettingsStore((s) => s.contextPanelOpen);
  const setContextPanelOpen = useSettingsStore((s) => s.setContextPanelOpen);

  const primaryItems: RailItem[] = [
    {
      to: '/',
      end: true,
      icon: MessageSquare,
      label: t('sidebar.chat'),
    },
  ];

  const moduleItems: RailItem[] = [
    { to: '/agents', icon: Bot, label: t('sidebar.agents') },
    { to: '/channels', icon: Radio, label: t('sidebar.channels') },
    { to: '/skills', icon: Puzzle, label: t('sidebar.skills') },
    { to: '/cron', icon: Clock, label: t('sidebar.cronTasks') },
    { to: '/dashboard', icon: Home, label: t('sidebar.dashboard') },
  ];

  const handleTogglePanel = () => {
    if (!isChatRoute) {
      setContextPanelOpen(true);
      navigate('/');
      return;
    }
    setContextPanelOpen(!contextPanelOpen);
  };

  const panelToggleLabel = contextPanelOpen
    ? t('sidebar.collapseSessionPanel')
    : t('sidebar.expandSessionPanel');

  const PanelToggleIcon = isChatRoute && contextPanelOpen ? PanelLeftClose : PanelLeft;

  return (
    <aside
      className="flex w-[52px] shrink-0 flex-col items-center border-r border-border/60 bg-sidebar py-2 text-sidebar-foreground"
      aria-label={t('sidebar.activityRail')}
    >
      <div className="flex flex-col items-center gap-1">
        {primaryItems.map((item) => (
          <RailNavButton key={item.to} {...item} />
        ))}

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={handleTogglePanel}
              aria-label={panelToggleLabel}
              aria-pressed={isChatRoute ? contextPanelOpen : false}
              className={cn(
                'interactive-chrome flex h-10 w-10 items-center justify-center rounded-lg',
                'text-muted-foreground hover:bg-muted/80 hover:text-foreground',
                isChatRoute && contextPanelOpen && 'bg-muted/60 text-foreground'
              )}
            >
              <Icon icon={PanelToggleIcon} size="lg" strokeWidth={iconStrokeRail} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={8}>
            {panelToggleLabel}
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="my-2 h-px w-6 bg-border/70" />

      <nav className="flex flex-1 flex-col items-center gap-1">
        {moduleItems.map((item) => (
          <RailNavButton key={item.to} {...item} />
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-1 pb-1">
        <RailNavButton to="/settings" icon={SettingsIcon} label={t('sidebar.settings')} />
      </div>
    </aside>
  );
}
