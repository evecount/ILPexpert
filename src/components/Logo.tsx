import * as React from 'react';

const Logo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={40}
    height={40}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Thumb */}
    <path 
      d="M45,88 C42,88 40,86 40,83 L40,65 C40,62 42,60 45,60 L58,60 C61,60 63,62 63,65 C63,69 60,72 56,72 L48,72"
      stroke="hsl(var(--primary))"
      strokeWidth={8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Index Finger */}
    <path 
      d="M68,88 C65,88 63,86 63,83 L63,45 C63,38 70,35 74,39 C82,47 78,63 68,60"
      stroke="hsl(var(--primary))"
      strokeWidth={8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Heart Sparkle */}
    <path 
      d="M78 28 C 77 24, 83 24, 82 28 C 81 32, 79 32, 78 28 Z"
      fill="hsl(var(--accent))"
    />
     <path 
      d="M88 20 C 87 18, 91 18, 90 20 C 89 22, 89 22, 88 20 Z"
      fill="hsl(var(--accent))"
      opacity="0.7"
    />
  </svg>
);

export default Logo;
