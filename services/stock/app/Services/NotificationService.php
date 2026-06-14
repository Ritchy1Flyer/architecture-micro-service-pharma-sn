<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    private string $smtpHost;
    private int $smtpPort;
    private ?string $twilioSid;
    private ?string $twilioToken;
    private ?string $twilioFrom;

    public function __construct()
    {
        $this->smtpHost = env('SMTP_HOST', 'localhost');
        $this->smtpPort = (int) env('SMTP_PORT', 1025);
        $this->twilioSid = env('TWILIO_SID');
        $this->twilioToken = env('TWILIO_TOKEN');
        $this->twilioFrom = env('TWILIO_FROM');
    }

    /**
     * Vérifie les alertes et envoie notifications pour un changement de stock.
     */
    public function checkAndNotify(int $pharmacieId, int $medicamentId, int $quantite): void
    {
        if ($quantite <= 0) {
            return; // Pas de notification si rupture
        }

        // TODO: Récupérer les alertes depuis une table `alertes` en base
        // Pour MVP : log uniquement
        Log::info("[Notifications] Stock disponible", [
            'pharmacie_id' => $pharmacieId,
            'medicament_id' => $medicamentId,
            'quantite' => $quantite,
        ]);

        // Exemple notification email (simulé)
        $this->sendEmail(
            to: 'patient@example.com',
            subject: 'Médicament disponible',
            body: "Le médicament #{$medicamentId} est disponible à la pharmacie #{$pharmacieId} (quantité: {$quantite})."
        );

        // Exemple SMS si Twilio configuré
        if ($this->twilioSid && $this->twilioToken) {
            $this->sendSms(
                to: '+221XXXXXXXXX',
                message: "PharmaSN: médicament #{$medicamentId} dispo pharmacie #{$pharmacieId}"
            );
        }
    }

    /**
     * Envoie un email via SMTP.
     */
    private function sendEmail(string $to, string $subject, string $body): void
    {
        try {
            // Simulé avec socket SMTP basique pour MVP
            Log::info("[Email] Envoyé à {$to}: {$subject}");

            // Production : utiliser package comme symfony/mailer
            // Mail::to($to)->send(new StockAlert($subject, $body));
        } catch (\Exception $e) {
            Log::error("[Email] Erreur: " . $e->getMessage());
        }
    }

    /**
     * Envoie un SMS via Twilio API.
     */
    private function sendSms(string $to, string $message): void
    {
        try {
            $response = Http::withBasicAuth($this->twilioSid, $this->twilioToken)
                ->asForm()
                ->post("https://api.twilio.com/2010-04-01/Accounts/{$this->twilioSid}/Messages.json", [
                    'From' => $this->twilioFrom,
                    'To' => $to,
                    'Body' => $message,
                ]);

            if ($response->successful()) {
                Log::info("[SMS] Envoyé à {$to}");
            } else {
                Log::error("[SMS] Erreur: " . $response->body());
            }
        } catch (\Exception $e) {
            Log::error("[SMS] Erreur: " . $e->getMessage());
        }
    }
}
