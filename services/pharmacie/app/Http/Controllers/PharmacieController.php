<?php

namespace App\Http\Controllers;

use App\Http\Requests\PharmacieRequest;
use App\Http\Resources\PharmacieResource;
use App\Models\Pharmacie;
use App\Services\EventPublisher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PharmacieController extends Controller
{
    public function __construct(private readonly EventPublisher $events) {}

    public function index(): JsonResponse
    {
        $pharmacies = Pharmacie::where('actif', true)->paginate(20);
        return response()->json(PharmacieResource::collection($pharmacies));
    }

    public function store(PharmacieRequest $request): JsonResponse
    {
        $data = $request->validated();
        $lat = $data['lat'];
        $lng = $data['lng'];
        unset($data['lat'], $data['lng']);

        $pharmacie = Pharmacie::create($data);
        $pharmacie->setPoint($lat, $lng);
        $pharmacie->refresh();

        $this->events->publish('pharmacie.maj', [
            'action'       => 'created',
            'pharmacie_id' => $pharmacie->id,
            'nom'          => $pharmacie->nom,
            'point'        => $pharmacie->point,
        ]);

        return response()->json(new PharmacieResource($pharmacie), 201);
    }

    public function show(int $id): JsonResponse
    {
        $pharmacie = Pharmacie::findOrFail($id);
        return response()->json(new PharmacieResource($pharmacie));
    }

    public function update(PharmacieRequest $request, int $id): JsonResponse
    {
        $pharmacie = Pharmacie::findOrFail($id);
        $data = $request->validated();

        if (isset($data['lat']) && isset($data['lng'])) {
            $pharmacie->setPoint($data['lat'], $data['lng']);
            unset($data['lat'], $data['lng']);
        }

        $pharmacie->update($data);
        $pharmacie->refresh();

        $this->events->publish('pharmacie.maj', [
            'action'       => 'updated',
            'pharmacie_id' => $pharmacie->id,
            'nom'          => $pharmacie->nom,
            'point'        => $pharmacie->point,
        ]);

        return response()->json(new PharmacieResource($pharmacie));
    }

    /**
     * Recherche de pharmacies par proximité.
     * @param Request $request lat, lng, rayon (en km, défaut 10)
     */
    public function proximite(Request $request): JsonResponse
    {
        $request->validate([
            'lat'   => 'required|numeric|between:-90,90',
            'lng'   => 'required|numeric|between:-180,180',
            'rayon' => 'nullable|numeric|min:0.1|max:100',
        ]);

        $lat = $request->input('lat');
        $lng = $request->input('lng');
        $rayon = $request->input('rayon', 10); // km

        $results = DB::select("
            SELECT id,
                   ST_Distance(point::geography, ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography) / 1000 AS distance_km
            FROM pharmacies
            WHERE actif = true
              AND ST_DWithin(point::geography, ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography, ? * 1000)
            ORDER BY distance_km ASC
        ", [$lng, $lat, $lng, $lat, $rayon]);

        $ids = array_column($results, 'id');
        $pharmacies = Pharmacie::whereIn('id', $ids)->get()->keyBy('id');

        $data = collect($results)->map(function ($row) use ($pharmacies) {
            $pharmacie = $pharmacies->get($row->id);
            return [
                'pharmacie'   => new PharmacieResource($pharmacie),
                'distance_km' => round($row->distance_km, 2),
            ];
        });

        return response()->json($data);
    }
}
