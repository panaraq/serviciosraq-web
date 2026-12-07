import React from 'react';

// Atributos width/height explícitos + aspect-ratio garantizan render exacto en Safari iOS (WebKit)
// sin que el SVG se expanda a 300px ni colapse dentro de contenedores flex.
export function RaqLogoF2({ className = 'w-[88px] h-[36px]' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="467"
      height="190"
      viewBox="10 10 467 190"
      preserveAspectRatio="xMidYMid meet"
      className={`shrink-0 block ${className}`}
      aria-label="RAQ Servicios"
      role="img"
    >
      <g fill="#FFFFFF">
        <path d="M 14,14 L 132,14 L 132,33 L 148,49 L 167,49 L 167,156 L 120,109 C 138,100 144,86 144,74 C 144,54 130,40 107,40 L 39,40 L 39,147 L 61,147 L 61,108 L 125,172 L 38,172 L 14,148 Z" />
        <path d="M 83,61 L 104,61 A 14.5,14.5 0 0,1 104,90 C 96,90 92,84.5 90.5,76.5 C 89.2,69.5 86.2,64.8 83,61 Z" />
        <path d="M 197,168 L 252,60 L 283,60 L 338,168 L 311,168 L 267.5,83 L 224,168 Z" />
        <path d="M 430.78,163.96 A 67.00,56.00 0 1,1 456.86,146.31 L 439.55,130.44 A 40.50,34.50 0 1,0 415.85,145.72 Z" />
      </g>
      <g fill="#FF4D00">
        <circle cx="155.5" cy="26.5" r="12.2" />
        <circle cx="267.5" cy="134.5" r="12.0" />
        <polygon points="67.67,74.41 165.67,173.91 155.33,184.09 57.33,84.59" />
        <polygon points="160.50,171.75 456.50,171.75 456.50,186.25 160.50,186.25" />
        <polygon points="405.63,117.87 461.63,173.87 451.37,184.13 395.37,128.13" />
        <circle cx="62.5" cy="79.5" r="16.2" />
        <circle cx="160.5" cy="179.0" r="16.2" />
        <circle cx="456.5" cy="179.0" r="16.2" />
        <circle cx="400.5" cy="123.0" r="16.2" />
      </g>
    </svg>
  );
}

export function InterAllyLogo({ className = 'w-[68px] h-[24px]' }: { className?: string }) {
  return (
    <svg
      width="88"
      height="30"
      viewBox="0 0 88 30"
      preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 block ${className}`}
      aria-label="Inter"
    >
      <text
        x="1"
        y="24"
        fontFamily="'Geom', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
        fontWeight="800"
        fontSize="27"
        letterSpacing="-1.2"
        fill="#FFFFFF"
      >
        inter
      </text>
      <circle cx="5.5" cy="4.2" r="2.8" fill="#00AEEF" />
    </svg>
  );
}
