import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    const baseStyle =
      'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2';
    const variants = {
      default: 'bg-brand-600 text-white hover:bg-brand-700',
      outline: 'border border-slate-300 bg-transparent hover:bg-slate-100 text-slate-800',
      ghost: 'hover:bg-slate-100 text-slate-800',
      destructive: 'bg-red-600 text-white hover:bg-red-700',
    };

    return <button className={cn(baseStyle, variants[variant], className)} ref={ref} {...props} />;
  },
);
Button.displayName = 'Button';
