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
    <path
      d="M68.5 95.5H31.5C26.8056 95.5 23 91.6944 23 87V59C23 54.3056 26.8056 50.5 31.5 50.5H34c.8284 0 1.5-.6716 1.5-1.5V25.5C35.5 20.2533 39.7533 16 45 16h6c5.2467 0 9.5 4.2533 9.5 9.5V49c0 .8284.6716 1.5 1.5 1.5h6.5c4.6944 0 8.5 3.8056 8.5 8.5V87c0 4.6944-3.8056 8.5-8.5 8.5z"
      stroke="hsl(var(--primary))"
      strokeWidth={8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M48 4.5L52.5 13.5L63 15L55.5 22.5L57.5 33L48 28L38.5 33L40.5 22.5L33 15L43.5 13.5L48 4.5Z"
      fill="hsl(var(--accent))"
      stroke="hsl(var(--primary))"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default Logo;
