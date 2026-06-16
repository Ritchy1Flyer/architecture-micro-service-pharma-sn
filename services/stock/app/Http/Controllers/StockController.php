<?php

namespace App\Http\Controllers;

use App\Models\Stock;
use App\Services\EventPublisher;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class StockController extends Controller
{
    public function __construct(
        private readonly EventPublisher $events,
        private readonly NotificationService $notifications
    ) {}

    public function index(Request $request): JsonResponse
    {
        // TODO: remplacer par auth()->user()->pharmacie_id quand JWT sera configuré
        $pharmacieId = $request->header('X-Pharmacie-ID', 1);

        $stocks = Cache::remember("stock:pharmacie:{$pharmacieId}", 300, function () {
            return Stock::with([])->get();
        });

        return response()->json($stocks);
    }

    public function show(Request $request, int $medicamentId): JsonResponse
    {
        // TODO: remplacer par auth()->user()->pharmacie_id quand JWT sera configuré
        $pharmacieId = $request->header('X-Pharmacie-ID', 1);

        $stock = Stock::where('pharmacie_id', $pharmacieId)
            ->where('medicament_id', $medicamentId)
            ->first();

        if (!$stock) {
            return response()->json([
                'message' => 'Stock non trouvé pour ce médicament',
                'pharmacie_id' => $pharmacieId,
                'medicament_id' => $medicamentId,
            ], 404);
        }

        return response()->json($stock);
    }

    public function update(Request $request, int $medicamentId): JsonResponse
    {
        $request->validate([
            'quantite' => 'required|integer|min:0',
            'prix_unitaire' => 'nullable|numeric|min:0',
        ]);

        // TODO: remplacer par auth()->user()->pharmacie_id quand JWT sera configuré
        $pharmacieId = $request->header('X-Pharmacie-ID', 1);

        $stock = Stock::updateOrCreate(
            ['pharmacie_id' => $pharmacieId, 'medicament_id' => $medicamentId],
            ['quantite' => $request->quantite, 'prix_unitaire' => $request->prix_unitaire]
        );

        Cache::forget("stock:pharmacie:{$pharmacieId}");

        $this->events->publish('stock.modifie', [
            'pharmacie_id' => $pharmacieId,
            'medicament_id' => $medicamentId,
            'quantite' => $stock->quantite,
            'timestamp' => now()->toIso8601String(),
        ]);

        // Notifications intégrées
        $this->notifications->checkAndNotify($pharmacieId, $medicamentId, $stock->quantite);

        return response()->json($stock);
    }
}
