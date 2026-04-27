import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { useLanguage } from '../context/LanguageContext';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const HistoryPage = () => {
    const [documents, setDocuments] = useState([]);
    const [selectedCostType, setSelectedCostType] = useState('total');
    const { t } = useLanguage();

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const res = await axios.get('/api/documents');
            const validDocs = res.data.filter(doc => doc.bill && doc.bill.abrechnung);
            const parseDate = (dateStr) => {
                if (!dateStr) return new Date(0);
                if (typeof dateStr === 'string' && /^\d{2}\.\d{2}\.\d{4}/.test(dateStr)) {
                    const [day, month, year] = dateStr.match(/(\d{2})\.(\d{2})\.(\d{4})/).slice(1);
                    return new Date(`${year}-${month}-${day}`);
                }
                return new Date(dateStr);
            };
            validDocs.sort((a, b) => {
                const dateA = parseDate(a.date || a.uploadDate);
                const dateB = parseDate(b.date || b.uploadDate);
                return dateA - dateB;
            });
            setDocuments(validDocs);
        } catch (err) {
            console.error('Error fetching documents for history', err);
        }
    };

    const parseDateHelper = (dateStr) => {
        if (!dateStr) return new Date();
        if (typeof dateStr === 'string' && /^\d{2}\.\d{2}\.\d{4}/.test(dateStr)) {
            const [day, month, year] = dateStr.match(/(\d{2})\.(\d{2})\.(\d{4})/).slice(1);
            return new Date(`${year}-${month}-${day}`);
        }
        return new Date(dateStr);
    };

    const getLabel = (type) => {
        switch (type) {
            case 'total': return t('history_label_total');
            case 'heizkosten': return t('history_label_heating');
            case 'umlagefaehig': return t('history_label_allocable');
            case 'nicht_umlagefaehig': return t('history_label_non_allocable');
            case 'nachzahlung': return t('history_label_balance');
            default: return '';
        }
    };

    const chartData = useMemo(() => {
        const labels = documents.map(doc => {
            const dateObj = parseDateHelper(doc.date || doc.uploadDate);
            const dateStr = !isNaN(dateObj) ? dateObj.toLocaleDateString('de-DE') : t('history_empty');
            return `${doc.documentName.substring(0, 15)}... (${dateStr})`;
        });

        const dataPoints = documents.map(doc => {
            const bill = doc.bill;
            if (!bill || !bill.abrechnung) return 0;
            const abr = bill.abrechnung;
            switch (selectedCostType) {
                case 'total':
                    return (abr.betriebskosten_umlagefaehig || 0) + (abr.betriebskosten_nicht_umlagefaehig || 0) + (abr.heizkosten || 0);
                case 'heizkosten': return abr.heizkosten || 0;
                case 'umlagefaehig': return abr.betriebskosten_umlagefaehig || 0;
                case 'nicht_umlagefaehig': return abr.betriebskosten_nicht_umlagefaehig || 0;
                case 'nachzahlung':
                    return abr.final_balance !== undefined ? abr.final_balance : (abr.abrechnungssaldo_gesamt_anpassung_der_vorschuesse || 0);
                default: return 0;
            }
        });

        return {
            labels,
            datasets: [{
                label: getLabel(selectedCostType),
                data: dataPoints,
                backgroundColor: 'rgba(56, 189, 248, 0.6)',
                borderColor: 'rgba(14, 165, 233, 1)',
                borderWidth: 1,
                borderRadius: 8,
            }],
        };
    }, [documents, selectedCostType, t]);

    const options = {
        responsive: true,
        plugins: {
            legend: { position: 'top', labels: { color: '#1e293b' } },
            title: { display: true, text: t('history_chart_title'), color: '#1e293b', font: { size: 16 } },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: '#e2e8f0' },
                ticks: { color: '#64748b', callback: (value) => value + ' €' }
            },
            x: { grid: { display: false }, ticks: { color: '#64748b' } }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[10%] right-[20%] w-[30%] h-[30%] rounded-full bg-cyan-100/50 blur-[100px]" />
                <div className="absolute bottom-[20%] left-[10%] w-[25%] h-[25%] rounded-full bg-blue-100/50 blur-[100px]" />
            </div>

            <Navbar />

            <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-12 animate-fadeIn">
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{t('history_title')}</h1>
                        <p className="text-slate-500 mt-2">{t('history_subtitle')}</p>
                    </div>

                    <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                        <select
                            value={selectedCostType}
                            onChange={(e) => setSelectedCostType(e.target.value)}
                            className="bg-transparent text-slate-700 font-medium py-2 px-4 outline-none cursor-pointer hover:text-cyan-600 transition-colors"
                        >
                            <option value="total">{t('history_filter_total')}</option>
                            <option value="heizkosten">{t('history_filter_heating')}</option>
                            <option value="umlagefaehig">{t('history_filter_allocable')}</option>
                            <option value="nicht_umlagefaehig">{t('history_filter_non_allocable')}</option>
                            <option value="nachzahlung">{t('history_filter_balance')}</option>
                        </select>
                    </div>
                </div>

                {documents.length < 1 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 border-dashed">
                        <p className="text-slate-500 mb-2">{t('history_empty')}</p>
                        <p className="text-sm text-slate-400">{t('history_empty_sub')}</p>
                    </div>
                ) : (
                    <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200">
                        <Bar options={options} data={chartData} />
                    </div>
                )}
            </main>
        </div>
    );
};

export default HistoryPage;
