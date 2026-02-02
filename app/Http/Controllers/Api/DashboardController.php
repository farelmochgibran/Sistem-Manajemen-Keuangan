<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Get dashboard summary data.
     */
    public function summary(Request $request)
    {
        $user = $request->user();
        
        // Get current month's data
        $currentMonth = now()->month;
        $currentYear = now()->year;

        // Total Income
        $totalIncome = (float) $user->incomes()->sum('amount');
        $monthlyIncome = (float) $user->incomes()
            ->whereMonth('date', $currentMonth)
            ->whereYear('date', $currentYear)
            ->sum('amount');

        // Total Expense
        $totalExpense = (float) $user->expenses()->sum('amount');
        $monthlyExpense = (float) $user->expenses()
            ->whereMonth('date', $currentMonth)
            ->whereYear('date', $currentYear)
            ->sum('amount');

        // Balance
        $balance = (float) ($totalIncome - $totalExpense);
        $monthlyBalance = (float) ($monthlyIncome - $monthlyExpense);

        // Targets Summary
        $targets = $user->targets;
        $totalTargets = $targets->count();
        $achievedTargets = $targets->filter(function ($target) {
            return $target->current_amount >= $target->target_amount;
        })->count();

        // Recent Transactions (last 5)
        $recentIncomes = $user->incomes()
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get()
            ->map(function ($income) {
                return [
                    'id' => $income->id,
                    'name' => $income->source,
                    'category' => $income->category,
                    'amount' => (float) $income->amount,
                    'type' => 'income',
                    'date' => $income->date->format('Y-m-d'),
                ];
            });

        $recentExpenses = $user->expenses()
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get()
            ->map(function ($expense) {
                return [
                    'id' => $expense->id,
                    'name' => $expense->description,
                    'category' => $expense->category,
                    'amount' => (float) $expense->amount,
                    'type' => 'expense',
                    'date' => $expense->date->format('Y-m-d'),
                ];
            });

        // Combine and sort recent transactions
        $recentTransactions = $recentIncomes->concat($recentExpenses)
            ->sortByDesc('date')
            ->take(5)
            ->values();

        // Top 3 targets by progress
        $topTargets = $targets->sortByDesc(function ($target) {
            return $target->target_amount > 0
                ? ($target->current_amount / $target->target_amount)
                : 0;
        })->take(3)->map(function ($target) {
            return [
                'id' => $target->id,
                'name' => $target->name,
                'current' => (float) $target->current_amount,
                'target' => (float) $target->target_amount,
                'progress' => $target->target_amount > 0
                    ? (float) round(($target->current_amount / $target->target_amount) * 100, 2)
                    : 0.0,
            ];
        })->values();

        return response()->json([
            'stats' => [
                'total_income' => $totalIncome,
                'monthly_income' => $monthlyIncome,
                'total_expense' => $totalExpense,
                'monthly_expense' => $monthlyExpense,
                'balance' => $balance,
                'monthly_balance' => $monthlyBalance,
                'total_targets' => $totalTargets,
                'achieved_targets' => $achievedTargets,
            ],
            'recent_transactions' => $recentTransactions,
            'top_targets' => $topTargets,
        ]);
    }
}
