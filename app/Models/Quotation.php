<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Quotation extends Model
{
    const SENT='SENT';
    const EXPIRED='EXPIRED';
    const ACCEPT='ACCEPT';
    const REJECT='REJECT';
    const PENDING='PENDING';
 	use SoftDeletes;
   public $with =['quotationDetail'];

   public function quotationDetail()
    {
         return  $this->hasMany(QuotationDetail::class,'quotation_id','id');

    }
}
