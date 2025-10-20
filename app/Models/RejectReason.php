<?php
namespace App\Models;

use App\Helpers\Helper;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class RejectReason extends Model
{
    use SoftDeletes;

    const TYPE_JOB = 'JOB';
    const  WARRANTY_REJECT = 'WARRANTY_REJECT';
    const  WARRANTY_APPROVE = 'WARRANTY_APPROVE';
    const  QUOTATION_REJECT = 'QUOTATION_REJECT';

    public function scopeActive($query)
    {
        return $query->where('is_active', 1);
    }

    public function scopeInActive($query)
    {
        return $query->where('is_active', 0);
    }

    public function scopeType($query, $value)
    {
        return $query->where('type', $value);
    }

    public function getEncodedIdAttribute()
    {
        return Helper::hashid_encode($this->id);
    }
}
