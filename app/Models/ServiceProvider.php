<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ServiceProvider extends Model
{

	use SoftDeletes;

    const RAQTAN = 1;
    const RAQTAN_SPHERE = 2;
    const ATIF_ALI_KHAN = 3;
    const GENERAL_PROFILE = 'GENERAL_PROFILE';
    const RAQTAN_PROFILE = 'RAQTAN_PROFILE';
    const SP_PROFILE 		= 'SP_PROFILE';
    const ACTIVE = 'ACTIVE';
    const INACTIVE = 'INACTIVE';

    const IS_SPHEREY_PRO_UAE_STAGING = 58;
    const IS_SPHEREY_PRO_UAE_PRODUCTION = 24;
    const IS_SPHEREY_PRO = 1;

}
