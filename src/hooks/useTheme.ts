/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * Pure shadcn/ui Theme Engine (Dark & Light Mode) for OmniView File Studio
 */

import { useState, useEffect, useCallback } from 'react';

export type Theme = 'dark' | 'light';

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('omniview_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {}
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    // Switch every surface in one frame. Per-element transitions made
    // the sidebar and footer lag behind the page.
    root.classList.add('theme-switching');
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    // Remove any legacy custom attribute
    root.removeAttribute('data-design-system');
    localStorage.setItem('omniview_theme', theme);
    // Force a style recalculation while transitions are off.
    void root.offsetHeight;
    const id = window.setTimeout(() => root.classList.remove('theme-switching'), 60);
    return () => window.clearTimeout(id);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
  }, []);

  return {
    theme,
    toggleTheme,
    setTheme
  };
}
