import api from '../api/axiosConfig.js';
import { withMockDelay } from './mockUtils.js';

const USE_MOCK = true;

export const INITIAL_USERS = [
	{ id: 'USR-001', nama: 'Dr. Ahmad Fauzi', nip: '198204152010121003', jabatan: 'Admin', email: 'Dr.ahmad@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-002', nama: 'Rina Kartika, S.Kom.', nip: '198204152010121003', jabatan: 'Admin', email: 'rina.kartika@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-003', nama: 'Budi Santoso, M.Si.', nip: '198204152010121003', jabatan: 'Petugas', email: 'budi.santoso@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-004', nama: 'Hendra Wijaya', nip: '198204152010121003', jabatan: 'Superadmin', email: 'hendra.wijaya@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-005', nama: 'Siti Nurhaliza, M.T.', nip: '198204152010121003', jabatan: 'Petugas', email: 'siti.nurhaliza@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-006', nama: 'Dewi Anggraini, S.P.', nip: '198204152010121003', jabatan: 'Petugas', email: 'dewi.anggraini@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-007', nama: 'Rudi Hartono, S.Kom.', nip: '198204152010121003', jabatan: 'Admin', email: 'rudi.hartono@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-008', nama: 'Maya Putri, S.Psi.', nip: '198204152010121003', jabatan: 'Petugas', email: 'maya.putri@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-009', nama: 'Agus Setiawan', nip: '198204152010121003', jabatan: 'Petugas', email: 'agus.setiawan@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-010', nama: 'Lina Marlina, S.Sos.', nip: '198204152010121003', jabatan: 'Petugas', email: 'lina.marlina@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-011', nama: 'Dedi Kurniawan, S.T.', nip: '198204152010121003', jabatan: 'Petugas', email: 'dedi.kurniawan@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-012', nama: 'Fitri Handayani, S.E.', nip: '198204152010121003', jabatan: 'Petugas', email: 'fitri.handayani@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-013', nama: 'Andi Saputra, S.Kom.', nip: '198204152010121003', jabatan: 'Admin', email: 'andi.saputra@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-014', nama: 'Nur Aisyah, M.Pd.', nip: '198204152010121003', jabatan: 'Petugas', email: 'nur.aisyah@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-015', nama: 'Eko Prasetyo', nip: '198204152010121003', jabatan: 'Petugas', email: 'eko.prasetyo@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-016', nama: 'Yuni Lestari, S.P.', nip: '198204152010121003', jabatan: 'Petugas', email: 'yuni.lestari@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-017', nama: 'Fajar Ramadhan, S.T.', nip: '198204152010121003', jabatan: 'Petugas', email: 'fajar.ramadhan@polinela.ac.id', no_hp: '0812-7890-1234' },
	{ id: 'USR-018', nama: 'Ratna Puspita, S.Sos.', nip: '198204152010121003', jabatan: 'Petugas', email: 'ratna.puspita@polinela.ac.id', no_hp: '0812-7890-1234' },
];

export function getUsers() {
	return USE_MOCK
		? withMockDelay(INITIAL_USERS)
		: api.get('/users').then((response) => response.data);
}

export function getUserById(id) {
	return USE_MOCK
		? withMockDelay(INITIAL_USERS.find((user) => String(user.id) === String(id)))
		: api.get(`/users/${id}`).then((response) => response.data);
}

export const INITIAL_PROFILE = {
	nama: 'Admin, S.Kom., M.T.I.',
	nip: '19880412 201503 1 002',
	unit: 'Satgas Anti Narkoba - POLINELA',
	email: 'satgas.antinarkoba@polinela.ac.id',
	whatsapp: '+62 812-7890-1122',
	kontakDarurat: 'Posko Induk Keamanan (Ext. 1109)',
	deskripsi: 'Bertanggung jawab sebagai koordinator lapangan investigasi dugaan penyalahgunaan zat adiktif, pelaksanaan verifikasi lapangan, pendampingan saksi pelapor anonim, serta koordinasi rujukan.',
};

export function getProfile() {
	return USE_MOCK
		? withMockDelay(INITIAL_PROFILE)
		: api.get('/users/me').then((response) => response.data);
}

export function updateProfile(profile) {
	return USE_MOCK
		? withMockDelay(profile)
		: api.put('/users/me', profile).then((response) => response.data);
}
