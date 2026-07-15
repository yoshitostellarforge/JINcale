import { createTheme } from '@mantine/core';

export const theme = createTheme({
  primaryColor: 'dark',
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
  headings: {
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    fontWeight: '700',
  },
  defaultRadius: 'md',
  cursorType: 'pointer',
  colors: {
    // Custom monochromatic gray palette
    dark: [
      '#f8f9fa', // 0: very light
      '#f1f3f5', // 1
      '#e9ecef', // 2
      '#dee2e6', // 3
      '#ced4da', // 4
      '#adb5bd', // 5
      '#495057', // 6
      '#343a40', // 7: Charcoal dark
      '#212529', // 8: Deep dark
      '#121416', // 9: Minimalist black
    ],
  },
  components: {
    Button: {
      defaultProps: {
        variant: 'filled',
        size: 'sm',
      },
    },
    TextInput: {
      defaultProps: {
        size: 'sm',
      },
    },
    Select: {
      defaultProps: {
        size: 'sm',
      },
    },
  },
});
