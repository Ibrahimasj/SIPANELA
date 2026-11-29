<?php

namespace Tests\Feature;

use App\Models\JenisLaporan;
use App\Models\Laporan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ReportApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_submit_a_report(): void
    {
        $this->postJson('/api/reports', [])
            ->assertUnauthorized();
    }

    public function test_authenticated_user_can_submit_a_report_with_private_evidence(): void
    {
        Storage::fake('local');

        $user = User::factory()->create(['role' => 'pelapor']);
        $jenis = JenisLaporan::query()->create([
            'nama_jenis' => 'Penyalahgunaan Narkotika',
            'deskripsi' => 'Laporan dugaan penyalahgunaan narkotika.',
        ]);

        $response = $this->actingAs($user, 'web')->post('/api/reports', [
            'category' => $jenis->nama_jenis,
            'description' => 'Terlihat aktivitas mencurigakan di area kampus.',
            'dateTime' => '2026-11-29T19:00',
            'zone' => 'Gedung GSG POLINELA',
            'specificLocation' => 'Sisi tangga dekat gerbang utama',
            'attachment' => UploadedFile::fake()->image('bukti.jpg'),
        ], ['Accept' => 'application/json']);

        $response->assertCreated()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.report.status', 'menunggu');

        $report = Laporan::query()->firstOrFail();
        $this->assertSame($user->getKey(), $report->id_user);
        $this->assertSame('Gedung GSG POLINELA', $report->nama_tempat);
        $this->assertSame('Sisi tangga dekat gerbang utama', $report->detail_tempat);
        $this->assertDatabaseHas('bukti_pendukung', [
            'id_laporan' => $report->id_laporan,
        ]);

        $evidencePath = $report->buktiPendukung()->value('file_path');
    }
}
