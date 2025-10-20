import React, {useState, useEffect} from 'react'
import InputError from "@/Components/InputError";
import Checkbox from "@/Components/Checkbox";
import {usePage} from '@inertiajs/react';
import _ from 'lodash';

const RejectModal = ({ isOpen, onClose, title, options, jobData }) => {
    const { access_token, spherey_api_url, auth } = usePage().props;
    const [ data, setData ] = useState({
        job_id: jobData?.encoded_id || null,
        user_id: auth?.encoded_user_id,
        reason: {
            reason_id: null,
            reason: null,
        },
        email: auth?.user?.email || null,
        title : auth?.user?.first_name + ' ' + auth?.user?.last_name,
        access_token: access_token,
    });
    const [isOther, setIsOther] = useState(false);
    const [error, setError] = useState(null);
    const setErrorMessage = (errorMessage) => {
        setError(errorMessage);

        setTimeout(() => {
            setError(null);
        }, 2000);
    }
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        handleFieldChange('job_id', jobData?.encoded_id || null);
        handleFieldChange('email', auth?.user?.email || null);
        handleFieldChange('user_id', auth?.encoded_user_id || null);
        handleFieldChange('title', auth?.user?.first_name +' ' + auth?.user?.last_name || null);
    }, [jobData]);

    const handleFieldChange = (field, value) => {
        if (field.includes('.')) {
            // Handle nested fields like "reason.reason_id"
            const [parent, child] = field.split('.');
            setData((prevData) => ({
                ...prevData,
                [parent]: {
                    ...prevData[parent],
                    [child]: value !== null ? value : '', // Ensure empty string for null
                },
            }));
        } else {
            // Handle top-level fields
            setData((prevData) => ({
                ...prevData,
                [field]: value !== null ? value : '', // Ensure empty string for null
            }));
        }
    };

    // Toggle the checked state when clicked
    const handleCheckboxChange = (event) => {
        const { value, checked } = event.target;
        console.log('event.target', event.target);
        console.log('value', value);
        if(value == 'other'){
            setIsOther(true);
            handleFieldChange('reason.reason', null);
            handleFieldChange('reason.reason_id', null);
        }else{
            const customValue = event.target.getAttribute('custom');
            setIsOther(false);
            handleFieldChange('reason.reason', customValue);
            handleFieldChange('reason.reason_id', value);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!loading){
            setLoading(true);
            if(_.isEmpty(data.reason.reason_id) && !isOther){
                setErrorMessage('Please select or provide your reason to reject the quotation.');
                setLoading(false);
                return;
            }else if(isOther && (_.isEmpty(data.reason.reason) || data.reason.reason.trim() === '')){
                setErrorMessage('Please provide your reason to reject the quotation.');
                setLoading(false);
                return;
            }

            axios.post(`${spherey_api_url}customer-portal-web/quotation/reject/v3`, data)
                .then((response) => {
                    console.log('response: ', response);
                    setLoading(false);
                    onClose(e, true, 'Success!');

                })
                .catch(error => {
                    console.log('Error: ', error);
                    setErrorMessage(error?.response?.data?.error?.messages[0]);
                    setLoading(false);
                });
        }
    };

    if (!isOpen) return null;
    return (
        <form onSubmit={handleSubmit} key={jobData?.id || 'new'}>
            <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[5px]">
                <div className="bg-white rounded-lg shadow-lg  w-full max-w-[650px] max-h-full">
                    {/* Modal Header */}
                    <div className="flex justify-between items-center p-4 border-b">
                        <h3 className="text-[14px] md:text-[15px] font-semibold">{title}</h3>
                        <button onClick={onClose} className={`text-gray-500 hover:text-gray-700 text-[26px] mt-[-20px] ${loading && 'pointer-events-none opacity-50'}`}>
                            &times;
                        </button>
                    </div>

                    {/* Modal Content */}
                    <div className="p-4 max-h-[250px] md:max-h-[330px] overflow-y-auto v-scrollbar-custom">
                        <>
                            {options.map((option) => (
                                <label key={option.encoded_id} className="flex items-start mb-2 cursor-pointer text-[12px] md:text-[13px]">
                                    <Checkbox
                                        className="mr-[10px] mt-[2px]"
                                        value={option.encoded_id}
                                       checked={data.reason.reason_id == option.encoded_id} // Ensure reactivity
                                        onChange={handleCheckboxChange}
                                        custom = {option.title}
                                    />
                                    {option.title}
                                </label>
                            ))}
                            <label key='other' className="flex items-start mb-2 cursor-pointer text-[12px] md:text-[13px]">
                                <Checkbox
                                    className="mr-[10px] mt-[2px]"
                                    value='other'
                                    checked={isOther} // Ensure reactivity
                                    onChange={handleCheckboxChange}
                                />
                                Couldn't find the reason ? Tell us about it.
                            </label>
                            {isOther && (
                                <>
                <textarea
                    className="border border-gray-300 rounded-md p-2 w-full mb-4 mt-3 min-h-[150px]"
                    placeholder="Write your reason here..."
                    name="reason"
                    value={data.reason.reason || ''}
                    onChange={(e) => handleFieldChange('reason.reason', e.target.value)}
                />
                                </>
                            )}
                        </>
                    </div>

                    {/* Modal Footer */}
                    <div className="flex justify-end flex-col p-4 border-t">

                        {error && (
                            <InputError className='bg-red-600 px-[15px] py-[10px] text-white mb-3 text-[12px]' message={error}></InputError>
                        )}

                        <div className='flex justify-end'>
                            <button onClick={onClose} className={`text-white font-medium rounded-lg text-sm px-5 pt-[8px] pb-[8px] focus:outline-none bg-[#959595] mr-3 ${loading && 'pointer-events-none opacity-50'}`}>
                                Cancel
                            </button>
                            <button type='submit' className="relative flex items-center justify-center w-[83px] text-white font-medium rounded-lg text-sm px-5 pt-[8px] pb-[8px] bg-[#4994ec] hover:bg-[#3f80cd] transition-all focus:outline-none">
                                {loading ? <span class="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>: 'Submit' }
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </form>
    )
}

export default RejectModal
