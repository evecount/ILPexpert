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
    className={cn("relative p-[1px] overflow-hidden rounded-lg", className)}
    {...props}
  >
    <div className="absolute inset-[-200%] w-[400%] h-[400%] animate-[animated-border-glow_8s_linear_infinite]">
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
          background: "conic-gradient(from 180deg at 50% 50%, hsl(var(--accent)) 0deg, hsl(var(--primary)) 180deg, hsl(var(--accent)) 360deg)",
          filter: "blur(30px)",
          opacity: 0.8
        }}
      />
    </div>
    <div className="relative z-10 w-full h-full bg-card/80 backdrop-blur-sm rounded-[calc(var(--radius)-1px)]">
      {children}
    </div>
  </div>
))
GlowingCard.displayName = "GlowingCard"

export { GlowingCard, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle }

    