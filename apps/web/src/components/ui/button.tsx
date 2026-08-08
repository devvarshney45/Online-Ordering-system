import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    const baseStyle =
      'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50';
    const sizes = {
      default: 'h-10 px-4 py-2',
      sm: 'h-9 px-3 text-xs',
      lg: 'h-11 px-8 text-base',
      icon: 'h-10 w-10',
    };
    const variants = {
      default: 'bg-brand-600 text-white hover:bg-brand-700',
      secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-200',
      outline: 'border border-slate-300 bg-transparent hover:bg-slate-100 text-slate-800',
      ghost: 'hover:bg-slate-100 text-slate-800',
      destructive: 'bg-red-600 text-white hover:bg-red-700',
    };

    return (
      <button
        className={cn(baseStyle, sizes[size], variants[variant], className)}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
