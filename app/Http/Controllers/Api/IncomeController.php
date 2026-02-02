<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Income;
use Illuminate\Http\Request;

class IncomeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $incomes = $request->user()->incomes()
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'incomes' => $incomes,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'source' => 'required|string|max:255',
            'category' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $income = $request->user()->incomes()->create($validated);

        return response()->json([
            'income' => $income,
            'message' => 'Income created successfully',
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Income $income)
    {
        // Ensure the income belongs to the authenticated user
        if ($income->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json([
            'income' => $income,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Income $income)
    {
        // Ensure the income belongs to the authenticated user
        if ($income->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'date' => 'sometimes|date',
            'source' => 'sometimes|string|max:255',
            'category' => 'sometimes|string|max:255',
            'amount' => 'sometimes|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $income->update($validated);

        return response()->json([
            'income' => $income,
            'message' => 'Income updated successfully',
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Income $income)
    {
        // Ensure the income belongs to the authenticated user
        if ($income->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $income->delete();

        return response()->json([
            'message' => 'Income deleted successfully',
        ]);
    }

    /**
     * Get summary statistics for incomes.
     */
    public function summary(Request $request)
    {
        $user = $request->user();
        
        $totalIncome = (float) $user->incomes()->sum('amount');
        $monthlyIncome = (float) $user->incomes()
            ->whereMonth('date', now()->month)
            ->whereYear('date', now()->year)
            ->sum('amount');
        $transactionCount = $user->incomes()->count();

        return response()->json([
            'total_income' => $totalIncome,
            'monthly_income' => $monthlyIncome,
            'transaction_count' => $transactionCount,
        ]);
    }
}
