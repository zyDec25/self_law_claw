/* eslint-disable react-refresh/only-export-components */
/**
 * Button — shadcn-style with LawClaw workbench affordances:
 * loading state, icon sizes, restrained active scale.
 */
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Icon, iconSizeClass, type IconSize } from '@/components/ui/icon';

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium',
    'ring-offset-background transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50',
    'motion-safe-scale active:scale-[0.98]',
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline:
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:text-primary/80 hover:underline active:scale-100',
        soft: 'bg-primary/10 text-primary hover:bg-primary/15',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
        'icon-sm': 'h-8 w-8',
        'icon-lg': 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

function iconSizeForButton(
  size: VariantProps<typeof buttonVariants>['size']
): IconSize {
  if (size === 'sm' || size === 'icon-sm') return 'sm';
  if (size === 'lg' || size === 'icon-lg') return 'lg';
  return 'md';
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Shows spinner, sets aria-busy, and disables the control */
  loading?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button';
    const isDisabled = disabled || loading;
    const glyphSize = iconSizeForButton(size);

    // asChild cannot inject loading spinner structure safely — callers own content.
    if (asChild) {
      return (
        <Comp
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Comp>
      );
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? (
          <Loader2 className={cn('animate-spin shrink-0', iconSizeClass[glyphSize])} aria-hidden />
        ) : leftIcon ? (
          <Icon icon={leftIcon} size={glyphSize} />
        ) : null}
        {children}
        {!loading && rightIcon ? <Icon icon={rightIcon} size={glyphSize} /> : null}
      </Comp>
    );
  }
);
Button.displayName = 'Button';

export interface IconButtonProps
  extends Omit<ButtonProps, 'leftIcon' | 'rightIcon' | 'size' | 'asChild'> {
  /** Required for accessibility — icon-only control */
  'aria-label': string;
  size?: 'icon' | 'icon-sm' | 'icon-lg';
  icon: LucideIcon;
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, size = 'icon', children, ...props }, ref) => {
    return (
      <Button ref={ref} size={size} leftIcon={icon} {...props}>
        {children}
      </Button>
    );
  }
);
IconButton.displayName = 'IconButton';

export { Button, IconButton, buttonVariants };
