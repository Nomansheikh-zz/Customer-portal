<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class JobPayment extends Model
{
    use SoftDeletes;

    const  CREDIT = 'CREDIT';
    const BANKWIRE = 'BANKWIRE';
    const WARRANTY = 'WARRANTY';
    const ALREADY_PAID = 'ALREADY_PAID';
    const QUOTATION_ACCEPT= 'QUOTATION_ACCEPT';
    const PAYMENT_REJECT= 'PAYMENT_REJECT';
}
