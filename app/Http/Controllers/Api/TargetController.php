<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Target;
use Illuminate\Http\Request;

class TargetController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $targets = $request->user()->targets()
            ->orderBy('deadline', 'asc')
            ->get();

        return response()->json([
            'targets' => $targets,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|string|max:255',
            'target_amount' => 'required|numeric|min:0',
            'current_amount' => 'nullable|numeric|min:0',
            'deadline' => 'required|date',
            'notification_enabled' => 'boolean',
            'notes' => 'nullable|string',
        ]);

        $validated['current_amount'] = $validated['current_amount'] ?? 0;

        $target = $request->user()->targets()->create($validated);

        return response()->json([
            'target' => $target,
            'message' => 'Target created successfully',
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Target $target)
    {
        // Ensure the target belongs to the authenticated user
        if ($target->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json([
            'target' => $target,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Target $target)
    {
        // Ensure the target belongs to the authenticated user
        if ($target->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'category' => 'sometimes|string|max:255',
            'target_amount' => 'sometimes|numeric|min:0',
            'current_amount' => 'sometimes|numeric|min:0',
            'deadline' => 'sometimes|date',
            'notification_enabled' => 'boolean',
            'notes' => 'nullable|string',
        ]);

        $target->update($validated);

        return response()->json([
            'target' => $target,
            'message' => 'Target updated successfully',
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Target $target)
    {
        // Ensure the target belongs to the authenticated user
        if ($target->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $target->delete();

        return response()->json([
            'message' => 'Target deleted successfully',
        ]);
    }

    /**
     * Get summary statistics for targets.
     */
    public function summary(Request $request)
    {
        $user = $request->user();
        $targets = $user->targets;
        
        $totalTargetAmount = (float) $targets->sum('target_amount');
        $totalCurrentAmount = (float) $targets->sum('current_amount');
        $achievedCount = $targets->filter(function ($target) {
            return $target->current_amount >= $target->target_amount;
        })->count();

        return response()->json([
            'total_target_amount' => $totalTargetAmount,
            'total_current_amount' => $totalCurrentAmount,
            'total_targets' => $targets->count(),
            'achieved_targets' => $achievedCount,
            'overall_progress' => $totalTargetAmount > 0
                ? (float) round(($totalCurrentAmount / $totalTargetAmount) * 100, 2)
                : 0.0,
        ]);
    }
}
