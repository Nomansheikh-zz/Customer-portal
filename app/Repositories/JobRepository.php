<?php

namespace App\Repositories;

use Carbon\Carbon;
use App\Models\Job;
use GuzzleHttp\Client;
use App\Helpers\Helper;
use App\Models\Invoice;
use App\Models\JobImage;
use App\Models\JobStatus;
use App\Models\SparePart;
use App\Constants\JobType;
use App\Models\CheckoutLog;
use App\Models\FeedbackOption;
use App\Constants\ServiceProvider;
use Illuminate\Support\Facades\Log;
use App\Models\SphereyProJobFeedbackOption;
use App\Models\SphereProductCategoryProblemOption;
use App\Models\JobPayment;
use App\Models\JobPaymentDoc;
use App\Models\TimeZone;
use App\Models\Quotation;
class JobRepository
{
    protected $model;

    public function __construct(Job $model)
    {
        $this->model = $model;
    }

    public function getFilteredJobs(array $data, $columns = [])
    {
        $typeIds = [
            JobType::REGULAR_SERVICE,
            JobType::REGULAR_MAINTENANCE_ID,
            JobType::PREVENTAIVE_MAINTENANCE_ID,
            JobType::INSTALLATION_SERVICE_ID
        ];

        $result = $this->model->with([
                'invoice'
            ])->withJobTypes()
            ->filterServiceProvider([
                ServiceProvider::RAQTAN,
                ServiceProvider::RAQTAN_SPHERE
            ])
            ->filterByCustomer($data['customer_id']);
            if($data['job_customer_status']){
                $result = $result->filterByCustomerStatus($data['job_customer_status']);
            }

            $result = $result->withRelatedTables();

            if(!empty($columns)){
                $result = $result->select($columns);
            }else{
                $result = $result->selectFields();
            }

            $result = $result->when($data['job_pending_feedback']??null, function($query){
                $query->whereHas('jobFeedback', function($q){
                    $q->whereNull('rating');
                });
            })
            ->when($data['search'], function ($query) use ($data) {
                $searchTerms = array_map('trim', explode(',', $data['search']));
                $query->where(function($q) use ($data, $searchTerms) {
                    // Apply multi-value search for job_number
                    $q->where(function($subQuery) use ($searchTerms) {
                        foreach ($searchTerms as $term) {
                            if(!empty($term)){
                                $subQuery->orWhere('jobs.job_number', 'like', "%{$term}%");
                            }
                        }
                    });

                    // Apply search conditions for other columns
                    $q->orWhere('jobs.description', 'like', "%{$data['search']}%")
                    ->orWhere('jobs.additional_note_problem', 'like', "%{$data['search']}%")
                    ->orWhere('jobs.po_number', 'like', "%{$data['search']}%")
                    ->orWhere('jobs.customer_ticket_number', 'like', "%{$data['search']}%")
                    ->orWhere('jobs.job_reference_number', 'like', "%{$data['search']}%");
                });
            })
            ->when($data['start_date'], function ($query) use ($data){
                $query->whereDate('jobs.created_at', '>=', Carbon::parse($data['start_date'])->format('Y-m-d'));
            })
            ->when($data['end_date'] ?? null, function ($query) use ($data){
                $query->whereDate('jobs.created_at', '<=', Carbon::parse($data['end_date'])->format('Y-m-d'));
            })
            ->when($data['id'] ?? null, function ($query) use ($data){
                $query->where('jobs.id', '=', $data['id']);
            })
            ->when($data['branch_id'] ?? null, function ($query) use ($data){
                $query->where('customer_locations.id', '=', $data['branch_id']);
            })
            ->when($data['region_id'] ?? null, function ($query) use ($data){
                $query->where('customer_locations.region_id', '=', $data['region_id']);
            })
            ->when($data['restaurant_id'] ?? null, function ($query) use ($data){
                $query->where('customer_locations.restaurant_id', '=', $data['restaurant_id']);
            })
            ->where([
                ['jobs.parent_id', '=', 0],
                ['jobs.is_pull_out', '=', 0],
                ['jobs.is_sphere', '=', 1],
            ])
            ->where(function ($query) use ($typeIds) {
                $query->whereIn('jobs.type_id', $typeIds)
                    ->orWhere('job_types.is_predefined', 1);
            })
            ->orderBy('jobs.id', 'desc');

        return $result;
    }
    public function getTimeLineData(int $id){
        $job = $this->model->find($id);
        return  $job->timeLines;
    }
    public function getPaymentData(object $data){
        $payment_detail = null;
        $region_configuration = Helper::getConfigurationByServiceProviderId($data->service_provider_id);
        $invoiceTotal = \DB::table('invoices')
            ->where('job_id', $data->id)
            ->where('payment_method', 'CASH')
            ->orderBy('id', 'desc')
            ->value('total');
        $quotationTotal = \DB::table('quotations')
            ->where('job_id', $data->id)
            ->orderBy('id', 'desc')
            ->value('total');
        if(!empty($region_configuration)){
            $spCurrency = $region_configuration->currency;
        }
        if (empty($data->is_warranty)) {
            if ($data->status_id == JobStatus::INVOICED_PAID) {
                $payment_detail = new \stdClass;
                $payment_detail->amount = $spCurrency.' '.$invoiceTotal;
                $payment_detail->transaction_id = null;
                $payment_detail->payment_type = 'CASH';
                $payment_detail->created_at =Carbon::parse($data->created_at)->toDateTimeString();
                $payment_detail->created_at_formatted = Carbon::parse($data->created_at)->format('M d, Y H:i:s');
            }
        }
        if ($data->is_payment) {
            $paymentDetail = CheckoutLog::where('job_id', $data->id)
                ->where('call_type', 'charge')
                ->orderBy('id', 'desc')
                ->first(['created_at', 'payment_type', 'log']);

            if (!empty($paymentDetail)) {
                $payment_detail = new \stdClass;
                $paymentDetailLog = json_decode($paymentDetail->log);
                $paymentDetailLogValue = null;
                $paymentDetailLogCurrency = 'SAR';
                $paymentDetailLogId = null;
                if(!empty($paymentDetailLog)){
                    $paymentDetailLogValue = !empty($paymentDetailLog->value) ? $paymentDetailLog->value / 100 : null;
                    if (empty($paymentDetailLogValue) && isset($paymentDetailLog->amount)) {
                        $paymentDetailLogValue = !empty($paymentDetailLog->amount) ? $paymentDetailLog->amount / 100 : null;
                    }

                    if(empty($paymentDetailLogValue)) {
                        $paymentDetailLogValue = $invoiceTotal;
                    }

                    if (!empty($quotationTotal) && empty($paymentDetailLogValue)) {
                        $paymentDetailLogValue = $quotationTotal;
                    }


                    $paymentDetailLogCurrency = !empty($paymentDetailLog->currency) ?  $paymentDetailLog->currency : 'SAR';
                    $paymentDetailLogId = !empty($paymentDetailLog->id) ? $paymentDetailLog->id : null;
                }
                $payment_detail->amount = $paymentDetailLogCurrency.' '.$paymentDetailLogValue;
                $payment_detail->transaction_id = $paymentDetailLogId;
                $payment_detail->payment_type = $paymentDetail->payment_type;
                $time_zone = TimeZone::DEFAULT_TIME_ZONE;
                $payment_detail->created_at =Carbon::parse($paymentDetail->created_at)->toDateTimeString();
                $payment_detail->created_at_converted =Carbon::parse($paymentDetail->created_at)->setTimezone($time_zone)->toDateTimeString();
                $payment_detail->created_at_formatted = Carbon::parse($paymentDetail->created_at)->format('M d, Y H:i:s');
            }else{
                $bankPaymentDetail = Invoice::where('job_id', $data->id)->orderBy('id', 'desc')->select('id', 'total','bank_transaction_reference','created_at','payment_method')->first();
                if (!empty($bankPaymentDetail)) {
                    $payment_detail = new \stdClass;
                    $payment_detail->amount = $spCurrency.' '.$bankPaymentDetail->total;
                    $payment_detail->transaction_id = $bankPaymentDetail->bank_transaction_reference;
                    $payment_detail->payment_type = $bankPaymentDetail->payment_method;
                    $payment_detail->created_at =Carbon::parse($bankPaymentDetail->created_at)->toDateTimeString();
                    $payment_detail->created_at_formatted = Carbon::parse($bankPaymentDetail->created_at)->format('M d, Y H:i:s');
                }
            }
        }
        return $payment_detail;
    }
    public function getQuotationData(int $id){
        $job = $this->model->find($id);
        if(!empty($job->quotation)){
            $job->quotation->file_name_no_ext  = strtoupper(pathinfo($job->quotation->file_name, PATHINFO_FILENAME));
            $quotationDetailTableMapping = [
                'SPARE_PART_SERVICE' => 'spare_parts',
                'LOCAL_SPARE_PART' => 'spare_parts',
                'SPHERE_SPARE_PART' => 'sphere_service_provider_spare_parts',
            ];
            if (!empty($job->quotation->quotationDetail)) {
                foreach ($job->quotation->quotationDetail as $quotationDetail) {
                    $table = $quotationDetailTableMapping[$quotationDetail->item_type] ?? 'spare_parts';
                    $quotationDetailData = \DB::table($table)
                        ->where('id', $quotationDetail->item_id)
                        ->first(['description', 'item_number']);
                    if ($quotationDetailData) {
                        $quotationDetail->description = $quotationDetailData->description;
                        $quotationDetail->item_number = $quotationDetailData->item_number;
                    }
                }
            }
        }
        return  $job->quotation;
    }

    public function getJobImages(int $id){
        $job = $this->model->find($id);
        $imagesByTechnician = $job->jobTechnicianImages;
        $imagesByCustomer = $job->jobCustomerImages;
        $data = [
            'imagesByTechnician' => [],
            'imagesByCustomer' => [],
        ];
        if(!empty($imagesByTechnician)){
            foreach ($imagesByTechnician as $image){
                $data['imagesByTechnician'][] = $this->getJobImageDetails($image->id);
            }
        }

        if(!empty($imagesByCustomer)){
            foreach ($imagesByCustomer as $image){
                $data['imagesByCustomer'][] = $this->getJobImageDetails($image->id);
            }
        }
        return  $data;
    }
    public function getJobImageDetails(int $id){
        $data =  [];
        $data['path'] = '';
        $jobImage = JobImage::where('id',$id)->first();
        if(!empty($jobImage)){
            $data['file_name'] = $jobImage->file_name;
            $data['media_type'] = $jobImage->media_type;
             if($_SERVER['SERVER_NAME'] === 'staging.sphere-app.com' || $_SERVER['SERVER_NAME'] === 'sphere-app.com'){
                 $link = \URL::to('storage/files/job_file/'.$data['file_name']);
             }else{
                 $link = \Storage::url(config('app.files.job_file.storage_path').'/'.$data['file_name'] );
             }
            $data['path'] = $link;
            if (strpos($data['file_name'], '.') !== false && $data['media_type']  != 'video') {
                list($file, $extension) = explode('.', $data['file_name']);
                $fileFolder = config('app.files.job_file.folder_name') . "/" . $file;
                $data['thumb'] = Helper::getFileUrl($fileFolder . '@thumb.' . $extension);
              //  $imageCheck = $fileFolder . '.' . $extension;
              //  $thumbCheck = $fileFolder . '@thumb.' . $extension;
             /*   if (!\Storage::exists($thumbCheck)) {
                    //check thumb exist or not if not then generate.
                    if ((!\Storage::exists($thumbCheck) && $data['media_type'] != 'video') && \Storage::exists($imageCheck)) {
                        // open an image file
                        $img = \Image::make(file_get_contents($data['path']));
                        // resize image instance
                        $img->fit(500, 500, function($contraint){
                            $contraint->aspectRatio();
                        });
                        //new file name
                        $random_name = $file.'@thumb.'.$extension;
                        $image_name = config('app.files.job_file.folder_name').'/'.$random_name;
                        //new file store
                        \Storage::put($image_name, $img->stream());
                        $data['thumb'] = \Storage::url($image_name);
                    }else{
                        $data['thumb'] = '';
                    }
                }*/
                /*override original image with reduced image*/
                if(!empty($data['thumb'])){
                    $data['path'] = $data['thumb'];
                }
            }
        }
        return $data;
    }

    public function getJobTypeData(int $id){
        $job = $this->model->find($id);
        return  $job->jobType;
    }

    public function getJobProblemOptions(int $id) {
        $sphereProductCategoryProblemOption = new  SphereProductCategoryProblemOption();
        $results = $sphereProductCategoryProblemOption->join('job_product_category_problem_options', 'job_product_category_problem_options.sphere_product_category_problem_option_id', '=', 'sphere_product_category_problem_options.id')
            ->where('job_product_category_problem_options.job_id', $id)
            ->get(['sphere_product_category_problem_options.title_en', 'sphere_product_category_problem_options.title_ar', 'is_other', 'job_product_category_problem_options.title as other_title', 'sphere_product_category_problem_options.id', 'sphere_product_category_problem_options.parent_id', 'job_product_category_problem_options.id as job_option_id'])
            ->toArray();

        if (!empty($results)) {
            foreach($results as $key => $result) {
                $treeArray = [];
                if (!empty($result['parent_id'])) {
                    $treeArray =$sphereProductCategoryProblemOption->getParentTree($result['parent_id']);
                    $tree = implode(" -> ",$treeArray);

                    if (!empty($result['is_other'])) {
                        $tree = !empty($treeArray) ? $tree .' -> '. $result['title_en'].' -> '. $result['other_title'] : $result['title_en'].' -> '.$result['other_title'];
                    } else {
                        $tree = !empty($treeArray) ? $tree .' -> '. $result['title_en'] : $result['title_en'];
                    }
                } else {
                    if (!empty($result['is_other'])) {
                        $tree = $result['title_en'].' -> '.$result['other_title'];
                    } else {
                        $tree = $result['title_en'];
                    }
                }
                $results[$key]['options_tree'] = $tree;
                $results[$key]['options_parent_tree'] = $treeArray;
            }
        }

        return $results;
    }
    public function getJobFeedbackData(int $id){
        $job = $this->model->find($id);
        if(!empty($job->jobFeedback)){
            $feedback_option_ids = SphereyProJobFeedbackOption::where('spherey_pro_job_feedback_id', $job->jobFeedback->id)->pluck('feedback_options')->toArray();
            $selected_feedback_options = FeedbackOption::whereIn('id', $feedback_option_ids)->where('status', 'ACTIVE')->select('id', 'title', 'title_ar')->get()->toArray();
            $job->jobFeedback->is_other_feedback = false;
            $job->jobFeedback->selected_feedback_options = array_map(function($obj) use($job) {
                if($obj['id'] == FeedbackOption::OTHER_OPTION) {
                    $job->jobFeedback->is_other_feedback = true;
                }
                $obj['id'] = Helper::hashid_encode($obj['id']);
                return $obj;
            }, $selected_feedback_options);
        }
        return  $job->jobFeedback;
    }
    public function getJobPaymentData(int $id){
            $data  =  new \StdClass;
            $data->job_payments = null;
            $data->job_payment_docs = null;
            $data->job_payment_refund = null;
            $jobPayments = JobPayment::where('job_id', $id)->orderBy('id', 'DESC')->get();
            $jobPaymentDocs = JobPaymentDoc::where('job_id', $id)->get();
            $getLastQuotationTotal = (string) 0.0;
            $getLastQuotation = Quotation::where('job_id','=',$id)->orderBy('id', 'desc')->first();
            $data->current_quotation_total_remaining_amount = $getLastQuotationTotal;
            $lastPaidJobPaymentVerified = JobPayment::where('job_id', $id)->where('payment_verified',  '=',1)->orderBy('id', 'DESC')->first();
            $lastPaidJobPaymentPartial = JobPayment::where('job_id', $id)->where('is_partial_transaction', '=',1)->orderBy('id', 'DESC')->first();
            $lastPaidJobPaymentVerifiedId = isset($lastPaidJobPaymentVerified->id) ? $lastPaidJobPaymentVerified->id : null;
            $lastPaidJobPaymentPartialId = isset($lastPaidJobPaymentPartial->id) ? $lastPaidJobPaymentPartial->id : null;
            if ($lastPaidJobPaymentPartialId > $lastPaidJobPaymentVerifiedId) {
                $jobPaymentLast =$lastPaidJobPaymentPartial;
            } else {
                $jobPaymentLast = $lastPaidJobPaymentVerified;
            }

            $lastAlreadyPaid = 0;
        if (!empty($jobPayments)) {
            foreach ($jobPayments as $key => $jobPayment) {
                $jobPayment->job_payment_id_docs = [];
                $jobPaymentIdDocs = JobPaymentDoc::where('job_payment_id', $jobPayment->id)
                    ->whereIn('type', [JobPaymentDoc::ADMIN_BANKWIRE, JobPaymentDoc::CUSTOMER_BANKWIRE])
                    ->get();
                if (!empty($jobPaymentIdDocs)) {
                    foreach ($jobPaymentIdDocs as $jobPaymentIdDoc) {
                        $jobPaymentIdDoc->file_path = $jobPaymentIdDoc->file_path = !empty($jobPaymentIdDoc->file_name) ? Helper::getFileUrl(config('app.files.job_file.folder_name').'/'.$jobPaymentIdDoc->file_name) : '';
                    }
                }
                $jobPayment->job_payment_id_docs = $jobPaymentIdDocs;
                $jobPayment->payment_mode_text = $jobPayment->payment_mode;
                $jobPayment->payment_status = 'Un Paid';
                if ($jobPayment->payment_mode == JobPayment::BANKWIRE  && empty($jobPayment->payment_verified) && empty($jobPayment->is_reject) && empty($jobPayment->is_partial_transaction)) {
                    $jobPayment->payment_status = 'Awaiting admin confirmation';
                }

                if ($jobPayment->payment_mode == JobPayment::BANKWIRE  && !empty($jobPayment->payment_verified)) {
                    $jobPayment->payment_status = 'Paid';
                }

                if ($jobPayment->payment_mode == JobPayment::CREDIT) {
                    $jobPayment->payment_status = 'Paid';
                }

                if ($jobPayment->payment_mode == JobPayment::ALREADY_PAID) {
                    $jobPayment->payment_status = 'Already Paid';
                }

                if ($jobPayment->payment_mode == JobPayment::QUOTATION_ACCEPT) {
                    $jobPayment->payment_mode_text = '-';
                }
                if ($jobPayment->payment_mode == JobPayment::CREDIT) {
                    $jobPayment->payment_mode_text = 'Credit Card';
                }

                if (!empty($jobPayment->is_partial_transaction)) {
                    $jobPayment->payment_status = 'Partially Paid';
                }


                $jobPayment->file_type = 'image';
                if($jobPayment->file_name) {
                    $fileTypes = explode(".", $jobPayment->file_name);
                    $jobPayment->file_type = isset($fileTypes[1]) ? $fileTypes[1] : 'image';
                }

                $jobPayment->refund_file_type = 'image';
                if($jobPayment->refund_image) {
                    $fileTypes = explode(".", $jobPayment->refund_image);
                    $jobPayment->refund_file_type = isset($fileTypes[1]) ? $fileTypes[1] : 'image';
                }

                $jobPayment->file_path = !empty($jobPayment->file_name) ? Helper::getFileUrl(config('app.files.job_file.folder_name').'/'.$jobPayment->file_name) : '';
                $jobPayment->refund_file_path = !empty($jobPayment->refund_image) ? Helper::getFileUrl(config('app.files.job_file.folder_name').'/'.$jobPayment->refund_image) : '';
                $jobPayment->created_at_converted = Carbon::parse($jobPayment->created_at)->format('M d, Y');
                $jobPayment->updated_at_converted = Carbon::parse($jobPayment->updated_at)->format('M d, Y');

                $time_zone = TimeZone::DEFAULT_TIME_ZONE;

                $jobPayment->created_at_converted_text = Carbon::parse($jobPayment->created_at)->setTimezone($time_zone)->format('M d, Y H:i:s');
                $jobPayment->updated_at_converted_text =Carbon::parse($jobPayment->updated_at)->setTimezone($time_zone)->format('M d, Y H:i:s');
                $jobPayment->refund_at_converted_text =Carbon::parse($jobPayment->refund_at)->setTimezone($time_zone)->format('M d, Y H:i:s');

                if (!empty($jobPayment->balance_refund)) {
                    $data->job_payment_refund = $jobPayment;
                }

                $jobPayment->amount_paid_already = 0.0;
                if ($jobPayment->balance_amount >= 0) {
                    $jobPayment->amount_paid_already = $jobPayment->total_amount - $jobPayment->partial_remaining_amount;
                } else {
                    $jobPayment->amount_paid_already = $jobPayment->total_amount + abs($jobPayment->balance_amount);
                }

                $jobPayment->amount_paid_already = (string) $jobPayment->amount_paid_already;
                $data->job_payments = $jobPayments;
                if ($key == 0) {
                    if ($jobPayment->balance_amount < 0) {
                        $lastAlreadyPaid = $jobPayment->total_amount + abs($jobPayment->balance_amount);
                    } else {
                        $lastAlreadyPaid = $jobPayment->amount_paid_already;
                    }
                }
            }
        }
        $status_id = Job::where('id',$id)->value('status_id');
        if (!empty($getLastQuotation)) {
            if ($getLastQuotation->status == Quotation::SENT && $status_id == JobStatus::REQUEST_APPROVAL) {
                #$jobPaymentLast = isset($jobPayments[0]) ? $jobPayments[0] : null;
                if (!empty($jobPaymentLast)) {
//                        if ($jobPaymentLast->partial_remaining_amount > 0) {
                    $getLastQuotationTotal = $getLastQuotation->total - $lastAlreadyPaid;
//                        } else {
//                            $getLastQuotationTotal = $getLastQuotation->total - $jobPaymentLast->amount_paid;
//                        }
                } else {
                    $getLastQuotationTotal = $getLastQuotation->total;
                }
            }
        }

        if ($getLastQuotationTotal < 0) {
            $getLastQuotationTotal =  $getLastQuotationTotal;
        }

        $data->current_quotation_total_remaining_amount = (string) $getLastQuotationTotal;
            if (!empty($jobPaymentDocs)) {
                foreach ($jobPaymentDocs as $jobPaymentDoc) {
                    $jobPaymentDoc->file_path = !empty($jobPaymentDoc->file_name) ? Helper::getFileUrl(config('app.files.job_file.folder_name').'/'.$jobPaymentDoc->file_name) : '';

                    $time_zone = !empty($time_zone) ? $time_zone : TimeZone::DEFAULT_TIME_ZONE;
                    $jobPaymentDoc->created_at_converted_text =Carbon::parse($jobPaymentDoc->created_at)->setTimezone($time_zone)->format('M d, Y H:i:s');

                    $data->job_payment_docs = $jobPaymentDocs;
                }
            }
                return  $data;
    }

    public function getFeedbackOptions()
    {
        return FeedbackOption::where('status', 'ACTIVE')->get()->toArray();
    }

    public function getJobTechnicalReportData(int $id){
        $job = $this->model->find($id);
        return  $job->technicalReports;
    }
    public function getAxInvoices(int $id){
        $job = $this->model->find($id);
        return  $job->axInvoices;
    }

    public function updateJobAfterPaymentSuccess($data = [], $is_predefined = 0)
    {
        try {
            // Create Guzzle HTTP client
            $client = new Client();

            // Define API endpoint
            $url = config('app.spherey_api_url').'checkout/success';

            if($is_predefined){
                $url .= '/predefined';
            }

            $queryParams = [
                'cko-session-id'    => $data['cko-session-id'],
                'type'              => $data['type'] ?? null,
                'userid'            => $data['userid'],
                'is_predefined'     => $data['is_predefined'],
                'delivery_order_id' => $data['delivery_order_id'] ?? null,
                'is_mobile'         => $data['is_mobile'] ?? null,
                'is_card'           => $data['is_card'] ?? null,
                'job_id'            => $data['job_id'],
            ];

            // Make GET request with query parameters
            $response = $client->request('GET', $url, [
                'query' => $queryParams,
                'headers' => [
                    'Accept' => 'application/json', // Optional header
                ],
            ]);

            // Decode the response
            $data = json_decode($response->getBody()->getContents(), true);

            // Log response
            Log::info('Techplanner Api Response:', [
                'url' => $url,
                'queryParams' => $queryParams,
                'status_code' => $response->getStatusCode(),
                'body' => $data,
            ]);

            // Return JSON response
            return $data;

        } catch (\Exception $e) {
            Log::debug('Techplanner Api Exception: ', [
                'Function' => __FUNCTION__,
                'Exception' => $e->getMessage()
            ]);

            // Handle exceptions
            return false;
        }
    }

    public function updateJobAfterPaymentFailed($data = [], $is_predefined = 0)
    {
        try {
            // Create Guzzle HTTP client
            $client = new Client();

            // Define API endpoint
            $url = config('app.spherey_api_url').'checkout/fail';

            if($is_predefined){
                $url .= '/predefined';
            }

            $queryParams = [
                'cko-payment-token'    => $data['cko-session-id'],
                'type'              => $data['type'] ?? null,
                'userid'            => $data['userid'],
                'job_id'            => $data['job_id'],
            ];

            // Make GET request with query parameters
            $response = $client->request('GET', $url, [
                'query' => $queryParams,
                'headers' => [
                    'Accept' => 'application/json', // Optional header
                ],
            ]);

            // Decode the response
            $data = json_decode($response->getBody()->getContents(), true);

            // Log response
            Log::info('Techplanner Api Response:', [
                'url' => $url,
                'queryParams' => $queryParams,
                'status_code' => $response->getStatusCode(),
                'body' => $data,
            ]);

            // Return JSON response
            return $data;

        } catch (\Exception $e) {
            Log::debug('Techplanner Api Exception: ', [
                'Function' => __FUNCTION__,
                'Exception' => $e->getMessage()
            ]);

            // Handle exceptions
            return false;
        }
    }
    public function getJobCustomerData(int $id){
        $job = $this->model->find($id);
        return  $job->customer;
    }
}

