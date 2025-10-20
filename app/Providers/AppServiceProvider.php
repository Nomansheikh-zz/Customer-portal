<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        require_once app_path('Helpers/Helper.php');
        Inertia::share([
            'access_token' => '3f6c587e0d7e3f824e3b2478764acccpw1f',
            'spherey_api_url' => config('app.spherey_api_url'),
        ]);
    }
}
