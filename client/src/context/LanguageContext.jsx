import React, { createContext, useContext, useState, useCallback } from 'react';
import translations from '../translations';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(() => {
        return localStorage.getItem('language') || 'de';
    });

    const toggleLanguage = useCallback(() => {
        setLang(prev => {
            const next = prev === 'de' ? 'en' : 'de';
            localStorage.setItem('language', next);
            return next;
        });
    }, []);

    const t = useCallback((key) => {
        return translations[lang]?.[key] ?? translations['de'][key] ?? key;
    }, [lang]);

    return (
        <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
    return ctx;
};

export default LanguageContext;
