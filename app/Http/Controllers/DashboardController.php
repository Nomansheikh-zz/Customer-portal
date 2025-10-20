<?php
namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\CustomerLocation;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = Auth::user();
        // dump(request()->all());
        $branches = CustomerLocation::
            select(
                'customer_locations.id', 
                'customer_locations.title', 
                'customer_locations.restaurant_id', 
                'restaurants.title as restaurant_title',
                'customer_locations.region_id',
                'regions.title as region_title',
            )
            ->join('regions', 'customer_locations.region_id', '=', 'regions.id')
            ->join('restaurants', 'customer_locations.restaurant_id', '=', 'restaurants.id')
            ->where('customer_locations.customer_id', $user->customer_id)
            ->whereNull('customer_locations.deleted_at')
            ->get();

        $regions = $branches->groupBy('region_id')->map(function($values){
            return $values->first();
        });

        $restaurants = $branches->groupBy('restaurant_id')->map(function($values){
            return $values->first();
        });
        $props = [
            'regions' => $regions->values()->toArray(),
            'branches' => $branches->values()->toArray(),
            'restaurants' => $restaurants->values()->toArray(),
        ];
        return Inertia::render('DashboardReports', $props);
    }
}
