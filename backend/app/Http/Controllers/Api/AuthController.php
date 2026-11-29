<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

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

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'Anda telah berhasil daftar.',
            'user' => $this->userData($user),
            'access_token' => $token,
            'token_type' => 'Bearer',
        ], 201);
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
            return response()->json([
                'message' => 'Username dan password tidak sesuai.',
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'Anda telah berhasil login.',
            'user' => $this->userData($user),
            'access_token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->userData($request->user()),
        ]);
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
