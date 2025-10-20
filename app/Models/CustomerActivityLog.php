<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class CustomerActivityLog extends Model
{
    use SoftDeletes;

    protected $with = ['user'];
    protected $appends = ['formated_created_at'];

    public function user()
    {
        return  $this->hasOne(User::class,'id','user_id');
    }

    public function getformatedCreatedAtAttribute()
    {
        return $this->created_at->setTimezone(TimeZone::DEFAULT_TIME_ZONE)->toDateTimeString();
    }
}
