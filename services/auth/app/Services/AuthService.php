<?php

namespace App\Services;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class AuthService
{
    public function __construct(private readonly EventPublisher $events) {}

    public function register(array $data): array
    {
        $user = User::create([
            'nom'          => $data['nom'],
            'prenom'       => $data['prenom'],
            'email'        => $data['email'],
            'password'     => $data['password'],
            'role'         => $data['role'] ?? 'patient',
            'pharmacie_id' => $data['pharmacie_id'] ?? null,
        ]);

        $this->events->publish('utilisateur.cree', [
            'id'           => $user->id,
            'email'        => $user->email,
            'role'         => $user->role,
            'pharmacie_id' => $user->pharmacie_id,
        ]);

        $accessToken = JWTAuth::fromUser($user);

        return [
            'utilisateur'   => $user,
            'access_token'  => $accessToken,
            'refresh_token' => $this->createRefreshToken($user->id),
            'token_type'    => 'bearer',
            'expires_in'    => config('jwt.ttl') * 60,
        ];
    }

    public function login(array $credentials): array
    {
        $token = auth('api')->attempt([
            'email'    => $credentials['email'],
            'password' => $credentials['password'],
        ]);

        if (! $token) {
            throw ValidationException::withMessages([
                'email' => ['Email ou mot de passe incorrect.'],
            ]);
        }

        $user = auth('api')->user();

        if (! $user->actif) {
            auth('api')->logout();
            throw ValidationException::withMessages([
                'email' => ['Ce compte est désactivé.'],
            ]);
        }

        return [
            'access_token'  => $token,
            'refresh_token' => $this->createRefreshToken($user->id),
            'token_type'    => 'bearer',
            'expires_in'    => config('jwt.ttl') * 60,
            'utilisateur'   => $user,
        ];
    }

    public function logout(): void
    {
        auth('api')->logout();
    }

    public function refresh(string $refreshToken): array
    {
        if (empty($refreshToken)) {
            throw ValidationException::withMessages([
                'refresh_token' => ['Le token de rafraîchissement est requis.'],
            ]);
        }

        $hash   = hash('sha256', $refreshToken);
        $record = DB::table('refresh_tokens')
            ->where('token', $hash)
            ->whereNull('revoked_at')
            ->where('expires_at', '>', now())
            ->first();

        if (! $record) {
            throw ValidationException::withMessages([
                'refresh_token' => ['Token de rafraîchissement invalide ou expiré.'],
            ]);
        }

        // Rotation : révocation de l'ancien token
        DB::table('refresh_tokens')
            ->where('id', $record->id)
            ->update(['revoked_at' => now(), 'updated_at' => now()]);

        $user        = User::findOrFail($record->user_id);
        $accessToken = JWTAuth::fromUser($user);

        return [
            'access_token'  => $accessToken,
            'refresh_token' => $this->createRefreshToken($user->id),
            'token_type'    => 'bearer',
            'expires_in'    => config('jwt.ttl') * 60,
        ];
    }

    private function createRefreshToken(int $userId): string
    {
        $raw = bin2hex(random_bytes(40)); // 80 caractères hex

        DB::table('refresh_tokens')->insert([
            'user_id'    => $userId,
            'token'      => hash('sha256', $raw),
            'expires_at' => Carbon::now()->addDays(30),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return $raw;
    }
}
