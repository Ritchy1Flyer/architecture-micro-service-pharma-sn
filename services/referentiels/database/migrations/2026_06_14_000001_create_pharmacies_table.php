<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pharmacies', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 200);
            $table->text('adresse');
            $table->string('telephone', 20)->nullable();
            $table->string('email', 255)->nullable();
            $table->json('horaires')->nullable(); // { "lundi": "8h-20h", ... }
            $table->enum('statut_verification', ['en_attente', 'verifie', 'refuse'])->default('en_attente');
            // user_id : référence vers le service auth (pas de FK réelle)
            $table->unsignedBigInteger('user_id')->nullable();
            $table->boolean('actif')->default(true);
            $table->timestamps();
        });

        // Colonne géométrie PostGIS (point avec SRID 4326 = WGS84)
        DB::statement('ALTER TABLE pharmacies ADD COLUMN point GEOMETRY(POINT, 4326)');

        // Index spatial pour les requêtes de proximité
        DB::statement('CREATE INDEX pharmacies_point_idx ON pharmacies USING GIST (point)');
    }

    public function down(): void
    {
        Schema::dropIfExists('pharmacies');
    }
};
