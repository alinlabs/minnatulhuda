import React from 'react';

/**
 * Lightweight, static GPU-isolated ambient background.
 * Avoids continuous JS animation loops and SVG noise filters that cause
 * compositing lag and visual swimming behind content during scrolling.
 */
const IslamicBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-gradient-to-br from-slate-50 via-gray-100 to-slate-100 dark:from-slate-950 dark:via-gray-900 dark:to-slate-900"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
      aria-hidden="true"
    >
      <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-300/18 via-emerald-300/5 to-transparent dark:from-emerald-900/20 dark:via-emerald-900/5 dark:to-transparent rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-300/18 via-blue-300/5 to-transparent dark:from-blue-900/20 dark:via-blue-900/5 dark:to-transparent rounded-full" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-teal-200/15 via-teal-200/5 to-transparent dark:from-teal-900/18 dark:via-teal-900/5 dark:to-transparent rounded-full" />
    </div>
  );
};

export default IslamicBackground;
