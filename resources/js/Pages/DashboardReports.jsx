import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import React, {useState,useEffect} from 'react';
import FilterSelect from "@/Components/FilterSelect";
import LinkWrapper from "@/Components/LinkWrapper";
import IconsSet from '../../icons/icon';
import moment from "moment";

export default function Dashboard(props) {
    const [reports, setReports]= useState(0);
    const [loading, setLoading] = useState(true); // New loading state
    const initFilters = {
        branch: null,
        region: null,
        restaurant: null,
    }
    const [filters, setFilters]= useState(initFilters);

    const fetchReports = async (selectedFilters = null) => {
        setLoading(true); // Show spinner
        let url = '/api/dashboard/reports';
        let queryParams = Object.entries(selectedFilters??filters)
            .filter(([key, value]) => value !== undefined && value !== null)
            .flatMap(([key, value]) =>
                Array.isArray(value)
                    ? value.map((item) => `${encodeURIComponent(key)}[]=${encodeURIComponent(item.value)}`) // Handle arrays
                    : `${encodeURIComponent(key)}=${encodeURIComponent(value.value || value)}` // Handle single objects or primitives
            )
            .join('&');

        if (queryParams) {
            url += `?${queryParams}`;
        }

        await axios.get(url)
        .then(response => {
            setReports(response.data.data); // Set the technicians for the current page
        })
        .catch(error => {
            console.error('Error fetching reports:', error);
        })
        .finally(() => {
            setLoading(false); // Hide spinner
        });
    };

    const updateFilters = (key, value) => {
        setFilters(previousState => {
            return { ...previousState, [key]: value }
        });
    };

    const clearFilters = (e) => {
        setFilters(initFilters);
        // fetchReports(initFilters);
    }

    useEffect(() => {
        fetchReports();
    }, [filters]);

    const handleSearch = () => {
        fetchReports();
    }

    const formatTime = (time) => {
        if(!time){
            return null;
        }
        const duration = moment.duration(time, "minutes"); // Parse time as minutes
        const hours = duration.hours(); // Get hours part
        const minutes = duration.minutes(); // Get minutes part

        if (minutes === 0) {
            return `${hours}hrs`;
        } else {
            return `${hours}hrs ${minutes}mins`;
        }
    };

    return (
        <AuthenticatedLayout
            auth={props.auth}
            errors={props.errors}
            pageTitle="Dashboard"

        >
            <Head title="Dashboard" />
            <div className='py-5 md:px-0 px-3'>
                <div className="xl:container mx-auto sm:px-6 lg:px-8 pt-4">
                    <div className="md:flex xl:flex flex-wrap justify-between items-center mb-5 bg-[#f7ffeb] border-[1px] rounded-md border-[#A5D15D] shadow-sm py-3 px-[10px] md:px-[12px] wrp-filter">
                        <div className="lg:flex flex-wrap flex-1 justify-end w-[100%]">
                            {/* <div className="flex-[0_0_100px] flex items-center mr-[5px] ">
                                <label class=" mr-[10px] text-[#5F6774]">Filter By</label>
                            </div>  */}
                            <div className="flex flex-wrap items-end lg:items-center flex-[1]  right-filter mt-3 lg:mt-0 lg:pr-0  relative md:!ml-[-5px]">
                                <div className='w-[auto] flex-[0_0_100%] md:flex-[0_0_50%] lg:flex-[0_0_25%] max-w-full md:max-w-[50%] lg:max-w-[25%] min-w-[auto] md:px-[5px] lg:px-[10px] single-select-filter multi-select-filter'>
                                    <FilterSelect
                                        isMulti
                                        placeholder="Region"
                                        options={ props.regions.map((value) => { return {label: value.region_title, value: value.region_id} }) }
                                        value={filters.region}
                                        onChange={(v) => updateFilters('region', v)}
                                    />
                                </div>
                                <div className='md:mt-0 mt-3 w-[auto] flex-[0_0_100%] md:flex-[0_0_50%] lg:flex-[0_0_25%] max-w-full md:max-w-[50%] lg:max-w-[25%] min-w-[auto] md:px-[5px] lg:px-[10px] single-select-filter multi-select-filter'>
                                    <FilterSelect
                                        isMulti
                                        placeholder="Restaurant"
                                        options={ props.restaurants.map((value) => { return {label: value.restaurant_title, value: value.restaurant_id} }) }
                                        value={filters.restaurant}
                                        onChange={(v) => { updateFilters('branch', filters.branch?.filter((branch) => v?.map((r) => r.value).includes(branch.restaurant_id))); updateFilters('restaurant', v); }}
                                    />
                                </div>
                                <div className='lg:mt-0 mt-3 w-[auto]  pl-[0] md:px-[5px]  flex-[1]  lg:flex-[0_0_25%] max-w-full  lg:max-w-[25%] min-w-[auto]  single-select-filter multi-select-filter'>
                                    <FilterSelect
                                        isMulti
                                        placeholder="Branch"
                                        options={ props.branches.map((value) => { return {label: value.title, value: value.id, restaurant_id: value.restaurant_id} }).filter(
                                            (branch) => filters.restaurant?.map((r) => r.value).includes(branch.restaurant_id)
                                        ) }
                                        value={filters.branch}
                                        onChange={(v) => updateFilters('branch', v)}
                                    />
                                </div>
                            </div>
                            <div className="flex items-center justify-end lg:mt-0 mt-[10px]  md:px-[5px] min-w-[60px]">
                                {/* <span className="h-full flex items-center px-2 py-0 text-[14px] ml-[5px]  font-bold cursor-pointer rounded-[4px] text-blue-700 ring-1 ring-inset ring-blue-700/10 bg-blue-50" onClick={handleSearch}>Search</span> */}
                                {(
                                    (filters.branch && filters.branch.length > 0)
                                    || (filters.restaurant && filters.restaurant.length > 0)
                                    || (filters.region && filters.region.length > 0)
                                )
                                    && (
                                    <span className="flex text-[14px] font-[500] cursor-pointer text-[#89BE31] border-b-[1px] border-solid pb-0 border-[#89BE31] leading-[1]" onClick={ (e) => clearFilters() }>Clear all</span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className='grid gap-3 xl:grid-cols-3 lg:grid-cols-2 sm:grid-cols-1'>
                            <div className='mt-[0px] bg-white rounded-[4px] pb-0 pt-0 px-0  w-[100%] min-h-[75px]'>
                                <LinkWrapper permissions={['view-jobs']} className='flex items-center align-center justify-center h-[100%]' href={route('jobs.list', {'job_customer_status': 4})}>
                                    <div className='h-[100%] w-[75px] bg-[#88BE33] bg-opacity-10 rounded-tl-[4px] rounded-bl-[4px] px-3 flex items-center self-center justify-center'>
                                        <IconsSet.InvoiceFill />
                                    </div>
                                    <div className='flex-[auto] flex col-span-3  px-[24px] relative'>
                                        {loading ? (
                                            <div className="w-full flex justify-center">
                                                <div className="spinner !w-[25px] !h-[25px]"></div>
                                            </div>
                                        ) : (
                                        <>
                                        <h3 className='text-[36px] leading-[1] text-[#000000] mr-[12px] font-[500]'>{reports.total_request_approval_jobs}</h3>
                                        <h5 className='text-[14px] leading-[16px] text-left text-[#000000]'>Jobs awaiting approval on <br></br> quotation</h5>
                                        </>
                                        )}
                                    </div>
                                </LinkWrapper>
                            </div>
                            <div className='mt-[0px]  bg-white rounded-[4px] pb-0 pt-0 px-0  w-[100%] min-h-[75px]'>
                                <LinkWrapper permissions={['view-jobs']} className='flex items-center align-center justify-center h-[100%]' href={route('jobs.list', {'job_customer_status': 11})}>
                                    <div className='h-[100%] w-[75px] bg-[#EFB42B] bg-opacity-10 rounded-tl-[4px] rounded-bl-[4px] px-3 flex items-center self-center justify-center'>
                                        <IconsSet.Hourglass />
                                    </div>
                                    <div className='flex-[auto] flex col-span-3 px-[24px] relative'>
                                        {loading ? (
                                            <div className="w-full flex justify-center">
                                                <div className="spinner !w-[25px] !h-[25px]"></div>
                                            </div>
                                        ) : (
                                        <>
                                        <h3 className='text-[36px] leading-[1] text-[#000000] mr-[12px] font-[500]'>{reports.total_repaired_jobs}</h3>
                                        <h5 className='text-[14px] leading-[16px] text-left text-[#000000]'>Jobs awaiting approval on<br></br> work done</h5>
                                        </>
                                        )}
                                    </div>
                                </LinkWrapper>
                            </div>
                            <div className='mt-[0px]  bg-white rounded-[4px] pb-0 pt-0 px-0 w-[100%] min-h-[75px]'>
                                <LinkWrapper permissions={['view-jobs']} className='flex items-center align-center justify-center h-[100%]' href={route('jobs.list', {'job_customer_status': 5})}>
                                    <div className='h-[100%] w-[75px] bg-[#BC601E] bg-opacity-5 rounded-tl-[4px] rounded-bl-[4px] px-3 flex items-center self-center justify-center'>
                                        <IconsSet.PartFill />
                                    </div>
                                    <div className='flex-[auto] flex col-span-3 px-[24px] relative'>
                                        {loading ? (
                                            <div className="w-full flex justify-center">
                                                <div className="spinner !w-[25px] !h-[25px]"></div>
                                            </div>
                                        ) : (
                                        <>
                                        <h3 className='text-[36px] leading-[1]  text-[#000000] mr-[12px] font-[500]'>{reports.total_request_parts_jobs}</h3>
                                        <h5 className='text-[14px] leading-[16px] text-left text-[#000000]'>Jobs awaiting parts</h5>
                                        </>
                                        )}
                                    </div>
                                </LinkWrapper>
                            </div>
                            {/* <div className='mt-[0px]  bg-white rounded-[4px] pb-0 pt-0 px-0 flex items-center align-center justify-center w-[100%] min-h-[75px]'>
                                <div className='h-[100%] w-[75px] bg-[#A165CC] bg-opacity-5 rounded-tl-[4px] rounded-bl-[4px] px-3 flex items-center self-center justify-center'>
                                    <IconsSet.RocketFill />
                                </div>
                                <div className='flex-[auto] col-span-3 px-[24px]'>
                                    <h5 className='text-[14px] leading-[1.2] text-left mb-[2px]'>30 days avg resolution time</h5>
                                    <h3 className='text-[22px] leading-[1] font-[500]'>
                                        {formatTime(reports._30_days_avg_resolution_time?.avg_resolution_time)}
                                        {reports._30_days_avg_resolution_time?.count} Jobs
                                    </h3>
                                </div>
                            </div> */}
                            <div className='mt-[0px]  bg-white rounded-[4px] pb-0 pt-0 px-0 w-[100%] min-h-[75px]'>
                                <LinkWrapper permissions={['view-jobs']} className='flex items-center align-center justify-center h-[100%]' href={route('jobs.list', {'jobs_pending_feedback': true})}>
                                    <div className='h-[100%] w-[75px] bg-[#5F90FF] bg-opacity-5 rounded-tl-[4px] rounded-bl-[4px] px-3 flex items-center self-center justify-center'>
                                        <IconsSet.JobFill />
                                    </div>
                                    <div className='flex-[auto] flex col-span-3 px-[24px] relative'>
                                        {loading ? (
                                                <div className="w-full flex justify-center">
                                                    <div className="spinner !w-[25px] !h-[25px]"></div>
                                                </div>
                                        ) : (
                                        <>
                                        <h3 className='text-[36px] leading-[1]  text-[#000000] mr-[12px] font-[500]'>{reports.total_pending_feedback_jobs}</h3>
                                        <h5 className='text-[14px] leading-[16px] text-left text-[#000000]'>Jobs pending your<br></br> feedback</h5>
                                        </>
                                        )}
                                    </div>
                                </LinkWrapper>
                            </div>
                    </div>
                </div>
            </div>


        </AuthenticatedLayout>
    );
}
