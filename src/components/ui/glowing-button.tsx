import * as React from 'react';
import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from './button';

const GlowingButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, children, ...props }, ref) => (
    <div className={cn('relative rounded-lg p-[1px]', props.disabled && 'opacity-50')}>
      <div className="absolute inset-[-1000%] w-[400%] h-[400%] animate-[animated-border-glow_8s_linear_infinite] [animation-play-state:running]">
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            background:
              'conic-gradient(from 180deg at 50% 50%, hsl(var(--accent)) 0deg, hsl(var(--primary)) 180deg, hsl(var(--accent)) 360deg)',
          }}
        />
      </div>
      <Button
        ref={ref}
        className={cn('relative z-10 w-full h-full text-lg', className)}
        {...props}
      >
        {children}
      </Button>
    </div>
  )
);
GlowingButton.displayName = 'GlowingButton';

export { GlowingButton };
