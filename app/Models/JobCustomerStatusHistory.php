<?php

namespace App\Models;

use App\Helpers\Helper;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class JobCustomerStatusHistory extends Model
{
	use SoftDeletes;

	//English
    const AWAITING_CONFIRMATION_TEXT = 'Awaiting Confirmation';
    const APPOINTMENT_CONFIRMED_TEXT = 'Appointment Confirmed';
    const WORK_IN_PROGRESS_TEXT = 'Work In Progress';
    const AWAITING_QUOTATION_APPROVAL_TEXT = 'Awaiting Quotation Approval';
    const AWAITING_PARTS_TEXT = 'Awaiting Parts';
    const SERVICE_CANCELLED_TEXT = 'Service Cancelled';
    const PRODUCT_WARRANTY_VOID_TEXT = 'Product warranty void';
    const INVOICED_NOT_PAID_TEXT = 'Invoiced (Not Paid)';
    const INVOICED_PAID_TEXT = 'Invoiced (Paid)';
    const COLLECT_CASH_TEXT = 'Collect Cash';
    const AWAITING_SIGNATURE_TEXT = 'Awaiting Signature';
    const SERVICE_CANCELLED_PAYMENT_TEXT = 'Service Payment Error';
    const AWAITING_APPROVAL_TEXT = 'Repaired';

    //Arabic
    const AWAITING_CONFIRMATION_TEXT_AR = 'في انتظار التأكيد';
    const APPOINTMENT_CONFIRMED_TEXT_AR = 'تم تأكيد الموعد';
    const WORK_IN_PROGRESS_TEXT_AR = 'قيد المعالجة';
    const AWAITING_QUOTATION_APPROVAL_TEXT_AR = 'في انتظار الموافقة على التسعيرة';
    const AWAITING_PARTS_TEXT_AR = 'في انتظار قطع الغيار';
    const SERVICE_CANCELLED_TEXT_AR = 'تم إلغاء الطلب';
    const PRODUCT_WARRANTY_VOID_TEXT_AR = 'ضمان المنتج باطل';
    const INVOICED_NOT_PAID_TEXT_AR = 'تمت الفوترة (غير مدفوع)';
    const INVOICED_PAID_TEXT_AR = 'تمت الفوترة (مدفوع)';
    const COLLECT_CASH_TEXT_AR = 'استلام الكاش';
    const AWAITING_SIGNATURE_TEXT_AR = 'في انتظار توقيع العميل';
    const SERVICE_CANCELLED_PAYMENT_TEXT_AR = 'خطأ في دفع الخدمة';
    const AWAITING_APPROVAL_TEXT_AR = 'انتظر القبول';

    public static $customerStatusHistory = [
        self::AWAITING_CONFIRMATION_TEXT,
        self::APPOINTMENT_CONFIRMED_TEXT,
        self::WORK_IN_PROGRESS_TEXT,
        self::AWAITING_QUOTATION_APPROVAL_TEXT,
        self::AWAITING_PARTS_TEXT,
        self::SERVICE_CANCELLED_TEXT,
        self::PRODUCT_WARRANTY_VOID_TEXT,
        self::INVOICED_NOT_PAID_TEXT,
        self::INVOICED_PAID_TEXT,
        self::COLLECT_CASH_TEXT,
        self::AWAITING_SIGNATURE_TEXT,
        self::SERVICE_CANCELLED_PAYMENT_TEXT,
        self::AWAITING_APPROVAL_TEXT,

    ];

    public static $customerStatusHistoryAR = [
        self::AWAITING_CONFIRMATION_TEXT => self::AWAITING_CONFIRMATION_TEXT_AR,
        self::APPOINTMENT_CONFIRMED_TEXT => self::APPOINTMENT_CONFIRMED_TEXT_AR,
        self::WORK_IN_PROGRESS_TEXT => self::WORK_IN_PROGRESS_TEXT_AR,
        self::AWAITING_QUOTATION_APPROVAL_TEXT => self::AWAITING_QUOTATION_APPROVAL_TEXT_AR,
        self::AWAITING_PARTS_TEXT => self::AWAITING_PARTS_TEXT_AR,
        self::SERVICE_CANCELLED_TEXT => self::SERVICE_CANCELLED_TEXT_AR,
        self::PRODUCT_WARRANTY_VOID_TEXT => self::PRODUCT_WARRANTY_VOID_TEXT_AR,
        self::INVOICED_NOT_PAID_TEXT => self::INVOICED_NOT_PAID_TEXT_AR,
        self::INVOICED_PAID_TEXT => self::INVOICED_PAID_TEXT_AR,
        self::COLLECT_CASH_TEXT => self::COLLECT_CASH_TEXT_AR,
        self::AWAITING_SIGNATURE_TEXT => self::AWAITING_SIGNATURE_TEXT_AR,
        self::SERVICE_CANCELLED_PAYMENT_TEXT => self::SERVICE_CANCELLED_PAYMENT_TEXT_AR,
        self::AWAITING_APPROVAL_TEXT => self::AWAITING_APPROVAL_TEXT_AR,
    ];

    protected $dates = [
        'updated_at',
    ];

    protected $appends = ['updated_at_converted', 'customer_status_id_decoded'];

    public function getTimZone()
    {
        $service_provider_id = null;
        if (!empty($this->job_id)) {
            $service_provider_id = \DB::table('jobs')->where('id', $this->job_id)->value('service_provider_id');
        }
        return Helper::getTimeZoneByServiceProviderId($service_provider_id);
    }

    public function getUpdatedAtConvertedAttribute()
    {
        //return $this->updated_at->setTimezone($this->getTimZone())->toDateTimeString();
        return $this->updated_at->toDateTimeString();
    }

    public function getExtraAttributes()
    {
        return ['updated_at_converted', 'customer_status_id_decoded'];
    }

    public function getCustomerStatusIdDecodedAttribute() {
        return $this->customer_status_id;
    }

}
