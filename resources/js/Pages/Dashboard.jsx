import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import Datepicker from "react-tailwindcss-datepicker";
import React, {useState,useEffect} from 'react';
import moment from 'moment';
import { Link } from '@inertiajs/react';




export default function Dashboard(props) {
    const [activeMenu, setActiveMenu] = useState('Month');
    const [reports, setReports]= useState(0);

    const currentDate = moment();
    // Format the current date to yyyy-mm-dd format
    const formattedDate = currentDate.format('YYYY-MM-DD');

    const [value, setValue] = useState({
        startDate: formattedDate,
        endDate: formattedDate,
    });

    useEffect(() => {
        fetchReports(value);
    },[]);

    const handleValueChange = (newValue) => {
        setValue(newValue);
        fetchReports(newValue);
        }
    const fetchReports = (value) => {
        let url = `/api/dashboard/report?start_date=${value['startDate']}&end_date=${value['endDate']}`;
        axios.get(url)
            .then(response => {
                setReports(response.data.data); // Set the technicians for the current page
            })
            .catch(error => {
                console.error('Error fetching reports:', error);
            });
    };

    // Function to calculate sum
    const calculateSum = () => {
        if (reports) {
            return reports.completed_jobs + reports.in_progress_jobs + reports.on_hol_jdobs + reports.pending_jobs;
        }
        return null;
    };

    return (
        <AuthenticatedLayout
            auth={props.auth}
            errors={props.errors}
            pageTitle="Dashboard"

        >
            <Head title="Dashboard" />

            <div className="">
                <div className="xl:container mx-auto sm:px-6 lg:px-8 pt-4">
                    <div className='flex items-center'>
                        {/* <div className='bg-white shadow-sm rounded-full mb-0 py-3 px-[20px] flex-[0_0_400px] custom-datepicker flex items-center'>
                            <label className='flex-[0_0_90px] mr-[10px]'>Select Date:</label>
                            <Datepicker
                            value={value}
                            onChange={handleValueChange}
                            showShortcuts={true}
                            showFooter={true}
                            displayFormat ={"DD-MMM-YYYY"}
                            />
                        </div> */}
                        {/* <div className='bg-white shadow-sm rounded-full mb-4 py-3 px-[20px]  flex items-center ml-[20px]'>
                            <div className='flex'>
                                <span className={`inline-flex items-center rounded-full px-3 pt-1 pb-1 leading-normal text-sm font-medium text-[#687e94] cursor-pointer ${activeMenu === 'Week' ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20' : ''}`} onClick={() => handleClick('Week')}>Week</span>
                                <span className={`inline-flex items-center rounded-full px-3 pt-1 pb-1 leading-normal text-sm font-medium text-[#687e94] cursor-pointer ${activeMenu === 'Month' ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20' : ''}`} onClick={() => handleClick('Month')}>Month</span>
                                <span className={`inline-flex items-center rounded-full px-3 pt-1 pb-1 leading-normal text-sm font-medium text-[#687e94] cursor-pointer ${activeMenu === 'Quarter' ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20' : ''}`} onClick={() => handleClick('Quarter')}>Quarter</span>
                                <span className={`inline-flex items-center rounded-full px-3 pt-1 pb-1 leading-normal text-sm font-medium text-[#687e94] cursor-pointer ${activeMenu === 'Year' ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20' : ''}`} onClick={() => handleClick('Year')}>Year</span>
                            </div>
                        </div> */}
                    </div>

                    {/* <div className="bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">You're logged in!</div>
                    </div> */}
                    <div className='grid grid-cols-3 gap-4 mt-[0px]'>
                        <div className=' bg-white rounded-md  pb-4 pt-3 px-3 min-h-[152px]'>
                            <div className='flex items-center justify-between  mb-2'>
                                <span className='text-xl mb-0 inline-block'>My Brands</span>
                                <h2 className='md:text-4xl font-bold'>{calculateSum()} </h2>
                                <Link href="/">
                                    <span className='text-[#15803d] underline text-[14px]'>View All</span>
                                </Link>
                            </div>
                            
                            <div>
                                {/* <span className="inline-flex items-center rounded-md bg-green-50 px-3 py-1 text-sm font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Completed {reports.completed_jobs}</span>
                                <span className="inline-flex items-center rounded-md px-3 py-1 text-sm font-medium bg-sky-50 text-sky-600 ring-1 ring-inset ring-sky-600/30">In progress {reports.in_progress_jobs}</span>
                                <span className="inline-flex items-center rounded-md  px-3 py-1 text-sm font-medium bg-red-50 ring-1 ring-inset ring-red-600/10 text-red-700">On hold {reports.on_hol_jdobs}</span> */}
                                <div className='grid grid-cols-6 gap-3'>
                                    <div className='col-span-3 bg-[#e6ecf2]  text-center pb-2 rounded-[4px] hover:bg-[#d8eeef] hover:shadow-md transition-all duration-300'>
                                        <img className='max-h-[90px] mx-auto rounded-[4px] object-cover w-full object-center' src="https://cdn.ekuep.com/v4ekuep/home/grid_campaign/Na8x8K73l2wBz2OPanskue4JSMW4yVgAGAkPOWi6.jpg" />
                                        <h3 className='mt-[7px] font-[600] leading-[1]'>AA jeddah</h3>
                                        <span className='mt-[5px] text-[14px]'>4 Branches</span>
                                    </div>
                                    <div className='col-span-3 bg-[#e6ecf2]  text-center pb-2 rounded-[4px] hover:bg-[#d8eeef] hover:shadow-md transition-all duration-300'>
                                        <img className='max-h-[90px] mx-auto rounded-[4px] object-cover w-full object-center' src="https://cdn.ekuep.com/v4ekuep/home/grid_campaign/Na8x8K73l2wBz2OPanskue4JSMW4yVgAGAkPOWi6.jpg" />
                                        <h3 className='mt-[7px] font-[600] leading-[1]'>AA jeddah</h3>
                                        <span className='mt-[5px] text-[14px]'>4 Branches</span>
                                    </div>
                                    <div className='col-span-3 bg-[#e6ecf2]  text-center pb-2 rounded-[4px] hover:bg-[#d8eeef] hover:shadow-md transition-all duration-300'>
                                        <img className='max-h-[90px] mx-auto rounded-[4px] object-cover w-full object-center' src="https://cdn.ekuep.com/v4ekuep/home/grid_campaign/Na8x8K73l2wBz2OPanskue4JSMW4yVgAGAkPOWi6.jpg" />
                                        <h3 className='mt-[7px] font-[600] leading-[1]'>AA jeddah</h3>
                                        <span className='mt-[5px] text-[14px]'>4 Branches</span>
                                    </div>
                                    <div className='col-span-3 bg-[#e6ecf2]  text-center pb-2 rounded-[4px] hover:bg-[#d8eeef] hover:shadow-md transition-all duration-300'>
                                        <img className='max-h-[90px] mx-auto rounded-[4px] object-cover w-full object-center' src="https://cdn.ekuep.com/v4ekuep/home/grid_campaign/Na8x8K73l2wBz2OPanskue4JSMW4yVgAGAkPOWi6.jpg" />
                                        <h3 className='mt-[7px] font-[600] leading-[1]'>AA jeddah</h3>
                                        <span className='mt-[5px] text-[14px]'>4 Branches</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className='bg-white rounded-md text-center pb-4 pt-3 px-3  flex flex-col  min-h-[152px]'>
                            <div className='flex items-center justify-between '>
                                <span className='text-xl mb-0 inline-block'>My Services</span>
                                <Link href="/">
                                    <span className='text-[#15803d] underline text-[14px]'>View All</span>
                                </Link>
                            </div>
                            <div className='flex flex-wrap  gap-3 mt-2'>
                                <div className='justify-center flex flex-[auto] w-[46%] items-center border-[1px] border-solid border-[#e6ecf2] col-span-3 rounded-[6px] px-2 py-[24px]'>
                                    <h3 className='text-[28px] mr-2 font-[700]'>100</h3>
                                    <span className='mt-[3px] text-[14px] leading-[1.2] text-left'>Jobs Awaiting Payment</span>
                                </div>
                                <div className='justify-center flex flex-[auto] w-[46%] items-center border-[1px] border-solid border-[#e6ecf2] col-span-3 rounded-[6px] px-2 py-[24px]'>
                                    <h3 className='text-[28px] mr-2 font-[700]'>2</h3>
                                    <span className='mt-[3px] text-[14px] leading-[1.2] text-left'>Jobs Awaiting Approval of Work Done </span>
                                </div>
                                <div className='justify-center flex flex-[auto] w-[46%] items-center border-[1px] border-solid border-[#e6ecf2] col-span-3 rounded-[6px] px-2 py-[24px]'>
                                    <h3 className='text-[28px] mr-2 font-[700]'>5</h3>
                                    <span className='mt-[3px] text-[14px] leading-[1.2] text-left'>Jobs Awaiting Quotation Approval</span>
                                </div>
                                <div className='justify-center flex flex-[auto] w-[46%] items-center border-[1px] border-solid border-[#e6ecf2] col-span-3 rounded-[6px] px-3 py-[24px]'>
                                    <h3 className='text-[28px] mr-2 font-[700]'>863</h3>
                                    <span className='mt-[3px] text-[14px] leading-[1.2] text-left'>Open Jobs</span>
                                </div>
                                <div className='justify-center flex flex-[auto] w-[46%] items-center border-[1px] border-solid border-[#e6ecf2] col-span-3 rounded-[6px] px-3 py-[24px]'>
                                    <h3 className='text-[28px] mr-2 font-[700]'>365</h3>
                                    <span className='mt-[3px] text-[14px] leading-[1.2] text-left'>Closed Jobs</span>
                                </div>
                            </div>
                        </div>
                        {/* <div className='bg-white rounded-md text-center py-5 px-1 flex flex-col justify-center min-h-[152px]'>
                            <h2 className='text-xl mb-2'>Top (5) Technicicans</h2>
                            <div className=' mt-2'>
                                <span class="inline-flex items-center rounded-md bg-green-50 px-3 py-1 text-sm font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Job on time completed  </span>
                            </div>
                        </div> */}
                        <div className='bg-white rounded-md  pb-4 pt-3 px-3 min-h-[152px]  flex flex-col '>
                            <div className='flex items-center justify-between  mb-2'>
                                <span className='text-xl mb-0 inline-block'>My Assets</span>
                                <Link href="/">
                                    <span className='text-[#15803d] underline text-[14px]'>View All</span>
                                </Link>
                            </div>
                            <ul>
                                <li className='flex items-center border-b-[1px] border-solid border-[#e6ecf2] pb-2 mb-2'>
                                    <div className='border-[1px] border-solid border-[#e6ecf2] h-[86px] p-[6px] rounded-[4px] flex-[0_0_67px] mr-2'>
                                        <img className='max-h-[70px]'  src="https://cdn.ekuep.com/v4ekuep/home/grid_campaign/Na8x8K73l2wBz2OPanskue4JSMW4yVgAGAkPOWi6.jpg" />
                                    </div>
                                    <div>
                                        <h4 className='font-[600] text-[14px] leading-[1.4]'>Nouva Simonelli</h4>
                                        <span className='text-[#4c657a] text-[14px]'>Nouva Simonelli Mythos One Grinder </span>
                                    </div>
                                </li>
                                <li className='flex items-center border-b-[1px] border-solid border-[#e6ecf2] pb-2 mb-2'>
                                    <div className='border-[1px] border-solid border-[#e6ecf2] h-[86px] p-[6px] rounded-[4px] flex-[0_0_67px] mr-2'>
                                        <img className='max-h-[70px]'  src="https://cdn.ekuep.com/v4ekuep/home/grid_campaign/Na8x8K73l2wBz2OPanskue4JSMW4yVgAGAkPOWi6.jpg" />
                                    </div>
                                    <div>
                                        <h4 className='font-[600] text-[14px] leading-[1.4]'>Nouva Simonelli</h4>
                                        <span className='text-[#4c657a] text-[14px]'>Nouva Simonelli Mythos One Grinder </span>
                                    </div>
                                </li>
                                <li className='flex items-center border-b-[1px] border-solid border-[#e6ecf2] pb-2 mb-2'>
                                    <div className='border-[1px] border-solid border-[#e6ecf2] h-[86px] p-[6px] rounded-[4px] flex-[0_0_67px] mr-2'>
                                        <img className='max-h-[70px]'  src="https://cdn.ekuep.com/v4ekuep/home/grid_campaign/Na8x8K73l2wBz2OPanskue4JSMW4yVgAGAkPOWi6.jpg" />
                                    </div>
                                    <div>
                                        <h4 className='font-[600] text-[14px] leading-[1.4]'>Nouva Simonelli</h4>
                                        <span className='text-[#4c657a] text-[14px]'>Nouva Simonelli Mythos One Grinder </span>
                                    </div>
                                </li>
                            </ul>
                        </div>
                        {/* <div className='col-span-3 bg-white rounded-md text-center py-5 px-1 min-h-[152px]  flex flex-col justify-center '>
                            <span className='text-xl mb-2 inline-block'>Pwo Targets <br/> {reports.target}</span>


                            <div className='flex items-center justify-center mt-2 gap-2'>
                                <span className="inline-flex items-center rounded-md bg-green-50 px-3 py-1 text-sm font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Target achieve: {reports.target_achieved} %</span>
                                <span className="inline-flex items-center rounded-md bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">Target planned: {reports.target_planned} %</span>
                            </div>
                        </div> */}
                        {/* <div className='bg-white rounded-md text-center py-5 px-1  flex flex-col justify-center min-h-[152px]'>
                            <span className='text-xl mb-2 inline-block'>Operations</span>
                            <div className='flex items-center justify-center mt-2 gap-2'>
                                <span class="inline-flex items-center rounded-md bg-green-50 px-3 py-1 text-sm font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Most repeated operations</span>
                                <span class="inline-flex items-center rounded-md bg-red-50 px-3 py-1 text-sm font-medium text-red-700 ring-1 ring-inset ring-red-600/10">Most benificial operations</span>
                            </div>
                        </div> */}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
