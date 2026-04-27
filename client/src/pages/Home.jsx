import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const Home = () => {
    const [isDark, setIsDark] = useState(true);
    const { user } = useContext(AuthContext);
    const { lang, toggleLanguage, t } = useLanguage();

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            setIsDark(false);
            document.documentElement.classList.remove('dark');
        } else {
            setIsDark(true);
            document.documentElement.classList.add('dark');
        }
    }, []);

    const toggleTheme = () => {
        setIsDark(!isDark);
        if (!isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    const features = [
        { titleKey: 'home_feat1_title', descKey: 'home_feat1_desc', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
        { titleKey: 'home_feat2_title', descKey: 'home_feat2_desc', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
        { titleKey: 'home_feat3_title', descKey: 'home_feat3_desc', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
    ];

    const faqs = [
        { qKey: 'home_faq1_q', aKey: 'home_faq1_a' },
        { qKey: 'home_faq2_q', aKey: 'home_faq2_a' },
        { qKey: 'home_faq3_q', aKey: 'home_faq3_a' },
        { qKey: 'home_faq4_q', aKey: 'home_faq4_a' },
    ];

    return (
        <div className={`min-h-screen font-sans selection:bg-cyan-500 selection:text-white ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>

            {/* Navigation */}
            <nav className={`fixed top-0 w-full backdrop-blur-lg border-b z-50 transition-all duration-300 ${isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-100/80 border-slate-200'}`}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        {/* Logo */}
                        <div className="flex items-center space-x-3 group cursor-pointer">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-105 ${isDark ? 'bg-gradient-to-tr from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/20' : 'bg-gradient-to-tr from-slate-700 to-slate-800'}`}>
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className={`text-xl font-bold tracking-tight ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                                Abrechnungs<span className="text-cyan-500">wächter</span>
                            </span>
                        </div>

                        {/* Nav Links */}
                        <div className="flex items-center space-x-8">
                            <div className="hidden md:flex items-center space-x-6">
                                {user && (
                                    <Link to="/dashboard" className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-600 hover:text-slate-900'}`}>
                                        Dashboard
                                    </Link>
                                )}
                                <a href="#features" className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-600 hover:text-slate-900'}`}>{t('home_footer_features')}</a>
                                <button onClick={() => document.getElementById('faq').scrollIntoView({ behavior: 'smooth' })} className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-600 hover:text-slate-900'}`}>
                                    FAQ
                                </button>
                            </div>

                            <div className="flex items-center space-x-3">
                                {/* Language Toggle */}
                                <button
                                    onClick={toggleLanguage}
                                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all ${isDark ? 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white' : 'border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-900'}`}
                                >
                                    <span className={lang === 'de' ? (isDark ? 'text-white' : 'text-slate-900') : 'opacity-40'}>DE</span>
                                    <span className="opacity-30">|</span>
                                    <span className={lang === 'en' ? (isDark ? 'text-white' : 'text-slate-900') : 'opacity-40'}>EN</span>
                                </button>

                                {/* Theme toggle */}
                                <button
                                    onClick={toggleTheme}
                                    className={`p-2 rounded-full transition-all ${isDark ? 'bg-slate-900 text-slate-400 hover:text-cyan-400' : 'bg-slate-200 text-slate-600 hover:text-slate-900'}`}
                                >
                                    {isDark ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                                    )}
                                </button>
                                <Link to="/login" className={`text-sm font-semibold transition-colors ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'}`}>
                                    {t('nav_login')}
                                </Link>
                                <Link to="/register" className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-all shadow-lg hover:shadow-cyan-500/25 ${isDark ? 'bg-cyan-500 text-white hover:bg-cyan-400' : 'bg-slate-800 text-white hover:bg-slate-700'}`}>
                                    {t('nav_register')}
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
                    <div className={`absolute top-20 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 mix-blend-screen ${isDark ? 'bg-cyan-500' : 'bg-cyan-300'}`}></div>
                    <div className={`absolute top-40 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 mix-blend-screen ${isDark ? 'bg-blue-600' : 'bg-blue-300'}`}></div>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
                    <div className={`inline-flex items-center px-4 py-2 rounded-full border mb-8 backdrop-blur-sm ${isDark ? 'border-slate-800 bg-slate-900/50 text-cyan-400' : 'border-slate-300 bg-white/50 text-cyan-700'}`}>
                        <span className="flex h-2 w-2 rounded-full bg-cyan-500 mr-2 animate-pulse"></span>
                        <span className="text-xs font-bold tracking-wide uppercase">{t('home_badge')}</span>
                    </div>

                    <h1 className={`text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        {t('home_hero_title1')} <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                            {t('home_hero_title2')}
                        </span>
                    </h1>

                    <p className={`text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {t('home_hero_subtitle')}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <Link to="/register" className="group relative px-8 py-4 text-base font-bold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all hover:-translate-y-0.5">
                            {t('home_cta_start')}
                            <span className="absolute inset-0 rounded-xl bg-white/20 group-hover:opacity-0 transition-opacity"></span>
                        </Link>
                        <button onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })} className={`px-8 py-4 text-base font-bold rounded-xl border transition-all hover:-translate-y-0.5 ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white' : 'border-slate-300 text-slate-700 hover:bg-white hover:text-slate-900'}`}>
                            {t('home_cta_learn')}
                        </button>
                    </div>

                    {/* Mock Interface Preview */}
                    <div className="mt-20 relative mx-auto max-w-4xl">
                        <div className={`rounded-2xl p-1 ${isDark ? 'bg-gradient-to-b from-slate-700 to-slate-900' : 'bg-gradient-to-b from-slate-300 to-slate-100'} shadow-2xl`}>
                            <div className={`rounded-xl overflow-hidden border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                                <div className={`h-10 flex items-center px-4 space-x-2 border-b ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                                    <div className="flex space-x-1.5">
                                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                    </div>
                                    <div className={`ml-4 flex-1 h-6 rounded-md text-xs flex items-center px-3 ${isDark ? 'bg-slate-800 text-slate-500' : 'bg-white border border-slate-200 text-slate-400'}`}>
                                        abrechnungswaechter.com/dashboard
                                    </div>
                                </div>
                                <div className="p-8 flex flex-col items-center justify-center min-h-[300px] text-center">
                                    <div className={`w-20 h-20 mb-6 rounded-2xl flex items-center justify-center ${isDark ? 'bg-slate-800 text-cyan-400' : 'bg-slate-100 text-cyan-600'}`}>
                                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                    </div>
                                    <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>{t('home_preview_title')}</h3>
                                    <p className={`text-sm mb-6 max-w-md ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t('home_preview_subtitle')}</p>
                                    <div className={`px-6 py-3 rounded-lg border border-dashed ${isDark ? 'border-slate-700 text-slate-500' : 'border-slate-300 text-slate-400'}`}>
                                        {t('home_preview_select')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Grid */}
            <div id="features" className={`py-24 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-20">
                        <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>{t('home_features_title')}</h2>
                        <p className={`text-lg ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{t('home_features_subtitle')}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {features.map((feature, i) => (
                            <div key={i} className={`group p-8 rounded-2xl border transition-all hover:-translate-y-1 ${isDark ? 'bg-slate-950 border-slate-800 hover:border-cyan-500/50' : 'bg-slate-50 border-slate-200 hover:border-cyan-500/50'}`}>
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-6 transition-colors ${isDark ? 'bg-slate-900 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white' : 'bg-white text-cyan-600 group-hover:bg-cyan-500 group-hover:text-white shadow-sm'}`}>
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} /></svg>
                                </div>
                                <h3 className={`text-xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>{t(feature.titleKey)}</h3>
                                <p className={`leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{t(feature.descKey)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* FAQ Section */}
            <div id="faq" className={`py-24 ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>
                <div className="max-w-3xl mx-auto px-6">
                    <h2 className={`text-3xl font-bold text-center mb-12 ${isDark ? 'text-white' : 'text-slate-900'}`}>{t('home_faq_title')}</h2>
                    <div className="space-y-4">
                        {faqs.map((faq, i) => (
                            <div key={i} className={`p-6 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                                <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{t(faq.qKey)}</h3>
                                <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{t(faq.aKey)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className={`pt-20 pb-10 border-t ${isDark ? 'bg-slate-950 border-slate-900' : 'bg-slate-200 border-slate-300'}`}>
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
                        <div className="col-span-2 md:col-span-1">
                            <div className="flex items-center space-x-2 mb-6">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <span className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Abrechnungswächter</span>
                            </div>
                            <p className={`text-sm leading-relaxed mb-6 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                                {t('home_footer_tagline')}
                            </p>
                        </div>

                        <div>
                            <h4 className={`font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>{t('home_footer_product')}</h4>
                            <ul className={`space-y-4 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                <li><a href="#features" className="hover:text-cyan-500 transition-colors">{t('home_footer_features')}</a></li>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">{t('home_footer_security')}</a></li>
                                <li><a href="#faq" className="hover:text-cyan-500 transition-colors">{t('home_footer_faq')}</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className={`font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>{t('home_footer_company')}</h4>
                            <ul className={`space-y-4 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">{t('home_footer_about')}</a></li>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">{t('home_footer_careers')}</a></li>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">{t('home_footer_contact')}</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className={`font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>{t('home_footer_legal')}</h4>
                            <ul className={`space-y-4 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">{t('home_footer_privacy')}</a></li>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">{t('home_footer_terms')}</a></li>
                            </ul>
                        </div>
                    </div>

                    <div className={`pt-8 border-t flex flex-col md:flex-row justify-between items-center ${isDark ? 'border-slate-900' : 'border-slate-300'}`}>
                        <p className={`text-sm ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>{t('home_footer_copyright')}</p>
                        <div className="flex space-x-6 mt-4 md:mt-0">
                            <div className={`w-5 h-5 ${isDark ? 'bg-slate-800' : 'bg-slate-400'} rounded-full`}></div>
                            <div className={`w-5 h-5 ${isDark ? 'bg-slate-800' : 'bg-slate-400'} rounded-full`}></div>
                            <div className={`w-5 h-5 ${isDark ? 'bg-slate-800' : 'bg-slate-400'} rounded-full`}></div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
