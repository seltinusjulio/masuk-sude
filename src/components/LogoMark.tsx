import React from 'react';

interface LogoMarkProps {
  className?: string;
  size?: number;
}

/**
 * Geometric optical viewfinder & framing mark for Masuk Sude.
 * Represents an uncropped photograph contained inside a target aspect frame.
 */
export const LogoMark: React.FC<LogoMarkProps> = ({ className = '', size = 32 }) => {
  return (
    <div
      className={`relative flex items-center justify-center shrink-0 rounded-md overflow-hidden bg-[#141413] dark:bg-[#F2F2EE] text-[#F2F2EE] dark:text-[#141413] ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Outer precision viewfinder corner brackets */}
        <path
          d="M6.5 11.5V7.5C6.5 6.95 6.95 6.5 7.5 6.5H11.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        />
        <path
          d="M24.5 6.5H28.5C29.05 6.5 29.5 6.95 29.5 7.5V11.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        />
        <path
          d="M6.5 24.5V28.5C6.5 29.05 6.95 29.5 7.5 29.5H11.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        />
        <path
          d="M24.5 29.5H28.5C29.05 29.5 29.5 29.05 29.5 28.5V24.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        />

        {/* Contained uncropped inner photograph plate */}
        <rect
          x="11"
          y="12.5"
          width="14"
          height="11"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="currentColor"
          fillOpacity="0.14"
        />

        {/* Single darkroom vermilion registration dot */}
        <circle cx="22" cy="15.5" r="1.6" fill="#E55635" />
      </svg>
    </div>
  );
};
