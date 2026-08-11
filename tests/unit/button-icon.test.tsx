import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Plus } from 'lucide-react';
import { Button, IconButton } from '@/components/ui/button';
import { Icon, iconSizeClass } from '@/components/ui/icon';

describe('Icon size ladder', () => {
  it('maps size tokens to fixed class names', () => {
    expect(iconSizeClass.md).toBe('h-4 w-4');
    expect(iconSizeClass.lg).toBe('h-[18px] w-[18px]');
    expect(iconSizeClass.sm).toBe('h-3.5 w-3.5');
  });

  it('renders lucide icon with size class', () => {
    const { container } = render(<Icon icon={Plus} size="lg" data-testid="icon" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('h-[18px]');
    expect(svg).toHaveClass('w-[18px]');
  });
});

describe('Button interaction affordances', () => {
  it('sets aria-busy and disables when loading', () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );

    const btn = screen.getByRole('button', { name: /save/i });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');

    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders leftIcon and keeps text', () => {
    render(
      <Button leftIcon={Plus} variant="secondary">
        New
      </Button>,
    );
    expect(screen.getByRole('button', { name: /new/i })).toBeInTheDocument();
    expect(document.querySelector('svg')).toBeTruthy();
  });

  it('IconButton requires accessible name', () => {
    render(<IconButton icon={Plus} aria-label="Add item" />);
    expect(screen.getByRole('button', { name: 'Add item' })).toBeInTheDocument();
  });
});
