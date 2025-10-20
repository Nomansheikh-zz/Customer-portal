import React, {useState, useEffect} from 'react'
import { IoClose } from "react-icons/io5";
import {usePage} from "@inertiajs/react";
import _ from 'lodash';
import {useForm} from '@inertiajs/react';
import InputError from "@/Components/InputError";

const OperationMsgModal = ({isOpen,  onClose, jobData}) => {
    const [isOther, setIsOther] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);

    const { access_token, spherey_api_url, auth } = usePage().props;
    const [ data, setData ] = useState({
        job_id: jobData?.id || null,
        message: '',
        file: null,
    });
    const setSuccessMessage = (successMessage) => {
        setSuccess(successMessage);

        setTimeout(() => {
            setSuccess(null);
        }, 5000);
    }

    const handleFieldChange = (field, value, else_value = '') => {
        if (field.includes('.')) {
            // Handle nested fields like "reason.reason_id"
            const [parent, child] = field.split('.');
            setData((prevData) => ({
                ...prevData,
                [parent]: {
                    ...prevData[parent],
                    [child]: value !== null ? value : else_value, // Ensure empty string for null
                },
            }));
        } else {
            // Handle top-level fields
            setData((prevData) => ({
                ...prevData,
                [field]: value !== null ? value : else_value, // Ensure empty string for null
            }));
        }
    };
    const handleCloseBtn = (e) => {
        e.preventDefault()
        data.message = '';
        data.file = null;
        onClose();
    };

    const setErrorMessage = (errorMessage) => {

        setError(errorMessage);
        setTimeout(() => {
            setError(null);
        }, 3000);
    }

    useEffect(() => {
        handleFieldChange('job_id', jobData?.id || null);
    }, [jobData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!loading){
            setLoading(true);
            if(_.isEmpty(data.message)){
                setErrorMessage('Message field is required.');
                setLoading(false);
                return;
            }

            let formData = new FormData();
            formData.append('job_id', data.job_id);
            formData.append('message', data.message);

            if(data.file){
                formData.append('file', data.file);
            }

            axios.post(`/api/requestpart/slack`, formData)
                .then((response) => {
                    setSuccessMessage('Thank you for your message. A member of our support team will contact you shortly during working hours.');
                    setTimeout(() => {
                        setLoading(false);
                        onClose(e, true, 'Success!');
                        data.message = '';
                        data.file = null;
                    }, 5000);
                })
                .catch(error => {
                    setErrorMessage(error?.response?.data?.error?.messages[0]);
                    setLoading(false);
                    data.message = '';

                });
        }
    };

    if (!isOpen) return null;
  return (
    <form onSubmit={handleSubmit}>
      <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[10px]">
        <div className="bg-white rounded-lg shadow-lg  w-full max-w-[650px] max-h-full">
          {/* Modal Header */}
          <div className="flex justify-between items-start p-4 border-b">
            <h3 className="text-[16px] md:text-xl lg:text-xl font-semibold">Send a message to operation team</h3>
            <span onClick={handleCloseBtn} className={`text-gray-500 hover:text-gray-700 text-[26px] cursor-pointer mt-[4px] ${loading && 'pointer-events-none opacity-50'}`}>
                <IoClose className='text-[24px]' />
            </span>
          </div>

          {/* Modal Content */}
          <div className="py-[25px] px-[15px]">
                <textarea
                    className="border border-gray-300 rounded-md p-2 w-full mt-0 min-h-[150px] "
                    placeholder="Write your message here..."
                    name="message"
                    value={data.message || ''}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                />
                <div className='flex flex-[0_0_100%] mt-3'>
                    <input id="file-upload" name="file-upload" onChange={(e) => handleFieldChange('file', (e.target.files[0] || null), null)} type="file" class="cursor-pointer border border-gray-300 rounded-md p-3 w-full focus:outline-none" />
                </div>
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end flex-col p-4 border-t">
              {error && (
                  <InputError className='bg-red-600 px-[10px] py-[10px] text-white mb-3 !text-[12px]' message={error}></InputError>
              )}
              {success && (
                  <InputError className='bg-green-600 px-[10px] py-[10px] text-white mb-3 !text-[12px]' message={success}></InputError>
              )}

            <div className='flex justify-end'>
              <button  onClick={handleCloseBtn} className={`text-white font-medium rounded-lg text-sm px-5 pt-[7px] pb-[8px] focus:outline-none bg-[#959595] mr-3 ${loading && 'opacity-50 pointer-events-none'}`}>
                Cancel
              </button>
               <button type='submit' className={`relative flex items-center justify-center w-[83px] text-white font-medium rounded-lg text-sm px-5 pt-[7px] pb-[8px] bg-[#4994ec] hover:bg-[#3f80cd] transition-all focus:outline-none ${loading && 'pointer-events-none'}`}>
                   {loading ? <span className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin "></span>: 'Submit' }
              </button>
            </div>
          </div>

        </div>
      </div>
    </form>
  )
}

export default OperationMsgModal;
