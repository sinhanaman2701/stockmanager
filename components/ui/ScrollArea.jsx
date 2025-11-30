import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

export const ScrollArea = forwardRef(({ className, children, ...props }, ref) => (
    <div
        ref={ref}
        className={cn('relative overflow-auto', className)}
        {...props}
    >
        {children}
    </div>
));
ScrollArea.displayName = 'ScrollArea';
