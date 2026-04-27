import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const FileUpload = ({ onUploadSuccess }) => {
    const { user } = useContext(AuthContext);
    const { t } = useLanguage();
    const isTenant = user?.role === 'tenant';
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [billType, setBillType] = useState('hausgeld');

    const [buildings, setBuildings] = useState([]);
    const [apartments, setApartments] = useState([]);
    const [selectedBuilding, setSelectedBuilding] = useState('');
    const [selectedApartment, setSelectedApartment] = useState('');
    const [loadingBuildings, setLoadingBuildings] = useState(false);
    const [loadingApartments, setLoadingApartments] = useState(false);

    useEffect(() => {
        const fetchBuildings = async () => {
            setLoadingBuildings(true);
            try {
                const res = await axios.get('/api/buildings');
                setBuildings(res.data);
            } catch (err) {
                console.error('Error fetching buildings', err);
            } finally {
                setLoadingBuildings(false);
            }
        };
        fetchBuildings();
    }, []);

    useEffect(() => {
        const fetchApartments = async () => {
            if (!selectedBuilding) {
                setApartments([]);
                setSelectedApartment('');
                return;
            }
            setLoadingApartments(true);
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`/api/apartments?buildingId=${selectedBuilding}`, {
                    headers: { 'x-auth-token': token }
                });
                setApartments(res.data);
            } catch (err) {
                console.error('Error fetching apartments:', err);
            } finally {
                setLoadingApartments(false);
            }
        };
        fetchApartments();
    }, [selectedBuilding]);

    const getBillTypes = () => [
        { value: 'hausgeld', label: t('upload_type_hausgeld'), description: t('upload_type_hausgeld_desc') },
        { value: 'heizung', label: t('upload_type_heizung'), description: t('upload_type_heizung_desc') },
        { value: 'energie', label: t('upload_type_energie'), description: t('upload_type_energie_desc') },
        { value: 'nebenkosten', label: t('upload_type_nebenkosten'), description: t('upload_type_nebenkosten_desc') },
    ];

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = async (file) => {
        setSelectedFile(file);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('billType', billType);
        if (selectedBuilding) formData.append('buildingId', selectedBuilding);
        if (selectedApartment) formData.append('apartmentId', selectedApartment);

        setUploading(true);
        setMessage('');

        try {
            const res = await axios.post('/api/documents/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setMessage(res.data.message);
            setUploading(false);
            if (onUploadSuccess) onUploadSuccess(res.data);
        } catch (err) {
            setUploading(false);
            setMessage(err.response?.data?.message || t('upload_error'));
            console.error(err);
        }
    };

    return (
        <div className="w-full max-w-xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
                <div className="mb-8 text-center">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">{t('upload_title')}</h2>
                    <p className="text-slate-500">{t('upload_subtitle')}</p>
                </div>

                {/* Building and Apartment Selector — only for admins/managers */}
                {!isTenant && buildings.length > 0 && (
                    <div className="space-y-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                {t('upload_label_building')}
                            </label>
                            <select
                                value={selectedBuilding}
                                onChange={(e) => setSelectedBuilding(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-700"
                                disabled={loadingBuildings}
                            >
                                <option value="">{t('upload_no_building')}</option>
                                {buildings.map(b => (
                                    <option key={b._id} value={b._id}>
                                        {b.name} {b.address?.city ? `(${b.address.city})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {selectedBuilding && apartments.length > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    {t('upload_label_apartment')}
                                </label>
                                <select
                                    value={selectedApartment}
                                    onChange={(e) => setSelectedApartment(e.target.value)}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-700"
                                    disabled={loadingApartments}
                                >
                                    <option value="">{t('upload_no_apartment')}</option>
                                    {apartments.map(apt => (
                                        <option key={apt._id} value={apt._id}>
                                            {apt.name} {apt.miteigentumsanteil ? `(${apt.miteigentumsanteil}%)` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <p className="text-xs text-slate-400">{t('upload_hint')}</p>
                    </div>
                )}

                {/* Bill Type Selector */}
                <div className="mb-8">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        {t('upload_label_type')}
                    </label>
                    <div className="grid grid-cols-1 gap-3">
                        {getBillTypes().map((type) => (
                            <button
                                key={type.value}
                                onClick={() => setBillType(type.value)}
                                className={`relative flex items-center p-3 rounded-xl border-2 transition-all text-left ${billType === type.value
                                    ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/20'
                                    : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                                    }`}
                            >
                                <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${billType === type.value ? 'border-blue-500' : 'border-slate-300'}`}>
                                    {billType === type.value && (
                                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                                    )}
                                </div>
                                <div>
                                    <div className={`font-semibold text-sm ${billType === type.value ? 'text-blue-700' : 'text-slate-700'}`}>
                                        {type.label}
                                    </div>
                                    <div className="text-xs text-slate-500">{type.description}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Upload Area */}
                <form
                    className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${dragActive
                        ? 'border-blue-500 bg-blue-50 scale-[1.02]'
                        : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50/50'
                        }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <input
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        type="file"
                        accept=".pdf"
                        onChange={handleChange}
                        disabled={uploading}
                    />

                    <div className="space-y-4 pointer-events-none">
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            {uploading ? (
                                <svg className="animate-spin w-8 h-8" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : (
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                            )}
                        </div>

                        <div>
                            {uploading ? (
                                <p className="text-lg font-medium text-slate-700">{t('upload_analyzing')}</p>
                            ) : (
                                <>
                                    <p className="text-lg font-medium text-slate-700">{t('upload_drop_prompt')}</p>
                                    <p className="text-sm text-slate-400 mt-1">{t('upload_drop_hint')}</p>
                                </>
                            )}
                        </div>
                    </div>
                </form>

                {message && (
                    <div className={`mt-6 p-4 rounded-xl text-center text-sm font-medium ${message.includes('Error') || message.includes('Fehler')
                        ? 'bg-red-50 text-red-600 border border-red-100'
                        : 'bg-green-50 text-green-600 border border-green-100'
                        }`}>
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FileUpload;
