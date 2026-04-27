import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useLanguage } from '../context/LanguageContext';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [secretCode, setSecretCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [isDark] = useState(() => localStorage.getItem('theme') !== 'light');
    const { t } = useLanguage();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);

        if (newPassword !== confirmPassword) {
            setError(t('forgot_error_mismatch'));
            return;
        }

        if (newPassword.length < 6) {
            setError(t('forgot_error_length'));
            return;
        }

        setLoading(true);

        try {
            await axios.post('/api/auth/forgot-password', { email, secretCode, newPassword });
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || t('forgot_btn'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-300 ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>
            <div className="w-full max-w-md">
                <div className={`rounded-2xl shadow-2xl border p-8 space-y-6 transition-colors duration-300 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <div className="text-center space-y-2">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl mb-4 shadow-lg shadow-cyan-500/20">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                            </svg>
                        </div>
                        <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{t('forgot_title')}</h1>
                        <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>{t('forgot_subtitle')}</p>
                    </div>

                    {success ? (
                        <div className="space-y-6">
                            <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-4 rounded-lg text-center">
                                <svg className="w-12 h-12 mx-auto mb-3 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="font-medium">{t('forgot_success_title')}</p>
                                <p className="text-sm mt-1">{t('forgot_success_subtitle')}</p>
                            </div>
                            <Link
                                to="/login"
                                className="block w-full text-center bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3 rounded-lg hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/20"
                            >
                                {t('forgot_to_login')}
                            </Link>
                        </div>
                    ) : (
                        <>
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('forgot_label_email')}</label>
                                    <input
                                        type="email"
                                        placeholder={t('forgot_email_placeholder')}
                                        className={`w-full px-4 py-3 border rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('forgot_label_code')}</label>
                                    <input
                                        type="password"
                                        placeholder={t('forgot_code_placeholder')}
                                        className={`w-full px-4 py-3 border rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`}
                                        value={secretCode}
                                        onChange={(e) => setSecretCode(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('forgot_label_new_pw')}</label>
                                    <input
                                        type="password"
                                        placeholder={t('forgot_pw_placeholder')}
                                        className={`w-full px-4 py-3 border rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        minLength={6}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('forgot_label_confirm_pw')}</label>
                                    <input
                                        type="password"
                                        placeholder={t('forgot_confirm_placeholder')}
                                        className={`w-full px-4 py-3 border rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        minLength={6}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3 rounded-lg hover:from-cyan-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-500/20 ${isDark ? 'focus:ring-offset-slate-900' : 'focus:ring-offset-white'}`}
                                >
                                    {loading ? t('forgot_btn_loading') : t('forgot_btn')}
                                </button>
                            </form>

                            <div className={`text-center text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                <Link to="/login" className="text-cyan-500 hover:text-cyan-400 font-medium">
                                    {t('forgot_back_login')}
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
