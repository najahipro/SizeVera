export type LanguageCode = 'en' | 'fr' | 'es' | 'ar' | 'pt';

export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const UI_STRINGS = {
  en: {
    siteName: 'SizeVera',
    tagline: 'Measure Anything. Compare Everything.',
    allTools: 'All Tools',
    searchPlaceholder: 'Find a measurement tool...',
    noToolsFound: 'No tools found matching your search.',
    inDevelopment: 'In Development',
    available: 'Ready to Use',
    categories: 'Categories',
    filterAll: 'All Tools',
    readGuide: 'Read Guide',
    relatedTools: 'Related Measurement Tools',
    backToAllTools: 'Back to all tools',
  }
};
