<?php
namespace App\Exports;

use App\Models\Job;
use App\Repositories\JobRepository;
use Carbon\Carbon;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class JobsExport implements FromCollection, WithHeadings
{
    protected $filters;

    public function __construct($filters)
    {
        $this->filters = $filters;
    }
    
    public function collection()
    {
        // Apply filters if necessary
        $jobs = app(JobRepository::class)->getFilteredJobs($this->filters)->get()->map(function($record){
            return collect([
                'job_number' => $record->job_number,
                'po_number' => $record->po_number,
                'customer_ticket_number' => $record->customer_ticket_number,
                'branch' => $record->branch,
                'final_product' => $record->final_product,
                'service_type' => $record->service_type,
                'technician_full_name' => $record->technician_full_name,
                'job_status' => $record->job_status,
                'started_at_converted' => Carbon::parse($record->started_at_converted)->format("M d, Y")." | ".Carbon::parse($record->started_at_converted)->format("h:iA")." - ".Carbon::parse($record->ended_at_converted)->format("h:iA"),
                'date_time' => Carbon::parse($record->date_time)->format("M d, Y"),
            ]);
        });
        return $jobs;
    }

    public function headings(): array
    {
        return [
            'Job #',
            'Customer PO#',
            'Ticket#',
            'Branch',
            'Equipment',
            'Service Type',
            'Technician',
            'Status',
            'Scheduled At',
            'Created On'
        ];
    }
}
