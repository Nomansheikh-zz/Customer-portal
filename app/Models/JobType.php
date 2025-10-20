<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class JobType extends Model
{

//protected $connection = 'tenant';

	use SoftDeletes;

	const PROJECT_INSTALLATION = 'Project Installation';
	const INSTALLATION = 'Installation';
	const RENTAL_JOB = 'Rental Job';
	const WORKSHOP_REPAIR_PULL_OUT = 'Workshop Repair (Pull out)';
	const WORKSHOP_REPAIR_DROP_OFF = 'Workshop Repair (Drop off)';
	const MAINTENANCE_TYPE_CYCLES = 'CYCLES';
	const MAINTENANCE_TYPE_INSTALLATION = 'INSTALLATION';
    const MAINTENANCE_TYPE_MONTH   = 'MONTHS';
    const MAINTENANCE_TYPE_ANNUAL  = 'ANNUAL';
    const MAINTENANCE_TYPE_GENERAl = 'GENERAL';
    const PREVENTAIVE_MAINTENANCE = 'Preventive Maintenance';
    const REGULAR_SERVICE_FOR_DUBAI = 'Regular Service for Dubai';
    const REGULAR_MAINTENANCE = 'Regular Maintenance';
    const REGULAR_MAINTENANCE_ID = 21;
    const PREVENTAIVE_MAINTENANCE_ID = 2;
    const INSTALLATION_SERVICE_ID = 17;
    const SPHERE = 'sphere';

    const REGULAR_SERVICE = 8;
}
