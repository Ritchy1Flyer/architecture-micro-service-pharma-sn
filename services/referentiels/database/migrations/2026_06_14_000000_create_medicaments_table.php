<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medicaments', function (Blueprint $table) {
            $table->id();
            $table->string('dci', 200); // Dénomination Commune Internationale
            $table->string('nom_commercial', 200)->nullable();
            $table->string('dosage', 100);
            $table->string('forme', 100); // comprimé, sirop, injectable, etc.
            $table->string('categorie', 100)->nullable(); // antibiotique, antalgique, etc.
            $table->string('code_cip', 20)->nullable()->unique(); // Code CIP (identifiant national)
            $table->text('description')->nullable();
            $table->boolean('actif')->default(true);
            $table->timestamps();

            // Index pour les recherches fréquentes
            $table->index('dci');
            $table->index('nom_commercial');
            $table->index('categorie');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medicaments');
    }
};
