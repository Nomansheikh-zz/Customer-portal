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

class CustomerMemberInviteRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        $input = $this->all();
        $rules = [
            'name'        => 'required|max:255',
            'first_name'         => 'required|max:255',
            'last_name'         => 'required|max:255',
            'email' => [
                'required',
                'email',
                'regex:/^([a-zA-Z0-9_.+-])+@(([a-zA-Z0-9-])+.)+([a-zA-Z0-9]{2,4})+$/u',
                Rule::unique('users')->whereNull('deleted_at'),
            ],
            'phone_number'      => 'required|string|min:10|max:15',
            'designation'       => 'required|string|max:255',
            'permissions'       => 'nullable|array',
            'is_all_permission' => 'required|in:0,1',
            'restaurant'        => 'nullable|array',
            'branch'            => 'nullable|array',
            'customer_id'       => 'required|exists:customers,id',
            'user_id'       => 'required|exists:users,id',
            'language'          => 'required|in:EN,AR',
            'access_token'          => 'required',
        ];



        if (!empty($input['restaurant'])) {
            $rules['restaurant.*.restaurant_id'] = ['required',new ExistHashedRule('restaurants', 'The restaurant does not exist.')];
            $rules['restaurant.*.permissions.*.id'] = ['required',new ExistHashedRule('permission_groups', 'The permission group does not exist.')];
            $rules['restaurant.*.permissions.*.permission_ids'] = 'nullable';
        }

        if (!empty($input['branch'])) {
            $rules['branch.*.restaurant_id'] = ['required',new ExistHashedRule('restaurants', 'The restaurant does not exist.')];
            $rules['branch.*.customer_location_id'] = ['required',new ExistHashedRule('customer_locations', 'The branch does not exist.')];
            $rules['branch.*.permissions.*.id'] = ['required',new ExistHashedRule('permission_groups', 'The permission group does not exist.')];
            $rules['branch.*.permissions.*.permission_ids'] = 'nullable|array';
        }

        return $rules;
    }
    protected function prepareForValidation()
    {
        $name = $this->input('name');

        if (!empty($name)) {
            $nameParts = explode(' ', trim($name), 2); // Split into two parts
            $this->merge([
                'first_name' => $nameParts[0],
                'last_name'  => $nameParts[1] ?? $nameParts[0],
            ]);
        }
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

               // $restaurant[$key]['permissions']['permission_ids'] = [];
               /* foreach ($selectedRestaurant['permission_group_ids'] as  $permission_group) {
                    $restaurant[$key]['permissions']['permission_ids'][] = Helper::hashid_encode($selectedRestaurant['permission_group_ids']['group_id']);
                }*/

            }
        }

        $this->merge([
            'designation' => $this->designation ?? 'member',
            'customer_id' => Auth::user()->customer_id ?? $this->customer_id ,
            'user_id' => Auth::user()->id ?? $this->id ,
            'language' => $this->language ?? 'EN',
            'is_all_permission' => $is_all_permission ? 1 : 0,
            'restaurant' => $restaurant,
            'branch' => $branch,
            'access_token' => config('app.spherey_api_token'),
        ]);
    }
}
