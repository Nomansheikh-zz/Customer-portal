<?php
namespace App\Http\Controllers\Api;

use stdClass;
use Carbon\Carbon;
use App\Models\Job;
use App\Models\JobType;
use App\Models\JobStatus;
use App\Constants\JobCustomerStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\ReportRequest;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class DashboardController extends Controller
{
    public function dashboard_reports(ReportRequest $request)
    {
        $requestData = $request->validated();

        $type_ids = [JobType::REGULAR_SERVICE,JobType::REGULAR_MAINTENANCE_ID,JobType::PREVENTAIVE_MAINTENANCE_ID,JobType::INSTALLATION_SERVICE_ID];

        $baseQuery = Job::filterByCustomer(Auth::user()->customer_id)
        ->withRelatedTables()
        ->withJobTypes()
        ->where(function ($query) use ($type_ids) {
            $query->whereIn('jobs.type_id', $type_ids)
                ->orWhere('job_types.is_predefined', 1);
        })
        ->where(function ($query) {
            $query->whereNotIn('jobs.service_provider_id', [1, 2])
                ->orWhereNotNull('jobs.service_provider_id');
        })
        ->where('jobs.created_at', '>=', Carbon::create(2023, 7, 1, 0, 0, 0))
        ->where('jobs.is_sphere', 1)
        ->parent();

        $baseQuery->when($requestData['branch']??null, function($query) use($requestData){
            $query->whereIn('jobs.customer_location_id', $requestData['branch']);
        });

        $baseQuery->when($requestData['region']??null, function($query) use($requestData){
            $query->whereHas('customer_location', function($q) use($requestData){
                $q->whereIn('region_id', $requestData['region']);
            });
        });

        $baseQuery->when($requestData['restaurant']??null, function($query) use($requestData){
            $query->whereHas('customer_location', function($q) use($requestData){
                $q->whereIn('restaurant_id', $requestData['restaurant']);
            });
        });

        $totalJobs = $baseQuery->count();
        $totalRequestApprovalJobs = (clone $baseQuery)->where('status_id', JobStatus::REQUEST_APPROVAL)->count();
        // $totalRequestApprovalJobs = (clone $baseQuery)->where('customer_status_id', JobCustomerStatus::AWAITING_QUOTATION_APPROVAL)->count();
        
        $totalRepairedJobsQuery = (clone $baseQuery)->where('status_id', JobStatus::REPAIRED);
        // $totalRepairedJobsQuery = (clone $baseQuery)->where('customer_status_id', JobCustomerStatus::AWAITING_APPROVAL);
        $totalRepairedJobs = $totalRepairedJobsQuery->count();

        $_30DaysAvgResolutionTime = $totalRepairedJobsQuery->selectRaw('COUNT(*) AS count, TIME_FORMAT(SEC_TO_TIME(AVG(TIMESTAMPDIFF(SECOND, started_at, ended_at))), "%H:%i") AS avg_resolution_time')
        ->whereNotNull('ended_at')
        ->whereNotNull('started_at')
        ->where('jobs.created_at', '>=', Carbon::now()->subDays(30))
        ->first();
        
        $totalRequestPartsJobs = (clone $baseQuery)->where('customer_status_id', JobCustomerStatus::AWAITING_PARTS)->count();
        $totalPendingFeedbackJobs = (clone $baseQuery)->where('status_id', '!=',JobStatus::CANCELLED)->whereHas('jobFeedback', function($query){
            $query->whereNull('rating');
        })->count();

        $data = new stdClass;

        $data->total_jobs = $totalJobs;
        $data->total_request_approval_jobs = $totalRequestApprovalJobs;
        $data->total_repaired_jobs = $totalRepairedJobs;
        $data->total_request_parts_jobs = $totalRequestPartsJobs;
        $data->total_pending_feedback_jobs = $totalPendingFeedbackJobs;
        $data->_30_days_avg_resolution_time = $_30DaysAvgResolutionTime;

        return response()->json(['data' => $data],Response::HTTP_OK);
    }
}
