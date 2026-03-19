// Design System - Spacing Scale

export const spacing = {
  xs: '4px',   // 0.25rem
  sm: '8px',   // 0.5rem
  md: '12px',  // 0.75rem
  lg: '16px',  // 1rem
  xl: '24px',  // 1.5rem
  '2xl': '32px', // 2rem
  '3xl': '48px', // 3rem
  '4xl': '64px', // 4rem
}

export const componentSizing = {
  button: {
    small: { height: '32px', padding: '8px' },
    medium: { height: '40px', padding: '12px' },
    large: { height: '48px', padding: '16px' },
  },
  input: {
    height: '40px',
    padding: '8px 12px',
    borderRadius: '6px',
  },
  card: {
    borderRadius: '8px',
    padding: '16px',
  },
  modal: {
    borderRadius: '12px',
    maxWidth: '600px',
    padding: '24px',
  },
}

export const elevation = {
  1: '0 1px 3px rgba(0,0,0,0.1)',
  2: '0 4px 6px rgba(0,0,0,0.1)',
  3: '0 10px 15px rgba(0,0,0,0.1)',
  4: '0 20px 25px rgba(0,0,0,0.1)',
}
