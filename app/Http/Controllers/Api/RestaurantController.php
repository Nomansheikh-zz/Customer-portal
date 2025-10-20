<?php

namespace App\Http\Controllers\Api;


use App\Models\City;
use App\Models\Restaurant;
use  App\Models\Country;
use Inertia\Inertia;
use App\Helpers\Helper;
use App\Models\CustomerLocation;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;


class RestaurantController extends Controller
{
    protected $model;
    protected $per_page = 100;
    public function __construct(Restaurant $model)
    {
        $this->model = $model;
    }

    public function index(){
        return Inertia::render('Job/RestaurantBranch');
    }
    public function getRestaurants()
    {
        $user = Auth::user();

        if (empty($user)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        // Get current page number from request (default to 1)
        $page = request('page', 1);
        $data['search']           =  request('search', null);
        // Paginate restaurants
        $restaurants = Restaurant::where('customer_id', $user->customer_id)
            ->orderBy('id', 'desc')
            ->when($data['search'], function ($query) use ($data) {
                $query->where(function($q) use ($data) {
                    // Apply search conditions for other columns
                    $q->orWhere('restaurants.title', 'like', "%{$data['search']}%");
                });
            })
            ->paginate($this->per_page, ['*'], 'page', $page);

        // Transform each restaurant
        $restaurants->setCollection($restaurants->getCollection()->map(function ($restaurant) {
            $restaurant->total_branches = CustomerLocation::where('restaurant_id', $restaurant->id)->count();
            $restaurant->image_url = '';
            $restaurant->encoded_id = Helper::hashid_encode($restaurant->id);
            if(!empty($restaurant->image)){
                $restaurant->image_url = \Storage::url(config('app.files.restaurant.public_relative') . $restaurant->image);
            }
            $restaurant->branches = $this->getBranchesByRestaurant($restaurant->id, 1);
            return $restaurant;
        }));
        return response()->json(['data' => $restaurants],Response::HTTP_OK);
    }
    public function getBranchesByRestaurant($restaurantId, $page = null)
    {
        $user = Auth::user();

        // Allow passing the page number from request
        $page = $page ?? request('page', 1);

        $customerLocations =  CustomerLocation::
            join('cities', 'cities.id', '=', 'customer_locations.city_id')
            ->where('customer_id', $user->customer_id)
            ->where('restaurant_id', $restaurantId)
            ->whereNull('customer_locations.deleted_at')
            ->select('customer_locations.*', 'cities.title as city')
            ->paginate($this->per_page, ['*'], 'page', $page);
        $customerLocations->setCollection($customerLocations->getCollection()->map(function ($customerLocation) {
            $customerLocation->encoded_id = Helper::hashid_encode($customerLocation->id);
            $customerLocation->encode_restaurant_id = Helper::hashid_encode($customerLocation->restaurant_id);
            $country = City::join('regions', 'regions.id', '=', 'cities.region_id')
                ->join('countries', 'countries.id', '=', 'regions.country_id')
                ->where('cities.id', $customerLocation->city_id)
                ->whereNull('cities.deleted_at')
                ->whereNull('regions.deleted_at')
                ->select('countries.id', 'countries.title_en as title')
                ->first();
            $customerLocation->country = [
                'label' => $country->title,
                'value' => Helper::hashid_encode($country->id),
            ];
            $city = City::where('id', $customerLocation->city_id)->whereNull('deleted_at')->first();
            $customerLocation->city_data = [
                'label' => $city->title,
                'value' => Helper::hashid_encode($city->id),
            ];
            return $customerLocation;
        }));
        return $customerLocations;
    }
    public function getCountries()
    {
        $countries = Country::whereIn('id', [
            Country::SAUDI_ARABIA_ID,
            /*Country::UNITED_ARAB_EMIRATES_ID,
            Country::AUSTRALIA_ID*/
        ])->select('countries.id', 'countries.title_en as title')
          ->get();

        $countries = $countries->map(function ($country) {
            $country->encoded_id = Helper::hashid_encode($country->id);
            return $country;
        });

        return response()->json(['data' => $countries], Response::HTTP_OK);

    }
    public function getCities()
    {
        $country_id =  request('country_id', Country::SAUDI_ARABIA_ID);
        $cities = City::join('regions', 'regions.id', '=', 'cities.region_id')
                    ->join('countries', 'countries.id', '=', 'regions.country_id')
                    ->where('countries.id', Helper::hashid_decode($country_id))
                    ->whereNull('cities.deleted_at')
                    ->whereNull('regions.deleted_at')
                    ->select('cities.id', 'cities.title as title')
                    ->get();

        $cities = $cities->map(function ($city) {
            $city->encoded_id = Helper::hashid_encode($city->id);
            return $city;
        });

        return response()->json(['data' => $cities], Response::HTTP_OK);

    }
}
