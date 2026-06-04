import React, { useEffect, useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { useAI } from '../context/AIContext';

interface ThemeOption {
  id: string;
  name: string;
  nameAr: string;
  color: string;
}

const THEMES: ThemeOption[] = [
  { id: 'dark', name: 'Dark Mode', nameAr: 'الوضع الداكن المعتاد', color: 'bg-[#16161a] border-gray-700' },
  { id: 'light', name: 'Light Mode', nameAr: 'الوضع المضيء الكلاسيكي', color: 'bg-white border-gray-200' },
  { id: 'classic', name: 'Classic Slate', nameAr: 'أزرق كلاسيكي قديم', color: 'bg-[#f0f2f5] border-blue-200' },
  { id: 'sepia', name: 'Sepia Book', nameAr: 'الوضع القديم (سيبيا)', color: 'bg-[#fdf6e3] border-amber-200' },
  { id: 'deep-dark', name: 'Midnight Pitch', nameAr: 'الوضع القاتم المعتم (OLED)', color: 'bg-black border-red-950' },
  { id: 'solarized-dark', name: 'Solarized Teal', nameAr: 'وضع المبرمجين (Solarized)', color: 'bg-[#002b36] border-teal-800' },
];

export const ThemeSelector: React.FC = () => {
  const { t, language } = useAI();
  const [currentTheme, setCurrentTheme] = useState<string>('dark');

  // Load theme from localStorage or system preference
  useEffect(() => {
    const saved = localStorage.getItem('badr-theme') || 'dark';
    setTheme(saved);
  }, []);

  const setTheme = (themeId: string) => {
    setCurrentTheme(themeId);
    localStorage.setItem('badr-theme', themeId);
    
    // Remove all theme classes
    const doc = document.documentElement;
    doc.classList.remove('dark', 'light', 'classic', 'sepia', 'deep-dark', 'solarized-dark');
    
    // Add target theme class
    doc.classList.add(themeId);
  };

  const isRtl = language === 'ar' || language === 'fa';

  return (
    <div className="flex flex-col gap-2 p-3 bg-app-card rounded-xl border border-app-border">
      <div className={`flex items-center gap-2 mb-1 ${isRtl ? 'flex-row' : 'flex-row-reverse justify-end'}`}>
        <Palette className="w-4 h-4 text-app-accent" />
        <span className={`text-xs font-semibold text-app-text ${isRtl ? 'font-arabic' : 'font-sans'}`}>
          {t('themeHeader')}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {THEMES.map((theme) => {
          const isActive = currentTheme === theme.id;
          return (
            <button
              key={theme.id}
              onClick={() => setTheme(theme.id)}
              className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                isActive 
                  ? 'border-app-accent bg-app-accent/5 ring-1 ring-app-accent' 
                  : 'border-app-border bg-app-bg hover:bg-app-accent/5'
              } ${isRtl ? 'text-right' : 'text-left'}`}
            >
              <div className={`w-4 h-4 rounded-full border ${theme.color} flex-shrink-0 flex items-center justify-center`}>
                {isActive && <Check className="w-2.5 h-2.5 text-app-accent" />}
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[10px] font-medium text-app-text truncate">
                  {isRtl ? theme.nameAr : theme.name}
                </span>
                <span className={`text-[9px] text-app-text-dim truncate ${isRtl ? 'font-arabic' : 'font-sans'}`}>
                  {isRtl ? theme.name : theme.nameAr}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
