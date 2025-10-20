<?php

namespace App\Models;

use App\Helpers\Helper;
use App\Models\Permission;
use App\Models\SphereyProJobFeedBack;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Request;
use Illuminate\Database\Eloquent\SoftDeletes;

class Job extends Model
{
    use SoftDeletes;

    protected $dates = [
        'created_at',
        'updated_at',
        'deleted_at',
        'started_at',
        'ended_at',
        'assigned_at',
    ];
    protected $fillable = [
        'id',
        'job_number',
        'customer_id',
        'type_id',
        'payment_method',
        'ax_sales_order_number',
        'po_number',
        'status_id',
        'created_at',
        'updated_at',
        'customer_ticket_number',
    ];
    protected $appends = ['encoded_id'];

    protected static function booted()
    {
        static::addGlobalScope('permissionsFilter', function($query){
            if (Request::has('groupPermissions') && Request::has('is_all_permission') && Request::input('is_all_permission') != 1) {

                // Loop through the groupPermissions array
                $restaurantIds = [];
                $locationIds = [];
                foreach (Request::input('groupPermissions') as $restaurantId => $locations) {
                    foreach ($locations as $locationId => $permissions) {
                        if (array_intersect(Permission::JOBS_SLUGS, $permissions)) {
                            array_push($restaurantIds, $restaurantId);
                            array_push($locationIds, $locationId);
                            // if(isset($locationIds[$restaurantId])){
                            //     array_push($locationIds[$restaurantId], $locationId);
                            // }else{
                            //     $locationIds[$restaurantId] = [$locationId];
                            // }
                        }
                    }
                }
                $restaurantIds = array_values(array_unique($restaurantIds));
                $locationIds = array_values(array_unique($locationIds));

                $query->whereHas('customer_location', function ($query) use ($restaurantIds) {
                    $query->whereIn('restaurant_id', (array) $restaurantIds);
                });
                $query->whereIn('jobs.customer_location_id', (array) $locationIds);
            }
        });

        // static::addGlobalScope('locationFilter', function ($query) {
        //     if (Request::has('location_ids') && Request::has('is_all_permission') && Request::input('is_all_permission') != 1) {
        //         $locationIds = Request::input('location_ids');
        //         $query->whereIn('jobs.customer_location_id', (array) $locationIds);
        //     }
        // });

        // static::addGlobalScope('restaurantFilter', function ($query) {
        //     if (Request::has('restaurant_ids') && Request::has('is_all_permission') && Request::input('is_all_permission') != 1) {
        //         $restaurantIds = Request::input('restaurant_ids');
        //         $query->whereHas('customer_location', function ($query) use ($restaurantIds) {
        //             $query->whereIn('restaurant_id', (array) $restaurantIds);
        //         });
        //     }
        // });
    }

    public function getEncodedIdAttribute()
    {
        return Helper::hashid_encode($this->id);
    }

    /*public function customer()
    {
        return $this->hasMany(Customer::class);
    }*/

    public function customer_location()
    {
        return $this->hasOne(CustomerLocation::class, 'id', 'customer_location_id');
    }

    public function invoice()
    {
        return $this->hasOne(Invoice::class, 'job_id', 'id');
    }

    public function scopeWithJobTypes($query)
    {
        return $query->join('job_types', 'jobs.type_id', '=', 'job_types.id');
    }

    public function scopeParent($query, $parentId = 0)
    {
        return $query->where('parent_id', $parentId);
    }

    public function scopeFilterServiceProvider($query, $ids)
    {
        return $query->where(function ($query) use ($ids) {
            $query->whereNotIn('jobs.service_provider_id', $ids)->orWhereNotNull('jobs.service_provider_id');
        });
    }

    public function scopeFilterByCustomer($query, $customerId)
    {
        return $query->where('jobs.customer_id', $customerId);
    }

    public function scopeFilterByCustomerStatus($query, $statusIds)
    {
        return $query->whereIn('jobs.customer_status_id', $statusIds);
    }

    public function scopeWithRelatedTables($query)
    {
        return $query
            ->join('job_customer_statuses', function($join){
                $join->on('jobs.customer_status_id', '=', 'job_customer_statuses.id')
                    ->whereNull('job_customer_statuses.deleted_at');
            })
            ->join('customer_locations', function($join){
                $join->on('jobs.customer_location_id', '=', 'customer_locations.id')
                    ->whereNull('customer_locations.deleted_at');
            })
            ->join('restaurants', function($join){
                $join->on('customer_locations.restaurant_id', '=', 'restaurants.id')
                    ->whereNull('restaurants.deleted_at');
            })
            ->join('job_assigned_technicians', function($join){
                $join->on('jobs.id', '=', 'job_assigned_technicians.job_id')
                    ->whereNull('job_assigned_technicians.deleted_at');
            })
            ->join('users', function($join){
                $join->on('job_assigned_technicians.technician_id', '=', 'users.id')
                    ->whereNull('users.deleted_at');
            })
            ->join('job_customer_equipments', function($join){
                $join->on('jobs.id', '=', 'job_customer_equipments.job_id')
                    ->whereNull('job_customer_equipments.deleted_at');
            })
            ->join('customer_products', function($join){
                $join->on('job_customer_equipments.customer_product_id', '=', 'customer_products.id')
                    ->whereNull('customer_products.deleted_at');
            })
            ->join('products', function($join){
                $join->on('customer_products.product_id', '=', 'products.id')
                    ->whereNull('products.deleted_at');
            })
            ->join('product_models', function ($join) {
                $join->on('customer_products.product_model_id', '=', 'product_models.id')
                     ->whereNull('product_models.deleted_at');
            })
            ->join('sphere_products', function ($join) {
                $join->on('sphere_products.id', '=', 'product_models.sphere_product_id')
                     ->whereNull('sphere_products.deleted_at');
            })
            ->join('sphere_brands', function ($join) {
                $join->on('sphere_brands.id', '=', 'sphere_products.brand_id')
                     ->whereNull('sphere_brands.deleted_at');
            })
            ->join('customers', function ($join) {
                $join->on('customers.id', '=', 'jobs.customer_id')
                    ->whereNull('customers.deleted_at');
            })
            ->join('regions', function ($join) {
                $join->on('regions.id', '=', 'customer_locations.region_id')
                    ->whereNull('regions.deleted_at');
            });
    }

    public function scopeSelectFields($query)
    {
        return $query->select(
            'jobs.id',
            'jobs.title',
            'jobs.job_number',
            'jobs.description',
            'jobs.payment_method',
            'jobs.created_at as date_time',
            'jobs.customer_location_id',
            'job_types.title as service_type',
            'job_customer_statuses.title as job_status',
            'restaurants.title as restaurant',
            'restaurants.id as restaurant_id',
            'customer_locations.title as branch',
            'users.profile_pic as technician',
            'sphere_brands.title as brand_title',
            'sphere_products.model_no as model_no',
            'customer_products.serial_no as serial_no',
            'customer_products.id as customer_product_id',
            'jobs.service_provider_id as service_provider_id',
            'jobs.is_warranty as is_warranty',
            'jobs.status_id as status_id',
            'jobs.is_payment as is_payment',
            'customer_locations.email as branch_email',
            'customer_locations.phone as branch_phone',
            'customers.title as company_title',
            'regions.title as region_title',
            'jobs.po_number as po_number',
            'jobs.customer_ticket_number as customer_ticket_number',
            'jobs.customer_status_id as customer_status_id',
        )
            ->selectRaw("
            CONCAT(
                sphere_brands.title,
                ' ',
                sphere_products.model_no,
                CASE
                    WHEN customer_products.serial_no IS NOT NULL AND customer_products.serial_no != ''
                    THEN CONCAT(' ', customer_products.serial_no)
                    ELSE ''
                END
            ) AS final_product
        ")
        ->selectRaw("CONCAT(users.first_name, ' ', users.last_name) AS technician_full_name")
        ->selectRaw("IFNULL(CONVERT_TZ(jobs.started_at,'UTC',?), '') AS started_at_converted", [$this->getTimZone()])
        ->selectRaw("IFNULL(CONVERT_TZ(jobs.ended_at,'UTC',?), '') AS ended_at_converted", [$this->getTimZone()])
        ->selectRaw("IFNULL(CONVERT_TZ(jobs.assigned_at,'UTC',?), '') AS assigned_at_converted", [$this->getTimZone()])
        ->selectRaw("IFNULL(CONVERT_TZ(jobs.updated_at,'UTC',?), '') AS updated_at_converted", [$this->getTimZone()])
        ->selectRaw("IFNULL(CONVERT_TZ(jobs.created_at,'UTC',?), '') AS created_at_converted", [$this->getTimZone()]);

    }

    public function timeLines()
    {
        //$result = $query->join('job_customer_status_histories', 'job_customer_status_histories.job_id', '=', 'jobs.id');
        return  $this->hasMany(JobCustomerStatusHistory::class,'job_id','id')->orderByDesc('updated_at');
    }

    public function customerActivityLogs()
    {
        return  $this->hasMany(CustomerActivityLog::class,'job_id','id')->orderByDesc('created_at');
    }

    public function quotation()
    {
        //$result = $query->join('job_customer_status_histories', 'job_customer_status_histories.job_id', '=', 'jobs.id');
        return  $this->hasOne(Quotation::class,'job_id','id')->orderByDesc('updated_at')->where('status','!=',Quotation::EXPIRED);
    }

    public function jobType()
    {
        return  $this->hasOne(JobType::class,'id','type_id');
    }
    public function jobTechnicianImages()
    {
        return   $this->hasMany(JobImage::class,'job_id','id')->where('is_temporary', 0)->orderByDesc('job_images.id')
            ->join('user_roles', function ($join){
                $join->on('job_images.technician_id', '=', 'user_roles.user_id');
            })->where('user_roles.role_id', '=',Role::Technician)->select(['job_images.id']);


    }
    public function jobCustomerImages()
    {
        return       $this->hasMany(JobImage::class,'job_id','id')->where('is_temporary', 0)->orderByDesc('job_images.id')
                           ->join('user_roles', function ($join){
                                $join->on('job_images.user_id', '=', 'user_roles.user_id');
                            })->whereIn('user_roles.role_id',[Role::Customer, Role::CUSTOMER_MEMBER])->select(['job_images.id']);
    }

    public function getTimZone()
    {
        $service_provider_id = null;
        if (!empty($this->job_id)) {
            $service_provider_id = \DB::table('jobs')->where('id', $this->job_id)->value('service_provider_id');
        }
        return Helper::getTimeZoneByServiceProviderId($service_provider_id);
    }

    public function jobFeedback()
    {
        return  $this->hasOne(SphereyProJobFeedBack::class,'job_id','id')->orderByDesc('updated_at');
    }

    public function technicalReports()
    {
         return  $this->hasOne(JobTechnicalReport::class,'job_id','id')->orderByDesc('updated_at');
    }
    public function axInvoices()
    {
         return  $this->hasMany(SphereyAxJobInvoice::class,'job_id','id')->select('ax_sales_order_invoice')->orderByDesc('updated_at');
    }
    public function customer()
    {
        return  $this->hasOne(Customer::class,'id','customer_id');
    }

}
