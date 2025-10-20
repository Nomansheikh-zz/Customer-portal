<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class InvoiceDetail extends Model
{
	use SoftDeletes;

    protected $table = 'invoice_details';
    protected $fillable = ['invoice_id', 'is_part', 'technician_id', 'service_provider_id' ,'file_name' ,'created_at', 'updated_at'];
}
