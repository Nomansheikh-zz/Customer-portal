<?php

namespace App\Http\Controllers\Api;

use App\Helpers\Helper;
use App\Http\Controllers\Controller;
use App\Models\SphereyAxJobInvoice;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use DB;
use Cache;

class InvoiceController extends Controller
{
    protected $model;
    protected $per_page = 25;
    public function __construct(SphereyAxJobInvoice $model)
    {
        $this->model = $model;
    }

    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {

        return Inertia::render('Invoice/List');
    }
    /**
     * list api.
     *
     * @return \Illuminate\Http\Response
     */
    public function list(Request $request)
    {
        $data['start_date']           =  $request->input('start_date', null);
        $data['end_date']             =  $request->input('end_date', null);
        $data['search']           =  $request->input('search', null);
        // $data['technician_full_name'] =  $request->input('technician_full_name', null);
        // $openIssuesIds                = $this->openIssueIds();
        $data['job_customer_status']  =  (array) $request->input('job_customer_status', null);
        $data['customer_id']          = \Auth::user()->customer_id;

        $request = $request->all('search','start_date','end_date');
        $invoices =  $this->model
                        ->join('jobs', 'jobs.id', '=', 'spherey_ax_job_invoices.job_id')
                        ->leftJoin('customer_locations', 'jobs.customer_location_id', 'customer_locations.id')
                        ->where('jobs.parent_id',0)
                        ->where('jobs.customer_id',\Auth::user()->customer_id)
                        ->select(
                            'jobs.job_number as job_number'
                            ,'spherey_ax_job_invoices.ax_sales_order_invoice as ax_sales_order_invoice'
                            ,'customer_locations.title as branch_name'
                            ,'spherey_ax_job_invoices.ax_sales_order'
                            ,'spherey_ax_job_invoices.invoiced_at as invoice_date'
                        )->when($request['start_date'], function ($query) use ($request){
                            $query->whereDate('spherey_ax_job_invoices.invoiced_at', '>=', Carbon::parse($request['start_date'])->format('Y-m-d'));
                        })
                        ->when($request['end_date'] ?? null, function ($query) use ($request){
                            $query->whereDate('spherey_ax_job_invoices.invoiced_at', '<=', Carbon::parse($request['end_date'])->format('Y-m-d'));
                         })
                        ->orderBy('spherey_ax_job_invoices.id','DESC');
        if(!empty($request['search'])){
            $search =$request['search'];
            $invoices = $invoices->where(function ($query) use ($search) {
                $query->orWhere('jobs.job_number', 'LIKE', '%' . $search . '%')
                    ->orWhere('customer_locations.title', 'LIKE', '%' . $search . '%')
                    ->orWhere('spherey_ax_job_invoices.ax_sales_order', 'LIKE', '%' . $search . '%')
                    ->orWhere('spherey_ax_job_invoices.ax_sales_order_invoice', 'LIKE', '%' . $search . '%');

            })/*->orWhereHas('item', function ($query) use ($search) {
                $query->where('title', 'LIKE', '%' . $search . '%')
                    ->orWhere('description', 'LIKE', '%' . $search . '%');
            })*/;

        }

        $invoices = $invoices->paginate($this->per_page);
        return response()->json(['data' => $invoices],Response::HTTP_OK);
    }
}
