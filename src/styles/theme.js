// src/styles/theme.js
export const theme = {
  colors: {
    primary: '#1A237E', // Deep Indigo
    secondary: '#FF3D00', // Deep Orange
    background: '#F5F7FA', // Light Gray-blue
    surface: '#FFFFFF', // White cards
    text: '#212121', // Near black
    textMuted: '#757575',
    border: '#E0E0E0',
    success: '#4CAF50',
    danger: '#F44336',
    warning: '#FFC107',
    info: '#2196F3',
    // Sports specific indicators
    sportColors: {
      Football: '#1E88E5',
      Hockey: '#00BCD4',
      Basketball: '#FF9800',
      NBA: '#FF5722',
      'Formula 1': '#D32F2F',
      Volleyball: '#9C27B0'
    }
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 16,
    xl: 24,
    pill: 9999
  },
  typography: {
    fontFamilies: {
      regular: 'System',
      bold: 'System',
    },
    sizes: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 24,
      xxl: 32
    }
  },
  shadows: {
    light: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    }
  }
};
