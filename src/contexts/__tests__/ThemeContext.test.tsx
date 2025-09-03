import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CustomThemeProvider, useTheme } from '../ThemeContext';

// Test component that uses the theme context
const TestComponent: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();
  
  return (
    <div>
      <div data-testid="theme-status">
        {isDark ? 'dark' : 'light'}
      </div>
      <button onClick={toggleTheme} data-testid="toggle-theme">
        Toggle Theme
      </button>
    </div>
  );
};

describe('ThemeContext', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  it('provides light theme by default', () => {
    render(
      <CustomThemeProvider>
        <TestComponent />
      </CustomThemeProvider>
    );
    
    expect(screen.getByTestId('theme-status')).toHaveTextContent('light');
  });

  it('toggles theme when button is clicked', () => {
    render(
      <CustomThemeProvider>
        <TestComponent />
      </CustomThemeProvider>
    );
    
    const toggleButton = screen.getByTestId('toggle-theme');
    const themeStatus = screen.getByTestId('theme-status');
    
    expect(themeStatus).toHaveTextContent('light');
    
    fireEvent.click(toggleButton);
    
    expect(themeStatus).toHaveTextContent('dark');
  });

  it('persists theme preference in localStorage', () => {
    render(
      <CustomThemeProvider>
        <TestComponent />
      </CustomThemeProvider>
    );
    
    const toggleButton = screen.getByTestId('toggle-theme');
    
    fireEvent.click(toggleButton);
    
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('loads theme from localStorage on mount', () => {
    localStorage.setItem('theme', 'dark');
    
    render(
      <CustomThemeProvider>
        <TestComponent />
      </CustomThemeProvider>
    );
    
    expect(screen.getByTestId('theme-status')).toHaveTextContent('dark');
  });

  it('throws error when used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useTheme must be used within a CustomThemeProvider');
    
    consoleSpy.mockRestore();
  });
});
