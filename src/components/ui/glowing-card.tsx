import * as React from "react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card"

const GlowingCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    children: React.ReactNode;
  }
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("relative p-[2px] overflow-hidden rounded-lg", className)}
    {...props}
  >
    <div className="absolute inset-[-100%] w-[300%] h-[300%] animate-[animated-border-glow_6s_linear_infinite]">
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
          background: "conic-gradient(from 180deg at 50% 50%, hsl(var(--accent)) 0deg, hsl(var(--primary)) 180deg, hsl(var(--accent)) 360deg)",
          filter: "blur(20px)",
        }}
      />
    </div>
    <div className="relative z-10 w-full h-full bg-card/70 backdrop-blur-sm rounded-[calc(var(--radius)-2px)]">
      {children}
    </div>
  </div>
))
GlowingCard.displayName = "GlowingCard"

export { GlowingCard, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle }

    