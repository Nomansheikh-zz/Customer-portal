<?php
namespace App\Models;

use App\Helpers\Helper;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Request;

class CustomerLocation extends Model
{
    protected static function booted()
    {
        if(Request::has('is_all_permission') && Request::input('is_all_permission') != 1){
            static::addGlobalScope('locationFilter', function ($query) {
                if (Request::has('location_ids') && Request::has('is_all_permission') && Request::input('is_all_permission') != 1) {
                    $locationIds = Request::input('location_ids');
                    $query->whereIn('customer_locations.id', (array) $locationIds);
                }
            });
    
            static::addGlobalScope('restaurantFilter', function ($query) {
                if (Request::has('restaurant_ids') && Request::has('is_all_permission') && Request::input('is_all_permission') != 1) {
                    $restaurantIds = Request::input('restaurant_ids');
                    $query->whereIn('customer_locations.restaurant_id', (array) $restaurantIds);
                }
            });
        }
    }

    public function getEncodedIdAttribute()
    {
        return Helper::hashid_encode($this->id);
    }
    
    public function getEncodedRestaurantIdAttribute()
    {
        return Helper::hashid_encode($this->restaurant_id);
    }
}
