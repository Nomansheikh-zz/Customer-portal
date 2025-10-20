import React, {useState, useEffect} from 'react'
import { IoClose } from "react-icons/io5";
import {usePage} from "@inertiajs/react";
import _ from 'lodash';
import TextInput from '@/Components/TextInput';
import InputLabel from "@/Components/InputLabel";
import FilterSelect from "@/Components/FilterSelect";
import GoogleMapModal from "@/Components/GoogleMapModal";
import { MdOutlineMyLocation } from "react-icons/md";
import axios from "axios";
import InputError from "@/Components/InputError";
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'

const AddEditBranchModal = ({isOpen,onClose,branch,restaurant_id,fetchRestaurant}) => {

    const [isMapModalOpen, setIsMapModalOpen] = useState(false);
    const { access_token, spherey_api_url, auth } = usePage().props;
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [errors, setErrors] = useState({});
    const [countries, setCountries] = useState([]);
    const [cities, setCities] = useState([]);
    const [latitude, setLatitude] = useState(0);
    const [longitude, setLongitude] = useState(0);
  const openMapModal = () => {
    setIsMapModalOpen(true);
  };

  const closeMapModal = () => {
      setIsMapModalOpen(false);
  };
    const selectedAddress = (value)=>{
        handleFieldChange('address', value);
    }
    const selectedCountry = async (selCountry,city)=>{
         const selected = countries.find(country => country.title === selCountry);
         if(selected){
             const countryObj = {'label':selected.title , 'value' : selected.encoded_id}
             handleCountryChange(countryObj,city)
         }
    }
    const selectedLatitude = async (value)=>{
        handleFieldChange('latitude', value);
    }
    const selectedLongitude = async (value)=>{
        handleFieldChange('longitude', value);
    }
    const handleCloseBtn = (e) => {
        e.preventDefault()
        onClose();
    };
    const [data, setData] = useState({
        id: '',
        //region_id : 'VLp5b',
        restaurant_id: '',
        city : "",
        country : "",
        customer_locations: [{
            title: '',
            address: '',
            contact_name: '',
            email: '',
            phone: '',
            alternative_contact_name: '',
            alternative_phone: '',
            latitude: '0.00000000',
            longitude: '0.00000000',
        }],
    });
    const resetForm = () => {
        setData({
            id: '',
           // region_id : 'VLp5b',
            restaurant_id: '',
            city : "",
            country : "",
            customer_locations: [{
                title: '',
                address: '',
                contact_name: '',
                email: '',
                phone: '',
                alternative_contact_name: '',
                alternative_phone: '',
                latitude: '0.00000000',
                longitude: '0.00000000',
            }],
        });
        setErrors({});
    };

    const handleFieldChange = (field, value) => {
        setData((prevData) => ({
            ...prevData,
            customer_locations: prevData.customer_locations.map((location, index) =>
                index === 0 ? { ...location, [field]: value } : location
            )
        }));

        // Clear the error for that field when the user starts typing
        /*setErrors((prevErrors) => {
            const newErrors = { ...prevErrors };
            delete newErrors[field]; // Remove the error for this field
            return newErrors;
        });*/
    };
    const validate = () => {
        const newErrors = {};

        // Validate country and city
        if (!data.country) newErrors.country = "Country is required";
        if (!data.city) newErrors.city = "City is required";

        // Validate customer_locations if available
        if (data.customer_locations && Array.isArray(data.customer_locations) && data.customer_locations[0]) {
            if (!data.customer_locations[0].title) newErrors.title = "Branch name is required";
            if (!data.customer_locations[0].address) newErrors.address = "Branch address is required";
            if (!data.customer_locations[0].contact_name) newErrors.contact_name = "Contact name is required";

            // Phone validation
            const phoneRegex = {
                saudiArabia: /^9665\d{8}$/,  // Matches 966 followed by a 5 and 8 digits
                uae: /^9715\d{8}$/,         // Matches 971 followed by a 5 and 8 digits
                australia: /^61\d{10}$/     // Matches 61 followed by a 4 and 8 digits
            };
            const validatePhoneNumber = (value) => {
                if (phoneRegex.saudiArabia.test(value)) return 'saudiArabia';
                if (phoneRegex.uae.test(value)) return 'uae';
                if (phoneRegex.australia.test(value)) return 'australia';
                return '';
            };

            const countryCode = validatePhoneNumber(data.customer_locations[0].phone);
            const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

            if (data.customer_locations[0].email && !emailRegex.test(data.customer_locations[0].email)) {
                newErrors.email = "Invalid email";
            }

            if (data.customer_locations[0].phone && !countryCode) {
                newErrors.phone = 'Invalid phone number. Only numbers from Saudi Arabia, UAE, and Australia are allowed.';
            }
        }

        return newErrors;
    };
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
        formData.append('id', data.id);
        formData.append('restaurant_id', data.restaurant_id);
        formData.append('country', data.country.value);
        formData.append('city', data.city.value);
        formData.append('access_token', access_token);
        if (data.customer_locations && Array.isArray(data.customer_locations)) {
            data.customer_locations.forEach((location, index) => {
                formData.append(`customer_locations[${index}][title]`, location.title);
                formData.append(`customer_locations[${index}][address]`, location.address);
                formData.append(`customer_locations[${index}][contact_name]`, location.contact_name);
                formData.append(`customer_locations[${index}][email]`, location.email);
                formData.append(`customer_locations[${index}][phone]`, location.phone);
                formData.append(`customer_locations[${index}][alternative_contact_name]`, location.alternative_contact_name);
                formData.append(`customer_locations[${index}][alternative_phone]`, location.alternative_phone);
                formData.append(`customer_locations[${index}][latitude]`, location.latitude);
                formData.append(`customer_locations[${index}][longitude]`, location.longitude);
            });
        }

        axios.post(`${spherey_api_url}customer-portal-web/customer/customer-location/create`, formData)
            .then((response) => {
                setTimeout(() => {
                    setSuccess(response?.data?.response?.messages[0]);
                    setTimeout(() => {
                        resetForm();
                        setSuccess(null)
                        onClose();
                        setLoading(false);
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
        formData.append('id', data.id);
        formData.append('customer_id', auth.encoded_customer_id);
       // formData.append('title', data.title);
        formData.append('access_token', access_token);
        formData.append('id', data.id);
        formData.append('restaurant_id', data.restaurant_id);
        //formData.append('country', data.country.value);
        formData.append('city', data.city.value);
        formData.append('access_token', access_token);
        if (data.customer_locations && Array.isArray(data.customer_locations)) {
            data.customer_locations.forEach((location, index) => {
                formData.append(`customer_locations[${index}][title]`, location.title);
                formData.append(`customer_locations[${index}][address]`, location.address);
                formData.append(`customer_locations[${index}][contact_name]`, location.contact_name);
                formData.append(`customer_locations[${index}][email]`, location.email);
                formData.append(`customer_locations[${index}][phone]`, location.phone);
                formData.append(`customer_locations[${index}][alternative_contact_name]`, location.alternative_contact_name);
                formData.append(`customer_locations[${index}][alternative_phone]`, location.alternative_phone);
                formData.append(`customer_locations[${index}][latitude]`, location.latitude);
                formData.append(`customer_locations[${index}][longitude]`, location.longitude);

                //
                formData.append(`title`, location.title);
                formData.append(`address`, location.address);
                formData.append(`contact_name`, location.contact_name);
                formData.append(`email`, location.email);
                formData.append(`phone`, location.phone);
                formData.append(`latitude`, location.latitude);
                formData.append(`longitude`, location.longitude);
            });
        }
        axios.post(`${spherey_api_url}customer-portal-web/customer/customer-location/update`, formData)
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
    const createUrlString = (filtersParams, page = 1) => {
        //const { search, invoice_customer_status, dateRange } = filtersParams;
        const params = new URLSearchParams();
        params.append('page', page);
        /*if (search) {
            params.append('search', search);
        }
        if (dateRange?.startDate) {
            params.append('start_date', formatDate(dateRange.startDate));
        }
        if (dateRange?.endDate) {
            params.append('end_date', formatDate(dateRange.endDate));
        }*/

        return params.toString() ? `?${params.toString()}` : '';
    };
    const fetchCountries = async (filters = {}) => {
        await axios.get(`/api/countries`)
            .then(response => {
                setCountries(response.data.data);
            })
            .catch(error => {
            });
    };
    const fetchCities = async (country = {},selCity) => {
        const params = new URLSearchParams();
        const country_id = country?.value
        params.append('country_id', country_id);
        setData((prevData) => ({
            ...prevData,
            city: "",
        }));
        await  axios.get(`/api/cities?${params}`)
            .then(response => {
                setCities(response.data.data);
                if(selCity){
                   // setTimeout(() => {
                        const selected = cities.find(city => city.title === selCity);
                        if(selected){
                            const cityObj = {'label':selected.title , 'value' : selected.encoded_id}
                            handleCityChange(cityObj)
                        }
                   // }, 1000);

                }
            })
            .catch(error => {
            });
    };
    useEffect(() => {
        if(isOpen){
            fetchCountries();
            if (restaurant_id) {
                setData({
                    restaurant_id: restaurant_id,
                    city : "",
                    country : "",
                    customer_locations: [{
                        title: '',
                        address: '',
                        contact_name: '',
                        email: '',
                        phone: '',
                        alternative_contact_name: '',
                        alternative_phone: '',
                        latitude: '0.00000000',
                        longitude: '0.00000000',
                    }],
                });
            }
            if (branch) {
                setData({
                    id : branch ? branch.encoded_id : "",
                    restaurant_id: branch ? branch.encode_restaurant_id : "",
                    city :  branch ? branch.city_data : "",
                    country : branch ? branch.country : "",
                    customer_locations: [{
                        title: branch ? branch.title : "",
                        address: branch ? branch.address : "",
                        contact_name:  branch ? branch.contact_name : "",
                        email:  branch ? branch.email : "",
                        phone:  branch ? branch.phone : "",
                        alternative_contact_name: '',
                        alternative_phone: '',
                        latitude: branch ? branch.latitude : "",
                        longitude:  branch ? branch.longitude : "",
                    }],
                });
                setLatitude(branch ? branch.latitude : 0);
                setLongitude(branch ? branch.longitude : 0);
            }
        }
    },[isOpen]);
    const handleCountryChange = (v,selCity) => {
        setData((prevData) => ({
            ...prevData,
            country: v,
        }));
        fetchCities(v,selCity);
        const countryDialCodes = {
            "United Arab Emirates": "971",
            "Saudi Arabia": "966",
            "Australia": "61",
        };
        const dialCode = countryDialCodes[v.label] || "";
        handleFieldChange('phone',dialCode)
    }
    const handleCityChange = (v) => {
        setData((prevData) => ({
            ...prevData,
            city: v,
        }));
    }

    // Prevent backspace from deleting the country code
    // const preventCountryCodeDelete = (e) => {
    //     const phone = e.target.value;
    //     const dialCode = `+${e.target.value.split(' ')[0].replace(/[^0-9]/g, '')}`;

    //     if (phone.startsWith(dialCode) && (e.key === 'Backspace' || e.key === 'Delete')) {
    //     // If the cursor is in the country code area, prevent deletion
    //     const cursorPosition = e.target.selectionStart;
    //     if (cursorPosition <= dialCode.length) {
    //         e.preventDefault(); // Prevent backspace/delete from removing the dial code
    //     }
    //     }
    // };

    const preventCountryCodeDelete = (e) => {
        const phone = e.target.value;
        const dialCode = `+${phone.split(' ')[0].replace(/[^0-9]/g, '')}`;

        // Get cursor position and selected text range
        const cursorPosition = e.target.selectionStart;
        const selectionLength = e.target.selectionEnd - e.target.selectionStart;

        // Case 1: Backspace/Delete and the cursor is within the country code
        if ((e.key === 'Backspace' || e.key === 'Delete') && cursorPosition <= dialCode.length) {
            e.preventDefault(); // Prevent deletion of the country code
        }

        // Case 2: If Ctrl+A is used (select all), ensure the country code stays intact
        if (selectionLength === phone.length && phone.startsWith(dialCode)) {
            // Allow typing after the country code, but prevent changing the country code itself
            const newPhone = phone.replace(dialCode, '');
            handleFieldChange('phone', `+${dialCode}${newPhone}`);
            e.preventDefault(); // Prevent overriding the whole field
        }
    };


    if (!isOpen) return null;

   /* useEffect(() => {
        if (branch) {
            setData({
                id: branch.encoded_id || '',
                restaurant_id: branch.encode_restaurant_id || '',
                city:branch.city,
                customer_locations: null,
            });
        }
    }, [branch]);*/
  return (
    <>
    <form onSubmit={branch? submitEdit:submitAdd}>
      <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[10px]">
        <div className="bg-white rounded-lg shadow-lg  w-full max-w-[650px] max-h-full overflow-y-auto v-scrollbar-custom">
          {/* Modal Header */}
          <div className="flex justify-between items-start p-4 border-b">
            <h3  className="text-[16px] md:text-xl lg:text-xl font-semibold">{branch? `Edit` :`Add` } Branch</h3>
            <span onClick={handleCloseBtn} className={`text-gray-500 hover:text-gray-700 text-[26px] cursor-pointer mt-[4px] `}>
                <IoClose className='text-[24px]' />
            </span>
          </div>

          {/* Modal Content */}
          <div className="py-[25px] px-[15px]">
               <div className='px-2 mb-4 flex '>
                 <span className='mr-1'>Location:</span>
                 <span className='cursor-pointer font-medium flex items-center text-[#89BE31]' onClick={openMapModal}>
                  <MdOutlineMyLocation className='mr-1' /> Add Map Location</span>
               </div>
                <div className='flex flex-wrap'>
                   <div className='flex-[0_0_100%] md:flex-[0_0_50%] px-2 mb-4'>
                      <InputLabel htmlFor="Select Country" value="Select Country" className='mb-1'/>
                       <FilterSelect
                           placeholder="Select Your Country"
                           options={countries.map((value) => ({
                               label: value.title,
                               value: value.encoded_id,
                           }))}
                           value={data.country}
                           onChange={handleCountryChange}
                       />
                       <InputError message={errors.country} className="mt-2" />
                   </div>
                   <div className='flex-[0_0_100%] md:flex-[0_0_50%] px-2 mb-4'>
                      <InputLabel htmlFor="Select City" value="Select City" className='mb-1'/>
                      <FilterSelect
                          placeholder="Select Your City"
                          options={cities.map((value) => ({
                              label: value.title,
                              value: value.encoded_id,
                          }))}
                          value={data.city}
                          onChange={handleCityChange}
                      />
                      <InputError message={errors.city} className="mt-2" />
                   </div>
                   <div className='flex-[0_0_100%] md:flex-[0_0_100%] px-2 mb-4'>
                      <InputLabel htmlFor="title" value="Branch Address" className='mb-1'/>
                      <input name="branch-address" placeholder="Branch Address"
                             type="text"
                             class="border border-[#cbcfd6] rounded-[4px] text-[14px] h-[38px] py-2 px-[8px] w-full focus:outline-none"
                             value={data.customer_locations && data.customer_locations[0] ? data.customer_locations[0].address: ''}
                             onChange={(e) => handleFieldChange('address', e.target.value)}
                      />
                       <InputError message={errors.address} className="mt-2" />
                    </div>
                    <div className='flex-[0_0_100%] md:flex-[0_0_50%] px-2 mb-4'>
                      <InputLabel htmlFor="title" value="Branch Name" className='mb-1'/>
                      <input name="branch-name"
                             placeholder="Branch Name"
                             type="text"
                             class=" border border-[#cbcfd6] rounded-[4px] text-[14px] h-[38px] py-2 px-[8px] w-full focus:outline-none"
                             value={data.customer_locations && data.customer_locations[0] ? data.customer_locations[0].title: ''}
                             onChange={(e) => handleFieldChange('title', e.target.value)}
                      />
                        <InputError message={errors.title} className="mt-2" />
                    </div>
                    <div className='flex-[0_0_100%] md:flex-[0_0_50%] px-2 mb-4'>
                      <InputLabel htmlFor="title" value="Branch Email Address" className='mb-1'/>
                      <input name="branch-email-address"
                             placeholder="Branch Email Address"
                             type="text"
                             class=" border border-[#cbcfd6] rounded-[4px] text-[14px] h-[38px] py-2 px-[8px] w-full focus:outline-none"
                             value={data.customer_locations && data.customer_locations[0] ? data.customer_locations[0].email: ''}
                             onChange={(e) => handleFieldChange('email', e.target.value)}
                      />
                        <InputError message={errors.email} className="mt-2" />
                    </div>
                    <div className='flex-[0_0_100%] md:flex-[0_0_50%] px-2 mb-4'>
                      <InputLabel htmlFor="title" value="Contact Person Name" className='mb-1'/>
                      <input name="contact-person"
                             placeholder="Contact Person Name"
                             type="text"
                             class=" border border-[#cbcfd6] rounded-[4px] text-[14px] h-[38px] py-2 px-[8px] w-full focus:outline-none"
                             value={data.customer_locations && data.customer_locations[0]  ? data.customer_locations[0].contact_name: ''}
                             onChange={(e) => handleFieldChange('contact_name', e.target.value)}
                      />
                        <InputError message={errors.contact_name} className="mt-2" />
                    </div>
                    <div className='flex-[0_0_100%] md:flex-[0_0_50%] px-2 mb-4'>
                        <InputLabel htmlFor="title" value="Phone Number" className='mb-1'/>
                        <PhoneInput
                            onlyCountries={['au', 'sa', 'ae']}
                            value={data.customer_locations && data.customer_locations[0] ? data.customer_locations[0].phone: ''}
                            onChange={phone => handleFieldChange('phone',phone)}
                            disableDropdown={true} // Disable the country dropdown in PhoneInput
                           className="custom-phone-field"
                           onKeyDown={preventCountryCodeDelete} // Attach the keydown handler
                        />
                        <InputError message={errors.phone} className="mt-2" />
                    </div>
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
    <GoogleMapModal isOpen={isMapModalOpen} onClose={closeMapModal} selectedAddress={selectedAddress} selectedCountry={selectedCountry} selectedLatitude={selectedLatitude} selectedLongitude={selectedLongitude} getLatitude={latitude} getLongitude={longitude}></GoogleMapModal>
</>
)
}

export default AddEditBranchModal;
