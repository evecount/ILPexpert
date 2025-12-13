import * as React from 'react';

const GeminiIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 2l2.35 6.35L22 12l-6.35 2.35L12 22l-2.35-6.35L2 12l6.35-2.35L12 2z" />
  </svg>
);

export default GeminiIcon;
