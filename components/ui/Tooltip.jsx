import { cn } from '@/lib/utils';
import React, { useState } from 'react';

export const TooltipProvider = ({ children }) => <>{children}</>;

export const Tooltip = ({ children }) => {
    const [isVisible, setIsVisible] = useState(false);

    // Clone children to inject props
    const trigger = React.Children.toArray(children).find(child => child.type === TooltipTrigger);
    const content = React.Children.toArray(children).find(child => child.type === TooltipContent);

    return (
        <div
            className="relative inline-block"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {trigger}
            {isVisible && content}
        </div>
    );
};

export const TooltipTrigger = ({ children, asChild, ...props }) => {
    return <div {...props}>{children}</div>;
};

export const TooltipContent = ({ className, children, ...props }) => (
    <div
        className={cn(
            'z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 bg-black text-white absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap',
            className
        )}
        {...props}
    >
        {children}
    </div>
);
