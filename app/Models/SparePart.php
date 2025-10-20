<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SparePart extends Model
{

	use SoftDeletes;
    protected $casts = [
        'taxable' => 'boolean',
        'price_locked' => 'boolean',
    ];
}
