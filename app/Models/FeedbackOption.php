<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FeedbackOption extends Model
{

    use SoftDeletes;
    const OTHER_OPTION = 1;
}
