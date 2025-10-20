<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class CustomerJobOperationContact extends Model
{
    use SoftDeletes;
    const REQUEST_PART = 'REQUEST_PART';
}
