/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Curated Accent Theme Engine
 */

import { useState, useEffect, useCallback } from 'react';

export type AccentColor = 'cobalt' | 'emerald' | 'amber' | 'cyan' | 'rose' | 'slate';

export interface AccentOption {
  id: AccentColor;
  label: string;
  lightHex: string;
  darkHex: string;
  previewClass: string;
}

export const ACCENT_OPTIONS: AccentOption[] = [
  {
    id: 'cobalt',
    label: 'Ultramarine',
    lightHex: '#3B3BF2',
    darkHex: '#8E8EFF',
    previewClass: 'bg-[#3B3BF2]'
  },
  {
    id: 'emerald',
    label: 'Forest Pine',
    lightHex: '#0F766E',
    darkHex: '#2DD4BF',
    previewClass: 'bg-[#0F766E]'
  },
  {
    id: 'amber',
    label: 'Burnished Amber',
    lightHex: '#B45309',
    darkHex: '#F59E0B',
    previewClass: 'bg-[#B45309]'
  },
  {
    id: 'cyan',
    label: 'Cobalt Cyan',
    lightHex: '#0E7490',
    darkHex: '#22D3EE',
    previewClass: 'bg-[#0E7490]'
  },
  {
    id: 'rose',
    label: 'Signal Carmine',
    lightHex: '#BE123C',
    darkHex: '#FB7185',
    previewClass: 'bg-[#BE123C]'
  },
  {
    id: 'slate',
    label: 'Monochrome Ink',
    lightHex: '#12141A',
    darkHex: '#ECEEF2',
    previewClass: 'bg-[#333A47]'
  }
];

export function useAccentColor() {
  const [accent, setAccentState] = useState<AccentColor>(() => {
    const saved = localStorage.getItem('omniview_accent_color');
    if (saved && ACCENT_OPTIONS.some(opt => opt.id === saved)) {
      return saved as AccentColor;
    }
    return 'cobalt';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', accent);
    localStorage.setItem('omniview_accent_color', accent);
  }, [accent]);

  const setAccent = useCallback((newAccent: AccentColor) => {
    setAccentState(newAccent);
  }, []);

  return {
    accent,
    setAccent,
    accentOptions: ACCENT_OPTIONS,
    activeOption: ACCENT_OPTIONS.find(opt => opt.id === accent) || ACCENT_OPTIONS[0]
  };
}
