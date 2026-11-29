import { useCallback, useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../../components/common/DashboardLayout';
import DataTable from '../../../components/common/DataTable';
import KelolaKategoriColumns from './KelolaKategoriColumns';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../../components/common/Icon';
import Toast from '../../../components/common/Toast.jsx';
import { deleteCategory, getCategories } from '../../../services/categoryService.js';

export default function KelolaKategori() {
	const location = useLocation();
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState('');
	const [reloadKey, setReloadKey] = useState(0);
	const [toast, setToast] = useState(() => location.state?.toast ?? null);

	useEffect(() => {
		if (!location.state?.toast) return;

		navigate(`${location.pathname}${location.search}${location.hash}`, {
			replace: true,
			state: null,
		});
	}, [location.hash, location.pathname, location.search, location.state, navigate]);

	useEffect(() => {
		let isActive = true;
		setIsLoading(true);
		setErrorMessage('');

		getCategories()
			.then((items) => {
				if (isActive) setCategories(items);
			})
			.catch((error) => {
				if (isActive) {
					setErrorMessage(error.response?.data?.message || 'Gagal memuat daftar kategori.');
				}
			})
			.finally(() => {
				if (isActive) setIsLoading(false);
			});

		return () => {
			isActive = false;
		};
	}, [reloadKey]);

	const handleDelete = useCallback(async (category) => {
		if (!window.confirm(`Hapus kategori "${category.nama_kategori}"?`)) return;

		setToast(null);
		try {
			await deleteCategory(category.id_category);
			setCategories((current) =>
				current.filter((item) => item.id_category !== category.id_category),
			);
			setToast({
				type: 'success',
				title: 'Kategori dihapus',
				message: 'Kategori berhasil dihapus.',
			});
		} catch (error) {
			setToast({
				type: 'error',
				title: 'Kategori gagal dihapus',
				message: error.response?.data?.message || 'Silakan coba kembali.',
			});
		}
	}, []);

	const columns = useMemo(() => KelolaKategoriColumns(handleDelete), [handleDelete]);

	function retryLoadCategories() {
		setReloadKey((key) => key + 1);
	}

	return (
		<DashboardLayout>
			{/* Top Header */}
			<div className="flex flex-wrap items-center justify-between mb-6">
				<div className="mb-6 lg:mb-0">
					<h2 className="text-2xl font-bold text-[#0B3C65] tracking-tight">Kelola Kategori</h2>
					<p className="text-sm text-gray-500 mt-1">Pengelolaan kategori kasus di lingkungan kampus.</p>
				</div>
					<Link to="/dashboard/kategori/tambah" className="flex items-center px-4 py-3 bg-[#0B3C65] text-white rounded-xl text-sm font-medium hover:bg-[#0A2E4D] transition-colors">
						<Icon name="plus-lg" className="me-2" /> Tambah Kategori Baru
					</Link>
			</div>

			{errorMessage ? (
				<div className="rounded-xl border border-rose-100 bg-white p-5">
					<p className="text-sm text-rose-700" role="alert">{errorMessage}</p>
					<button type="button" onClick={retryLoadCategories} className="mt-3 text-sm font-semibold text-[#0B3C65] underline">
						Coba lagi
					</button>
				</div>
			) : isLoading ? (
				<p className="rounded-xl bg-white p-5 text-sm text-slate-600" role="status">
					Memuat kategori...
				</p>
			) : (
				<DataTable
					data={categories}
					columns={columns}
					pageSizeOptions={[5, 10, 25, 50, 100]}
					searchPlaceholder="Cari nama kategori"
					infoLabel="kategori"
					emptyMessage="Tidak ada kategori yang ditemukan."
				/>
			)}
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