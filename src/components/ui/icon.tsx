/* eslint-disable react-refresh/only-export-components */
/**
 * Icon — lucide size/stroke ladder for the legal workbench.
 * Prefer this over ad-hoc h-[18px] / strokeWidth props in new code.
 */
import * as React from 'react';
import type { LucideIcon, LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export const iconSizeClass: Record<IconSize, string> = {
  xs: 'h-3 w-3',
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-[18px] w-[18px]',
  xl: 'h-5 w-5',
  '2xl': 'h-6 w-6',
};

/** Default stroke: slightly thinner for density; rail may pass 2. */
export const iconStrokeDefault = 1.75;
export const iconStrokeRail = 2;

export interface IconProps extends Omit<LucideProps, 'size' | 'ref'> {
  /** Lucide component, e.g. Plus */
  icon: LucideIcon;
  size?: IconSize;
  /** Override stroke; defaults to 1.75 */
  strokeWidth?: number;
}

export const Icon = React.forwardRef<SVGSVGElement, IconProps>(
  ({ icon: Lucide, size = 'md', className, strokeWidth = iconStrokeDefault, ...props }, ref) => {
    return (
      <Lucide
        ref={ref}
        className={cn('shrink-0', iconSizeClass[size], className)}
        strokeWidth={strokeWidth}
        aria-hidden={props['aria-label'] || props['aria-labelledby'] ? undefined : true}
        {...props}
      />
    );
  }
);
Icon.displayName = 'Icon';
