<?php

namespace App\Http\Controllers\Api;

use App\Helpers\Helper;
use App\Http\Requests\CustomerMemberInviteRequest;
use App\Http\Requests\CustomerMemberUpdateRequest;
use App\Models\Customer;
use App\Models\CustomerLocation;
use App\Models\Permission;
use App\Models\PermissionGroup;
use App\Models\UserPermission;
use App\Repositories\JobRepository;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use App\Http\Controllers\Controller;
use Symfony\Component\HttpFoundation\Response;

class CustomerMemberController extends Controller
{
    protected $model;
    protected $per_page = 25;
    public function __construct(UserPermission $model)
    {
        $this->model = $model;
    }

    public function index(){
        return Inertia::render('ManageTeamPermissions/ManageTeam', []);
    }
    public function mangePermission()
    {
        $user = Auth::user();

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
            ->get()->append(['encoded_id', 'encoded_restaurant_id']);

        $restaurants = $branches->groupBy('restaurant_id')->map(function($values){
            return $values->first();
        });

        $props = [
            'branches' => $branches->values()->toArray(),
            'restaurants' => $restaurants->values()->toArray(),
        ];
        return Inertia::render('ManageTeamPermissions/SetPermission', $props);
    }
    public function editPermission($user_id)
    {
        $user = Auth::user();
        $viewPermission = $this->viewPermission($user_id);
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
            ->get()->append(['encoded_id', 'encoded_restaurant_id']);

        $restaurants = $branches->groupBy('restaurant_id')->map(function($values){
            return $values->first();
        });

        $props = [
            'branches' => $branches->values()->toArray(),
            'restaurants' => $restaurants->values()->toArray(),
            'viewPermission' =>$this->dataMapping($viewPermission),
            'isAdmin' =>$viewPermission['is_all_permission'] ?? 0,
            'user_id' =>$user_id,
        ];
        return Inertia::render('ManageTeamPermissions/SetPermission', $props);
    }
    public function getMembers()
    {
        $user = Auth::user();

        if (empty($user)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        // Get current page number from request (default to 1)
        $page = request('page', 1);
        $data['search']           =  request('search', null);
        $customerUserId = !empty($user) ?$user->id : null;
        $customerUserIds = !empty($input['customer_user_ids']) ? $input['customer_user_ids'] : [];
        $userId = null;
        $userPermissions  =      $this->model->leftJoin('permissions',function($joins) {
            $joins->on('permissions.id','=', 'user_permissions.permission_id');
        })
            ->join('users',function($joins){
                $joins->on('users.id','=', 'user_permissions.user_id');
                $joins->whereNull('users.deleted_at');
            })
            ->when($data['search'], function ($query) use ($data) {
                $query->where(function($q) use ($data) {
                    // Apply search conditions for other columns
                    $q->orWhere('users.first_name', 'like', "%{$data['search']}%");
                    $q->orWhere('users.last_name', 'like', "%{$data['search']}%");
                    $q->orWhere('users.email', 'like', "%{$data['search']}%");
                    $q->orWhere('users.phone_number', 'like', "%{$data['search']}%");
                });
            });

        if (!empty($userId)) {
            $userPermissions = $userPermissions->where('user_permissions.user_id','=',$userId);
        }

        if (!empty($customerUserId)) {
            $userPermissions = $userPermissions->where('user_permissions.updated_by','=',$customerUserId);
        } else {
            $userPermissions = $userPermissions->whereIn('user_permissions.updated_by',$customerUserIds);
        }

        $userPermissions =    $userPermissions
            ->groupBy(['user_permissions.user_id','users.id','user_permissions.is_all_permission'])
            ->orderByDesc('users.created_at')
            ->select('users.id','users.first_name', 'users.last_name', 'users.designation','users.phone_number', 'users.email', 'users.status', 'user_permissions.is_all_permission', 'users.profile_pic')
            ->paginate($this->per_page, ['*'], 'page', $page);
        $userPermissions->setCollection($userPermissions->getCollection()->map(function ($userPermission) {
            $userPermission->total_branches = CustomerLocation::where('restaurant_id', $userPermission->id)->count();
            $userPermission->image_url = '';
            $userPermission->encoded_id = Helper::hashid_encode($userPermission->id);
            if(!empty($userPermission->profile_pic)){
                list($file, $extension) = explode('.', $userPermission->profile_pic);
                $userPermission->profile_pic_url = Helper::getFileUrl($file.'@3x.'.$extension);
            }
            return $userPermission;
        }));

        return response()->json(['data' => $userPermissions],Response::HTTP_OK);
    }
    public function getPermissionGroups()
    {
       $permissionGroups = PermissionGroup::where('is_active','=',1)->where('id',PermissionGroup::MANAGE_JOB_ID)->orderBy('id','asc')->get();

        $permissionGroups = $permissionGroups->map(function ($permissionGroup) {

            $permissionGroup->encoded_id = Helper::hashid_encode($permissionGroup->id);
            $permissionGroup->permission =  $this->viewPermissionGroup($permissionGroup->id);
            return $permissionGroup;
        });

        return response()->json(['data' => $permissionGroups], Response::HTTP_OK);
    }
    public function viewPermissionGroup($permission_group_id)
    {

        $permissions = Permission::where('permission_group_id', $permission_group_id)
                                ->whereNull('deleted_at')
                                ->select('id', 'title as name')
                                ->orderBy('id','desc')
                                ->get();

        $permissions = $permissions->map(function ($pemission) {
            $pemission->encoded_id = Helper::hashid_encode($pemission->id);
            return $pemission;
        });

        return $permissions;
    }

    public function sendRequestInviteAndCreateCustomerMember(CustomerMemberInviteRequest $request)
    {
        try {
            $request = $request->validated();
            $url = config('app.spherey_api_url') . 'customer-portal-web/customer-member/create';
            $response = Http::post($url, $request);


            $responseBody = json_decode($response->getBody()->getContents(),true);
            if(!empty($responseBody)) {
                if (!empty($responseBody['response']) && $responseBody['response']['code'] == Response::HTTP_OK) {
                    session()->flash('success_message', $responseBody['response']['messages'][0] ?? 'Submitted Successfully');
                    return Inertia::location(route('manageteampermissions.manageteam'));

                }else if(!empty($responseBody['error']) &&  $responseBody['error']['code'] == Response::HTTP_NOT_ACCEPTABLE){
                    if(is_array($responseBody['error']['messages'])){
                        session()->flash('error_message',$responseBody['error']['messages'][0]);
                    }else{
                        session()->flash('error_message',$responseBody['error']['messages']);
                    }

                    return Inertia::location(route('manageteampermissions.setpermission'));
                }else if(!empty($responseBody['error']) &&  $responseBody['error']['code'] == Response::HTTP_UNAUTHORIZED){
                    if(is_array($responseBody['error']['messages'])){
                        session()->flash('error_message',$responseBody['error']['messages'][0]);
                    }else{
                        session()->flash('error_message',$responseBody['error']['messages']);
                    }

                    return Inertia::location(route('manageteampermissions.setpermission'));
                }
            }


        } catch (\Exception $e) {
            session()->flash('error_message',$e->getMessage());
            return Inertia::location(route('manageteampermissions.setpermission'));
        }
    }
    public function viewPermission($user_id)
    {
        try {
            $request = [
                'user_id' => $user_id,
                'access_token' => config('app.spherey_api_token'),
            ];
            $url = config('app.spherey_api_url') . 'customer-portal-web/customer-member/permissions';
            $response = Http::get($url, $request);


            $responseBody = json_decode($response->getBody()->getContents(),true);
            if(!empty($responseBody)) {
                return $responseBody;
            }else{
                return null;
            }

        } catch (\Exception $e) {
            return null;
        }
    }
    public function dataMapping($data)
    {
        $mappedData = [];
        if(!empty($data) && !empty($data['data'])) {

            foreach ($data['data'] as $index => $restaurant) {
                $restaurantId = $restaurant['restaurant_id'];
                if (!empty($restaurantId)) {


                    $mappedData[$index] = [
                        'label' => $restaurant['title'],
                        'value' => $restaurantId,
                        'isDisabled' => true,
                        'permission_group_ids' => [],
                    ];

                    if (isset($restaurant['branches'])) {
                        $mappedData[$index]['branches'] = [];

                        foreach ($restaurant['branches'] as $branchIndex => $branch) {
                            $branchData = [
                                'label' => $branch['title'],
                                'value' => $branch['branch_id'],
                                'encoded_restaurant_id' => $restaurantId,
                                'permission_group_ids' => [],
                            ];

                            foreach ($branch['permission_group'] as $group) {
                                $groupId = $group['permission_group_id'];
                                $permissionIds = array_map(function ($permission) {
                                    return Helper::hashid_decode($permission);
                                }, $group['permissions']);

                                $branchData['permission_group_ids'][] = [
                                    'group_id' => Helper::hashid_decode($groupId),
                                    'permission_ids' => $permissionIds,
                                ];
                            }

                            $mappedData[$index]['branches'][$branchIndex] = $branchData;
                        }
                    } else {
                        foreach ($restaurant['permission_group'] as $group) {
                            $groupId = $group['permission_group_id'];
                            $permissionIds = array_map(function ($permission) {
                                return Helper::hashid_decode($permission);
                            }, $group['permissions']);

                            $mappedData[$index]['permission_group_ids'][] = [
                                'group_id' => Helper::hashid_decode($groupId),
                                'permission_ids' => $permissionIds,
                            ];
                        }
                    }
                }
            }
        }

        return json_encode($mappedData);
    }
    public function sendRequestUpdateCustomerMember(CustomerMemberUpdateRequest $request)
    {
        try {
            $request = $request->validated();
            $url = config('app.spherey_api_url') . 'customer-portal-web/customer-member/update';
            $response = Http::post($url, $request);


            $responseBody = json_decode($response->getBody()->getContents(),true);
            if(!empty($responseBody)) {
                if (!empty($responseBody['response']) && $responseBody['response']['code'] == Response::HTTP_OK) {
                    session()->flash('success_message', $responseBody['response']['messages'][0] ?? 'Submitted Successfully');
                    return Inertia::location(route('manageteampermissions.manageteam'));

                }else if(!empty($responseBody['error']) &&  $responseBody['error']['code'] == Response::HTTP_NOT_ACCEPTABLE){
                    if(is_array($responseBody['error']['messages'])){
                        session()->flash('error_message',$responseBody['error']['messages'][0]);
                    }else{
                        session()->flash('error_message',$responseBody['error']['messages']);
                    }
                    return Inertia::location(route('manageteampermissions.editpermission', ['user_id'=> $request['user_id']]));
                }else if(!empty($responseBody['error']) &&  $responseBody['error']['code'] == Response::HTTP_UNAUTHORIZED){
                    if(is_array($responseBody['error']['messages'])){
                        session()->flash('error_message',$responseBody['error']['messages'][0]);
                    }else{
                        session()->flash('error_message',$responseBody['error']['messages']);
                    }
                    return Inertia::location(route('manageteampermissions.editpermission', ['user_id'=> $request['user_id']]));
                }
            }


        } catch (\Exception $e) {
            session()->flash('error_message',$e->getMessage());
            return Inertia::location(route('manageteampermissions.manageteam'));
        }
    }
}
