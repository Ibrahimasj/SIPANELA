<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BeritaAcaraSidak;
use App\Models\SuratKasus;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class SuratKasusController extends Controller
{
    private const MAX_LETTERS_PER_INSPECTION = 6;

    private const TYPES = [
        'surat_peringatan',
        'surat_panggilan_klarifikasi',
        'surat_rujukan_konseling_rehab',
        'surat_pemanggilan',
        'surat_berita_acara_pemeriksaan',
        'surat_pernyataan_wajib_lapor',
    ];

    private const REQUIRED_FIELDS = [
        'surat_peringatan' => ['pihak_terkait', 'tingkat_peringatan', 'tindakan_perbaikan', 'isi_surat'],
        'surat_panggilan_klarifikasi' => ['pihak_terkait', 'alasan_pemanggilan', 'tanggal_agenda', 'waktu_agenda', 'lokasi_agenda', 'isi_surat', 'penandatangan', 'jabatan_penandatangan'],
        'surat_rujukan_konseling_rehab' => ['pihak_terkait', 'tujuan_rujukan', 'alamat_rujukan', 'catatan_rujukan', 'isi_surat', 'penandatangan', 'jabatan_penandatangan'],
        'surat_pemanggilan' => ['pihak_terkait', 'alasan_pemanggilan', 'tanggal_agenda', 'waktu_agenda', 'lokasi_agenda', 'isi_surat', 'penandatangan', 'jabatan_penandatangan'],
        'surat_berita_acara_pemeriksaan' => ['nomor_surat', 'nama_mahasiswa', 'npm_prodi', 'kategori_temuan', 'waktu_tempat_kejadian', 'keterangan_singkat', 'pernyataan'],
        'surat_pernyataan_wajib_lapor' => ['nama_mahasiswa', 'npm_prodi', 'hari_wajib_lapor', 'waktu_wajib_lapor'],
    ];

    public function index(Request $request): JsonResponse
    {
        $query = $this->visibleLettersQuery($request);
        $filters = $request->validate([
            'id_berita_acara' => ['sometimes', 'required', 'integer', Rule::exists('berita_acara_sidak', 'id_berita_acara')],
        ]);
        if (isset($filters['id_berita_acara'])) {
            $inspectionId = (int) $filters['id_berita_acara'];
            $this->findVisibleInspection($request, $inspectionId);
            $query->where('id_berita_acara', $inspectionId);
        }

        $letters = $query
            ->with([
                'beritaAcara:id_berita_acara,id_laporan,id_pembuat,lokasi_sidak',
                'beritaAcara.laporan:id_laporan,id_jenis,id_user,id_petugas,nama_tempat,detail_tempat',
                'beritaAcara.laporan.jenis:id_jenis,nama_jenis',
                'pembuat:id_users,name,username',
            ])
            ->latest('tanggal_surat')
            ->latest('id_surat')
            ->get();

        return ApiResponse::success([
            'surat' => $letters->map(fn (SuratKasus $letter): array => $this->payload($letter)),
        ], 'Arsip surat kasus berhasil diambil.');
    }

    public function show(Request $request, int $letter): JsonResponse
    {
        $letter = $this->visibleLettersQuery($request)
            ->with([
                'beritaAcara:id_berita_acara,id_laporan,id_pembuat,lokasi_sidak',
                'beritaAcara.laporan:id_laporan,id_jenis,id_user,id_petugas,nama_tempat,detail_tempat',
                'beritaAcara.laporan.jenis:id_jenis,nama_jenis',
                'pembuat:id_users,name,username',
            ])
            ->findOrFail($letter);

        return ApiResponse::success([
            'surat' => $this->payload($letter),
        ], 'Detail surat kasus berhasil diambil.');
    }

    public function store(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);
        $validated = $this->validatedInput($request);

        $letter = DB::transaction(function () use ($request, $validated): SuratKasus {
            $inspection = $this->findVisibleInspection($request, (int) $validated['id_berita_acara'], true);
            $existingLetters = SuratKasus::query()
                ->where('id_berita_acara', $inspection->id_berita_acara)
                ->get(['jenis_surat']);

            if ($existingLetters->count() >= self::MAX_LETTERS_PER_INSPECTION) {
                throw ValidationException::withMessages([
                    'id_berita_acara' => ['Berita acara ini sudah memiliki maksimal 6 surat. Edit surat yang ada melalui arsip.'],
                ]);
            }

            if ($existingLetters->contains('jenis_surat', $validated['jenis_surat'])) {
                throw ValidationException::withMessages([
                    'jenis_surat' => ['Jenis surat ini sudah diterbitkan untuk berita acara tersebut. Silakan edit dari arsip.'],
                ]);
            }

            $letter = SuratKasus::query()->create([
                'id_berita_acara' => $inspection->id_berita_acara,
                'id_pembuat' => $request->user()->getKey(),
                'jenis_surat' => $validated['jenis_surat'],
                'nomor_surat' => $validated['jenis_surat'] === 'surat_berita_acara_pemeriksaan'
                    ? $validated['data_surat']['nomor_surat']
                    : 'DRAF-'.Str::uuid(),
                'tanggal_surat' => $validated['tanggal_surat'],
                'data_surat' => $validated['data_surat'],
            ]);

            if ($validated['jenis_surat'] !== 'surat_berita_acara_pemeriksaan') {
                $letter->update([
                    'nomor_surat' => $this->generatedNumber($letter),
                ]);
            }

            return $letter->load([
                'beritaAcara:id_berita_acara,id_laporan,id_pembuat,lokasi_sidak',
                'beritaAcara.laporan:id_laporan,id_jenis,id_user,id_petugas,nama_tempat,detail_tempat',
                'beritaAcara.laporan.jenis:id_jenis,nama_jenis',
                'pembuat:id_users,name,username',
            ]);
        });

        return ApiResponse::success([
            'surat' => $this->payload($letter),
        ], 'Surat kasus berhasil diterbitkan.', 201);
    }

    public function update(Request $request, int $letter): JsonResponse
    {
        $letter = $this->visibleLettersQuery($request)->findOrFail($letter);
        $validated = $this->validatedInput($request, true, $letter->id_surat);

        DB::transaction(function () use ($request, $letter, $validated): void {
            $this->findVisibleInspection($request, $letter->id_berita_acara, true);
            $duplicateType = SuratKasus::query()
                ->where('id_berita_acara', $letter->id_berita_acara)
                ->where('jenis_surat', $validated['jenis_surat'])
                ->where('id_surat', '<>', $letter->id_surat)
                ->exists();

            if ($duplicateType) {
                throw ValidationException::withMessages([
                    'jenis_surat' => ['Jenis surat tersebut sudah digunakan untuk berita acara ini. Pilih jenis lain.'],
                ]);
            }

            $previousType = $letter->jenis_surat;
            $previousDate = $letter->tanggal_surat->format('Y-m-d');
            $letter->fill([
                'jenis_surat' => $validated['jenis_surat'],
                'tanggal_surat' => $validated['tanggal_surat'],
                'data_surat' => $validated['data_surat'],
            ])->save();

            if ($letter->jenis_surat === 'surat_berita_acara_pemeriksaan') {
                $letter->update(['nomor_surat' => $validated['data_surat']['nomor_surat']]);
            } elseif ($previousType !== $letter->jenis_surat || $previousDate !== $letter->tanggal_surat->format('Y-m-d')) {
                $letter->update(['nomor_surat' => $this->generatedNumber($letter)]);
            }
        });

        $letter->load([
            'beritaAcara:id_berita_acara,id_laporan,id_pembuat,lokasi_sidak',
            'beritaAcara.laporan:id_laporan,id_jenis,id_user,id_petugas,nama_tempat,detail_tempat',
            'beritaAcara.laporan.jenis:id_jenis,nama_jenis',
            'pembuat:id_users,name,username',
        ]);

        return ApiResponse::success([
            'surat' => $this->payload($letter),
        ], 'Surat kasus berhasil diperbarui.');
    }

    public function destroy(Request $request, int $letter): JsonResponse
    {
        $letter = $this->visibleLettersQuery($request)->findOrFail($letter);
        $letter->delete();

        return ApiResponse::success(null, 'Surat kasus berhasil dihapus.');
    }

    private function validatedInput(Request $request, bool $isUpdate = false, ?int $letterId = null): array
    {
        $rules = [
            'jenis_surat' => ['required', Rule::in(self::TYPES)],
            'tanggal_surat' => ['required', 'date_format:Y-m-d'],
            'data_surat' => ['required', 'array', 'max:30'],
            'data_surat.*' => ['nullable', 'string', 'max:5000'],
        ];

        if (! $isUpdate) {
            $rules['id_berita_acara'] = ['required', 'integer', Rule::exists('berita_acara_sidak', 'id_berita_acara')];
        }

        $validated = $request->validate($rules);
        $type = $validated['jenis_surat'];
        $numberUniqueRule = Rule::unique('surat_kasus', 'nomor_surat');
        if ($letterId !== null) {
            $numberUniqueRule->ignore($letterId, 'id_surat');
        }

        $fieldRules = [];
        foreach (self::REQUIRED_FIELDS[$type] as $field) {
            $fieldRules["data_surat.{$field}"] = match ($field) {
                'tanggal_agenda' => ['required', 'date_format:Y-m-d'],
                'waktu_agenda' => ['required', 'date_format:H:i'],
                'waktu_wajib_lapor' => ['required', 'date_format:H:i'],
                'kategori_temuan' => ['required', Rule::in(['Ringan', 'Sedang', 'Berat'])],
                'nomor_surat' => [
                    'required',
                    'string',
                    'max:60',
                    $numberUniqueRule,
                ],
                default => ['required', 'string', 'max:5000'],
            };
        }
        if ($type === 'surat_berita_acara_pemeriksaan') {
            $fieldRules['data_surat.barang_bukti'] = ['nullable', 'string', 'max:5000'];
        }

        $request->validate($fieldRules);

        return $validated;
    }

    private function findVisibleInspection(Request $request, int $inspectionId, bool $lockForUpdate = false): BeritaAcaraSidak
    {
        $query = BeritaAcaraSidak::query()->whereKey($inspectionId);
        if ($request->user()->role === 'petugas') {
            $query->where('id_pembuat', $request->user()->getKey());
        }
        if ($lockForUpdate) {
            $query->lockForUpdate();
        }

        return $query->firstOrFail();
    }

    private function authorizeStaff(Request $request): void
    {
        abort_unless(in_array($request->user()->role, ['superadmin', 'petugas'], true), 403);
    }

    private function visibleLettersQuery(Request $request): Builder
    {
        $this->authorizeStaff($request);
        $query = SuratKasus::query();

        if ($request->user()->role === 'petugas') {
            $query->whereHas('beritaAcara', fn (Builder $inspectionQuery) => $inspectionQuery
                ->where('id_pembuat', $request->user()->getKey()));
        }

        return $query;
    }

    private function generatedNumber(SuratKasus $letter): string
    {
        $type = match ($letter->jenis_surat) {
            'surat_peringatan' => 'SP',
            'surat_panggilan_klarifikasi' => 'PK',
            'surat_rujukan_konseling_rehab' => 'RK',
            'surat_pemanggilan' => 'PM',
            'surat_berita_acara_pemeriksaan' => 'BAP',
            'surat_pernyataan_wajib_lapor' => 'WL',
        };

        return sprintf(
            'SPN/%s/%s/%04d',
            $type,
            $letter->tanggal_surat->format('Y'),
            $letter->id_surat,
        );
    }

    private function payload(SuratKasus $letter): array
    {
        return [
            'id_surat' => $letter->id_surat,
            'id_berita_acara' => $letter->id_berita_acara,
            'idTiket' => $letter->beritaAcara?->id_laporan
                ? 'SPN-'.str_pad((string) $letter->beritaAcara->id_laporan, 6, '0', STR_PAD_LEFT)
                : null,
            'jenis_surat' => $letter->jenis_surat,
            'nomor_surat' => $letter->nomor_surat,
            'tanggal_surat' => $letter->tanggal_surat->format('Y-m-d'),
            'data_surat' => $letter->data_surat,
            'berita_acara' => $letter->beritaAcara ? [
                'lokasi' => $letter->beritaAcara->lokasi_sidak,
                'tingkat_pelanggaran' => $letter->beritaAcara->tingkat_pelanggaran,
            ] : null,
            'laporan' => $letter->beritaAcara?->laporan ? [
                'lokasi' => trim($letter->beritaAcara->laporan->nama_tempat.' '.$letter->beritaAcara->laporan->detail_tempat),
                'kategori' => $letter->beritaAcara->laporan->jenis?->nama_jenis,
            ] : null,
            'pembuat' => $letter->pembuat?->name ?: $letter->pembuat?->username,
            'created_at' => $letter->created_at?->toIso8601String(),
            'updated_at' => $letter->updated_at?->toIso8601String(),
        ];
    }
}
