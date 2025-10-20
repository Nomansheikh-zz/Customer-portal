<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserPermission extends Model
{
    protected $casts = [
        'customer_location_ids' => 'array',
    ];

    public function permission()
    {
        return $this->hasOne(Permission::class, 'id', 'permission_id');
    }
}
