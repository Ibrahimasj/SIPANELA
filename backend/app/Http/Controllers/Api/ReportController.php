<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BuktiPendukung;
use App\Models\JenisLaporan;
use App\Models\Laporan;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class ReportController extends Controller
{
    public function myLatestReport(Request $request): JsonResponse
    {
        $report = Laporan::query()
            ->where('id_user', $request->user()->getKey())
            ->with([
                'jenis:id_jenis,nama_jenis',
                'buktiPendukung:id_bukti,id_laporan',
            ])
            ->withCount('buktiPendukung')
            ->latest('tanggal_laporan')
            ->first();

        return response()->json([
            'report' => $report ? [
                'id_laporan' => $report->id_laporan,
                'kategori' => $report->jenis->nama_jenis,
                'deskripsi_kejadian' => $report->deskripsi_kejadian,
                'nama_tempat' => $report->nama_tempat,
                'detail_tempat' => $report->detail_tempat,
                'waktu_kejadian' => $report->waktu_kejadian,
                'status' => $report->status,
                'tanggal_laporan' => $report->tanggal_laporan,
                'bukti_pendukung_count' => $report->bukti_pendukung_count,
                'bukti_pendukung' => $report->buktiPendukung
                    ->map(fn (BuktiPendukung $evidence): array => [
                        'id_bukti' => $evidence->id_bukti,
                    ])
                    ->values(),
            ] : null,
        ]);
    }

    public function showEvidence(Request $request, int $evidence): StreamedResponse
    {
        $file = BuktiPendukung::query()
            ->whereKey($evidence)
            ->whereHas('laporan', fn (Builder $query) => $query
                ->where('id_user', $request->user()->getKey()))
            ->firstOrFail();

        $disk = Storage::disk('local');
        abort_unless($disk->exists($file->file_path), 404);

        return $disk->response($file->file_path, null, [
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['required', 'string', 'exists:jenis_laporan,nama_jenis'],
            'description' => ['required', 'string', 'max:2000'],
            'dateTime' => ['required', 'date'],
            'zone' => ['required', 'string', 'max:100'],
            'specificLocation' => ['required', 'string', 'min:10', 'max:150'],
            'attachment' => ['nullable', 'image', 'mimes:jpg,jpeg,png', 'max:10240'],
        ]);

        $jenis = JenisLaporan::query()
            ->where('nama_jenis', $validated['category'])
            ->firstOrFail();
        $userId = $request->user()->getKey();
        $storedPath = null;

        try {
            $report = DB::transaction(function () use ($request, $validated, $jenis, $userId, &$storedPath): Laporan {
                $report = Laporan::query()->create([
                    'id_user' => $userId,
                    'id_jenis' => $jenis->id_jenis,
                    'deskripsi_kejadian' => $validated['description'],
                    'nama_tempat' => $validated['zone'],
                    'detail_tempat' => $validated['specificLocation'],
                    'waktu_kejadian' => $validated['dateTime'],
                    'status' => 'menunggu',
                    'tanggal_laporan' => now(),
                ]);

                if ($request->hasFile('attachment')) {
                    $file = $request->file('attachment');
                    $storedPath = $file->storeAs(
                        'reports/evidence',
                        Str::uuid().'.'.$file->extension(),
                        'local',
                    );

                    if (!$storedPath) {
                        throw new RuntimeException('Lampiran laporan gagal disimpan.');
                    }

                    BuktiPendukung::query()->create([
                        'id_laporan' => $report->id_laporan,
                        'file_path' => $storedPath,
                        'tanggal_upload' => now(),
                    ]);
                }

                return $report;
            });
        } catch (Throwable $exception) {
            if ($storedPath) {
                Storage::disk('local')->delete($storedPath);
            }

            throw $exception;
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Laporan berhasil dikirim.',
            'report' => [
                'id_laporan' => $report->id_laporan,
                'status' => $report->status,
                'tanggal_laporan' => $report->tanggal_laporan,
            ],
        ], 201);
    }
}
