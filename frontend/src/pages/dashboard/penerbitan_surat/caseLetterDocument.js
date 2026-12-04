import { getCaseLetterFields, getCaseLetterType } from './caseLetterConfig.js';

function escapeHtml(value) {
	return String(value ?? '-').replace(/[&<>"']/g, (character) => ({
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#39;',
	})[character]);
}

function formatDate(value) {
	if (!value) return '-';
	const date = new Date(`${value}T00:00:00`);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(date);
}

export function printCaseLetter(letter) {
	const documentWindow = window.open('', '_blank');
	if (!documentWindow) return false;

	const type = getCaseLetterType(letter.jenis_surat);
	const details = getCaseLetterFields(letter.jenis_surat)
		.filter((field) => field.name !== 'isi_surat' && letter.data_surat?.[field.name])
		.map((field) => [field.label, letter.data_surat?.[field.name]]);
	const body = escapeHtml(letter.data_surat?.isi_surat).replace(/\r?\n/g, '<br>');
	const bodyLabel = getCaseLetterFields(letter.jenis_surat).find((field) => field.name === 'isi_surat')?.label;
	const documentTitle = `${type.label} ${letter.nomor_surat}`;

	documentWindow.document.write(`<!doctype html>
		<html lang="id">
			<head>
				<meta charset="utf-8">
				<title>${escapeHtml(documentTitle)}</title>
				<style>
					*{box-sizing:border-box}
					body{font-family:Arial,sans-serif;color:#1e293b;margin:0;padding:24mm;line-height:1.6}
					header{text-align:center;border-bottom:3px double #0B3C65;padding-bottom:16px;margin-bottom:26px}
					header h1{color:#0B3C65;font-size:19px;margin:0}
					header p{margin:4px 0 0;font-size:12px}
					h2{text-align:center;font-size:16px;text-transform:uppercase;margin:0 0 4px}
					.number{text-align:center;margin:0 0 24px;font-size:13px}
					table{width:100%;border-collapse:collapse;margin:18px 0}
					td{padding:7px 9px;vertical-align:top}
					td:first-child{width:32%;font-weight:bold;color:#475569}
					.content{white-space:normal;margin-top:22px}
					.signature{margin:42px 0 0 auto;width:42%;text-align:center}
					.signature .space{height:74px}
					@page{size:A4;margin:0}
					@media print{body{padding:24mm}}
				</style>
			</head>
			<body>
				<header><h1>SIPANELA</h1><p>Sistem Informasi Pelaporan POLINELA</p></header>
				<h2>${escapeHtml(type.label)}</h2>
				<p class="number">Nomor: ${escapeHtml(letter.nomor_surat)}</p>
				<p>Lampung, ${escapeHtml(formatDate(letter.tanggal_surat))}</p>
				<table>
					<tr><td>Nomor Tiket Laporan</td><td>${escapeHtml(letter.idTiket)}</td></tr>
					<tr><td>Lokasi Kasus</td><td>${escapeHtml(letter.laporan?.lokasi)}</td></tr>
					<tr><td>Kategori Kasus</td><td>${escapeHtml(letter.laporan?.kategori)}</td></tr>
					${details.map(([label, value]) => `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`).join('')}
				</table>
				<div class="content"><p><strong>${escapeHtml(bodyLabel)}</strong></p>${body}</div>
				<div class="signature">
					<p>${escapeHtml(letter.data_surat?.jabatan_penandatangan)}</p>
					<div class="space"></div>
					<p><strong><u>${escapeHtml(letter.data_surat?.penandatangan)}</u></strong></p>
				</div>
				<script>window.onload=()=>window.print()</script>
			</body>
		</html>`);
	documentWindow.document.close();
	return true;
}
