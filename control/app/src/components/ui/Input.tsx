import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, label, error, helperText, id, ...props }, ref) => {
        const inputId = id || React.useId();

        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium text-[var(--color-text-primary)] mb-2"
                    >
                        {label}
                    </label>
                )}
                <input
                    type={type}
                    id={inputId}
                    className={cn(
                        'flex h-12 w-full rounded-xl border bg-[var(--color-surface)] px-4 py-3 text-base',
                        'transition-all duration-200',
                        'placeholder:text-[var(--color-text-muted)]',
                        'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent',
                        'disabled:cursor-not-allowed disabled:opacity-50',
                        error
                            ? 'border-[var(--color-danger)] focus:ring-[var(--color-danger)]'
                            : 'border-[var(--color-border)]',
                        className
                    )}
                    ref={ref}
                    {...props}
                />
                {error && (
                    <p className="mt-2 text-sm text-[var(--color-danger)]">{error}</p>
                )}
                {helperText && !error && (
                    <p className="mt-2 text-sm text-[var(--color-text-muted)]">{helperText}</p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export { Input };
