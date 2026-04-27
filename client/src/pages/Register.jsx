import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useLanguage } from '../context/LanguageContext';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'tenant',
        secretCode: '',
        buildingId: '',
        apartmentId: ''
    });
    const { register } = useContext(AuthContext);
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isDark] = useState(() => localStorage.getItem('theme') !== 'light');

    const [buildings, setBuildings] = useState([]);
    const [apartments, setApartments] = useState([]);
    const [loadingBuildings, setLoadingBuildings] = useState(false);
    const [loadingApartments, setLoadingApartments] = useState(false);

    useEffect(() => {
        const fetchBuildings = async () => {
            setLoadingBuildings(true);
            try {
                const res = await axios.get('/api/buildings');
                setBuildings(res.data);
            } catch (err) {
                console.error('Error fetching buildings:', err);
            } finally {
                setLoadingBuildings(false);
            }
        };
        fetchBuildings();
    }, []);

    useEffect(() => {
        const fetchApartments = async () => {
            if (!formData.buildingId) {
                setApartments([]);
                setFormData(prev => ({ ...prev, apartmentId: '' }));
                return;
            }
            setLoadingApartments(true);
            try {
                const res = await axios.get(`/api/apartments?buildingId=${formData.buildingId}`);
                setApartments(res.data);
            } catch (err) {
                console.error('Error fetching apartments:', err);
            } finally {
                setLoadingApartments(false);
            }
        };
        fetchApartments();
    }, [formData.buildingId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await register(
                formData.username,
                formData.email,
                formData.password,
                formData.role,
                formData.secretCode,
                formData.role === 'tenant' ? formData.apartmentId : null
            );
            navigate('/dashboard');
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`min-h-screen flex transition-colors duration-300 ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>
            {/* Left Side */}
            <div className={`hidden lg:flex lg:w-1/2 relative overflow-hidden ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`}>
                <div className={`absolute inset-0 z-0 ${isDark ? 'bg-gradient-to-br from-cyan-900/40 to-blue-900/40' : 'bg-gradient-to-br from-cyan-100/60 to-blue-100/60'}`}></div>
                <div className={`absolute -top-24 -left-24 w-96 h-96 rounded-full blur-[128px] ${isDark ? 'bg-cyan-500 opacity-20' : 'bg-cyan-400 opacity-30'}`}></div>
                <div className={`absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-[128px] ${isDark ? 'bg-blue-600 opacity-20' : 'bg-blue-400 opacity-30'}`}></div>

                <div className="relative z-10 flex flex-col justify-between p-12 w-full">
                    <div>
                        <Link to="/" className="flex items-center gap-3 w-fit">
                            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg shadow-lg shadow-cyan-500/20">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className={`text-xl font-bold tracking-wide ${isDark ? 'text-white' : 'text-slate-800'}`}>Abrechnungswächter</span>
                        </Link>
                    </div>

                    <div className="space-y-8">
                        <h1 className={`text-4xl font-bold leading-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
                            {t('register_hero_title1')} <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                                {t('register_hero_title2')}
                            </span>
                        </h1>
                        <p className={`text-lg max-w-md ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {t('register_hero_subtitle')}
                        </p>

                        <div className="space-y-4">
                            {[
                                { text: t('register_feat1'), icon: "M13 10V3L4 14h7v7l9-11h-7z" },
                                { text: t('register_feat2'), icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" },
                                { text: t('register_feat3'), icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }
                            ].map((item, i) => (
                                <div key={i} className={`flex items-center gap-4 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isDark ? 'bg-slate-800 text-cyan-400' : 'bg-white text-cyan-600 shadow-sm'}`}>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
                                    </div>
                                    <span className="font-medium">{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        &copy; {new Date().getFullYear()} Abrechnungswächter Inc.
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center lg:text-left">
                        <h2 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{t('register_title')}</h2>
                        <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
                            {t('register_have_account')}{' '}
                            <Link to="/login" className="text-cyan-500 hover:text-cyan-400 font-medium transition-colors">
                                {t('register_sign_in')}
                            </Link>
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="username" className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('register_label_username')}</label>
                                <input
                                    id="username"
                                    type="text"
                                    placeholder="johndoe"
                                    className={`w-full px-4 py-3 border rounded-xl outline-none transition-all focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`}
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="role" className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('register_label_role')}</label>
                                <div className="relative">
                                    <select
                                        id="role"
                                        className={`w-full px-4 py-3 border rounded-xl outline-none transition-all appearance-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value, buildingId: '', apartmentId: '' })}
                                    >
                                        <option value="tenant">{t('register_role_tenant')}</option>
                                        <option value="property_manager">{t('register_role_manager')}</option>
                                        <option value="admin">{t('register_role_admin')}</option>
                                    </select>
                                    <div className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('register_label_email')}</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                className={`w-full px-4 py-3 border rounded-xl outline-none transition-all focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`}
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('register_label_password')}</label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    className={`w-full px-4 py-3 pr-12 border rounded-xl outline-none transition-all focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors ${isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    {showPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="secretCode" className={`block text-sm font-medium mb-1.5 flex justify-between ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                                <span>{t('register_label_secret_code')}</span>
                                <span className={`text-xs font-normal ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{t('register_secret_hint')}</span>
                            </label>
                            <input
                                id="secretCode"
                                type="password"
                                placeholder={t('register_secret_placeholder')}
                                className={`w-full px-4 py-3 border rounded-xl outline-none transition-all focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`}
                                value={formData.secretCode}
                                onChange={(e) => setFormData({ ...formData, secretCode: e.target.value })}
                                required
                            />
                        </div>

                        {formData.role === 'tenant' && (
                            <div className={`p-5 border rounded-xl space-y-4 ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                                <h3 className={`text-sm font-semibold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('register_property_details')}</h3>
                                <div>
                                    <label className={`block text-xs font-medium mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t('register_label_building')}</label>
                                    <div className="relative">
                                        <select
                                            className={`w-full px-4 py-2.5 border rounded-lg outline-none transition-all appearance-none text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                                            value={formData.buildingId}
                                            onChange={(e) => setFormData({ ...formData, buildingId: e.target.value, apartmentId: '' })}
                                            disabled={loadingBuildings}
                                        >
                                            <option value="">{loadingBuildings ? t('register_loading') : t('register_select_building')}</option>
                                            {buildings.map((building) => (
                                                <option key={building._id} value={building._id}>
                                                    {building.name} {building.address?.city && `- ${building.address.city}`}
                                                </option>
                                            ))}
                                        </select>
                                        <div className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                        </div>
                                    </div>
                                </div>

                                {formData.buildingId && (
                                    <div>
                                        <label className={`block text-xs font-medium mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t('register_label_apartment')}</label>
                                        <div className="relative">
                                            <select
                                                className={`w-full px-4 py-2.5 border rounded-lg outline-none transition-all appearance-none text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                                                value={formData.apartmentId}
                                                onChange={(e) => setFormData({ ...formData, apartmentId: e.target.value })}
                                                disabled={loadingApartments}
                                            >
                                                <option value="">{loadingApartments ? t('register_loading') : t('register_select_apartment')}</option>
                                                {apartments.map((apartment) => (
                                                    <option key={apartment._id} value={apartment._id}>
                                                        {apartment.name} {apartment.miteigentumsanteil > 0 && `(${apartment.miteigentumsanteil}%)`}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                            </div>
                                        </div>
                                        {apartments.length === 0 && !loadingApartments && (
                                            <p className="mt-2 text-xs text-amber-500 flex items-center gap-1">
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                                {t('register_no_apartments')}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3.5 rounded-xl hover:from-cyan-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:-translate-y-0.5 ${isDark ? 'focus:ring-offset-slate-900' : 'focus:ring-offset-white'}`}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {t('register_btn_loading')}
                                </span>
                            ) : t('register_btn')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;
