<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class QuotationDetail extends Model
{
    //protected $connection = 'tenant';
	use SoftDeletes;
	const SPHERE_SPARE_PART = 'SPHERE_SPARE_PART';
	const SPARE_PART_SERVICE = 'SPARE_PART_SERVICE';
	const SPARE_PARTS = 'SPARE_PARTS';
	const LOCAL_SPARE_PARTS = 'LOCAL_SPARE_PART';
}
