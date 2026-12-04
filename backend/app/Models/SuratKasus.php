<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SuratKasus extends Model
{
    protected $table = 'surat_kasus';

    protected $primaryKey = 'id_surat';

    protected $fillable = [
        'id_laporan',
        'id_pembuat',
        'jenis_surat',
        'nomor_surat',
        'tanggal_surat',
        'data_surat',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_surat' => 'date:Y-m-d',
            'data_surat' => 'array',
        ];
    }

    public function laporan(): BelongsTo
    {
        return $this->belongsTo(Laporan::class, 'id_laporan', 'id_laporan');
    }

    public function pembuat(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pembuat', 'id_users');
    }
}
