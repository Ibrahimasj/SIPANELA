<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:75'],
            'jabatan' => ['nullable', 'string', 'max:25'],
            'username' => ['required', 'string', 'max:30', 'alpha_dash', 'unique:users,username'],
            'email' => ['required', 'string', 'email', 'max:75', 'unique:users,email'],
            'no_hp' => ['required', 'string', 'regex:/^[0-9]+$/', 'min:9', 'max:13'],
            'password' => ['required', 'string', 'min:8', 'max:255'],
        ], [
            'required' => ':attribute wajib diisi.',
            'string' => ':attribute harus berupa teks.',
            'email' => 'Format :attribute tidak valid.',
            'alpha_dash' => ':attribute hanya boleh berisi huruf, angka, tanda hubung (-), dan garis bawah (_).',
            'unique' => ':attribute sudah terdaftar, silakan gunakan yang lain.',
            'regex' => ':attribute hanya boleh berisi angka.',
            'min.string' => ':attribute minimal :min karakter.',
            'max.string' => ':attribute maksimal :max karakter.',
        ], [
            'name' => 'Nama lengkap',
            'jabatan' => 'Jabatan',
            'username' => 'NPM',
            'email' => 'Email',
            'no_hp' => 'Nomor HP',
            'password' => 'Password',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'jabatan' => $validated['jabatan'] ?? 'mahasiswa',
            'username' => $validated['username'],
            'email' => $validated['email'],
            'no_hp' => $validated['no_hp'] ?? null,
            'password' => $validated['password'],
        ]);

        $user->role = User::DEFAULT_ROLE;
        $user->save();

        return ApiResponse::success(
            ['user' => $this->userData($user)],
            'Anda telah berhasil daftar.',
            201,
        );
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'username' => ['required', 'string', 'max:75'],
            'password' => ['required', 'string', 'max:255'],
        ]);

        $user = User::query()
            ->where('email', $validated['username'])
            ->orWhere('username', $validated['username'])
            ->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return ApiResponse::error('Username dan password tidak sesuai.', null, 401);
        }

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return ApiResponse::success(
            ['user' => $this->userData($user)],
            'Anda telah berhasil login.',
        );
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return ApiResponse::success(null, 'Logout berhasil.');
    }

    public function user(Request $request): JsonResponse
    {
        return ApiResponse::success(
            ['user' => $this->userData($request->user())],
            'Data pengguna berhasil diambil.',
        );
    }

    public function changePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed'],
        ], [
            'current_password.required' => 'Password lama wajib diisi.',
            'password.required' => 'Password baru wajib diisi.',
            'password.min' => 'Password baru minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password baru tidak sama.',
        ]);

        $user = $request->user();

        if (!Hash::check($validated['current_password'], $user->password)) {
            return ApiResponse::error('Password lama tidak sesuai.', null, 422);
        }

        if (Hash::check($validated['password'], $user->password)) {
            return ApiResponse::error('Password baru harus berbeda dari password lama.', null, 422);
        }

        $user->password = $validated['password'];
        $user->save();

        return ApiResponse::success(
            null,
            'Password akun Anda telah diperbarui.',
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function userData(User $user): array
    {
        return $user->only([
            'id_users',
            'name',
            'jabatan',
            'username',
            'email',
            'no_hp',
            'role',
            'created_at',
        ]);
    }
}
