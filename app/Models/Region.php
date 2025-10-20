<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Region extends Model
{
	use SoftDeletes;
	const KHB = 5;
	const RIY = 6;
	const JED = 7;
	const EASTERN = 5;
	const CENTRAL = 6;
	const WESTERN = 7;
}
