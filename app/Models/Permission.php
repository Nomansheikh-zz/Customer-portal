<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Permission extends Model
{
    public const JOBS_SLUGS = [
        'VIEW_JOBS' => 'view-jobs',
        'CREATE_JOBS' => 'create-jobs',
        'UPDATE_JOBS' => 'update-job',
        'APPROVE_JOB' => 'approve-job',
    ];
    const CREATE_JOBS = 'create-jobs';
    const CREATE_PPM = 'create-ppm';
    const ADD_EQUIPMENTS = 'add-equipments';
    const VIEW_JOB_ID = 109;
    const VIEW_EQUIPMENT_ID = 105;
    const CREATE_JOBS_ID = 108;
}
