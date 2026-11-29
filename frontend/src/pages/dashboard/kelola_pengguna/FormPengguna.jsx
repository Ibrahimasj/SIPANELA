import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DashboardLayout from '../../../components/common/DashboardLayout';
import Toast from '../../../components/common/Toast.jsx';
import { getUsers, INITIAL_USERS } from '../../../services/userService.js';

export default function FormPengguna() {
	const { id } = useParams();
	const [users, setUsers] = useState(INITIAL_USERS);
	const selectedUser = users.find((user) => String(user.id) === id);
	const [toast, setToast] = useState(null);

	useEffect(() => {
		getUsers()
			.then(setUsers)
			.catch((error) => console.error('Gagal memuat daftar pengguna.', error));
	}, []);

	function handleSubmit(event) {
		event.preventDefault();
		setToast({
			type: 'error',
			title: 'Pengguna belum tersimpan',
			message: 'Penyimpanan perubahan pengguna belum terhubung.',
		});
	}

	if (!selectedUser) {
		return (
			<DashboardLayout>
				<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
					<h2 className="text-xl font-bold text-[#0B3C65]">Pengguna tidak ditemukan</h2>
					<Link to="/dashboard/pengguna" className="mt-4 inline-block text-sm font-medium text-sky-700 hover:underline">
						Kembali ke Kelola Pengguna
					</Link>
				</div>
			</DashboardLayout>
		);
	}

	return (
		<DashboardLayout>
			<div className="max-w-full">
				<div className="mb-5 flex flex-wrap items-start justify-between gap-3">
					<div>
						<h2 className="text-2xl font-bold tracking-tight text-[#0B3C65]">Edit Pengguna</h2>
						<p className="mt-1 text-sm text-gray-500">
							Perbarui data nama, NIP, jabatan, email, no HP, dan password pengguna.
						</p>
					</div>
				</div>

				<form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

					<div className="grid gap-x-3 gap-y-3 sm:grid-cols-2">
						<label htmlFor="nama-pengguna" className="text-xs font-semibold text-slate-700">
							Nama
							<input
								id="nama-pengguna"
								name="nama"
								type="text"
								required
								defaultValue={selectedUser.nama}
								className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
							/>
						</label>
						<label htmlFor="nip-pengguna" className="text-xs font-semibold text-slate-700">
							NIP
							<input
								id="nip-pengguna"
								name="nip"
								type="text"
								defaultValue={selectedUser.nip ?? ''}
								className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
							/>
						</label>
						<label htmlFor="jabatan-pengguna" className="text-xs font-semibold text-slate-700">
							Jabatan
							<select
								id="jabatan-pengguna"
								name="jabatan"
								required
								defaultValue={selectedUser.jabatan}
								className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
							>
								{['Admin', 'Petugas'].map((jabatan) => (
									<option key={jabatan} value={jabatan}>{jabatan}</option>
								))}
							</select>
						</label>
						<label htmlFor="email-pengguna" className="text-xs font-semibold text-slate-700">
							Email
							<input
								id="email-pengguna"
								name="email"
								type="email"
								required
								defaultValue={selectedUser.email}
								className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
							/>
						</label>
						<label htmlFor="no-hp-pengguna" className="text-xs font-semibold text-slate-700">
							No HP
							<input
								id="no-hp-pengguna"
								name="no_hp"
								type="tel"
								defaultValue={selectedUser.no_hp ?? ''}
								className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
							/>
						</label>
						<label htmlFor="password-pengguna" className="text-xs font-semibold text-slate-700">
							Password
							<input
								id="password-pengguna"
								name="password"
								type="password"
								autoComplete="new-password"
								placeholder="Kosongkan jika tidak diubah"
								className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
							/>
						</label>
					</div>

					<div className="mt-4 flex flex-col-reverse justify-end gap-2 border-t border-slate-200 pt-3 sm:flex-row">
						<Link
							to="/dashboard/pengguna"
							className="rounded-lg border border-slate-200 px-5 py-3	 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
						>
							Batal
						</Link>
						<button
							type="submit"
							className="rounded-lg bg-[#0B3C65] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0A2E4D]"
						>
							Simpan Perubahan
						</button>
					</div>
				</form>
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
