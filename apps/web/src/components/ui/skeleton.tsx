import * as React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-slate-200', className)}
      {...props}
    />
  );
}

export function MenuItemSkeleton() {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <Skeleton className="h-48 w-full rounded-md mb-4" />
      <Skeleton className="h-6 w-3/4 rounded mb-2" />
      <Skeleton className="h-4 w-1/2 rounded mb-4" />
      <Skeleton className="h-10 w-full rounded" />
    </div>
  );
}

export function CategorySkeleton() {
  return <Skeleton className="h-12 w-full rounded-md mb-3" />;
}
