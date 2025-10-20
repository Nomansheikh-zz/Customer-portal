<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
//use Yadakhov\InsertOnDuplicateKey;

class JobTechnicalReport extends Model
{
    //protected $connection = 'tenant';
	use SoftDeletes;
	//use InsertOnDuplicateKey;

    const DIAGNOSIS = 'DIAGNOSIS';
    const RESOLUTION = 'RESOLUTION';
    protected $with = ['actions','causes','findings'];

    public function actions()
    {
        return  $this->hasMany(JobTechnicalReportAction::class,'job_technical_report_id','id')
                        ->join('technical_report_actions', function ($join){
                            $join->on('technical_report_actions.id', '=', 'job_technical_report_actions.technical_report_action_id');
                        })
                       ->orderByDesc('job_technical_report_actions.updated_at');
    }
    public function causes()
    {
        return  $this->hasMany(SphereJobTechnicalReportCause::class,'job_technical_report_id','id')
                        ->join('sphere_technical_report_causes', function ($join){
                            $join->on('sphere_technical_report_causes.id', '=', 'sphere_job_technical_report_causes.sphere_technical_report_cause_id');
                        })
                        ->orderByDesc('sphere_job_technical_report_causes.updated_at');

            ;
    }
    public function findings()
    {
        return $this->hasMany(SphereJobTechnicalReportFinding::class, 'job_technical_report_id', 'id')
            ->join('sphere_technical_report_findings', function ($join) {
                $join->on('sphere_technical_report_findings.id', '=', 'sphere_job_technical_report_findings.sphere_technical_report_finding_id');
            })
            ->orderByDesc('sphere_job_technical_report_findings.updated_at');
    }
}
