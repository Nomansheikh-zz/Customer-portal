<?php
namespace App\Repositories;

use App\Models\UserPermission;

class UserPermissionRepository
{
    protected $model;

    public function __construct(UserPermission $model)
    {
        $this->model = $model;
    }

    public function getCustomerMemberPermission($input =[]) {
        $checkUserPerm = [];

        if (!empty($input)) {
            if (!empty($input['user_id'])) {
                $checkUserPerm = $this->model
                                ->join('permissions', function($join){
                                    $join->on('user_permissions.permission_id', '=', 'permissions.id');
                                })
                                // ->where('permissions.slug', '=', $input['permission_slug'])
                                ->where('user_id', $input['user_id'])
                                ->where(function($query) use($input) {
                                    if (!empty($input['restaurant_id'])) {
                                        $query->orWhere('user_permissions.restaurant_id', $input['restaurant_id']);
                                    }
                                    if (!empty($input['customer_location_id'])) {
                                        $query->orWhere('user_permissions.customer_location_id', $input['customer_location_id']);
                                    }
                                })
                                ->pluck('permissions.slug')
                                ->toArray();
            }
        }

        return $checkUserPerm;
    }

    public function checkCustomerMemberHasPermission($input =[], $resolve = false) {
        $_ret = false;

        if (!empty($input)) {
            if (!empty($input['user_id']) && !empty($input['permission_slug'])) {
                $checkUserPerm = $this->model
                                ->join('permissions', function($join){
                                    $join->on('user_permissions.permission_id', '=', 'permissions.id');
                                })
                                ->where('permissions.slug', '=', $input['permission_slug'])
                                ->where('user_id', $input['user_id'])
                                ->where(function($query) use($input) {
                                    if (!empty($input['restaurant_id'])) {
                                        $query->orWhere('user_permissions.restaurant_id', $input['restaurant_id']);
                                    }
                                    if (!empty($input['customer_location_id'])) {
                                        $query->orWhere('user_permissions.customer_location_id', $input['customer_location_id']);
                                    }
                                })
                                ->limit(1)
                                ->first();
                $_ret = ($checkUserPerm) ? true : false;
            }
        }

        return ($resolve && $_ret == false) ? abort(403, 'Permission Deny') : $_ret;
    }
}