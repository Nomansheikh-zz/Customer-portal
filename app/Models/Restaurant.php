<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Request;
class Restaurant extends Model
{
    use SoftDeletes;

	protected $fillable = ['title', 'customer_id'];

    protected $guarded = [];
    protected static function booted()
    {

        if(Request::input('is_all_permission') != 1){
            static::addGlobalScope('restaurantFilter', function ($query) {
                if (Request::has('restaurant_ids') && Request::has('is_all_permission') && Request::input('is_all_permission') != 1) {
                    $restaurantIds = Request::input('restaurant_ids');
                    $query->whereIn('id', (array) $restaurantIds);
                }
            });
        }
    }
}
