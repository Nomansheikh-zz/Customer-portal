<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\Role;
use App\Models\User;
use App\Helpers\Helper;
use App\Models\UserPermission;
use Illuminate\Http\Request;

class SetPermissions
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Illuminate\Http\Response|\Illuminate\Http\RedirectResponse)  $next
     * @return \Illuminate\Http\Response|\Illuminate\Http\RedirectResponse
     */
    public function handle(Request $request, Closure $next)
    {
        if(auth()->check()){
            $customerMemberRole = Role::CUSTOMER_MEMBER;
            $customerMemberRoleSlug = Role::CUSTOMER_MEMBER_SLUG;
            $auth_user = auth()->user();
            $roleId = $auth_user->role->id;
            $roleLandingSlug = $auth_user->role->landing_slug;
    
            if ($roleId == $customerMemberRole || $roleLandingSlug == $customerMemberRoleSlug) {
                $userId = $auth_user->id;
                // $userPerms = DB::table('user_permissions')
                //     ->leftJoin('permissions', function ($join) {
                //         $join->on('user_permissions.permission_id', '=', 'permissions.id');
                //     })
                //     ->where('user_id', $userId)
                //     ->get(['is_all_permission', 'restaurant_id', 'is_all_location', 'customer_location_id', 'updated_by', 'permissions.slug', 'permissions.permission_group_id'])
                //     ->toArray();
                $userPerms = UserPermission::with('permission')
                    ->where('user_id', $userId)
                    ->get();
                    // ->toArray();

                $isAllPerm = $userPerms[0]->is_all_permission ?? 0;
                $updatedBy = $userPerms[0]->updated_by ?? 0;
                $customerId = User::where('id', $updatedBy)->value('customer_id');
    
                $restaurantIds = [];
                $isAllLocationRestaturantIds = [];
                $locationIds = [];
                $isManageCatalogPerm = false;
                $permissions = [];
                $groupPermissions = [];

                foreach ($userPerms as $value) {
                    if ($value->permission_group_id == 1) {
                        $isManageCatalogPerm = true;
                    }
    
                    // if (!in_array($value->restaurant_id, $restaurantIds)) {
                        $restaurantIds[] = $value->restaurant_id;
                        if (!empty($value->is_all_location)) {
                            $isAllLocationRestaturantIds[] = $value->restaurant_id;
                            $locationIds = array_merge($locationIds, $value->customer_location_ids);
                            foreach ($value->customer_location_ids as $location_id) {
                                if($value->permission){
                                    if(isset($groupPermissions[$value->restaurant_id][$location_id])){
                                        array_push($groupPermissions[$value->restaurant_id][$location_id], $value->permission->slug);
                                    }else{
                                        $groupPermissions[$value->restaurant_id][$location_id] = [$value->permission->slug];
                                    }
                                }
                            }
                        } else {
                            $locationIds[] = $value->customer_location_id;
                            
                            if($value->permission){
                                if(isset($groupPermissions[$value->restaurant_id][$value->customer_location_id])){
                                    array_push($groupPermissions[$value->restaurant_id][$value->customer_location_id], $value->permission->slug);
                                }else{
                                    $groupPermissions[$value->restaurant_id][$value->customer_location_id] = [$value->permission->slug];
                                }
                            }
                        }
                    // } else {
                    //     if (!empty($value->is_all_location)) {
                    //         $isAllLocationRestaturantIds[] = $value->restaurant_id;
                    //         $locationIds = array_merge($locationIds, $value->customer_location_ids);
                    //     } else {
                    //         $locationIds[] = $value->customer_location_id;
                    //     }
                    // }

                    if($value->permission){
                        array_push($permissions, $value->permission->slug);
                    }
                }

                // Merge custom attributes into the request
                $request->merge([
                    'is_all_permission' => $isAllPerm,
                    'is_customer_member' => true,
                    'customer_id' => Helper::hashid_encode($customerId),
                    'customer_user_id' => $updatedBy,
                    'location_ids' => array_values(array_unique($locationIds)),
                    'restaurant_ids' => array_values(array_unique($restaurantIds)),
                    'all_location_restaturant_ids' => array_values(array_unique(array: $isAllLocationRestaturantIds)),
                    'is_manage_catalog_perm' => $isManageCatalogPerm,
                    'permissions' => array_values(array_unique($permissions)),
                    'groupPermissions' => $groupPermissions,
                ]);
    
                return $next($request);
            }
        }

        return $next($request);
    }

//     public function handle(Request $request, Closure $next)
//     {
//         $customerMemberRole = Role::CUSTOMER_MEMBER;
//         $customerMemberRoleSlug = Role::CUSTOMER_MEMBER_SLUG;
//         $auth_user = auth()->user();
//         $roleId = $auth_user->role->id;
//         $roleLandingSlug = $auth_user->role->landing_slug;

//         if ($roleId == $customerMemberRole || $roleLandingSlug == $customerMemberRoleSlug) {

//             $userId = $auth_user->id;
//             $userPerms = DB::table('user_permissions')
//                             ->leftJoin('permissions', function($join) {
//                                 $join->on('user_permissions.permission_id', '=', 'permissions.id');
//                             })
//                             ->where('user_id', $userId)
//                             ->get(['is_all_permission', 'restaurant_id', 'is_all_location', 'customer_location_id', 'updated_by', 'permissions.slug', 'permissions.permission_group_id'])
//                             ->toArray();
//             $isAllPerm = isset($userPerms[0]->is_all_permission) ? $userPerms[0]->is_all_permission :0;
//             $updatedBy = isset($userPerms[0]->updated_by) ? Helper::hashid_encode($userPerms[0]->updated_by) :0;

//             $customerId = DB::table('users')->where('id', Helper::hashid_decode($updatedBy))->value('customer_id');

//             $request->is_all_permission = $isAllPerm;
//             $request->is_cutomer_member = true;
//             $request->customer_id = Helper::hashid_encode($customerId);
//             $request->customer_user_id = Helper::hashid_decode($updatedBy);
//             $restaurantIds = [];
//             $isAllLocationRestaturantIds = [];
//             $locationIds = [];
//             $slugArrayResLevel = [];
//             $slugArrayBranchLevel = [];
//             $isManageCatalogPerm = false;

//             if (empty($isAllPerm)) {
//                 foreach ($userPerms as $value) {

//                     if ($value->permission_group_id == 1) {
//                         $isManageCatalogPerm = true;
//                     }

//                     if (!in_array($value->restaurant_id, $restaurantIds)) {
//                         $restaurantIds[] = $value->restaurant_id;
//                         if (!empty($value->is_all_location)) {
//                             if (!in_array($value->restaurant_id, $isAllLocationRestaturantIds)) {
//                                 $isAllLocationRestaturantIds[] = $value->restaurant_id;
//                             }
//                         } else {
//                             if (!in_array($value->customer_location_id, $locationIds)) {
//                                 $locationIds[] = $value->customer_location_id;
//                             }
//                         }
//                     } else {
//                         if (!empty($value->is_all_location)) {
//                             if (!in_array($value->restaurant_id, $isAllLocationRestaturantIds)) {
//                                 $isAllLocationRestaturantIds[] = $value->restaurant_id;
//                             }
//                         } else {
//                             if (!in_array($value->customer_location_id, $locationIds)) {
//                                 $locationIds[] = $value->customer_location_id;
//                             }
//                         }
//                     }

//                     // if (!in_array($value->slug, $slugArrayResLevel)) {
//                     //     $slugArrayResLevel[$value->restaurant_id][] = $value->slug;
//                     // }

//                     // if (!in_array($value->slug, $slugArrayBranchLevel)) {
//                     //     $slugArrayBranchLevel[$value->customer_location_id][] = $value->slug;
//                     // }
//                 }

//                 // dd($slugArray);
//                 $request->location_ids = $locationIds;
//                 $request->restaurant_ids = $restaurantIds;
//                 $request->all_location_restaturant_ids = $isAllLocationRestaturantIds;
//                 $request->is_manage_catalog_perm = $isManageCatalogPerm;
//                 // $request->rest_permission_slugs = $slugArrayResLevel;
//                 // $request->branch_permission_slugs = $slugArrayBranchLevel;
//             }
// dd($request);
//             return $next($request);
//         } else {
//             return $next($request);
//         }
//         // return $next($request);
//     }
}
