<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_a_pelapor_without_returning_a_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test Pelapor',
            'username' => 'test_pelapor',
            'email' => 'pelapor@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'superadmin',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.role', User::DEFAULT_ROLE)
            ->assertJsonMissingPath('access_token');

        $user = User::query()->where('email', 'pelapor@example.com')->firstOrFail();

        $this->assertSame(User::DEFAULT_ROLE, $user->role);
        $this->assertTrue(Hash::check('password123', $user->password));
    }

    public function test_superadmin_login_uses_a_session_cookie_and_logout_ends_the_session(): void
    {
        $user = User::factory()->create([
            'username' => 'test_superadmin',
            'email' => 'superadmin@example.com',
            'role' => 'superadmin',
        ]);

        $login = $this->withHeader('Origin', 'http://localhost:5173')->postJson('/api/login', [
            'username' => $user->username,
            'password' => 'password',
        ]);

        $login->assertOk()
            ->assertCookie(config('session.cookie'))
            ->assertJsonPath('user.id_users', $user->id_users)
            ->assertJsonPath('user.role', 'superadmin')
            ->assertJsonMissingPath('access_token');

        $this->assertTrue($login->getCookie(config('session.cookie'))->isHttpOnly());
        $this->assertAuthenticatedAs($user, 'web');

        $this->actingAs($user, 'web')
            ->withHeader('Origin', 'http://localhost:5173')
            ->postJson('/api/logout')
            ->assertOk();
        $this->assertGuest('web');
    }

    public function test_invalid_credentials_are_rejected(): void
    {
        $user = User::factory()->create();

        $this->withHeader('Origin', 'http://localhost:5173')->postJson('/api/login', [
            'username' => $user->email,
            'password' => 'wrong-password',
        ])->assertUnauthorized();
    }

    public function test_user_endpoint_requires_authentication(): void
    {
        $this->withHeader('Origin', 'http://localhost:5173')
            ->getJson('/api/user')
            ->assertUnauthorized();
    }
}
