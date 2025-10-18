/**
 * Design System Tokens
 * 
 * Centralized design tokens for DocuSenseAI
 * All values map to CSS variables defined in index.css
 */

export const colors = {
  // Brand Colors
  primary: 'hsl(211, 100%, 50%)',        // #007BFF
  primaryHover: 'hsl(211, 100%, 42%)',   // #0066d6
  
  // Accent Colors
  accentTeal: 'hsl(181, 70%, 45%)',      // #22c1c3
  accentViolet: 'hsl(244, 100%, 69%)',   // #6c63ff
  
  // Status Colors
  success: 'hsl(134, 61%, 41%)',         // #28a745
  warning: 'hsl(38, 100%, 56%)',         // #ffb020
  destructive: 'hsl(0, 78%, 57%)',       // #e53e3e
  
  // Backgrounds
  background: 'hsl(220, 100%, 98%)',     // #F8FAFF
  card: 'hsl(214, 32%, 95%)',            // #F1F5F9
  
  // Text
  foreground: 'hsl(222, 47%, 11%)',      // Dark text
  muted: 'hsl(215, 16%, 65%)',           // #94A3B8
} as const;

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
  '3xl': '48px',
} as const;

export const borderRadius = {
  sm: '0.25rem',      // 4px
  md: '0.5rem',       // 8px
  lg: '0.75rem',      // 12px
  xl: '1rem',         // 16px
  '2xl': '1.5rem',    // 24px
  full: '9999px',
} as const;

export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
} as const;

export const animations = {
  duration: {
    fast: '150ms',
    base: '200ms',
    slow: '300ms',
  },
  easing: {
    ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  },
} as const;

export const typography = {
  fontFamily: {
    sans: 'Inter, system-ui, sans-serif',
  },
  fontSize: {
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    lg: '1.125rem',    // 18px
    xl: '1.25rem',     // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
  },
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

// Export design token guidelines
export const guidelines = {
  accessibility: {
    minContrastRatio: 4.5,
    focusOutlineWidth: '2px',
    focusOutlineColor: colors.primary,
  },
  responsive: {
    mobile: '(max-width: 768px)',
    tablet: '(min-width: 769px) and (max-width: 1024px)',
    desktop: '(min-width: 1025px)',
  },
  motion: {
    preferReducedMotion: '(prefers-reduced-motion: reduce)',
  },
};
