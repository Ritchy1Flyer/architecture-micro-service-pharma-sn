<?php

namespace App\Http\Controllers;

use App\Http\Requests\MedicamentRequest;
use App\Http\Resources\MedicamentResource;
use App\Models\Medicament;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class MedicamentController extends Controller
{
    private const CACHE_TTL = 3600; // 1 heure

    public function index(): JsonResponse
    {
        $cacheKey = 'medicaments:list:' . request('page', 1);

        $medicaments = Cache::remember($cacheKey, self::CACHE_TTL, function () {
            return Medicament::where('actif', true)->paginate(50);
        });

        return response()->json(MedicamentResource::collection($medicaments));
    }

    public function show(int $id): JsonResponse
    {
        $cacheKey = "medicaments:{$id}";

        $medicament = Cache::remember($cacheKey, self::CACHE_TTL, function () use ($id) {
            return Medicament::findOrFail($id);
        });

        return response()->json(new MedicamentResource($medicament));
    }

    public function store(MedicamentRequest $request): JsonResponse
    {
        $medicament = Medicament::create($request->validated());

        // Invalider le cache de la liste
        Cache::flush(); // Simple : flush tout le cache (acceptable pour ce service)

        return response()->json(new MedicamentResource($medicament), 201);
    }

    public function update(MedicamentRequest $request, int $id): JsonResponse
    {
        $medicament = Medicament::findOrFail($id);
        $medicament->update($request->validated());

        // Invalider le cache
        Cache::forget("medicaments:{$id}");
        Cache::flush();

        return response()->json(new MedicamentResource($medicament));
    }

    /**
     * Recherche par DCI, nom commercial, ou catégorie.
     */
    public function recherche(Request $request): JsonResponse
    {
        $request->validate([
            'q'         => 'required|string|min:2',
            'categorie' => 'nullable|string|max:100',
        ]);

        $query = $request->input('q');
        $categorie = $request->input('categorie');
        $cacheKey = 'medicaments:search:' . md5($query . ($categorie ?? ''));

        $results = Cache::remember($cacheKey, self::CACHE_TTL, function () use ($query, $categorie) {
            $builder = Medicament::where('actif', true)
                ->where(function ($q) use ($query) {
                    // Recherche insensible aux accents et à la casse
                    $q->whereRaw('unaccent(dci) ILIKE unaccent(?)', ["%{$query}%"])
                      ->orWhereRaw('unaccent(nom_commercial) ILIKE unaccent(?)', ["%{$query}%"])
                      ->orWhereRaw('unaccent(categorie) ILIKE unaccent(?)', ["%{$query}%"]);
                });

            // Filtre additionnel par catégorie si fourni
            if ($categorie) {
                $builder->whereRaw('unaccent(categorie) ILIKE unaccent(?)', ["%{$categorie}%"]);
            }

            return $builder->limit(50)->get();
        });

        return response()->json(MedicamentResource::collection($results));
    }
}
