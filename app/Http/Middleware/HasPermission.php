<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class HasPermission
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Illuminate\Http\Response|\Illuminate\Http\RedirectResponse)  $next
     * @return \Illuminate\Http\Response|\Illuminate\Http\RedirectResponse
     */
    public function handle(Request $request, Closure $next, $permissions)
    {
        $permissions = explode('|', $permissions);
        if($request->has('permissions') && $request->has('is_all_permission') && !array_intersect($permissions, $request->permissions) && $request->is_all_permission != 1){
            abort(403, 'Permission Deny!');
        }
        return $next($request);
    }
}
