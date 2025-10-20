<?php

namespace App\Http\Middleware;

use App\Helpers\Helper;
use Inertia\Middleware;
use Tightenco\Ziggy\Ziggy;
use Illuminate\Http\Request;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): string|null
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            'auth' => [
                'permission_checks' => request()->all(),
                'user' => $request->user(),
                'encoded_user_id' => (isset($request->user()->id)) ? Helper::hashid_encode($request->user()->id) : null,
                'encoded_customer_id' => (isset($request->user()->customer_id)) ? Helper::hashid_encode($request->user()->customer_id) : null,
            ],
            'ziggy' => function () use ($request) {
                return array_merge((new Ziggy)->toArray(), [
                    'location' => $request->url(),
                ]);
            },
            'flash' => [
                'success' => session('success_message'),
                'error' => session('error_message'),
            ]
        ]);
    }
}
