import { Inertia } from "@inertiajs/inertia";
import { Head, Link } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Import Axios
import Pagination from '@/Components/Pagination';
import FilterTop from "@/Components/FilterTop";
import moment from 'moment';
import SuccessButton from "@/Components/SuccessButton";

export default function List(props) {

    const searchFieldTitle = 'Search by job number, po number, ticket number, description, additional notes, problem or reference number';
    const [responseData, setResponseData] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [filters, setFilters] = useState({});
    const [loading, setLoading] = useState(true);
    const [exportLoading, setExportLoading] = useState(false);

    const statusOptions = [
        { value: 1, label: "Awaiting Confirmation" },
        { value: 2, label: "Appointment Confirmed" },
        { value: 3, label: "Work In Progress" },
        { value: 4, label: "Awaiting Quotation Approval" },
        { value: 5, label: "Awaiting Parts" },
        // { value: 6, label: "Awaiting Signature" },
        { value: 7, label: "Invoiced (Not Paid)" },
        { value: 8, label: "Invoiced (Paid)" },
        // { value: 9, label: "Signed and Closed" },
        { value: 10, label: "Service Cancelled" },
        { value: 11, label: "Repaired" },
        { value: 12, label: "Awaiting Payment" },
        // { value: 13, label: "Awaiting Payment Approval" },
    ];

    const statusColor = {
        "Awaiting Confirmation": "#707275", // Yellow
        "Appointment Confirmed": "#28a745", // Green
        "Work In Progress": "#007bff", // Blue
        "Awaiting Quotation Approval": "#838589", // Grey
        "Awaiting Parts": "#6c757d", // Grey
        "Awaiting Signature": "#6c757d", // Grey
        "Invoiced (Paid)": "#00C91E", // Grey
        "Repaired": "#75890c", // Grey
        "Awaiting Payment": "#707275", // Grey
        "Invoiced (Not Paid)": "#CB5C00", // Grey
        "Signed and Closed": "#6c757d", // Grey
        "Service Cancelled": "#b6321e", // Grey
        "Cancelled": "#b6321e", // Grey
        "Closed": "#b6321e", // Grey
        "Request Parts": "#f04311", // Grey
        "Request Approval": "#7d3f98", // Grey
        "Job Allocated": "#717376", // Grey
        "Quotation In progress": "#fdb9c8", // Grey
        // Add more status-color mappings as needed...
    };

    const statusColorInner = {
        "Awaiting Confirmation": "#fff", // Yellow
        "Appointment Confirmed": "#fff", // Green
        "Work In Progress": "#fff", // Blue
        "Awaiting Quotation Approval": "#fff", // Grey
        "Awaiting Parts": "#fff", // Grey
        "Awaiting Signature": "#fff", // Grey
        "Invoiced (Not Paid)": "#fff", // Grey
        "Invoiced (Paid)": "#fff", // Grey
        "Signed and Closed": "#fff", // white
        "Service Cancelled": "#fff", // white
        "Repaired": "#fff", // Grey
        "Awaiting Payment": "#fff", // white
        "Cancelled": "#fff", // Grey
        "Closed": "#fff", // Grey
        "Request Parts": "#fff", // Grey
        "Request Approval": "#fff", // Grey
        "Job Allocated": "#fff", // Grey
        "Quotation In progress": "#fff", // Grey
        // Add more status-color mappings as needed...
    };

    const getStatusOptionsByValue = (value) => {
        let status = statusOptions.find(option => option.value == value);
        return status || { value: null, label: "Unknown Status" };
    };

    let query_string = new URLSearchParams(window.location.search);
    let qs_job_customer_status = query_string.get('job_customer_status'); // Replace 'key' with the parameter name
    let qs_jobs_pending_feedback = query_string.get('jobs_pending_feedback'); // Replace 'key' with the parameter name

    let initSelectedStatus = qs_job_customer_status ? getStatusOptionsByValue(qs_job_customer_status) : '';
    let initDateRangeValue = {
        startDate: (qs_job_customer_status || qs_jobs_pending_feedback) ? moment('2023-07-01', 'YYYY-MM-DD') : null,
        endDate: (qs_job_customer_status || qs_jobs_pending_feedback) ? moment() : null
    };

    const clearQueryString = () => {
        const url = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, url);
        qs_jobs_pending_feedback = null;
    };

    useEffect(() => {
        fetchJobs(currentPage, filters);
    }, [currentPage]); // Fetch jobs whenever currentPage changes

    let cancelTokenSource;
    const fetchJobs = async (page, filters = {}) => {
        setLoading(true);
        let filtersParams = createUrlString(filters, page);

        // Cancel the previous API call if it exists
        if (cancelTokenSource) {
            cancelTokenSource.cancel("Previous request cancelled");
        }
        // Create a new cancel token
        cancelTokenSource = axios.CancelToken.source();

        try {
            const response = await axios.get(`/api/job/list${filtersParams}`, {
                cancelToken: cancelTokenSource.token,
            });
            setResponseData(response.data.data);
            setJobs(response.data.data.data);
            setCurrentPage(response.data.data.current_page);
            setLastPage(response.data.data.last_page);
            setLoading(false);
        } catch (error) {
            if (axios.isCancel(error)) {
                console.log("Request cancelled:", error.message);
            } else {
                console.error("Error fetching jobs:", error);
            }
        }
        // finally {
        //     setLoading(false); // Set loading to false after fetching
        // }
    };

    // Handle search action
    const handleSearch = (filtersParams) => {
        setFilters(filtersParams);
        fetchJobs(1, filtersParams);
    };

    // Handle reset action
    const handleReset = () => {
        clearQueryString();
        setFilters({});
        fetchJobs(1, {});
    };

    const handleFiltersUpdate = (filtersParams) => {
        setFilters(previousState => {
            return { ...previousState, selectedFilters: filtersParams };
        });
    }

    const createUrlString = (filtersParams, page = 1) => {
        const { search, job_customer_status, dateRange, selectedFilters } = filtersParams;
        const params = new URLSearchParams();
        if(page){
            params.append('page', page);
        }
        if (search) {
            params.append('search', search);
        }
        if (job_customer_status) {
            params.append('job_customer_status', job_customer_status);
        }
        if (dateRange?.startDate) {
            params.append('start_date', formatDate(dateRange.startDate));
        }
        if (dateRange?.endDate) {
            params.append('end_date', formatDate(dateRange.endDate));
        }

        if(qs_jobs_pending_feedback){
            params.append('jobs_pending_feedback', true);
        }

        if(selectedFilters && Object.keys(selectedFilters).length > 0){
            Object.entries(selectedFilters)
                .filter(([key, value]) => value !== undefined && value !== null)
                .map(([key, value]) => params.append(encodeURIComponent(key), encodeURIComponent(value.value)));
        }

        return params.toString() ? `?${params.toString()}` : '';
    };

    const formatDate = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed, so add 1
        const day = String(d.getDate()).padStart(2, '0'); // Ensure day is two digits
        return `${year}-${month}-${day}`;
    };

    const handlePageChange = (page) => {
        setCurrentPage(page); // Update currentPage state to trigger useEffect
    };

    const DateDisplay = ({ date }) => {
        const formattedDate = new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });

        return formattedDate;
    };

    const handleExport = () => {
        setExportLoading(true);
        const queryParams = createUrlString(filters, 0);
        const url = `api/jobs/export${queryParams}`;

        axios({
            url: url,
            method: 'GET',
            responseType: 'blob',
        })
        .then(response => {
            const blob = new Blob([response.data], { type: response.headers['content-type'] });
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = 'jobs.xlsx';
            link.click();
        })
        .catch(error => {
            console.error('Error exporting jobs:', error);
        })
        .finally(() => {
            setExportLoading(false);
        });;
    };

    return (
        <AuthenticatedLayout
            auth={props.auth}
            header={""}
            pageTitle="Jobs"
            showButton={true}
        >
            <Head title="Job" />
            <div className="py-5 md:px-0 px-3">
                <div className="max-w-[1700px] mx-auto  lg:px-5 space-y-6">
                    <div className="">
                        {/* <div className="flex jobs-center flex-row justify-between mb-4">
                            <h2 className="text-[20px] font-bold">Job Listing</h2>
                            <PrimaryButton onClick={() => { window.location.href = "/jobs/create"; }} className="ml-0">Add Job</PrimaryButton>
                        </div> */}
                        <FilterTop
                            options={statusOptions}
                            region_options={ props.regions.map((value) => { return {label: value.region_title, value: value.region_id} }) }
                            branch_options={ props.branches.map((value) => { return {label: value.title, value: value.id, restaurant_id: value.restaurant_id} }).filter(
                                (branch) => branch.restaurant_id === filters?.selectedFilters?.restaurant?.value
                            ) }
                            restaurant_options={ props.restaurants.map((value) => { return {label: value.restaurant_title, value: value.restaurant_id} }) }
                            onSearchTitle={ searchFieldTitle }
                            onSearchPlaceholder={ searchFieldTitle }
                            onSearch={handleSearch}
                            records={jobs}
                            onReset={handleReset}
                            onExport={handleExport}
                            exportLoading={exportLoading}
                            onFiltersUpdate={handleFiltersUpdate}
                            jobfilter="job-filter"
                            initSelectedStatus={initSelectedStatus}
                            initDateRangeValue={initDateRangeValue}
                            // setFilters={setFilters}
                        />

                        <div className="overflow-x-auto relative">
                            <table className="min-w-full divide-y divide-gray-200 min-h-[350px] ">
                                <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider w-[100px]">Job#</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider min-w-[120px] w-[130px] ">Customer PO#</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider w-[100px]">Ticket#</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider w-[170px] md:w-[200px]">Branch</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider w-[220px]">Equipment</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider w-[180px] ">Service Type</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider">Technician</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider">Status</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider min-w-[100px] w-[150px] ">Scheduled At</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold tracking-wider w-[120px] min-w-[90px]">Created On</th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {loading ? (
                                    <tr>
                                        <td colSpan="10" className="px-4 py-3 text-sm text-center ">
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="spinner"></div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : jobs && jobs.length > 0 ? (
                                    jobs.map(job => (
                                        <tr className="relative" key={job.encoded_id} onClick={()=> {
                                            Inertia.visit(route('jobs.details', {jobId: job.encoded_id}));
                                        }} >
                                            <td className="px-2 py-3  text-[13px] cursor-pointer">
                                                <Link href={route('jobs.details', {jobId: job.encoded_id})} className=''>{job.job_number}</Link>
                                            </td>

                                            <td className="px-2 py-3 text-[13px] cursor-pointer">
                                                {job.po_number || '-'}
                                            </td>

                                            <td className="px-2 py-3 text-[13px] cursor-pointer">
                                                {job.customer_ticket_number || '-'}
                                            </td>

                                            <td className="px-2 py-3  text-[13px] min-w-[170px] w-[170px] md:w-[200px] md:min-w-[200px] cursor-pointer">{job.branch}</td>
                                            <td className="px-2 py-3  text-[13px] w-[220px] cursor-pointer">{job.final_product}</td>
                                            <td className="px-2 py-3  text-[13px] cursor-pointer">{job.service_type}</td>
                                            <td className="px-2 py-3 w-[190px] text-[13px] cursor-pointer">{job.technician_full_name}</td>
                                            <td className="px-2 py-3 whitespace-nowrap  text-[13px] cursor-pointer">
                                                <span className="inline-flex items-center rounded-[4px] bg-yellow-50 px-3 text-[11px] font-bold leading-[1] pt-[5px] pb-[6px] text-[#6c757d]" style={{ background: statusColor[job.job_status] || "#E0E0E0",
                                            color: statusColorInner[job.job_status] || "" }}>
                                                    {job.job_status}
                                                </span>
                                            </td>
                                            <td className="px-2 py-3  text-[13px] cursor-pointer">
                                                {moment(job.started_at_converted).format("MMM DD, YYYY")}
                                                <br></br>
                                                {moment(job.started_at_converted).format("h:mmA")} - {moment(job.ended_at_converted).format("h:mmA")}
                                            </td>
                                            <td className="px-2 py-3  text-[13px] cursor-pointer"><DateDisplay date={job.date_time} /></td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="10" className="px-4 py-3 text-sm text-center">
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                No jobs found.
                                            </div>
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>

                        {(jobs && jobs.length > 0) && (
                        <div className="flex justify-between mt-0 items-center px-2">
                            <div className="mt-4 text-[14px]">Total <strong>{responseData.total}</strong> jobs found</div>
                            <Pagination currentPage={currentPage} lastPage={lastPage} onPageChange={handlePageChange} />
                        </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
