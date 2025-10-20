<?php

namespace App\Constants;

class JobCustomerStatus
{
	const AWAITING_CONFIRMATION = 1;
	const APPOINTMENT_CONFIRMED = 2;
	const WORK_IN_PROGRESS = 3;
	const AWAITING_QUOTATION_APPROVAL = 4;
	const AWAITING_PARTS = 5;
	const AWAITING_SIGNATURE = 6;
	const INVOICED_NOT_PAID = 7;
	const INVOICED_PAID = 8;
	const SIGNED_CLOSED = 9;	
	const SERVICE_CANCELLED = 10;	
	const AWAITING_APPROVAL = 11; // Repaired
}
