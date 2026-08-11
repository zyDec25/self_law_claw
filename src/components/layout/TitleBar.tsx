/**
 * TitleBar Component
 * macOS: empty drag region (native traffic lights handled by hiddenInset).
 * Windows/Linux: icon + "LawClaw" on left, minimize/maximize/close on right.
 *
 * Jurismind recharge / profile center UI removed — billing and account center
 * will be provided by a future self-hosted admin backend if needed.
 */
import { useState, useEffect } from 'react';
import { Minus, Square, X, Copy, CircleHelp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Icon } from '@/components/ui/icon';
import logoSvg from '@/assets/logo.svg';

const LAWCLAW_HELP_CENTER_URL =
  'https://pcnz0er969s1.feishu.cn/wiki/IJLmwaiy0iIbqikqB9vcvZTinMc?from=from_copylink';

export function TitleBar() {
  const { t } = useTranslation('common');
  const location = useLocation();
  const isMac = window.electron?.platform === 'darwin';
  const showHelpButton = !location.pathname.startsWith('/setup');

  if (isMac) {
    return (
      <div className="drag-region flex h-10 shrink-0 items-center justify-end border-b border-border/60 bg-elevated px-3">
        {showHelpButton && <HelpCenterButton label={t('brand.helpCenter')} />}
      </div>
    );
  }

  return <WindowsTitleBar showHelpButton={showHelpButton} />;
}

function WindowsTitleBar({ showHelpButton }: { showHelpButton: boolean }) {
  const { t } = useTranslation('common');
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    window.electron.ipcRenderer.invoke('window:isMaximized').then((val) => {
      setMaximized(val as boolean);
    });
  }, []);

  const handleMinimize = () => {
    window.electron.ipcRenderer.invoke('window:minimize');
  };

  const handleMaximize = () => {
    window.electron.ipcRenderer.invoke('window:maximize').then(() => {
      window.electron.ipcRenderer.invoke('window:isMaximized').then((val) => {
        setMaximized(val as boolean);
      });
    });
  };

  const handleClose = () => {
    window.electron.ipcRenderer.invoke('window:close');
  };

  return (
    <div className="drag-region flex h-10 shrink-0 items-center justify-between border-b border-border/60 bg-elevated">
      <div className="no-drag flex items-center gap-2 pl-3">
        <img src={logoSvg} alt="劳有钳" className="h-5 w-auto" />
        <span className="text-xs font-medium text-muted-foreground select-none">
          劳有钳
        </span>
      </div>

      <div className="no-drag flex h-full items-center gap-2 pr-1">
        {showHelpButton && <HelpCenterButton label={t('brand.helpCenter')} />}
        <button
          type="button"
          onClick={handleMinimize}
          className="interactive-chrome flex h-full w-11 items-center justify-center text-muted-foreground hover:bg-accent"
          title="最小化"
        >
          <Icon icon={Minus} size="md" />
        </button>
        <button
          type="button"
          onClick={handleMaximize}
          className="interactive-chrome flex h-full w-11 items-center justify-center text-muted-foreground hover:bg-accent"
          title={maximized ? '还原' : '最大化'}
        >
          <Icon icon={maximized ? Copy : Square} size="sm" />
        </button>
        <button
          type="button"
          onClick={handleClose}
          className="interactive-chrome flex h-full w-11 items-center justify-center text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
          title="关闭"
        >
          <Icon icon={X} size="md" />
        </button>
      </div>
    </div>
  );
}

function HelpCenterButton({ label }: { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={openHelpCenter}
          className="interactive-chrome flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground/75 hover:bg-muted/70 hover:text-foreground"
          aria-label={label}
        >
          <Icon icon={CircleHelp} size="md" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={10} align="end">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function openHelpCenter() {
  if (window.electron?.openExternal) {
    void window.electron.openExternal(LAWCLAW_HELP_CENTER_URL);
    return;
  }

  window.open(LAWCLAW_HELP_CENTER_URL, '_blank', 'noopener,noreferrer');
}
