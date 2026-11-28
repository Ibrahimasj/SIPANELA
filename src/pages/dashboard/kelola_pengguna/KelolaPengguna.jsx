import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../../components/common/DashboardLayout';
import DataTable from '../../../components/common/DataTable';
import KelolaPenggunaColumns from './KelolaPenggunaColumns';
import { getUsers, INITIAL_USERS } from '../../../services/userService.js';

export default function KelolaPengguna() {
	const [users, setUsers] = useState(INITIAL_USERS);
	const columns = useMemo(() => KelolaPenggunaColumns(), []);

	useEffect(() => {
		getUsers()
			.then(setUsers)
			.catch((error) => console.error('Gagal memuat daftar pengguna.', error));
	}, []);

	return (
		<DashboardLayout>
			<div className="mb-6">
				<h2 className="text-2xl font-bold tracking-tight text-[#0B3C65]">Kelola Pengguna</h2>
				<p className="mt-1 text-sm text-gray-500">Manajemen akun admin, satgas, dan pengguna sistem.</p>
			</div>

			<DataTable
				data={users}
				columns={columns}
				pageSizeOptions={[5, 10, 25, 50, 100]}
				searchPlaceholder="Cari nama atau id pengguna"
				infoLabel="pengguna terdaftar"
				emptyMessage="Tidak ada pengguna yang ditemukan."
			/>
		</DashboardLayout>
	);
}
