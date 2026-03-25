import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors',
    {
        variants: {
            variant: {
                default: 'bg-[var(--color-surface-hover)] text-[var(--color-text-primary)]',
                active: 'bg-[var(--color-success)]/20 text-[var(--color-success)]',
                paused: 'bg-[var(--color-warning)]/20 text-[var(--color-warning)]',
                completed: 'bg-[var(--color-primary)]/20 text-[var(--color-primary-dark)]',
                danger: 'bg-[var(--color-danger)]/20 text-[var(--color-danger)]',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
    dot?: boolean;
}

function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
    return (
        <span className={cn(badgeVariants({ variant }), className)} {...props}>
            {dot && (
                <span
                    className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        variant === 'active' && 'bg-[var(--color-success)] animate-pulse',
                        variant === 'paused' && 'bg-[var(--color-warning)]',
                        variant === 'completed' && 'bg-[var(--color-primary-dark)]',
                        variant === 'danger' && 'bg-[var(--color-danger)]',
                        variant === 'default' && 'bg-[var(--color-text-muted)]'
                    )}
                />
            )}
            {children}
        </span>
    );
}

export { Badge, badgeVariants };
