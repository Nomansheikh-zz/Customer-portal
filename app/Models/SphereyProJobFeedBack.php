<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SphereyProJobFeedBack extends Model
{
    use SoftDeletes;
    protected $table = 'spherey_pro_job_feedbacks';
    protected $fillable = ['id','rating','behaviour_rating','service_rating','review','job_id','is_web'];
}
