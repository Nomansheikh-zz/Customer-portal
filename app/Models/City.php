<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class City extends Model
{
    use SoftDeletes;
    const DAMMAM  = 11;
	const DHAHRAN = 12;
	const JEDDAH  = 37;
	const KHOBAR  = 48;
	const RIYADH  = 70;
	const MADINAH  = 56;
	const QATIF  = 63;
	const TARUT  = 189;
	const SEIHAT  = 71;
	const ANAK  = 155;
	const SAFWA  = 181;

	const RAJAL_ALMAA  = 175;
	const ABHA  = 1;
	const KHAMIS_MUSHAIT  = 45;
	const AR_RASS  = 68;
	const UNAIZAH  = 79;
	const UYUN_AL_JIWA  = 80;
	const AL_BIKERYAH  = 143;
	const BADAYA  = 159;
	const RAFAYA_ALGIMSH  = 174;
	const RIYADH_AL_KHABRA  = 177;
	const BURAYDAH  = 9;
	const HAIL  = 29;
	const QASSIM  = 171;
	const AL_KHUTT  = 49;
	const JIZAN  = 39;
	const ABU_ARISH  = 138;
	const SABYA  = 180;
	const SAMTAH  = 183;
	const AL_TUWAL  = 158;
	const BAYSH  = 160;
	const YANBU = 83;

    const AMC_CITY_IDS =[11,12,37,48,70];


}
