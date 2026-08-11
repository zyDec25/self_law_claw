import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TitleBar } from '@/components/layout/TitleBar';
import { TooltipProvider } from '@/components/ui/tooltip';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('title bar commercial UI removal', () => {
  beforeEach(() => {
    window.electron.platform = 'darwin';

    vi.mocked(window.electron.ipcRenderer.invoke).mockImplementation(async (channel: string) => {
      if (channel === 'window:isMaximized') {
        return false;
      }
      return null;
    });
  });

  it('hides help button on setup routes', () => {
    renderTitleBar('/setup');

    expect(screen.queryByRole('button', { name: 'brand.helpCenter' })).not.toBeInTheDocument();
  });

  it('shows help button without Jurismind coin/profile entries', () => {
    renderTitleBar('/');

    expect(screen.getByRole('button', { name: 'brand.helpCenter' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'brand.getCoins' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'brand.profileCenter' })).not.toBeInTheDocument();
  });

  it('uses macOS native title bar controls instead of custom right-side buttons', () => {
    window.electron.platform = 'darwin';

    renderTitleBar('/chat');

    expect(screen.queryByTitle('最小化')).not.toBeInTheDocument();
    expect(screen.queryByTitle('最大化')).not.toBeInTheDocument();
    expect(screen.queryByTitle('关闭')).not.toBeInTheDocument();
  });

  it('uses custom right-side window buttons on windows layouts', async () => {
    window.electron.platform = 'win32';

    renderTitleBar('/chat');

    expect(await screen.findByTitle('最小化')).toBeInTheDocument();
    expect(screen.getByTitle('最大化')).toBeInTheDocument();
    expect(screen.getByTitle('关闭')).toBeInTheDocument();
    expect(screen.getByText('劳有钳')).toBeInTheDocument();
  });
});

function renderTitleBar(pathname: string) {
  return render(
    <TooltipProvider>
      <MemoryRouter initialEntries={[pathname]}>
        <TitleBar />
      </MemoryRouter>
    </TooltipProvider>,
  );
}
