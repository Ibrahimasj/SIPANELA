<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_a_pelapor_and_returns_a_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test Pelapor',
            'username' => 'test_pelapor',
            'email' => 'pelapor@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'admin',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.role', User::DEFAULT_ROLE)
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonStructure(['access_token']);

        $user = User::query()->where('email', 'pelapor@example.com')->firstOrFail();

        $this->assertSame(User::DEFAULT_ROLE, $user->role);
        $this->assertTrue(Hash::check('password123', $user->password));
    }

    public function test_login_accepts_email_or_username_and_logout_revokes_the_token(): void
    {
        $user = User::factory()->create([
            'username' => 'test_pelapor',
            'email' => 'pelapor@example.com',
        ]);

        $login = $this->postJson('/api/login', [
            'login' => $user->username,
            'password' => 'password',
        ]);

        $login->assertOk()->assertJsonStructure(['access_token']);
        $token = $login->json('access_token');

        $this->withToken($token)->getJson('/api/user')->assertOk();
        $this->withToken($token)->postJson('/api/logout')->assertOk();
        $this->withToken($token)->getJson('/api/user')->assertUnauthorized();
    }

    public function test_invalid_credentials_are_rejected(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/login', [
            'login' => $user->email,
            'password' => 'wrong-password',
        ])->assertUnauthorized();
    }
}
