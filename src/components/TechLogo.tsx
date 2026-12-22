import React from 'react';

export function TechLogo({ name, className = 'w-6 h-6' }: { name: string; className?: string }) {
  const key = name.toLowerCase().trim();

  if (key === 'react') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="2.2" fill="#61DAFB" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="#61DAFB" strokeWidth="1.4" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(120 12 12)" />
      </svg>
    );
  }

  if (key === 'next.js' || key === 'nextjs') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#000000" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M8.5 16.5V7.5L17.2 18.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15.5 7.5V13.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (key === 'typescript') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6" />
        <path d="M6.5 11.2H12.5M9.5 11.2V18.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        <path
          d="M17.8 12.2C17.2 11.6 16.3 11.3 15.4 11.4C14.1 11.5 13.4 12.3 13.5 13.2C13.6 14.2 14.6 14.5 15.8 14.8C17.1 15.1 18.1 15.6 18.1 16.8C18.1 17.9 17.1 18.7 15.6 18.7C14.4 18.7 13.5 18.2 12.9 17.5"
          stroke="#FFFFFF"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key === 'python') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M11.9 2.5C7.8 2.5 8.1 4.3 8.1 4.3V6.3H12.1V7H6.4C6.4 7 3.5 6.7 3.5 10.8C3.5 14.9 6 14.7 6 14.7H7.5V12.8C7.5 12.8 7.4 10.3 10 10.3H14.1C14.1 10.3 16.5 10.3 16.5 7.9V4.8C16.5 4.8 16.8 2.5 11.9 2.5ZM9.8 3.9C10.2 3.9 10.6 4.2 10.6 4.7C10.6 5.1 10.2 5.5 9.8 5.5C9.3 5.5 9 5.1 9 4.7C9 4.2 9.3 3.9 9.8 3.9Z"
          fill="#3776AB"
        />
        <path
          d="M12.1 21.5C16.2 21.5 15.9 19.7 15.9 19.7V17.7H11.9V17H17.6C17.6 17 20.5 17.3 20.5 13.2C20.5 9.1 18 9.3 18 9.3H16.5V11.2C16.5 11.2 16.6 13.7 14 13.7H9.9C9.9 13.7 7.5 13.7 7.5 16.1V19.2C7.5 19.2 7.2 21.5 12.1 21.5ZM14.2 20.1C13.8 20.1 13.4 19.8 13.4 19.3C13.4 18.9 13.8 18.5 14.2 18.5C14.7 18.5 15 18.9 15 19.3C15 19.8 14.7 20.1 14.2 20.1Z"
          fill="#FFD43B"
        />
      </svg>
    );
  }

  if (key === 'supabase') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M13.3 21.2C12.7 21.9 11.5 21.5 11.5 20.6V13.4H5.2C4.2 13.4 3.6 12.2 4.3 11.4L12.7 2.8C13.3 2.1 14.5 2.5 14.5 3.4V10.6H20.8C21.8 10.6 22.4 11.8 21.7 12.6L13.3 21.2Z"
          fill="#3ECF8E"
        />
      </svg>
    );
  }

  if (key === 'firebase') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M5.5 17.5L8.2 3.8C8.4 3.1 9.3 3 9.7 3.6L12.5 8.8L5.5 17.5Z" fill="#FFA000" />
        <path d="M5.5 17.5L14.8 8.3C15.3 7.8 16.1 8.1 16.2 8.8L18.5 17.5L12 21.2L5.5 17.5Z" fill="#FFCA28" />
        <path d="M5.5 17.5L12.5 8.8L14.8 8.3L5.5 17.5Z" fill="#F57C00" />
      </svg>
    );
  }

  if (key === 'node.js' || key === 'nodejs') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M12 2.2L20.5 7.1V16.9L12 21.8L3.5 16.9V7.1L12 2.2Z"
          fill="#539E43"
        />
        <path
          d="M12 6.8L16.5 9.4V14.6L12 17.2L7.5 14.6V9.4L12 6.8Z"
          fill="#050505"
          opacity="0.25"
        />
      </svg>
    );
  }

  // Tailwind CSS
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 6C9.3 6 7.6 7.3 7 10C8 8.7 9.2 8.2 10.5 8.5C11.3 8.7 11.8 9.3 12.4 9.9C13.4 10.9 14.5 12 17 12C19.7 12 21.4 10.7 22 8C21 9.3 19.8 9.8 18.5 9.5C17.7 9.3 17.2 8.7 16.6 8.1C15.6 7.1 14.5 6 12 6ZM7 12C4.3 12 2.6 13.3 2 16C3 14.7 4.2 14.2 5.5 14.5C6.3 14.7 6.8 15.3 7.4 15.9C8.4 16.9 9.5 18 12 18C14.7 18 16.4 16.7 17 14C16 15.3 14.8 15.8 13.5 15.5C12.7 15.3 12.2 14.7 11.6 14.1C10.6 13.1 9.5 12 7 12Z"
        fill="#38BDF8"
      />
    </svg>
  );
}
