<?php

namespace App\Http\Requests;

use App\Helpers\Helper;
use App\Models\Permission;
use App\Models\PermissionGroup;
use App\Models\User;
use App\Rules\ExistHashedRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class CustomerMemberUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        $rules = [
            'user_id'           => ['required',new ExistHashedRule('users', 'User does not exist.')],
            'permissions'       => 'nullable',
            'is_all_permission' => 'required|in:0,1',
            'restaurant'        => 'nullable|array',
            'branch'            => 'nullable|array',
            'customer_id'       => 'required|exists:customers,id',
            'language'          => 'required|in:EN,AR',
            'access_token'          => 'required',
            'updated_by'          => 'required',
        ];
        return $rules;
    }
    protected function prepareForValidation()
    {
        $is_all_permission = $this->input('is_all_permission');
        $selectedRestaurants = $this->input('selectedRestaurants');
        $restaurant = [];
        $branch = [];
        if(!empty($selectedRestaurants)){
            foreach ($selectedRestaurants as $key=>$selectedRestaurant) {
                // branch
                if (!empty($selectedRestaurant['branches'])) {
                    foreach ($selectedRestaurant['branches'] as $branchKey => $selectedBranch) {
                        if (!empty($selectedBranch['permission_group_ids'])) {
                            $branch[$branchKey] = [
                                'restaurant_id' => $selectedBranch['encoded_restaurant_id'],
                                'customer_location_id' => $selectedBranch['value'],
                                'permissions' => []
                            ];

                            foreach ($selectedBranch['permission_group_ids'] as $permission_group) {

                                if ($permission_group['permission_ids']) {
                                    $permissions = [
                                        'id' => Helper::hashid_encode($permission_group['group_id']),
                                        'permission_ids' => []
                                    ];
                                    foreach ($permission_group['permission_ids'] as $permission_id) {
                                        $permissions['permission_ids'][] = Helper::hashid_encode($permission_id);
                                        $permission_slug = Permission::where('id', $permission_id)->value('slug');
                                        if ($permission_group['group_id'] == PermissionGroup::MANAGE_JOB_ID) {
                                            $permissions['permission_ids'][] = Helper::hashid_encode(Permission::VIEW_JOB_ID);
                                        }
                                        if($permission_slug == Permission::CREATE_PPM){
                                            $permissions['permission_ids'][] = Helper::hashid_encode(Permission::CREATE_JOBS_ID);
                                        }
                                        if ($permission_slug == Permission::ADD_EQUIPMENTS) {
                                            $permissions['permission_ids'][] = Helper::hashid_encode(Permission::VIEW_EQUIPMENT_ID);
                                        }
                                    }

                                    $branch[$branchKey]['permissions'][] = $permissions;
                                }
                            }
                        }
                    }
                }else{
                    if(!empty($selectedRestaurant) && !empty($selectedRestaurant['value'])){
                    $restaurant[$key]['restaurant_id'] = $selectedRestaurant['value'];
                    if (!empty($selectedRestaurant['permission_group_ids'])) {
                        foreach ($selectedRestaurant['permission_group_ids'] as $key1 => $permission_group) {
                            $permissions = [
                                'id' => Helper::hashid_encode($permission_group['group_id']),
                                'permission_ids' => Permission::where('permission_group_id', $permission_group['group_id'])->pluck('id')->toArray(),
                            ];
                            $restaurant[$key]['permissions'][] = $permissions;
                        }
                    }
                  }
                }
            }
        }

        $this->merge([
            'customer_id' => Auth::user()->customer_id ?? $this->customer_id ,
            'updated_by' => Auth::user()->id ?? $this->updated_by ,
            'language' => $this->language ?? 'EN',
            'is_all_permission' => $is_all_permission ? 1 : 0,
            'restaurant' => $restaurant,
            'branch' => $branch,
            'access_token' => config('app.spherey_api_token'),
        ]);
    }
}
