export const MAX_CASE_LETTERS_PER_REPORT = 5;

export const CASE_LETTER_TYPES = [
	{
		value: 'surat_peringatan',
		label: 'Surat Peringatan',
		description: 'Pemberitahuan resmi mengenai pelanggaran beserta tindakan perbaikan yang diharapkan.',
		fields: [
			{ name: 'tingkat_peringatan', label: 'Tingkat Peringatan', type: 'select', required: true, options: ['Pertama', 'Kedua', 'Terakhir'] },
			{ name: 'tindakan_perbaikan', label: 'Tindakan yang Diharapkan', type: 'textarea', required: true },
		],
	},
	{
		value: 'surat_panggilan_klarifikasi',
		label: 'Surat Panggilan Klarifikasi',
		description: 'Permintaan keterangan dari pihak terkait pada jadwal dan lokasi klarifikasi yang ditentukan.',
		fields: [
			{ name: 'alasan_pemanggilan', label: 'Keperluan Klarifikasi', type: 'textarea', required: true },
			{ name: 'tanggal_agenda', label: 'Tanggal Klarifikasi', type: 'date', required: true },
			{ name: 'waktu_agenda', label: 'Waktu Klarifikasi', type: 'time', required: true },
			{ name: 'lokasi_agenda', label: 'Lokasi Klarifikasi', type: 'text', required: true },
		],
	},
	{
		value: 'surat_rujukan_konseling_rehab',
		label: 'Surat Rujukan Konseling / Rehabilitasi',
		description: 'Pengantar pihak terkait ke layanan konseling atau rehabilitasi untuk memperoleh pendampingan.',
		fields: [
			{ name: 'tujuan_rujukan', label: 'Tujuan Rujukan / Instansi', type: 'text', required: true },
			{ name: 'alamat_rujukan', label: 'Alamat Instansi Tujuan', type: 'textarea', required: true },
			{ name: 'catatan_rujukan', label: 'Catatan Rujukan', type: 'textarea', required: true },
		],
	},
	{
		value: 'surat_pemanggilan',
		label: 'Surat Pemanggilan',
		description: 'Panggilan resmi untuk hadir dalam proses tindak lanjut penanganan kasus.',
		fields: [
			{ name: 'alasan_pemanggilan', label: 'Keperluan Pemanggilan', type: 'textarea', required: true },
			{ name: 'tanggal_agenda', label: 'Tanggal Pemanggilan', type: 'date', required: true },
			{ name: 'waktu_agenda', label: 'Waktu Pemanggilan', type: 'time', required: true },
			{ name: 'lokasi_agenda', label: 'Lokasi Pemanggilan', type: 'text', required: true },
		],
	},
	{
		value: 'surat_berita_acara_pemeriksaan',
		label: 'Surat Berita Acara Pemeriksaan',
		description: 'Dokumen pencatatan pemeriksaan, termasuk waktu, tempat, dan uraian pemeriksaan.',
		fields: [
			{ name: 'tanggal_agenda', label: 'Tanggal Pemeriksaan', type: 'date', required: true },
			{ name: 'waktu_agenda', label: 'Waktu Pemeriksaan', type: 'time', required: true },
			{ name: 'lokasi_agenda', label: 'Lokasi Pemeriksaan', type: 'text', required: true },
			{ name: 'uraian_pemeriksaan', label: 'Uraian Pemeriksaan', type: 'textarea', required: true },
		],
	},
];

export const COMMON_LETTER_FIELDS = [
	{ name: 'pihak_terkait', label: 'Nama Pihak yang Dituju / Diperiksa', type: 'text', required: true },
	{ name: 'identitas_pihak', label: 'NIM / NIP / Identitas', type: 'text' },
	{ name: 'jabatan_pihak', label: 'Program Studi / Jabatan', type: 'text' },
	{ name: 'perihal', label: 'Perihal', type: 'text' },
	{ name: 'isi_surat', label: 'Isi Surat / Catatan', type: 'textarea', required: true },
	{ name: 'penandatangan', label: 'Nama Penandatangan', type: 'text', required: true },
	{ name: 'jabatan_penandatangan', label: 'Jabatan Penandatangan', type: 'text', required: true },
];

export function getCaseLetterType(value) {
	return CASE_LETTER_TYPES.find((type) => type.value === value) ?? CASE_LETTER_TYPES[0];
}

export function getCaseLetterFields(type) {
	return [...COMMON_LETTER_FIELDS, ...getCaseLetterType(type).fields];
}
