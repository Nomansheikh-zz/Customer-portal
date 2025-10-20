<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class JobStatus extends Model
{
	use SoftDeletes;
	const OPEN = 1;
	const TECHNICIAN_REACHED = 2;
	const IN_PROGRESS = 3;
	const COMPLETED = 4;
	const INVOICED = 34;
	const REPAIRED = 32;
	const INVOICED_NOT_PAID = 33;
	const INVOICED_PAID = 34;
	const PENDING_APPROVAL = 31;
	const JOB_ALLOCATED = 24;
	const COLLECT_CASH = 35;
	const RENTAL_INSTALLATION = 36;
	const UNINSTALLATION = 37;
	const REDY_FOR_SERVICE = 38;
	const INSTALLATION_COMPLETED = 39;
	const UNINSTALLATION_COMPLETED = 40;
	const READY_FOR_SERVICE_COMPLETED = 41;
	const CANCELLED = 16;
	const READY_TO_INVOICE = 1;
	const REPAIR = 9;
	const REQUEST_PARTS = 20;
	const REQUEST_APPROVAL = 21;
	const QUOTATION_IN_PROGRESS = 28;
	const PARTS_DISPATCHED = 23;
	const PARTS_ON_ORDER = 29;
	const CLOSED = 19;
	const PENDING_CONFIRMATION=30;
}
