import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {Head, Link, usePage} from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import React, {useState,useEffect} from 'react';
import moment from 'moment';
import playbutton from '../../../assets/play-button.png';
import CustomDropdown from "@/Components/CustomDropdown";
import CustomTable from '@/Components/CustomTable';
import JobFeedback from "@/Components/JobFeedback";
import MenuIcon from "@/Components/MenuIcon";
import { ImArrowLeft2} from "react-icons/im";
import { FaRegEdit, FaCheck , FaTimes } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { MdOutlineCancel } from "react-icons/md";
import SuccessButton from '@/Components/SuccessButton';
import DangerButton from '@/Components/DangerButton';
import ReOpenModal from '@/Pages/Job/components/ReOpenModal';
import InputError from '@/Components/InputError';
import useHasPermission from '@/Hooks/useHasPermission';
import { usePermissions } from '@/Contexts/PermissionsProvider';
import OperationMsgModal from '@/Pages/Job/components/OperationMsgModal';
import TextInput from '@/Components/TextInput';
import PaymentModal from '@/Pages/Job/components/PaymentModal';
import PaymentHistory from '@/Pages/Job/components/PaymentHistory';
import PaymentInformation from "@/Pages/Job/components/PaymentInformation";
import ActivityLog from '@/Pages/Job/components/ActivityLog';
import RejectModal from "@/Pages/Job/components/RejectModal";

export default function ListDetail(props) {
    const { permissions, overridePermissions, resetOriginalPermissions } = usePermissions();

    // Override permissions when the component is mounted
    overridePermissions(props.permissions);

    const hasPermissionToApproveQuotation = useHasPermission(['approve-quotations']);
    const hasPermissionToApproveJob = useHasPermission(['approve-job']);

    const { spherey_api_url } = usePage().props;
    const [jobData, setJobData] = useState(null);
    const [timeLineData, setTimeLineData] = useState(null);
    const [quotationData, setquotationData] = useState(null);
    const [jobImages, setjobImages] = useState(null);
    const [paymentDetails, setPaymentDetails] = useState(null);
    const [jobType, setJobType] = useState(null);
    const [jobProblemOptions, setJobProblemOptions] = useState(null);
    const [jobFeedbackData, setJobFeedbackData] = useState(null);
    const [jobFeedbackOptions, setJobFeedbackOptions] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [jobPaymentData, setJobPaymentData] = useState(null);
    const [jobCustomerData, setJobCustomerData] = useState(null);
    const [isFramesLoaded, setIsFramesLoaded] = useState(false);
    const [isPayBeforeRepair, setIsPayBeforeRepair] = useState(false);
    const [isAcceptQuotation, setIsAcceptQuotation] = useState(false);
    const [isShowAfterAcceptQuotationTxt, setIsShowAfterAcceptQuotationTxt] = useState(false);
    const setErrorMessage = (errorMessage) => {
        setError(errorMessage);

        setTimeout(() => {
            setError(null);
        }, 3000);
    }

    const loadFrames = () => {
        setIsFramesLoaded(true);
    };

    const setSuccessMessage = (successMessage) => {
        setSuccess(successMessage);

        setTimeout(() => {
            setSuccess(null);
        }, 3000);
    }

    // const [selectedRating, setSelectedRating] = useState(null);
    // const [feedbackComment, setFeedbackComment] = useState("");
    // const [serviceRating, setServiceRating] = useState( 0);
    // const [technicianRating, setTechnicianRating] = useState( 0);
    // const [feedback, setFeedback] = useState(setJobFeedbackData?.comment || '');
    //const [selectedFeedBackOptions, setSelectedFeedBackOptions] = useState([]); // State to store selected values

    const [jobId, setJobId] = useState(null);
    const [jobStatus, setJobStatus] = useState(null);
    const [errors, setErrors] = useState([]);
    const [quotationDetailData, setQuotationDetailData] = useState(null);
    const [downloadData, setDownloadData] = useState(null);
    const [jobTechnicalReportData, setJobTechnicalReportData] = useState(null);
    const [jobAxInvoiceData, setJobAxInvoiceData] = useState(null);
    const [btnLoading, setBtnLoading] = useState(false);
    const [isEditingEnable, setIsEditingEnable] = useState({
        poNumber: false,
        ticketNumber: false,
    });
    const [poNumber, setPoNumber] = useState(null);
    const [ticketNumber, setTicketNumber] = useState(null);
    const [isCancelable, setIsCancelable] = useState(false);
    const [currentDateByTimezoneFormatted, setCurrentDateByTimezoneFormatted] = useState(null);
    // const [isEditingEnable, setIsEditingEnable] = useState(false);

    useEffect(() => {
        setLoading(true);
        setJobData(props.details);
        setTimeLineData(props.timeLines);
        setquotationData(props.quotation);
        setjobImages(props.jobImages);
        setPaymentDetails(props.paymentDetails);
        setJobType(props.jobType);
        setJobProblemOptions(props.jobProblemOptions);
        setJobFeedbackData(props.jobFeedbackData);
        setJobFeedbackOptions(props.jobFeedbackOptions);
        setJobPaymentData(props.jobPaymentData);
        setJobCustomerData(props.jobCustomerData);
        /*if(props.jobFeedbackData){
            setServiceRating(parseInt(props.jobFeedbackData.rating));
            setTechnicianRating(parseInt(props.jobFeedbackData.behaviour_rating));
            setFeedback(props.jobFeedbackData.review);
        }*/
        setLoading(false);
        setJobId(props.jobId);
        setJobStatus(props.jobStatus);
        setErrors(props.errors);

        if(props?.flash?.success){
            setSuccessMessage(props.flash.success);
        }

        if(props?.flash?.error){
            setErrorMessage(props.flash.error);
        }

        // quotation detail data
        setQuotationDetailData(props.quotation.quotation_detail.map(event => ({

            'Item Number': event.item_number,
            'Description': event.description,
            'Qty': event.quantity,
            'Unit Price': event.sub_total,
            'Discount': event.discount,
            'Tax Rate': event.vat,
            'Gross Price': event.amount
        })));
        const downloadUrls =
            {
                serviceReportPDF: (props.quotation.quotation_detail.length > 0) ? `${spherey_api_url}complete-job/download?job_id=${props.details.encoded_id}` : null,
                quotationPDF: (props.quotation.quotation_detail.length > 0) ? `${spherey_api_url}quotation/download?job_id=${props.details.encoded_id}` : null,
                invoicePDF: (props.details.invoice) ? `${spherey_api_url}invoice/download?job_id=${props.details.encoded_id}` : null
            };

        setDownloadData(downloadUrls);
        setJobTechnicalReportData(props.jobTechnicalReportData);
        setJobAxInvoiceData(props.jobAxInvoiceData);
        setCurrentDateByTimezoneFormatted(props.currentDateByTimezoneFormatted);

        // Reset permissions when the component is unmounted
        return () => {
            //console.log('resetOriginalPermissions');
            resetOriginalPermissions();
        };
    }, [props.jobId]);
    useEffect(() => {
        /* if(jobData && !jobData.is_warranty && jobData.status_id == 45 && jobCustomerData.terms === 'CASH'){*/
        /*if(isAcceptQuotation){
            setIsPaymentModalOpen(true)
            setIsAcceptQuotation(false)
        }else{
            setIsPaymentModalOpen(false)
        }*/
        // pay before repair
        if (jobData && !jobData.is_warranty && jobCustomerData && jobCustomerData.terms === 'CASH') {
            let bal = 0;

            if (jobPaymentData.job_payments && jobPaymentData.job_payments.length > 0) {
                bal = parseFloat(jobPaymentData.job_payments[0]?.amount_paid_already) || 0;
            }

            if (quotationData.total > bal) {
                setIsShowAfterAcceptQuotationTxt(true);
            }else if(quotationData.total > 0 && bal === 0){
                setIsShowAfterAcceptQuotationTxt(true);
            } else {
                setIsShowAfterAcceptQuotationTxt(false);
            }
            setIsPayBeforeRepair(true);
        } else {
            setIsPayBeforeRepair(false);
            setIsShowAfterAcceptQuotationTxt(false);
        }
        // check job cancelable
        if(jobData && jobType && jobType.is_predefined == 0 && ((!jobData.customer_status_id || jobData.customer_status_id == 1) || (jobData.customer_status_id == 2 &&
            currentDateByTimezoneFormatted < moment(jobData.started_at_converted).format("YYYY-MM-DD")))){
            setIsCancelable(true)
        }else{
            setIsCancelable(false)
        }
        const storedState = localStorage.getItem("isPaymentModalOpen");
        setIsPaymentModalOpen(storedState)
        setTimeout(() => {
                if (storedState) {
                    localStorage.removeItem("isPaymentModalOpen");
                }
        }, 1000);

    }, [jobData]);
    const statusColor = {
        "Awaiting Confirmation": "#707275", // Yellow
        "Appointment Confirmed": "#28a745", // Green
        "Work In Progress": "#007bff", // Blue
        "Awaiting Quotation Approval": "#838589", // Grey
        "Awaiting Parts": "#6c757d", // Grey
        "Awaiting Signature": "#6c757d", // Grey
        "Awaiting Payment": "#707275", // Grey
        "Invoiced (Not Paid)": "#CB5C00", // Grey
        "Invoiced (Paid)": "#00C91E", // Grey
        "Signed and Closed": "#6c757d", // Grey
        "Service Cancelled": "#b6321e", // Grey
        "Repaired": "#75890c",
        "Cancelled": "#b6321e", // Grey
        "Closed": "#b6321e", // Grey
        "Request Parts": "#f04311", // Grey
        "Request Approval": "#7d3f98", // Grey
        "Job Allocated": "#717376", // Grey
        "Quotation In progress": "#fdb9c8", // Grey
        // Add more status-color mappings as needed...
        "PARTS ON ORDER": "#F2BB15",
        "Repair": "#F2BB15",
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
        "Signed and Closed": "#fff", // Grey
        "Service Cancelled": "#fff", // Grey
        "Repaired": "#fff", // Grey
        "Awaiting Payment": "#fff", // Grey
        "Cancelled": "#fff", // Grey
        "Closed": "#fff", // Grey
        "Request Parts": "#fff", // Grey
        "Request Approval": "#fff", // Grey
        "Job Allocated": "#fff", // Grey
        "Quotation In progress": "#fff", // Grey
        "PARTS ON ORDER": "#fff",
        // Add more status-color mappings as needed...
        "Repair": "#fff",
    };
    const statusColorPd = {
        "Awaiting Confirmation": "5px 6px 6px", // Yellow
        "Appointment Confirmed": "5px 6px 6px", // Green
        "Work In Progress": "5px 6px 6px", // Blue
        "Awaiting Quotation Approval": "5px 6px 6px", // Grey
        "Awaiting Parts": "5px 6px 6px", // Grey
        "Awaiting Signature": "5px 6px 6px", // Grey
        "Invoiced (Not Paid)": "5px 6px 6px", // Grey
        "Invoiced (Paid)": "5px 6px 6px", // Grey
        "Signed and Closed": "5px 6px 6px", // Grey
        "Service Cancelled": "5px 6px 6px", // Grey
        "Repaired": "5px 6px 6px", // Grey
        "Awaiting Payment": "5px 6px 6px", // Grey
        "Cancelled": "5px 6px 6px", // Grey
        "Closed": "5px 6px 6px", // Grey
        "Request Parts": "5px 6px 6px", // Grey
        "Request Approval": "5px 6px 6px", // Grey
        "Job Allocated": "5px 6px 6px", // Grey
        "Quotation In progress": "5px 6px 6px", // Grey
        "PARTS ON ORDER": "5px 6px 6px",
        // Add more status-color mappings as needed...
        "Repair": "5px 6px 6px",
    };

    // State to hold the current image URL for the modal preview
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentMedia, setCurrentImage] = useState(null);
    const [currentMediaType, setCurrentMediaType] = useState(null);
    const [isReOpenModalOpen, setIsReOpenModalOpen] = useState(false);
    const [isOperationModalOpen, setIsOperationModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

    const enableEditing = (field) => {

        setIsEditingEnable((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    }
    const reopenModal = () => setIsReOpenModalOpen(true);
    const closeReOpenModal = (event, re_render = false, success = null, error = null) => {
        //console.log('closeReOpenModal');
        //console.log(re_render, success, error);
        if(re_render){
            Inertia.reload();
        }

        if(success){
            setSuccessMessage(success);
        }

        if(error){
            setErrorMessage(error);
        }

        setIsReOpenModalOpen(false)
    };


    const rejectModal = () => {
        setRejectQuotationModalState(false)
        setIsRejectModalOpen(true)
    };
    const closeRejectModal = (event, re_render = false, success = null, error = null) => {
        console.log('closeRejectModal');
        console.log(re_render, success, error);
        if(re_render){
            Inertia.reload();
        }

        if(success){
            setSuccessMessage(success);
        }

        if(error){
            setErrorMessage(error);
        }

        setIsRejectModalOpen(false)
    };


    // Function to open modal and set the image to preview
    const openModal = (mediaUrl, type) => {

        setCurrentImage(mediaUrl);
        setCurrentMediaType(type);
        setIsModalOpen(true);
    };

    // Function to close the modal
    const closeModal = () => {
        setCurrentImage(null);
        setIsModalOpen(false);
    };

    const columns = [
        'Item Number',
        'Description',
        'Qty',
        'Unit Price',
        'Discount',
        'Vat',
        'Gross Price',
    ];

    const handleFeedbackUpdate = (updatedFeedback) => {
        // Update parent state with new feedback data
        setJobFeedbackData(updatedFeedback);
    };

    const approveJob = () => {
        if(!loading){
            setLoading(true);
            const formData = new FormData();
            formData.append('job_id', jobData.encoded_id);
            formData.append('user_id', props.auth.encoded_user_id);
            formData.append('access_token', props.access_token);
            axios.post(`${spherey_api_url}customer-portal-web/complete-job/approve`, formData)
                .then((response) => {
                    //console.log('response: ', response);
                    setSuccessMessage('Success!');
                    setLoading(false);
                    Inertia.reload();
                })
                .catch(error => {
                    //console.log('Error: ', error);
                    setLoading(false);
                    setErrorMessage(error?.response?.data?.error?.messages[0]);
                });
        }
    }

    const [rejectQuotationModalState, setRejectQuotationModalState] = useState(false);
    const acceptQuotation = () => {
        if(!loading){
            setLoading(true);
            const formData = new FormData();
            formData.append('job_id', jobData.encoded_id);
            formData.append('user_id', props.auth.encoded_user_id);
            formData.append('access_token', props.access_token);
            // quotation Accept
            let apiUrl = `${spherey_api_url}customer-portal-web/customer/quotaion-signature/create/v2`;
            if(jobData && !jobData.is_warranty && jobCustomerData && jobCustomerData.terms == 'CASH' ){
                apiUrl = `${spherey_api_url}customer-portal-web/customer/quotaion/accept`;
            }
            axios.post(apiUrl, formData)
                .then((response) => {
                    //console.log('response: ', response);
                    setSuccessMessage('Quotation has been accept successfully.');
                    setLoading(false);
                    setIsAcceptQuotation(true);
                    if(isShowAfterAcceptQuotationTxt){
                        localStorage.setItem("isPaymentModalOpen", JSON.stringify(isShowAfterAcceptQuotationTxt));
                    }
                    Inertia.reload();
                })
                .catch(error => {
                    //console.log('Error: ', error);
                    setLoading(false);
                    setErrorMessage(error?.response?.data?.error?.messages[0]);
                });
        }
    }

    const rejectQuotation = () => {
        if(!btnLoading){
            setBtnLoading(true);
            const formData = new FormData();
            formData.append('job_id', jobData.encoded_id);
            formData.append('user_id', props.auth.encoded_user_id);
            formData.append('access_token', props.access_token);
            axios.post(`${spherey_api_url}customer-portal-web/quotation/reject/v2`, formData)
                .then((response) => {
                    //console.log('response: ', response);
                    setRejectQuotationModalState(false);
                    setSuccessMessage('Quotation has been reject successfully.');
                    setBtnLoading(false);
                    setIsPaymentModalOpen(false);
                    Inertia.reload();
                })
                .catch(error => {
                    //console.log('Error: ', error);
                    setRejectQuotationModalState(false);
                    setErrorMessage(error?.response?.data?.error?.messages[0]);
                    setBtnLoading(false);
                    setIsPaymentModalOpen(false);
                });
        }
    }

    const operationModal = () => setIsOperationModalOpen(true);
    const closeOperationModal = (event, re_render = false, success = null, error = null) => {

        //console.log('closeOperationModal');
        setIsOperationModalOpen(false)
    };

    const updatePoNumber = async (e) => {

        if(!poNumber || poNumber == jobData.po_number){
            return;
        }

        const requestData = {
            po_number: poNumber,
        };

        try {
            const response = await axios.patch(route('jobs.update', { jobId: jobData.id }), requestData);
            //console.log('Job updated successfully:', response.data);
            setJobData(prevState => ({
                ...prevState,
                po_number: response?.data?.po_number || jobData.po_number
            }));
            enableEditing("poNumber");
            setSuccessMessage("Customer PO# updated successfully!");
        } catch (error) {
            //console.error('Error updating job:', error);
            setErrorMessage("Customer PO# updating failed!");
        }
    }

    const updateTicketNumber = async (e) => {

        if(!ticketNumber || ticketNumber == jobData.customer_ticket_number){
            return;
        }

        const requestData = {
            customer_ticket_number: ticketNumber,
        };

        try {
            const response = await axios.patch(route('jobs.update', { jobId: jobData.id }), requestData);
            //console.log('Job updated successfully:', response.data);
            setJobData(prevState => ({
                ...prevState,
                customer_ticket_number: response?.data?.customer_ticket_number || jobData.customer_ticket_number
            }));
            enableEditing("ticketNumber");
            setSuccessMessage("Ticket number updated successfully!");
        } catch (error) {
            //console.error('Error updating job:', error);
            setErrorMessage("Ticket number updating failed!");
        }
    }
    const PayModal = () => {
        setIsPaymentModalOpen(true);
        setIsFramesLoaded(true);
        //console.log('frameloaded', isFramesLoaded)
    }
    const closePaymentModal = () => {

        //console.log('closePaymentModal');
        setIsPaymentModalOpen(false)
    };
    const [cancelServiceModalState, setCancelServiceModalState] = useState(false);
    const [cancelServiceLoader, setCancelServiceLoader] = useState(false);
    const cancelService = () => {
        if(!cancelServiceLoader){
            setCancelServiceLoader(true);
            const formData = new FormData();
            formData.append('job_id', jobData.encoded_id);
            formData.append('user_id', props.auth.encoded_user_id);
            formData.append('access_token', props.access_token);
            axios.post(`${spherey_api_url}customer-portal-web/customer/job/cancel`, formData)
                .then((response) => {
                    setCancelServiceModalState(false);
                    setSuccessMessage('Service has been canceled!');
                    setCancelServiceLoader(false);
                    Inertia.reload();
                })
                .catch(error => {
                    setCancelServiceModalState(false);
                    setErrorMessage(error?.response?.data?.error?.messages[0]);
                    setCancelServiceLoader(false);
                });
        }
    }

    return (
        <AuthenticatedLayout
            auth={props.auth}
            errors={props.errors}
            pageTitle={false}
            showButton={false}
            hideNav ={true}
            // {...(jobData && {
            //     jobId: jobData.job_number,
            //     jobType: jobData.service_type,
            //     jobStatus: jobData.job_status,
            // })}
        >

            <Head title="Job Detail" />
            {jobData &&
                <div className="bg-white">
                    <div className="pt-4 pb-4 mx-auto xl:container sm:px-6 lg:px-6">
                        <div className='grid grid-cols-1 mt-[0px]'>
                            <div>
                                <div className="md:flex items-center justify-between px-[15px] md:px-[0]">
                                    <div className="flex flex-col mb-[10px]">
                                        <div className="job-date flex items-center">
                                            <Link className='text-[16px] mr-[10px] border-solid border-[1px] rounded-md p-[8px]' href={route('jobs.list')}>
                                                <ImArrowLeft2  className='text-[14px] text-[gray]'/>
                                            </Link>
                                            <span className='text-[13px] block leading-[1] font-[600] mr-[5px]'>Scheduled at</span>
                                            <span
                                                className='text-[13px]  text-[#4c657a] rounded-[4px] font-medium '>{moment(jobData.started_at_converted).format("MMMM DD, YYYY h:mmA")} - {moment(jobData.ended_at_converted).format("h:mmA")} </span>
                                            <span className='ml-auto'>
                                            <MenuIcon />
                                        </span>
                                        </div>
                                        <div className='flex items-center justify-between md:justify-start md:mt-0 mt-2 ml-[40px]'>
                                            {jobData && <h2 className="text-[16px] md:text-[20px] font-bold ">Job {jobData.job_number}</h2>}
                                            {jobData.job_status && (
                                                <div className="flex items-center  md:mx-[10px]">
                                                    {/* <span className="text-[15px] mr-[4px] font-medium">Status</span> */}
                                                    {/* <h3 className="text-[14px] text-[#4c657a] font-[500]">{jobStatus}</h3> */}
                                                    <span className="inline-flex items-center rounded-[4px] bg-yellow-50 px-2 text-[12px] md:text-[13px] font-medium leading-[1] pt-[6px] pb-[7px] text-[#6c757d]" style={{ background: statusColor[jobData.job_status] || "#E0E0E0",
                                                        color: statusColorInner[jobData.job_status] || "" }}>
                                                        {jobData.job_status}
                                                </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <ActivityLog jobHistoryData={jobData.customer_activity_logs}/>
                                        {hasPermissionToApproveQuotation && jobData &&
                                            (
                                                (jobData.status_id == 45 && !jobData.is_warranty && jobCustomerData && jobCustomerData.terms == 'CASH') ||
                                                (jobData.status_id == 33 && !jobData.is_warranty && jobCustomerData && jobCustomerData.terms != 'CASH')
                                            ) && (
                                                <span
                                                    onClick={PayModal}
                                                    className="block cursor-pointer bg-[#9fc54c] hover:bg-[#95b256] text-white block rounded text-center pt-[6px] pb-[7px] px-[20px] font-[500] text-[16px] transition-all md:mr-0 mr-[5px]"
                                                >
                                                    Pay Now
                                                  </span>
                                            )
                                        }
                                        <div className='md:ms-[15px] flex-auto'>
                                            <CustomDropdown btnTitle="Download Documents"  data={downloadData}  axInvoices={jobAxInvoiceData} isServices ="true"/>
                                        </div>
                                        {isCancelable && (
                                            <div>
                                                <div className='flex py-[5px] justify-center'>
                                                    <DangerButton children="Cancel Job" className={` !text-[13px] ${cancelServiceLoader ? 'pointer-events-none opacity-50':''} `} onClick={() => setCancelServiceModalState(true)} disabled={!hasPermissionToApproveQuotation}/>

                                                    {cancelServiceModalState && (
                                                        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[5px]">
                                                            <div className="bg-white rounded-lg shadow-lg  w-full max-w-[520px] max-h-full">
                                                                <div className="flex justify-between items-center p-4 border-b">
                                                                    <h3 className="text-[14px] md:text-[16px] font-semibold">Cancel Job</h3>
                                                                    <button onClick={() => setCancelServiceModalState(false)} className={`text-gray-500 hover:text-gray-700 text-[26px] mt-[-20px] ${cancelServiceLoader && 'pointer-events-none opacity-50'}`}>
                                                                        &times;
                                                                    </button>
                                                                </div>
                                                                <div className="p-4 text-[14px] md:text-[14px] lg:text-[16px]">
                                                                    Are you sure you want to cancel this service ?
                                                                </div>
                                                                <div className="flex justify-end p-4 border-t">
                                                                    <button onClick={() => setCancelServiceModalState(false)} className={`text-white font-medium rounded-lg text-sm px-5 pt-[8px] pb-[8px] focus:outline-none bg-[#959595] mr-3 ${cancelServiceLoader && 'pointer-events-none opacity-50'}`}>
                                                                        No
                                                                    </button>
                                                                    <button onClick={cancelService} type='submit' className="relative flex items-center justify-center w-[83px] focus:outline-none text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-5 pt-[7px] pb-[8px]  dark:bg-red-600 dark:hover:bg-red-700 ">
                                                                        {cancelServiceLoader ? <span className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span> : 'Yes'}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                {!hasPermissionToApproveQuotation && (
                                                    <InputError message={"You don't have permission to cancel job"}></InputError>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {error && (
                                    <InputError className='bg-red-600 px-[15px] py-[10px] text-white' message={error}></InputError>
                                )}

                                {success && (
                                    <InputError className='bg-green-600 px-[15px] py-[10px] text-white' message={success}></InputError>
                                )}

                                {/* Feedback Section */}
                                <div className='grid grid-cols-12 gap-6'>
                                    <div className='col-span-12 lg:col-span-8 gap-6 md:px-0 px-[15px]'>
                                        <div className='md:pt-0 pt-3 mb-[25px]'>
                                            {jobFeedbackData && (jobFeedbackData.rating == null || jobFeedbackData.rating != null) && (
                                                <JobFeedback
                                                    jobFeedbackData={jobFeedbackData}
                                                    jobFeedbackOptions={jobFeedbackOptions}
                                                    errors={errors}
                                                    onFeedbackUpdate={handleFeedbackUpdate}
                                                />
                                            )}
                                        </div>

                                        {(jobData.status_id == 32) && (
                                            <div className='bg-[#f8f8fa] p-[15px] rounded-[10px] mb-[5px] border'>
                                                <h2 className='font-[600] uppercase text-center text-[14px] md:text-[15px]'>The job has been marked as repaired. Please approve or reopen the work that has been done</h2>
                                                <div className='flex py-[5px] justify-center'>
                                                    <SuccessButton children="APPROVE" className='mr-4 !text-[13px]' loading={loading} onClick={approveJob} disabled={!hasPermissionToApproveJob}/>
                                                    <DangerButton children="REOPEN" className={` !text-[13px] ${loading === true ? 'pointer-events-none opacity-50':''} `} onClick={reopenModal} disabled={!hasPermissionToApproveJob}/>
                                                </div>
                                                {!hasPermissionToApproveJob && (
                                                    <InputError message={"You don't have permission to approve or reopen job"}></InputError>
                                                )}
                                            </div>
                                        )}

                                        {(jobData.status_id == 21) && (
                                            <div className='bg-[#f8f8fa] p-[15px] rounded-[10px] mb-[5px] border'>
                                                <h2 className='font-[600] uppercase mb-1 text-[14px] md:text-[15px] text-center'>The job has been marked as awaiting quotation approval. Please Accept or reject the quotation</h2>
                                                <div className='flex py-[5px] justify-center'>
                                                    <SuccessButton children="Accept" className='mr-4 !text-[13px]' loading={loading} onClick={acceptQuotation} disabled={!hasPermissionToApproveQuotation}/>
                                                    <DangerButton children="Reject" className={` !text-[13px] ${loading ? 'pointer-events-none opacity-50':''} `} onClick={() => setRejectQuotationModalState(true)} disabled={!hasPermissionToApproveQuotation}/>
                                                </div>

                                                {isShowAfterAcceptQuotationTxt &&
                                                    <p className='text-center'>You will be required to pay the balance after approving the quotation.</p>
                                                }
                                            </div>
                                        )}
                                        {rejectQuotationModalState && (
                                            <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[5px]" style={{ zIndex: 10000 }}>
                                                <div className="bg-white rounded-lg shadow-lg  w-full max-w-[520px] max-h-full">
                                                    <div className="flex justify-between items-center p-4 border-b">
                                                        <h3 className="text-[14px] md:text-[16px] font-semibold">Reject Quotation</h3>
                                                        <button onClick={() => setRejectQuotationModalState(false)} className={`text-gray-500 hover:text-gray-700 text-[26px] mt-[-20px] ${btnLoading && 'pointer-events-none opacity-50'}`}>
                                                            &times;
                                                        </button>
                                                    </div>
                                                    <div className="p-4 text-[14px] md:text-[14px] lg:text-[16px]">
                                                        {quotationData.total_requot_quotations > 0 ? (
                                                            'The job will move back to previously approved quotation.'
                                                        ) : (
                                                            'If you reject this quotation, then you have to pay minimum amount of SAR 250.00 for the visit.'
                                                        )}
                                                    </div>
                                                    <div className="flex justify-end p-4 border-t">
                                                        <button onClick={() => setRejectQuotationModalState(false)} className={`text-white font-medium rounded-lg text-sm px-5 pt-[8px] pb-[8px] focus:outline-none bg-[#959595] mr-3 ${btnLoading && 'pointer-events-none opacity-50'}`}>
                                                            Cancel
                                                        </button>
                                                        <DangerButton children="REJECT" className={` !text-[13px] ${loading === true ? 'pointer-events-none opacity-50':''} `} onClick={rejectModal}/>
                                                        </div>
                                                </div>
                                            </div>
                                        )}
                                        {!hasPermissionToApproveQuotation && (
                                            <InputError message={"You don't have permission to accept or reject quotation"}></InputError>
                                        )}
                                        {quotationDetailData.length > 0 ? (
                                            <>
                                                <div className='mt-3'>
                                                    <div className='flex items-center justify-between mb-2'>
                                                        <span className='text-[#4c657a]  text-[14px] md:text-[16px] uppercase font-[500] block mt-0'>Quotation Details</span>
                                                        {/* <PrimaryButton>Download Quotation</PrimaryButton> */}
                                                    </div>
                                                    <CustomTable columns={columns} data={quotationDetailData} />
                                                </div>

                                                <div className="quote-summery  mt-[20px]">
                                                    <span className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1 mt-0'>Quotation Summary</span>
                                                    <div className='py-[10px] border px-[10px] md:p-[20px] rounded-md'>
                                                        <div className='flex justify-between gap-2 mb-1'>
                                                            <div className='flex justify-between md:w-[240px]'>
                                                                <span className='text-[14px]'>Subtotal</span>
                                                            </div>
                                                            <span className='text-[12px] md:text-[14px] text-[#4c657a]'>SAR {quotationData.sub_total}</span>
                                                        </div>

                                                        <div className='flex justify-between gap-2 mb-1'>
                                                            <span className='text-[14px]'>Discount @ ({quotationData.discount_percentage}%)</span>
                                                            <span className='text-[12px] md:text-[14px] text-[#4c657a]'>SAR {quotationData.discount}</span>
                                                        </div>

                                                        <div className='flex justify-between gap-2 mb-1'>
                                                            <span className='text-[14px]'>VAT ({quotationData.vat_percentage}%)</span>
                                                            <span className='text-[12px] md:text-[14px] text-[#4c657a]'>SAR {quotationData.vat}</span>
                                                        </div>

                                                        <div className='flex justify-between gap-2 py-1 mt-2 mb-1 font-bold border-t'>
                                                            <span className='text-[14px]'>Grand Total</span>
                                                            <span className='text-[14px] text-[#4c657a]'>SAR {quotationData.total}</span>

                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="pt-[6px] pb-[5px] text-center w-[100%] px-2 text-[14px] rounded-md  bg-gray-50 font-medium text-gray-700 ring-1 ring-inset ring-gray-600/10">Quotation not available yet</div>
                                        )}
                                        {jobPaymentData.job_payments && (jobData.status_id == 45 || jobData.status_id == 21) &&
                                            <div className='mt-[20px]'>
                                                <PaymentInformation jobPaymentData={jobPaymentData}  jobStatusId={jobData.status_id}></PaymentInformation>
                                            </div>
                                        }
                                        {jobPaymentData.job_payments && isPayBeforeRepair &&
                                            <div className='mt-[20px]'>
                                                <PaymentHistory jobPaymentData={jobPaymentData} ></PaymentHistory>
                                            </div>
                                        }


                                        {/* <span
                                        className='text-[20px] mb-3 inline-block text-[#4c657a] font-[600]'>Service</span> */}
                                        {paymentDetails &&
                                            <div className="payment-card  mt-[20px]">
                                            <span
                                                className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1 mt-0'>Payment</span>
                                                <div className='py-[10px] border p-[20px] rounded-md'>
                                                    <div className='flex justify-between gap-2 mb-1'>
                                                        <span className='text-[14px]'>Payment Method</span>
                                                        {paymentDetails ?
                                                            <span
                                                                className='text-[14px] text-[#4c657a]'>{paymentDetails.payment_type}</span>
                                                            : <span className='text-[14px] text-[#4c657a]'>-</span>
                                                        }
                                                    </div>
                                                    <div className='flex justify-between gap-2 mb-1'>
                                                        <span className='text-[14px]'>Payment Date</span>
                                                        {paymentDetails ?
                                                            <span
                                                                className='text-[14px] text-[#4c657a]'>{moment(paymentDetails.created_at_converted).format("MMMM DD, YYYY h:mm A")}</span>
                                                            : <span className='text-[14px] text-[#4c657a]'>-</span>
                                                        }
                                                    </div>
                                                    <div className='flex justify-between gap-2 mb-1'>

                                                        <span className='text-[14px]'>Amount</span>
                                                        {paymentDetails ?
                                                            <span
                                                                className='text-[14px] text-[#4c657a]'>{paymentDetails.amount}</span>
                                                            : <span className='text-[14px] text-[#4c657a]'>-</span>
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        }

                                        <div className="time-line mt-[20px]">
                                            <span className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1 mt-0'>Timeline</span>
                                            <div className="py-[10px] border pl-[0px] sm:pl-[10px] md:pl-[20px] rounded-md">
                                                <ul className='mt-4 mb-2  max-h-[420px] overflow-y-auto v-scrollbar-custom'>
                                                    {timeLineData && timeLineData.length > 0 && timeLineData.map((item, index) => (
                                                        <li key={index} className='relative pl-[85px] before:absolute before:w-[1px] before:bg-[#48a9fe]
                                                            before:left-[68px] before:top-0 before:h-[100%] pb-[15px] last:pb-[3px]'>
                                                            <span className='w-[12px] h-[12px] inline-block border-[2px] border-solid bg-[#fff]
                                                            border-[#48a9fe] rounded-full absolute left-[63px] top-[5px]'></span>
                                                                <p className="inline-flex items-center rounded-[4px] text-[#000] pt-[5px] pb-[6px] px-[6px]  bg-[transparent] text-[11px] sm:text-[12px] md:text-[13px] font-medium leading-[1]  " style={{
                                                                    background: statusColor[item.status] || "#ddd",
                                                                    color: statusColorInner[item.status] || "", padding: statusColorPd[item.status] || ""
                                                                }}>{item.status}</p>
                                                            <span
                                                                className='absolute top-[2px] text-[12px] text-[#4c657a] font-medium left-[10px] w-[auto]'>{moment(item.updated_at_converted).format("DD MMM")}</span>
                                                            <p className='text-[12px] mt-[5px] text-[#4c657a]'>{moment(item.updated_at_converted).format("hh:mm A")}</p>
                                                        </li>

                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                    </div>

                                    <div className='col-span-12 lg:col-span-4'>
                                        <div className='bg-white rounded-md  pb-4 lg:pt-3 md:px-0 px-[15px] lg:px-[20px] h-[100%]'>
                                            {/* <CustomDropdown /> */}

                                            <div className='appointment-card '>
                                            <span
                                                className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1 mt-0'>Job Details</span>
                                                <div className="border p-[12px] md:p-[20px] rounded-md">
                                                    <div className='mb-3'>
                                                        <div className="flex justify-between items-center mb-[2px]">
                                                        <span
                                                            className='text-[14px] block font-[500]'>Customer PO#</span>
                                                            <span>
                                                            {isEditingEnable.poNumber ?
                                                                <div className='flex'>
                                                                    <FaTimes className='cursor-pointer text-[14px] text-[#ef4444] mr-[5px]' onClick={(e) => enableEditing("poNumber")}/>
                                                                    {(poNumber && poNumber != jobData.po_number) && (
                                                                        <FaCheck className='cursor-pointer text-[14px] text-[#15803d]' onClick={updatePoNumber}/>
                                                                    )}
                                                                </div>
                                                                :
                                                                <FaRegEdit className='cursor-pointer text-[14px] text-[#808080]' onClick={(e) => enableEditing("poNumber")}/>
                                                            }
                                                        </span>
                                                        </div>
                                                        <div>
                                                            {isEditingEnable.poNumber ?
                                                                <TextInput defaultValue={jobData.po_number} onChange={(e) => { setPoNumber(e.target.value) }} className="flex-1 text-[14px] p-[5px] w-full border border-[#e5e7eb] rounded-md"></TextInput>
                                                                :
                                                                <span className='text-[13px] text-[#4c657a]'>{jobData.po_number || '-'}</span>
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className='mb-3'>
                                                        <div className="flex justify-between items-center mb-[2px]">
                                                    </div>
                                                    <div>
                                                        {isEditingEnable.poNumber ?
                                                            <TextInput defaultValue={jobData.po_number} onChange={(e) => { setPoNumber(e.target.value) }} className="flex-1 text-[14px] p-[5px] w-full border border-[#e5e7eb] rounded-md"></TextInput>
                                                          :
                                                            <span className='text-[13px] text-[#4c657a]'>{jobData.po_number || '-'}</span>
                                                        }
                                                    </div>
                                                </div>
                                                <div className='mb-3'>
                                                    <div className="flex justify-between items-center mb-[2px]">
                                                        <span
                                                            className='text-[14px] block font-[500]'>Ticket Number</span>
                                                            <span>
                                                            {isEditingEnable.ticketNumber ?
                                                                <div className='flex'>
                                                                    <FaTimes className='cursor-pointer text-[14px] text-[#ef4444] mr-[5px]' onClick={(e) => enableEditing("ticketNumber")}/>
                                                                    {(ticketNumber && ticketNumber != jobData.customer_ticket_number) && (
                                                                        <FaCheck className='cursor-pointer text-[14px] text-[#15803d]' onClick={updateTicketNumber}/>
                                                                    )}
                                                                </div>
                                                                :
                                                                <FaRegEdit className='cursor-pointer text-[14px] text-[#808080]' onClick={(e) => enableEditing("ticketNumber")}/>
                                                            }
                                                        </span>
                                                        </div>
                                                        <div>
                                                            {isEditingEnable.ticketNumber ?
                                                                <TextInput defaultValue={jobData.customer_ticket_number} onChange={(e) => { setTicketNumber(e.target.value) }} className="flex-1 text-[14px] p-[5px] w-full border border-[#e5e7eb] rounded-md"></TextInput>
                                                                :
                                                                <span className='text-[13px] text-[#4c657a]'>{jobData.customer_ticket_number || '-'}</span>
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className='mb-3'>
                                                    <span
                                                        className='text-[14px] block font-[500] '>Technician</span>
                                                        <span
                                                            className='text-[13px] text-[#4c657a]'>{jobData.technician_full_name}</span>
                                                    </div>
                                                    <div className="mb-3">
                                                        <span className="text-[14px] block font-[500] mb-[0px]">Type</span>
                                                        <span className="text-[13px] text-[#4c657a]">{jobData.service_type}</span>
                                                    </div>
                                                    {jobType && jobType.is_predefined ?
                                                        <span
                                                            className='text-[14px] block font-[500]'>Description</span>
                                                        :
                                                        <span
                                                            className='text-[14px] block font-[500]'>Problem</span>
                                                    }
                                                    <div
                                                        className="mb-3 pt-2 max-h-[230px]  overflow-y-auto v-scrollbar-custom">
                                                        {jobProblemOptions &&
                                                            jobProblemOptions.map((item, index) => (
                                                                <span key={index}
                                                                      className="text-[13px] text-[#4c657a] block">
                                                                {item.options_tree}
                                                            </span>
                                                            ))
                                                        }
                                                        {jobProblemOptions && jobType && jobType.is_predefined == 0 && (
                                                            <span className="text-[13px] text-[#4c657a] block">
                                                            {jobData.description}
                                                        </span>
                                                        )}
                                                        {jobProblemOptions && jobType && jobType.is_predefined == 1 && (
                                                            <span className="text-[13px] text-[#4c657a] block">
                                                        {jobType.short_description_en}
                                                        </span>
                                                        )}
                                                    </div>
                                                    <div className=''>
                                                        <span className='text-[14px] block font-[500]'>Created At</span>
                                                        <span
                                                            className='text-[13px] text-[#4c657a]'>{moment(jobData.started_at_converted).format("MMMM DD, YYYY h:mmA")} </span>
                                                    </div>
                                                    {/*<div className='mb-3'>
                                                    <span className='text-[14px] block font-[500] '>Email</span>
                                                    <span
                                                        className='text-[13px] text-[#4c657a]'>job@email.com</span>
                                                </div>
                                                <div className='mb-3'>
                                                    <span className='text-[14px] block font-[500] '>Shipping Address</span>
                                                    <span
                                                         className='text-[13px] text-[#4c657a]'>John Doe 1234 Elm Street Apt. 5B Springfield, IL 62701 United States</span>
                                                </div>
                                                <div className='mb-3'>
                                                    <span className='text-[14px] block font-[500] '>Billing Address</span>
                                                    <span
                                                            className='text-[13px] text-[#4c657a]'>Same as Shipping Address</span>
                                                </div>
                                                <div className='mb-3'>
                                                    <span className='text-[14px] block font-[500] '>Payment</span>
                                                    <span
                                                        className='text-[13px] text-[#4c657a]'>Cash on Delivery</span>
                                                </div>*/}
                                                </div>
                                            </div>
                                            <div className="equipment-card mt-[20px]">
                                            <span
                                                className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1 mt-0'>Equipment</span>
                                                <div className='border p-[12px] md:p-[20px] rounded-md'>
                                                    <span className='text-[14px] block font-[500]'>Name</span>
                                                    <p className='text-[13px] mb-[10px] text-[#4c657a]'>{jobData.final_product}</p>
                                                    <div className='justify-between gap-2'>
                                                        <div className=''>
                                                            <span className='text-[14px] block font-[500] mr-2'>Brand</span>
                                                            <span
                                                                className='text-[13px] text-[#4c657a]'>{jobData.brand_title}</span>
                                                        </div>
                                                        <div className='mt-3'>
                                                        <span
                                                            className='text-[14px] block font-[500] mr-2'>Model Number</span>
                                                            <span
                                                                className='text-[13px] text-[#4c657a]'>{jobData.model_no}</span>
                                                        </div>
                                                        <div className='mt-3'>
                                                        <span
                                                            className='text-[14px] block font-[500] mr-2'>Serial Number</span>
                                                            <span
                                                                className='text-[13px] text-[#4c657a]'>{jobData.serial_no ? jobData.serial_no : '-'}</span>
                                                        </div>

                                                    </div>
                                                </div>
                                            </div>

                                            <div className="equipment-card mt-[20px]">
                                            <span
                                                className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1 mt-0'>Location {jobData.started_at}</span>
                                                <div className='border p-[12px] md:p-[20px] rounded-md'>
                                                    <div className=''>
                                                            <span
                                                                className='text-[14px] block font-[500] mr-2'>Restaurant</span>
                                                        <span
                                                            className='text-[13px] text-[#4c657a]'>{jobData.restaurant}</span>
                                                    </div>
                                                    {/*<div className='mt-3'>
                                                        <span
                                                            className='text-[14px] block font-[500] mr-2'>Location</span>
                                                    <span
                                                        className='text-[13px] text-[#4c657a]'>Riyadh</span>
                                                </div>*/}
                                                    <div className='mt-3'>
                                                        <span
                                                            className='text-[14px] block font-[500] mr-2'>Location</span>
                                                        <span
                                                            className='text-[13px] text-[#4c657a]'>{jobData.branch}</span>
                                                    </div>
                                                    <div className='mt-3'>
                                                        <span className='text-[14px] block font-[500] mr-2'>Phone</span>
                                                        <span
                                                            className='text-[13px] text-[#4c657a]'>{jobData.branch_phone ? jobData.branch_phone : "-"}</span>
                                                    </div>
                                                    <div className='mt-3'>
                                                        <span className='text-[14px] block font-[500] mr-2'>Email</span>
                                                        <span
                                                            className='text-[13px] text-[#4c657a]'>{jobData.branch_email}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {jobTechnicalReportData &&
                                                <div className="equipment-card mt-[20px]">
                                            <span
                                                className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1 mt-0'>Technical Report</span>
                                                    <div className='border p-[12px] md:p-[20px] rounded-md'>
                                                        <span className='text-[14px] block font-[500]'>Serial Number</span>
                                                        <p className='text-[13px] mb-[10px] text-[#4c657a]'>{jobTechnicalReportData.serial_number}</p>
                                                        {jobTechnicalReportData.findings && jobTechnicalReportData.findings.length > 0 &&
                                                            <div className='justify-between gap-2'>
                                                        <span
                                                            className='text-[14px] block font-[500] mb-1'>Findings</span>
                                                                <ul className='mt-0 mb-3  ml-[5px]'>
                                                                    {jobTechnicalReportData.findings.map((item, index) => (
                                                                        <li key={index} className='flex items-start flex-[1] relative pl-[20px] before:absolute before:w-[5px]  before:h-[5px]
                                                                        before:left-[4px] before:top-[5px]  pb-[5px] leading-[1.4] last:pb-[3px] before:bg-[#48a9fe] before:rounded-full'>
                                                                            <p className='text-[12px] text-[#4c657a]'>{item.title_en}</p>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        }
                                                        {jobTechnicalReportData.causes && jobTechnicalReportData.causes.length > 0 &&
                                                            <div className='justify-between gap-2'>
                                                        <span
                                                            className='text-[14px] block font-[500] mb-1'>Cause of Failure</span>
                                                                <ul className='mt-0 mb-3  ml-[5px]'>
                                                                    {jobTechnicalReportData.causes.map((item, index) => (
                                                                        <li key={index} className='flex items-start flex-[1] relative pl-[20px] before:absolute before:w-[5px]  before:h-[5px]
                                                                before:left-[4px] before:top-[5px]  pb-[5px] leading-[1.4] last:pb-[3px] before:bg-[#48a9fe] before:rounded-full'>
                                                                            <p className='text-[12px]  text-[#4c657a]'>{item.title_en}</p>
                                                                        </li>

                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        }
                                                        {jobTechnicalReportData.actions && jobTechnicalReportData.actions.length > 0 &&
                                                            <div className='justify-between gap-2'>
                                                        <span
                                                            className='text-[14px] block font-[500] mb-1'>Action Required</span>
                                                                <ul className='mt-0 mb-2   ml-[5px]'>
                                                                    {jobTechnicalReportData.actions.map((item, index) => (
                                                                        <li key={index} className='flex items-start flex-[1] relative pl-[20px] before:absolute before:w-[5px]  before:h-[5px]
                                                                before:left-[4px] before:top-[5px]  pb-[5px] leading-[1.4] last:pb-[3px] before:bg-[#48a9fe] before:rounded-full'>
                                                                            <p className='text-[12px] text-[#4c657a]'>{item.action_title}</p>
                                                                        </li>

                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        }
                                                    </div>
                                                </div>
                                            }

                                            <div className="problem-card mt-[20px]">
                                            </div>

                                            <div className='mt-[20px]'>
                                                <h3 className='text-[14px] md:text-[16px] mb-3  text-[#4c657a] font-[500] uppercase'>Media</h3>
                                                <div className='border-solid border-[1px] rounded-md p-[10px] mb-[20px]'>
                                                    <h4 className='text-[16px] mb-3 text-[#4c657a] font-[600] block'>Customer Attachments</h4>
                                                    <div className='flex gap-4'>
                                                        <div className='flex gap-4 px-1 overflow-x-auto flex-[1]'>
                                                            {jobImages && jobImages.imagesByCustomer?.length > 0 ? (
                                                                jobImages.imagesByCustomer.map((item, index) => (
                                                                    <div
                                                                        className='relative flex items-center justify-center cursor-pointer w-[100px] flex-[0_0_100px] preview-image border-[1px] border-solid border-[#e6ecf2] h-[107px] p-[6px] rounded-[4px]'
                                                                        onClick={() => openModal(item.path, item.media_type)}
                                                                        key={index}>
                                                                        <img
                                                                            className={`object-cover object-center ${
                                                                                item.media_type === 'video' ? 'h-[60px]' : 'h-[92px]'
                                                                            }`}
                                                                            src={item.media_type == 'video' ? playbutton : item.thumb}
                                                                            alt={item.media_type == 'video' ? playbutton : item.file_name}
                                                                        />
                                                                    </div>

                                                                ))
                                                            ) : (
                                                                <p className='pt-[6px] pb-[5px] text-center w-[100%] px-2 text-[14px] rounded-md  bg-red-50 font-medium text-red-700 ring-1 ring-inset ring-red-600/10'>No attachment found</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {/*<div className=''>
                                                    <ImageVideoUploader />
                                                </div>*/}
                                                    <h4 className='text-[16px] mb-0 text-[#4c657a] font-[600] block mt-4'> Technician Attachments</h4>
                                                    <div className='flex gap-4'>
                                                        <div className='flex gap-4 overflow-x-auto flex-[1]'>
                                                            {jobImages && jobImages.imagesByTechnician?.length > 0 ? (
                                                                jobImages.imagesByTechnician.map((item, index) => (
                                                                    <div
                                                                        className='relative flex justify-center cursor-pointer w-[100px] flex-[0_0_100px] preview-image border-[1px] border-solid border-[#e6ecf2] h-[107px] p-[6px] rounded-[4px]'
                                                                        onClick={() => openModal(item.path, item.media_type)}
                                                                        key={index}>
                                                                        <img
                                                                            className='h-[92px] object-cover object-center'
                                                                            src={item.media_type == 'video' ? playbutton : item.thumb}
                                                                            alt={item.media_type == 'video' ? playbutton : item.file_name}
                                                                        />
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <p className='mt-2 text-center pt-[6px] pb-[5px] w-[100%] px-2 text-[14px] rounded-md bg-red-50 font-medium text-red-700 ring-1 ring-inset ring-red-600/10'>No attachment found</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                {/* Modal for Image Preview */}
                                                {isModalOpen && (
                                                    <div
                                                        className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                                                        onClick={(e) => {
                                                            // Close modal if clicked outside the modal content
                                                            if (e.target === e.currentTarget) {
                                                                closeModal();
                                                            }
                                                        }}
                                                    >
                                                        <div className="relative bg-white p-[20px] rounded-md w-[500px]">
                                                            <button
                                                                className="absolute top-1 right-2 text-gray-600 text-[20px]"
                                                                onClick={closeModal}><IoClose className='text-[24px]' />
                                                            </button>
                                                            {currentMediaType == 'video' ?
                                                                < video controls className="w-full h-[400px] pt-[20px]"
                                                                        src={currentMedia}/>
                                                                : <img className="w-full h-auto max-h-[400px] pt-[20px] object-cover"
                                                                       src={currentMedia}
                                                                       alt="Preview"/>
                                                            }

                                                        </div>
                                                    </div>
                                                )}

                                            </div>

                                            {/* {quotationData &&
                                            <div className='mb-[30px]'>
                                            <span
                                                className='text-[#0b8bf5] text-[14px] uppercase font-[500] block mb-2'>Documents</span>

                                                <a href={`${spherey_api_url}quotation/download?job_id=${jobData.encoded_id}`}>
                                                    <div
                                                        className='bg-[#007bff] text-[#fff] px-[10px] py-[10px] rounded-[4px] shadow-md mb-3'>
                                                        <div className='flex items-start'>
                                                            <img src={Download} alt="icon-download"
                                                                 className='max-w-[25px] invert-50 mr-2'/>
                                                            <div className='flex-auto'>
                                                                <div className=''>
                                                                    <h4 className='text-[18px] leading-[1]'>Quotation</h4>
                                                                    <span
                                                                        className='text-[12px] font-[500] text-[#fff] block'>{moment(jobData.assigned_at_converted).format("MMMM DD, YYYY")} </span>
                                                                </div>
                                                                <p className='text-[13px] leading-[24px] font-[500]'>{quotationData.file_name_no_ext}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </a>
                                                <a href={`${spherey_api_url}invoice/download?job_id=${jobData.encoded_id}`}
                                                >
                                                <div className='bg-[#007bff] text-[#fff] px-[10px] py-[10px] rounded-[4px] shadow-md mb-3'>
                                                    <div className='flex items-start'>
                                                        <img src={Download} alt="icon-download" className='max-w-[25px] invert-50 mr-2' />
                                                        <div className=''>
                                                            <h4 className='text-[18px] leading-[1]'>Invoice</h4>
                                                            <span
                                                                className='text-[12px] font-[500] text-[#fff] block'>{moment(jobData.assigned_at_converted).format("MMMM DD, YYYY")}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </a>
                                            <a href={`${spherey_api_url}complete-job/download?job_id=${jobData.encoded_id}`}
                                            >
                                                <div className="bg-[#007bff] text-[#fff] px-[10px] py-[10px] rounded-[4px] shadow-md">
                                                    <div className='flex items-center'>
                                                        <img src={Download} alt="icon-download" className='max-w-[25px] invert-50 mr-2' />
                                                        <div className="flex justify-between">
                                                            <h4 className="text-[18px]">Service Report</h4>

                                                        </div>
                                                    </div>

                                                </div>
                                            </a>
                                        </div>
                                        } */}

                                            <div className='mt-[20px]'>
                                                <span onClick={operationModal} className="block cursor-pointer  bg-[#9fc54c] hover:bg-[#95b256] text-white block rounded-md text-center pt-[14px] pb-[15px] px-2 font-[500] text-[16px] transition-all">Send a message to operation team</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            }

            <ReOpenModal jobData={jobData} options={props.rejectReasons} isOpen={isReOpenModalOpen} loading={loading} onClose={closeReOpenModal} title="Please tell us why you would like to reopen the job"> </ReOpenModal>
            <RejectModal jobData={jobData} options={props.rejectQuotationReasons} isOpen={isRejectModalOpen} loading={loading} onClose={closeRejectModal} title="Please tell us why you would like to reject the quotation"> </RejectModal>
            <OperationMsgModal jobData={jobData} loading={loading} isOpen={isOperationModalOpen} onClose={closeOperationModal}/>
            <PaymentModal props={props} jobData={jobData} quotationData={quotationData} jobPaymentData={jobPaymentData} isOpen={isPaymentModalOpen} onClose={closePaymentModal} jobCustomerData={jobCustomerData} rejectQuotation={rejectQuotation} btnRejectLoading={btnLoading} isPayBeforeRepair={isPayBeforeRepair} rejectQuotationModalState={rejectQuotationModalState} hasPermissionToApproveQuotation={hasPermissionToApproveQuotation} setRejectQuotationModalState={setRejectQuotationModalState}/>
        </AuthenticatedLayout>
    );
}
