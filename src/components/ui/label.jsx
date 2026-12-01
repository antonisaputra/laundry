import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cn } from '../../lib/utils';

export const Label = React.forwardRef(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(
      'text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400',
      className
    )}
    {...props}
  />
));
Label.displayName = 'Label';
