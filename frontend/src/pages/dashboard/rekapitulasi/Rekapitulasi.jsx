import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../../components/common/DashboardLayout';
import DataTable from '../../../components/common/DataTable';
import RekapitulasiColumns from './RekapitulasiColumns';
import Toast from '../../../components/common/Toast.jsx';
import Icon from '../../../components/common/Icon';
import { getIncomingReports } from '../../../services/reportService.js';

export default function Rekapitulasi() {
    const [allReports, setAllReports] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [activeFilter, setActiveFilter] = useState({ startDate: '', endDate: '' });
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');
    const [reloadKey, setReloadKey] = useState(0);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        let isActive = true;

        setErrorMessage('');
        getIncomingReports()
            .then((reports) => {
                if (isActive) setAllReports(reports);
            })
            .catch((error) => {
                if (isActive) {
                    setErrorMessage(error.response?.data?.message || 'Gagal memuat semua data laporan.');
                }
            })
            .finally(() => {
                if (isActive) setIsLoading(false);
            });

        return () => {
            isActive = false;
        };
    }, [reloadKey]);

    const filteredReports = useMemo(() => {
        if (!activeFilter.startDate && !activeFilter.endDate) return allReports;

        const start = activeFilter.startDate ? new Date(`${activeFilter.startDate}T00:00:00`) : null;
        const end = activeFilter.endDate ? new Date(`${activeFilter.endDate}T23:59:59`) : null;

        return allReports.filter((report) => {
            if (!report.waktu) return false;
            const reportDate = new Date(report.waktu);
            if (Number.isNaN(reportDate.getTime())) return false;
            if (start && reportDate < start) return false;
            if (end && reportDate > end) return false;
            return true;
        });
    }, [activeFilter, allReports]);

    const handleViewBeritaAcara = (report) => {
        const formatValue = (value) => value || '-';
        const formatDateTime = (value) => {
            if (!value) return '-';
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) return value;
            return new Intl.DateTimeFormat('id-ID', {
                dateStyle: 'long',
                timeStyle: 'short',
                timeZone: 'Asia/Jakarta',
            }).format(date);
        };
        const escapeHtml = (value) => String(value ?? '-').replace(/[&<>"']/g, (character) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        })[character]);
        const fields = [
            ['ID Tiket', report.idTiket],
            ['Pelapor', report.pelapor],
            ['Kategori Kasus', report.kategori],
            ['Lokasi Kejadian', report.lokasi],
            ['Waktu Laporan', formatDateTime(report.waktu)],
            ['Waktu Kejadian', formatDateTime(report.waktu_kejadian)],
            ['Catatan Penanganan', report.detail],
            ['Hasil Akhir', report.hasilAkhir],
        ];
        const documentWindow = window.open('', '_blank');
        if (!documentWindow) {
            setToast({ type: 'error', title: 'Popup diblokir', message: 'Izinkan popup untuk melihat Berita Acara.' });
            return;
        }

        documentWindow.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Berita Acara - ${escapeHtml(report.idTiket)}</title><style>
            body{font-family:Arial,sans-serif;color:#1e293b;margin:48px;line-height:1.6}
            h1{color:#0B3C65;font-size:22px;text-align:center;margin:0}
            h2{text-align:center;font-size:14px;margin:4px 0 28px}
            .rule{border:0;border-top:2px solid #0B3C65;margin:16px 0 28px}
            table{width:100%;border-collapse:collapse}
            td{padding:10px 12px;border-bottom:1px solid #dbe3ec;vertical-align:top}
            td:first-child{font-weight:bold;width:30%;color:#475569}
            .signature{margin-top:48px;text-align:right}
            .signature p{margin:0 48px 80px 0}
            @media print {
                @page { margin: 0; }
                body { margin: 0; padding: 24mm; }
            }
        </style></head><body><h1>BERITA ACARA PENANGANAN LAPORAN</h1><h2>SIPANELA - POLINELA</h2><hr class="rule"><table>${fields.map(([label, value]) => `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(formatValue(value))}</td></tr>`).join('')}</table><p class="signature">Lampung, ${escapeHtml(formatDateTime(new Date().toISOString()).split(' pukul ')[0])}<br>Petugas Penanganan<br><br><br>________________________</p><script>window.onload=()=>window.print()</script></body></html>`);
        documentWindow.document.close();
    };

    const columns = useMemo(() => RekapitulasiColumns({ onViewBeritaAcara: handleViewBeritaAcara }), []);

    const handleApplyFilter = () => {
        if (startDate && endDate && startDate > endDate) {
            setToast({
                type: 'error',
                title: 'Rentang tidak valid',
                message: 'Tanggal mulai tidak boleh lebih besar dari tanggal sampai.',
            });
            return;
        }

        setActiveFilter({ startDate, endDate });
        setToast({
            type: 'success',
            title: 'Filter diterapkan',
            message: `Menampilkan laporan pada rentang yang dipilih.`,
        });
    };

    const resetFilters = () => {
        setStartDate('');
        setEndDate('');
        setActiveFilter({ startDate: '', endDate: '' });
        setToast(null);
    };

    const exportData = () => {
        if (filteredReports.length === 0) {
            setToast({
                type: 'error',
                title: 'Tidak ada data',
                message: 'Tidak ada laporan yang dapat diekspor.',
            });
            return;
        }

        const headers = ['ID Tiket', 'Pelapor', 'Kategori Kasus', 'Lokasi Kejadian', 'Waktu Laporan', 'Status'];
        const rows = filteredReports.map((report) => [
            report.idTiket,
            report.pelapor,
            report.kategori,
            report.lokasi,
            report.waktu,
            report.status,
        ]);
        const csv = [headers, ...rows]
            .map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(','))
            .join('\n');
        const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'rekapitulasi-laporan-sipanela.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <DashboardLayout>
            <div className="space-y-5">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[#0B3C65]">Rekapitulasi</h2>
                    <p className="mt-1 text-xs text-[#8292a5]">Rekapitulasi laporan di lingkungan kampus</p>
                </div>

                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="grid gap-4 md:grid-cols-2">
                        <label className="block">
                            <span className="mb-2 block text-[12px] font-bold text-[#44556b]">Rentang Tanggal Mulai</span>
                            <div className="relative">
                                <Icon name="calendar3" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-slate-400" />
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(event) => setStartDate(event.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs text-[#53647a] outline-none focus:border-[#0B3C65]"
                                />
                            </div>
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-[12px] font-bold text-[#44556b]">Rentang Tanggal Sampai</span>
                            <div className="relative">
                                <Icon name="calendar3" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-slate-400" />
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(event) => setEndDate(event.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs text-[#53647a] outline-none focus:border-[#0B3C65]"
                                />
                            </div>
                        </label>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 text-[12px] text-[#8292a5] sm:flex-row sm:items-center sm:justify-between">
                        <button
                            type="button"
                            onClick={exportData}
                            className="flex w-fit items-center rounded-lg bg-[#0B3C65] px-4 py-2 font-semibold text-white hover:bg-[#092f50]"
                        >
                            <Icon name="download" className="mr-1.5" /> Export Data
                        </button>
                        <div className="flex items-center gap-4">
                            <button type="button" onClick={resetFilters} className="font-semibold text-[#53647a] hover:text-[#0B3C65]">
                                Reset Filter
                            </button>
                            <button
                                type="button"
                                onClick={handleApplyFilter}
                                className="flex items-center rounded-lg bg-[#0B3C65] px-4 py-2 font-semibold text-white hover:bg-[#092f50]"
                            >
                                <Icon name="filter" className="mr-1.5" /> Terapkan Filter
                            </button>
                        </div>
                    </div>
                </section>

                {errorMessage ? (
                    <div className="rounded-xl border border-rose-100 bg-white p-5">
                        <p role="alert" className="text-sm text-rose-700">{errorMessage}</p>
                        <button
                            type="button"
                            onClick={() => {
                                setIsLoading(true);
                                setReloadKey((key) => key + 1);
                            }}
                            className="mt-3 text-sm font-semibold text-[#0B3C65] underline"
                        >
                            Coba lagi
                        </button>
                    </div>
                ) : isLoading ? (
                    <p className="rounded-xl border border-slate-100 bg-white p-5 text-sm text-slate-600" role="status">
                        Memuat semua data laporan...
                    </p>
                ) : (
                    <DataTable
                        data={filteredReports}
                        columns={columns}
                        initialPageSize={5}
                        infoLabel="laporan"
                        emptyMessage="Tidak ada laporan pada rentang tanggal yang dipilih."
                    />
                )}
            </div>

            <Toast
                isOpen={Boolean(toast)}
                type={toast?.type}
                title={toast?.title}
                message={toast?.message}
                onClose={() => setToast(null)}
            />
        </DashboardLayout>
    );
}
