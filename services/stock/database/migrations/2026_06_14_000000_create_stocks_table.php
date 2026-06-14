<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stocks', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('pharmacie_id'); // Pas de FK (database-per-service)
            $table->unsignedBigInteger('medicament_id'); // Pas de FK
            $table->integer('quantite')->default(0);
            $table->decimal('prix_unitaire', 10, 2)->nullable();
            $table->timestamps();

            $table->unique(['pharmacie_id', 'medicament_id']);
            $table->index('pharmacie_id');
            $table->index('medicament_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stocks');
    }
};
