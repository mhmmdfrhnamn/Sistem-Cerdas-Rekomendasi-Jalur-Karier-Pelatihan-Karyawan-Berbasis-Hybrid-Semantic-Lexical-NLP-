import React from 'react';

interface SparkAsteriskProps {
  className?: string;
  color?: string;
}

/**
 * Signature 6-pointed rounded geometric asterisk motif from Spark Admin v1.0.0
 */
export const SparkAsterisk: React.FC<SparkAsteriskProps> = ({
  className = 'w-6 h-6',
  color = '#B4F105',
}) => (
  <svg
    className={className}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <g transform="translate(50,50)">
      <rect x="-7" y="-44" width="14" height="88" rx="7" ry="7" fill={color} />
      <rect
        x="-7"
        y="-44"
        width="14"
        height="88"
        rx="7"
        ry="7"
        fill={color}
        transform="rotate(60)"
      />
      <rect
        x="-7"
        y="-44"
        width="14"
        height="88"
        rx="7"
        ry="7"
        fill={color}
        transform="rotate(120)"
      />
    </g>
  </svg>
);
