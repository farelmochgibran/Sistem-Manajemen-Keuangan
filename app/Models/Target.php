<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Target extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'category',
        'target_amount',
        'current_amount',
        'deadline',
        'notification_enabled',
        'notes',
    ];

    protected $casts = [
        'deadline' => 'date',
        'target_amount' => 'float',
        'current_amount' => 'float',
        'notification_enabled' => 'boolean',
    ];

    /**
     * Get the user that owns the target.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Calculate progress percentage.
     */
    public function getProgressAttribute(): float
    {
        if ($this->target_amount <= 0) {
            return 0;
        }
        return min(100, ($this->current_amount / $this->target_amount) * 100);
    }
}
