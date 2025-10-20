<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JobPaymentDoc extends Model
{
    const CUSTOMER_BANKWIRE = 'CUSTOMER_BANKWIRE';
    const ADMIN_BANKWIRE = 'ADMIN_BANKWIRE';
    const ADMIN_APPROVED_BANKWIRE = 'ADMIN_APPROVED_BANKWIRE';
    const ADMIN_REEJECT_BANKWIRE = 'ADMIN_REEJECT_BANKWIRE';
    const REFUND_PROOF ='REFUND_PROOF';
}
