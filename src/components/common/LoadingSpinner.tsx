/**
 * Loading Spinner — block and inline loaders aligned with Icon size ladder.
 */
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { iconSizeClass, type IconSize } from '@/components/ui/icon';

type SpinnerBlockSize = 'sm' | 'md' | 'lg';

interface LoadingSpinnerProps {
  /** Block spinner: sm=16, md=32, lg=48 */
  size?: SpinnerBlockSize;
  className?: string;
}

const blockSizeClass: Record<SpinnerBlockSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
};

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <Loader2 className={cn('animate-spin text-primary', blockSizeClass[size])} />
    </div>
  );
}

/** Inline spinner for buttons, list rows, and compact chrome */
export function InlineSpinner({
  size = 'md',
  className,
}: {
  size?: IconSize;
  className?: string;
}) {
  return (
    <Loader2
      className={cn('animate-spin shrink-0 text-current', iconSizeClass[size], className)}
      aria-hidden
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );
}
