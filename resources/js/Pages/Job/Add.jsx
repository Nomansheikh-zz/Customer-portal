import {Head, router, usePage} from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from "@/Components/InputLabel";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import FilterSelect from "@/Components/FilterSelect";
import React, {useState,useEffect, useRef } from 'react';
import { FaCircleArrowRight,} from 'react-icons/fa6';
import _ from "lodash";
import axios from "axios";
import moment from 'moment';
import TextInput from '@/Components/TextInput';
import ImageVideoUploader from '@/Components/ImageVideoUploader';
import AddEditEquipment from "@/Pages/Job/components/AddEditEquipment";
import {usePermissions} from "@/Contexts/PermissionsProvider";

export default  function Add(props) {
    const { spherey_api_url } = usePage().props;
    const [restaurant, setRestaurant] = useState({});
    const [branch, setBranch] = useState({});
    const [equipments, setEquipments] = useState([]);
    const [equipment, setEquipment] = useState({});
    const [services, setServices] = useState([]);
    const [service, setService] = useState({});
    const [voucherCode, setVoucherCode] = useState('');
    const [timeSlots, setTimeSlots] = useState([]);
    const [timeSlot, setTimeSlot] = useState({});
    const [problemDescription, setProblemDescription] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(null);
    const [filterLoading, setFilterLoading] = useState(false);
    const [paginationDate, setPaginationDate] = useState(null);

    const [files, setFiles] = useState([]);
    const [customerTicketNumber, setCustomerTicketNumber] = useState("");
    const [isAddEditEquipmentModalOpen, setIsAddEditEquipmentModalOpen] = useState(false);

    useEffect(() => {
        if (branch && !_.isEmpty(branch)) {
            fetchEquipments();
        }
    }, [branch]);

    useEffect(() => {
        if (equipment && !_.isEmpty(equipment)) {
            fetchServices();
        }
    }, [equipment]);

    useEffect(() => {
        if (service && !_.isEmpty(service)) {
            fetchTimeSlots();
        }
    }, [service]);

    const setErrorMessage = (errorMessage) => {
        setError(errorMessage);

        setTimeout(() => {
            setError(null);
        }, 3000);
    }

    const setSuccessMessage = (successMessage) => {
        setSuccess(successMessage);

        setTimeout(() => {
            setSuccess(null);
        }, 3000);
    }

    const fetchEquipments = async () => {
        if (!branch?.value || !props.auth?.encoded_customer_id) {
            // console.warn("Missing required parameters for fetching equipments.");
            return;
        }

        var params = {
            'customer_location_id' : branch.value,
            'customer_id' : props.auth.encoded_customer_id,
            'pagination' : true,
            'access_token':props.access_token
        };
        try {
            setLoading(true);
            // console.log('Fetching equipments with params:', params);

            // API call
            const response = await axios.get(
                `${spherey_api_url}customer-portal-web/customer/product/location/list`,
                { params }
            );
            // console.log('fetchEquipments response: ', response)
            // Handle response data
            if (response?.data?.data) {
                const equipmentsData = response.data.data.map((value) => ({
                    label: value.final_name || "Undefined",
                    value: value.id || null,
                }));
                setEquipments(equipmentsData);
            } else {
                setEquipments([]);
                // console.warn("No data found in fetchEquipments response.");
            }
        } catch (error) {
            // console.error("Error fetching equipments:", error);
            // Display an error message to the user
            setEquipments([]);
        } finally {
            setLoading(false);
        }
    }

    const fetchServices = async () => {
        if (!equipment?.value || !props.auth?.encoded_customer_id) {
            // console.warn("Missing required parameters for fetching services.");
            return;
        }

        var params = {
            'asset_id' : equipment.value,
            'customer_id' : props.auth.encoded_customer_id,
            'is_backoffice' : true,
            'access_token':props.access_token
        };

        try {
            setLoading(true);
            // console.log('Fetching services with params:', params);

            // API call
            const response = await axios.get(
                `${spherey_api_url}customer-portal-web/sphere/jobtype/custom-defined-jobs`,
                { params }
            );
            // console.log('fetchServices response: ', response)
            // Handle response data
            if (response?.data?.data) {
                setHasCreatePPM(true);
                if(!allPermissions){
                    checkPermission('create-ppm');
                }
                const servicesData = response.data.data.map((value) => ({
                    label: value.title || "Undefined",
                    value: value.id || null,
                    predefined: value.is_predefined || null,
                }));
                setServices(servicesData);
            } else {
                setServices([]);
                // console.warn("No data found in fetchServices response.");
            }
        } catch (error) {
            // console.error("Error fetching services:", error);
            // Display an error message to the user
            setServices([]);
        } finally {
            setLoading(false);
        }
    }

    const fetchTimeSlots = async () => {
        if (!branch?.value || !equipment?.value || !service?.value || !props.auth?.encoded_customer_id) {
            // console.warn("Missing required parameters for fetching time slots.");
            return;
        }

        var params = {
            'customer_location_id' : branch.value,
            'customer_product_id' : equipment.value,
            'job_type_id' : service.value,
            'customer_id' : props.auth.encoded_customer_id,
            'access_token' : props.access_token,
            'pagination_date' : paginationDate
        };

        try {
            paginationDate ? setFilterLoading(true) : setLoading(true);
            // console.log('Fetching time slots with params:', params);

            // API call
            const response = await axios.get(
                `${spherey_api_url}customer-portal-web/time-slots`,
                { params }
            );
            // console.log('fetchTimeSlots response: ', response)
            // Handle response data
            if (response?.data?.data) {
                let timeSlotsData = response.data.data.flatMap((value) => {
                    return value.slots.map((slot) => {
                        const formattedDate = moment(value.date).format('DD-MMM-YYYY'); // "13-Dec-2024"
                        const startTime = moment(slot.start_time, 'HH:mm').format('hh:mm A'); // "09:00 AM"
                        const endTime = moment(slot.end_time, 'HH:mm').format('hh:mm A'); // "11:00 AM"

                        return {
                            label: `${formattedDate} ${startTime} - ${endTime}`,
                            value: `${value.date} ${slot.start_time}|${value.date} ${slot.end_time}|${slot.technician_id}`,
                        };
                    });
                });
                setPaginationDate(response.data.data[response.data.data.length - 1]?.date);
                setTimeSlots(prevState => [...prevState, ...timeSlotsData]);
            } else {
                setPaginationDate(null);
                setTimeSlots([]);
                // console.warn("No data found in fetchTimeSlots response.");
            }
        } catch (error) {
            // console.error("Error fetching time slots:", error);
            // Display an error message to the user
            setPaginationDate(null);
            setTimeSlots([]);
        } finally {
            paginationDate ? setFilterLoading(false) : setLoading(false);
        }
    }

    const handleSubmitRequest = async (e) =>
    {
        e.preventDefault();
        // console.log('handleSubmitRequest', e);

        if (!restaurant?.value || !branch?.value || !equipment?.value
            || !service?.value || !timeSlot?.value || !problemDescription
            || !props.auth?.encoded_customer_id) {
            // console.warn("Missing required parameters for fetching time slots.");
            setErrorMessage("Please fill in all required fields.");
            return;
        }

        if (service.predefined === 1 && !voucherCode) {
            // console.warn(`Voucher code is required for ${service.label} services.`);
            setErrorMessage(`Please provide a voucher code for ${service.label} service.`);
            return;
        }
        if(service.predefined === 1 && !hasCreatePPM){
            setErrorMessage("You don\'t have permission to request PPM")
            return;
        }
        try {
            // Make API call
            // console.log("Submitting request with params:", params);
            setLoading(true);

            let mediaIds = [];
            if (files.length > 0) {
                mediaIds = await uploadFiles(); // Wait for file uploads
            }

            let [startTime, endTime, technicianId] = timeSlot.value.split("|");

            // const formData = new FormData();
            const params = {
                job_type_id: service.value,
                restaurant_id: restaurant.value,
                description: problemDescription,
                started_at: moment(startTime).utc().format("YYYY-MM-DD HH:mm:ss"),
                ended_at: moment(endTime).utc().format("YYYY-MM-DD HH:mm:ss"),
                customer_product_id: equipment.value,
                customer_location_id: branch.value,
                media_ids: mediaIds,
                technician_id: technicianId,
                is_mobile: 0,
                voucher_code: voucherCode,
                customer_id: props.auth.encoded_customer_id,
                user_id: props.auth.encoded_user_id,
                access_token: props.access_token,
                customer_ticket_number: customerTicketNumber,
            };

            // Append params to FormData
            // Object.entries(params).forEach(([key, value]) => formData.append(key, value));

            const response = await axios.post(
                `${spherey_api_url}customer-portal-web/customer/issue/create`,
                params
            );

            // console.log("Response:", response);
             // Redirect to job detail page
            const jobId = response?.data?.data?.id; // Adjust according to your API response
            if (jobId) {
                clearForm();
                setSuccessMessage("Request submitted successfully!");
                router.visit(route('jobs.details', {jobId: jobId}));
            } else {
                router.visit(route('jobs.list'));
            }
        } catch (error) {
            // console.error("Error:", error);
            setErrorMessage(error?.response?.data?.error?.messages?.[0] || "An error occurred while submitting the request.");
        } finally {
            setLoading(false);
        }
    }

    const handleRestaurantChange = (v) => {
        setBranch({});
        setEquipments([]);
        setEquipment({});
        setServices([]);
        setService({});
        setVoucherCode('');
        setPaginationDate(null);
        setTimeSlots([]);
        setTimeSlot({});
        setRestaurant(v);
    }
    const handleBranchChange = (v) => {
        setEquipment({});
        setServices([]);
        setService({});
        setVoucherCode('');
        setPaginationDate(null);
        setTimeSlots([]);
        setTimeSlot({});
        setBranch(v);
    }
    const handleEquipmentChange = (v) => {
        setService({});
        setVoucherCode('');
        setPaginationDate(null);
        setTimeSlots([]);
        setTimeSlot({});
        setEquipment(v);
    }
    const handleServiceChange = (v) => {
        setVoucherCode('');
        setPaginationDate(null);
        setTimeSlots([]);
        setTimeSlot({});
        setService(v);
    }

    const clearForm = () => {
        setRestaurant({});
        setBranch({});
        setEquipment({});
        setService({});
        setVoucherCode('');
        setTimeSlot({});
        setProblemDescription('');
    }

    // Handle scroll event inside the dropdown
    const handleScroll = (event) => {
        // console.log('scroll bottom trigered');
        fetchTimeSlots();
    };

    // Upload files to API
    // const uploadFiles = async () => {
    //     if (files.length === 0) return []; // No files to upload

    //     const uploadFormData = new FormData();
    //     files.forEach((file) => uploadFormData.append('files[]', file)); // Append files
    //     uploadFormData.append('user_id', props.auth.encoded_user_id);
    //     uploadFormData.append('media_type', props.auth.encoded_user_id);
    //     uploadFormData.append('access_token', props.access_token);

    //     try {
    //         const response = await axios.post(
    //             `${spherey_api_url}customer-portal-web/customer/media/create`,
    //             uploadFormData,
    //             {
    //                 headers: { 'Content-Type': 'multipart/form-data' },
    //                 onUploadProgress: (progressEvent) => {
    //                     const percentCompleted = Math.round(
    //                         (progressEvent.loaded * 100) / progressEvent.total
    //                     );
    //                     setUploadProgress(percentCompleted);
    //                 },
    //             }
    //         );

    //         return response.data.media_ids;
    //     } catch (error) {
    //         console.error('File upload failed:', error);
    //         throw error;
    //     }
    // };

    // **Upload Single File API**
    const uploadFile = async (file) => {
        const uploadFormData = new FormData();
        uploadFormData.append('file', file); // Attach the file
        uploadFormData.append('media_type', file.type.startsWith('image') ? 'image' : 'video'); // Detect media type
        uploadFormData.append('user_id', props.auth.encoded_user_id);
        uploadFormData.append('access_token', props.access_token);

        try {
            const response = await axios.post(
                `${spherey_api_url}customer-portal-web/customer/media/create`,
                uploadFormData,
                {
                    headers: { 'Content-Type': 'multipart/form-data' },
                }
            );
            // console.log('uploadFile: ', response);
            return response.data.response.data.id;
        } catch (error) {
            // console.error('File upload failed:', error);
            throw error;
        }
    };

    // **Upload Multiple Files**
    const uploadFiles = async () => {
        const uploadedMediaIds = [];
        for (const file of files) {
            const mediaId = await uploadFile(file); // Upload each file
            uploadedMediaIds.push(mediaId);
        }
        return uploadedMediaIds; // Return array of media IDs
    };
    const openEquipmentModal = () => setIsAddEditEquipmentModalOpen(true);
    const closeEquipmentModal = (event, re_render = false, success = null, error = null) => {
        setIsAddEditEquipmentModalOpen(false)
    };
    const addNewEquipment = (newEquipment) => {
        setEquipments([...equipments, newEquipment]);
        setEquipment(newEquipment);
    };
    const {resetPermissions, setPermissions} = usePermissions();
    const [allPermissions, setAllPermissions] = useState(false);
    useEffect(() => {
        const { permissions = [], is_all_permission } = props.auth.permission_checks || {};
        const roleTitle = props.auth.user?.role?.title;
        const hasAllPermissions = is_all_permission || roleTitle === 'Customer';
        setPermissions(permissions);
        setAllPermissions(hasAllPermissions);
    }, [props.auth.user]);
    const [hasCreatePPM, setHasCreatePPM] = useState(true);
    const checkPermission = async (permission) => {
        var params = {
            'customer_location_id' : branch.value,
            'restaurant_id' :restaurant.value,
            'name' : permission,
            'access_token':props.access_token,
            'user_id': props.auth.encoded_user_id,
        };
        console.log(params)
        await axios.get(
            `${spherey_api_url}customer-portal-web/customer-member/check-permission`,
            {params}
        ).then((response) => {
            if( permission === 'create-ppm'){
                if(response?.data){
                    setHasCreatePPM(response?.data?.is_permission);
                }

            }
        })
            .catch(error => {
            });
    };
    return(
        <AuthenticatedLayout
            auth={props.auth}
            header={""}
            pageTitle="Create Jobs"
        >
            <Head title="Create job" />
            <div className="py-5 md:px-0 px-3">
                <div className="xl:container mx-auto  lg:px-5 space-y-6">
                    <div className="flex justify-center bg-gray-100">
                        <div className="w-full relative">
                            {loading && (
                                <div className='absolute text-center flex justify-center w-full h-[100%] items-center z-[9] bg-gray-200 bg-opacity-50'>
                                    <div className="spinner  relative z-10"></div>
                                </div>
                            )}

                            <div className="bg-white rounded-md shadow-md pt-4 pb-[35px] px-6">
                                <div className="border-gray-300 border-b border-solid mb-4">
                                    <h3 className='pb-2 text-[18px] font-medium'> Create Request Service</h3>
                                </div>
                                <form onSubmit={handleSubmitRequest}>
                                    <div className='grid grid-cols-12'>
                                        <div className='col-span-12 md:col-span-8 gap-6  md:px-0 lg:px-[3px]'>
                                            <div className='flex flex-wrap'>
                                                <div className='w-full md:w-[50%] single-select-filter multi-select-filter mb-[25px] md:pr-4 lg:pr-4'>
                                                    <InputLabel htmlFor="location" value="Select Restaurant*" className='mb-1'/>
                                                    <FilterSelect
                                                        placeholder="Select Restaurant"
                                                        options={ props.restaurants.map((value) => { return {label: value.restaurant_title, value: value.encoded_restaurant_id} }) }
                                                        value={restaurant}
                                                        onChange={ handleRestaurantChange }
                                                    />
                                                </div>
                                                <div className='w-full md:w-[50%] single-select-filter multi-select-filter mb-[25px] md:pr-4 lg:pr-4'>
                                                    <InputLabel htmlFor="title" value="Select Branch*" className='mb-1'/>
                                                    <FilterSelect
                                                        placeholder="Select Branch"
                                                        options={ props.branches.map((value) => { return {label: value.title, value: value.encoded_id, encoded_restaurant_id: value.encoded_restaurant_id} }).filter(
                                                            (br) => br.encoded_restaurant_id === restaurant.value
                                                        ) }
                                                        value={branch}
                                                        onChange={ handleBranchChange }
                                                    />
                                                </div>
                                                <div
                                                    className='w-full md:w-[50%] single-select-filter multi-select-filter mb-[25px] md:pr-4 lg:pr-4'>
                                                    <div className="flex justify-between items-center mb-1">
                                                        <InputLabel htmlFor="title" value="Select Equipment*"/>
                                                    </div>
                                                    <FilterSelect
                                                        placeholder="Select Equipment"
                                                        options={equipments}
                                                        value={equipment}
                                                        onChange={handleEquipmentChange}
                                                    />
                                                    {allPermissions && branch && branch?.value &&
                                                    <>
                                                        {/* <span className='text-sm mt-2 inline-block font-medium'>Couldn't find your product!</span> */}
                                                        <button type={"button"}
                                                            className="px-0 py-0  text-sm mt-2 font-medium leading-[1] text-[#89BE31] border-b-[1px] border-solid  border-[#89BE31] transition-all"
                                                            onClick={openEquipmentModal} // Define this function
                                                        >
                                                            Add +
                                                        </button>
                                                     </>
                                                    }

                                                </div>
                                                <div
                                                    className='w-full md:w-[50%] single-select-filter multi-select-filter mb-[25px]  md:pr-4 lg:pr-4'>
                                                    <InputLabel htmlFor="location" value="Select Service Type*"
                                                                className='mb-1'/>
                                                    <FilterSelect
                                                        placeholder="Select Service Type"
                                                        options={services}
                                                        value={service}
                                                        onChange={ handleServiceChange }
                                                    />
                                                </div>
                                                {service.predefined && (
                                                <div className='w-full md:w-[50%] single-select-filter multi-select-filter mb-[25px]  md:pr-4 lg:pr-4'>
                                                    <InputLabel htmlFor="location" value="Voucher*" className='mb-1'/>
                                                    <TextInput
                                                        value={voucherCode}
                                                        onChange={(e) => setVoucherCode(e.target.value)}
                                                        className="w-full"
                                                    />
                                                </div>
                                                )}

                                                    <div className='w-full  md:w-[50%] single-select-filter multi-select-filter mb-[0px] md:mb-[0px] md:pr-4 lg:pr-4'>
                                                        <InputLabel htmlFor="location" value="Select Date & Time*" className='mb-1' />
                                                        <FilterSelect
                                                            placeholder="Select Time"
                                                            options={timeSlots}
                                                            value={timeSlot}
                                                            onChange={(v) => setTimeSlot(v)}
                                                            handleScroll={handleScroll}
                                                            loading={filterLoading}
                                                        />
                                                    </div>


                                                    <div
                                                        className='w-full w-full md:w-[50%] mb-[25px]  md:pr-4 lg:pr-4 single-select-filter multi-select-filter mt-[25px] md:mt-0 mb-[0px] md:mb-[25px] md:pr-4 lg:pr-4'>
                                                        <InputLabel htmlFor="location" value="Ticket Number"
                                                                    className='mb-1'/>
                                                        <TextInput
                                                            value={customerTicketNumber}
                                                            onChange={(e) => setCustomerTicketNumber(e.target.value)}
                                                            className="w-full"
                                                            maxLength={12}
                                                        />
                                                    </div>

                                                <div className='flex flex-col mt-[0] mb-[24px] md:mb-0 w-full mb-[0px] md:mb-[0px] md:pr-4 lg:pr-4'>
                                                    <InputLabel htmlFor="location" value="Add Attachments"  className='mb-1'/>
                                                    <ImageVideoUploader files={files} setFiles={setFiles}/>
                                                </div>

                                            </div>
                                        </div>
                                        <div className='col-span-12 md:col-span-4'>
                                            <div className='w-full single-select-filter multi-select-filter mb-0 h-[100%] '>
                                                <InputLabel htmlFor="title" value="Describe Problem *" className='mb-1'/>
                                                <textarea
                                                    id="description"
                                                    name="description"
                                                    className="mt-0 block w-full  textarea-h-cus border-[#cbcfd6] rounded-[4px] min-h-[214px] max-h-[214px]"
                                                    autoComplete="title"
                                                    value={problemDescription}
                                                    onChange={(v) => setProblemDescription(v.target.value)}
                                                />

                                            </div>


                                        </div>
                                    </div>

                                    <div className='lg:pl-[15px] mt-4'>
                                        {error && (
                                            <InputError className='bg-red-600 px-[15px] py-[10px] text-white' message={error}></InputError>
                                        )}

                                        {success && (
                                            <InputError className='bg-green-600 px-[15px] py-[10px] text-white' message={success}></InputError>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-end mt-4 col-12">
                                        <PrimaryButton className="ml-4 py-3 px-4 ">
                                        <span className='text-[16px]'>Request Service</span> <FaCircleArrowRight className='text-[16px] ml-2 color-[#fff]'/>
                                        </PrimaryButton>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <AddEditEquipment  loading={loading} isOpen={isAddEditEquipmentModalOpen} onClose={closeEquipmentModal} restaurant_id={restaurant ?restaurant.value :''} branch_id={branch ?branch.value :''} addNewEquipment={addNewEquipment}/>
        </AuthenticatedLayout>
    );
}
