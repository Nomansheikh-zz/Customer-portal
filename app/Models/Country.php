<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Country extends Model
{


    const ACTIVE = 1;
    const IN_ACTIVE = 0;
    const SAUDI_ARABIA_ID = 195;
    const UNITED_ARAB_EMIRATES_ID = 234;
    const SAUDI_ARABIA_CODE = 'SA';
    const AUSTRALIA_ID = 14;
    const AUSTRALIA_CODE = 'AU';


    protected $table = "countries";


}
