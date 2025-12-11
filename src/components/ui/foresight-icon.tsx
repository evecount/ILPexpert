
import * as React from 'react';

const ForesightIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={80}
    height={80}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Shield Outline */}
    <path 
      d="M50 10 C 20 15, 15 40, 15 50 C 15 80, 50 90, 50 90 C 50 90, 85 80, 85 50 C 85 40, 80 15, 50 10 Z"
      stroke="hsl(var(--primary))"
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="hsl(var(--card))"
    />
    
    {/* Eye */}
    <path 
      d="M35 50 C 40 40, 60 40, 65 50 C 60 60, 40 60, 35 50 Z"
      stroke="hsl(var(--accent))"
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    
    {/* Pupil */}
    <circle 
      cx="50"
      cy="50"
      r="5"
      fill="hsl(var(--accent))"
    />
  </svg>
);

export default ForesightIcon;
