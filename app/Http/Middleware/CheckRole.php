<?php
namespace App\Http\Middleware;

use App\Models\Technician;
use Closure;

class CheckRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle($request, Closure $next, $role)
    {
        $roles = explode('|', $role);
        if (! $request->user()->hasAnyRole($roles)) {
            /*return response()->json([
                'error' => 'Unauthorized',
                'message' => 'You are not authorized to perform this action.'
            ], 401);*/
            abort(403, 'Permission Deny!');
        }
        if($request->user() && in_array('Technician', $roles)){
            $technician_id = Technician::where('user_id',$request->user()->id)->value('id');
            $request['technician_id'] = $technician_id;
        }
        return $next($request);
    }
}
