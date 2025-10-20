import React, {useState, useEffect} from 'react'
import { IoClose } from "react-icons/io5";
import {usePage} from "@inertiajs/react";
import TextInput from '@/Components/TextInput';
import InputLabel from "@/Components/InputLabel";
import InputError from "@/Components/InputError";

const AddEditRestaurantModal = ({isOpen,  onClose,restaurant,fetchRestaurant}) => {
    const { access_token, spherey_api_url, auth } = usePage().props;
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [errors, setErrors] = useState({});
    const resetForm = () => {
        setData({
            id: '',
            title: '',
            image: '',
        });
        setErrors({});
    };
    const handleFieldChange = (field, value) => {
        setData((prevData) => ({
            ...prevData,
            [field]: value
        }));

        // Clear the error for that field when the user starts typing
        setErrors((prevErrors) => {
            const newErrors = { ...prevErrors };
            delete newErrors[field]; // Remove the error for this field
            return newErrors;
        });
    };
    const handleCloseBtn = (e) => {
        e.preventDefault()
        onClose();
        resetForm();
    };
    const [ data, setData ] = useState({
        id: '',
        title:'',
        image: '',
    });
    useEffect(() => {
        if (restaurant) {
            setData({
                id: restaurant.encoded_id || '',
                title: restaurant.title || '',
            });
        }
    }, [restaurant]);
   /* const validate = () =>{
        // Basic validation
        const newErrors = {};
        if (!data.title) newErrors.title = "Restaurant name is required";
        setErrors(newErrors);
    }*/
    const validate = () => {
        const newErrors = {};
        if (!data.title) newErrors.title = "Restaurant name is required";
        return newErrors;
    }
    const submitAdd = (e) => {
        e.preventDefault();
        const newErrors = validate();
        setErrors(newErrors);
        if (Object.keys(newErrors).length !== 0) {
            return;
        }
        setLoading(true);
        let formData = new FormData();
        formData.append('customer_id', auth.encoded_customer_id);
        formData.append('title', data.title);
        formData.append('access_token', access_token);
        if(data.image){
            formData.append('image', data.image);
        }

        axios.post(`${spherey_api_url}customer-portal-web/restaurant/create`, formData)
            .then((response) => {
                setTimeout(() => {
                    setLoading(false);
                    setSuccess(response?.data?.response?.messages[0]);
                    setTimeout(() => {
                        resetForm();
                        setSuccess(null)
                        onClose();
                        fetchRestaurant();
                    }, 1000);
                }, 500);
            })
            .catch(error => {
                setError(error?.response?.data?.error?.messages[0]);
                setLoading(false);
                setTimeout(() => {
                    setError(null)
                }, 3000);
            });
    };
    const submitEdit = (e) => {
        e.preventDefault();
        const newErrors = validate();
        setErrors(newErrors);
        if (Object.keys(newErrors).length !== 0) {
            return;
        }
        setLoading(true);
        let formData = new FormData();
        formData.append('customer_id', auth.encoded_customer_id);
        formData.append('title', data.title);
        formData.append('id', data.id);
        formData.append('access_token', access_token);
        if(data.image){
            formData.append('image', data.image);
        }
        axios.post(`${spherey_api_url}customer-portal-web/restaurant/update`, formData)
            .then((response) => {
                setTimeout(() => {
                    setLoading(false);
                    setSuccess(response?.data?.response?.messages[0]);
                    setTimeout(() => {
                        resetForm();
                        setSuccess(null)
                        onClose();
                        fetchRestaurant();
                    }, 1000);
                }, 500);
            })
            .catch(error => {
                setError(error?.response?.data?.error?.messages[0]);
                setLoading(false);
                setTimeout(() => {
                    setError(null)
                }, 3000);
            });
    };
    if (!isOpen) return null;
  return (
    <form onSubmit={restaurant && restaurant.id? submitEdit:submitAdd}>
      <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[10px]">
        <div className="bg-white rounded-lg shadow-lg  w-full max-w-[650px] max-h-full">
          {/* Modal Header */}
          <div className="flex justify-between items-start p-4 border-b">
            <h3 className="text-[16px] md:text-xl lg:text-xl font-semibold">{restaurant && restaurant.id? 'Edit':'Add'} Restaurant</h3>
            <span onClick={handleCloseBtn} className={`text-gray-500 hover:text-gray-700 text-[26px] cursor-pointer mt-[4px] `}>
                <IoClose className='text-[24px]' />
            </span>
          </div>

          {/* Modal Content */}
          <div className="py-[25px] px-[15px]">
                <div>
                  <InputLabel htmlFor="title" value="Restaurant Name" className='mb-1'/>
                  <TextInput
                      value={data.title}
                      className=" w-full"
                      isFocused={true}
                      onChange={(e) => handleFieldChange('title', e.target.value)}
                  />
                    {errors.title && <p className="text-red-500 text-sm mt-1 font-medium">{errors.title}</p>}
                </div>
                <div className='mt-4'>
                    <InputLabel htmlFor="title" value="Upload Logo" className='mb-1'/>
                    <input id="file-upload"
                           name="file-upload"
                           type="file"
                           accept="image/png, image/jpg, image/jpeg"
                           class="cursor-pointer border border-gray-300 rounded-md p-3 w-full focus:outline-none"
                           onChange={(e) =>{
                        handleFieldChange('image', e.target.files[0]);
                    }}/>
                    <InputError message={errors.image} className="mt-2" />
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
                <button type='submit'
                        className={`relative flex min-h-[35px] items-center justify-center w-[83px] text-white font-medium rounded-lg text-sm px-5 pt-[7px] pb-[8px] bg-[#4994ec] hover:bg-[#3f80cd] transition-all focus:outline-none ${loading && 'pointer-events-none disabled'}`}>
                    {loading ? <span
                        className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin "></span> : 'Submit'}
                </button>
            </div>
          </div>

        </div>
      </div>
    </form>
  )
}

export default AddEditRestaurantModal;
