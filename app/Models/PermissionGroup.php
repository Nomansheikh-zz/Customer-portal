<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Yadakhov\InsertOnDuplicateKey;

class PermissionGroup extends Model
{

	use SoftDeletes;

	const MANAGE_CATALOG = 'Manage Asset';
	const MANAGE_CATALOG_AR = 'إدارة الممتلكات';
	const MANAGE_JOB = 'Manage Jobs';
	const MANAGE_JOB_AR = 'إدارة الوظائف';
	const MANAGE_CATALOG_ID = 1;
	const MANAGE_JOB_ID = 2;
}
