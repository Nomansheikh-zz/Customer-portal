import React, { useState, useEffect } from 'react';
import { IoClose } from "react-icons/io5";
import {FaCalendarAlt} from "react-icons/fa";
import { MdAdd } from "react-icons/md";
import { usePage } from "@inertiajs/react";
import InputError from "@/Components/InputError";
import axios from "axios";
import AlgoliaEquipmentSearch from "@/Components/AlgoliaEquipmentSearch";
import { BsFillFileEarmarkPdfFill } from "react-icons/bs";

const AddEditEquipment = ({isOpen, onClose,restaurant_id,branch_id,addNewEquipment}) => {
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const { auth,spherey_api_url,access_token} = usePage().props;
    const [selectedEquipment, setSelectedEquipment] = useState(null);
    const [selectedSeller, setSelectedSeller] = useState('');
    const [showTermModal, setShowTermModal] = useState(false);
    const [sellers, setSellers] = useState("");
    const [isChecked, setIsChecked] = useState(false);
    const [errors, setErrors] = useState({});
    const [data, setData] = useState({
       // job_id: jobData?.id || null,
        seller: '',
        serial_number: '',
        purchase_date: '',
        invoice: null,
    });
    const resetForm = () => {
        setData({
            seller: '',
            serial_number: '',
            purchase_date: '',
            invoice: null,
        });
        setSelectedSeller('');
        setSelectedEquipment(null);
        setErrors({});
        setFile(null);
    };
  /*  useEffect(() => {
        setData((prevData) => ({ ...prevData, job_id: jobData?.id || null }));
    }, [jobData]);*/
      useEffect(() => {
          if(!sellers){
              fetchSellers();
          }
      }, [isOpen]);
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
    const handleEquipmentSelect = (data) => {
        resetForm();
        setSelectedEquipment(data);
    };
    const handleSellerChange = (e,field) => {
        const value = e.target.value;
        setSelectedSeller(value);
        setData((prevData) => ({
            ...prevData,
            [field]: value
        }));

        // Reset errors when selecting a new seller
        setErrors((prevErrors) => ({
            ...prevErrors,
            terms: value === '4LAx2' ? errors.terms : '',
        }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!loading) {
              // Basic validation
              const newErrors = {};
              if (!data.purchase_date) newErrors.purchase_date = "Purchase date is required";
              if (!data.seller) newErrors.seller = "Seller is required";
              // Validate checkbox field
              if (!isChecked && selectedSeller === "4LAx2"){
                  newErrors.terms = "You must agree to the terms and conditions";
              }
              setErrors(newErrors);
            if (Object.keys(newErrors).length !== 0) {
                  return;
            }
            setLoading(true);


           /* if (/!*!data.seller || !data.serial_number || *!/!data.purchase_date) {
                setError("All fields are required.");
                setLoading(false);
                return;
            }else{
                setError("");
            }*/

            let formData = new FormData();
            formData.append('seller_id', data.seller);
            formData.append('user_id', auth.encoded_user_id);
            formData.append('customer_product_seller_id', data.seller);
            formData.append('serial_number', data.serial_number);
            formData.append('purchase_date', data.purchase_date);
            formData.append('access_token', access_token);
            formData.append('customer_id', auth.encoded_customer_id);
            formData.append('restaurant_id', restaurant_id);
            formData.append('customer_location_id', branch_id);
            formData.append('is_warranty', 1);
            formData.append('is_warranty_life_time', 0);
            if(selectedEquipment){
                let equipment = selectedEquipment;
                formData.append('ekuep_manfacturar_id', equipment.manufacturer.id);
                formData.append('manufacturer_name', equipment.manufacturer.title);
                formData.append('reference', equipment.reference);
                formData.append('ekuep_product_id', equipment.id);
                formData.append('name', equipment.name_en);
            }
            if (data.invoice) {
                formData.append('invoice', data.invoice);
            }
            const response = await axios.post(
                `${spherey_api_url}customer-portal-web/customer/customer-product/create`,
                formData
            ).then((response) => {
                setSuccess("Equipment added successfully.");
                const newEquipment = { value: response.data.id, label: response.data.final_name };
                addNewEquipment(newEquipment)
                setTimeout(() => {
                    setLoading(false);
                    resetForm()
                    setSuccess("");
                    onClose();
                }, 3000);

            })
            .catch(error => {
                    setError(error?.response?.data?.error?.messages[0]);
                    setTimeout(() => {
                        setLoading(false);
                        setError("");
                    }, 3000);
            });
        }
    };
    const fetchSellers = async () => {
        try {
            var params = {
                'access_token':access_token
            };
            const response = await axios.get(`${spherey_api_url}customer-portal-web/sellers/list`,{params});
            if (response.data && response.data.data) {
                setSellers(response.data.data);
            }
        } catch (error) {
            console.error("Error fetching Sellers:", error);
        }
    };

    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const fileInputRef = React.createRef(); // Add a ref for the input
    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
          setFile(selectedFile);
          const fileUrl = URL.createObjectURL(selectedFile);
          setPreviewUrl(fileUrl);
        }
      };
      const handleRemoveFile = () => {
        setFile(null);
        setPreviewUrl('');
        if (fileInputRef.current) {
          fileInputRef.current.value = ''; // Reset the input value
        }
      };
      const handleClose = () => {
        resetForm(); // Reset form
        onClose(); // Close the modal
    };

     // Add or remove `overflow-hidden` to the body when modal opens or closes
     useEffect(() => {
        if (isOpen) {
            document.body.classList.add('overflow-hidden');
        } else {
            document.body.classList.remove('overflow-hidden');
        }

        // Cleanup function to ensure `overflow-hidden` is removed when component unmounts
        return () => {
            document.body.classList.remove('overflow-hidden');
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-4 py-1">
                <div className="bg-white rounded-lg shadow-lg w-full max-w-[950px] max-h-full min-h-[340px]  overflow-y-auto v-scrollbar-custom">
                    {/* Header */}
                    <div className="flex justify-between items-center px-4 py-2 md:p-4 border-b">
                        <h3 className="text-[16px] md:text-lg font-semibold">ADD ASSET</h3>
                        <button onClick={handleClose} className="text-gray-500 hover:text-gray-700 text-2xl">
                            <IoClose/>
                        </button>
                    </div>
                    <AlgoliaEquipmentSearch selectEquipment={handleEquipmentSelect} />
                    {selectedEquipment && selectedEquipment?.id && (
                        <form onSubmit={handleSubmit} className="px-[20px] pb-[30px]">
                            <div className='flex flex-wrap items-start mb-3 border-b border-gray-300 pb-[15px] md:pb-[20px]'>
                                <div className="flex flex-[0_0_100%] md:flex-[0_0_20%] justify-center items-center border border-gray-300 p-[5px] md:p-[10px] rounded-[4px] relative">
                                    <img src={selectedEquipment.image} alt="Equipment"
                                         className="w-[85px] h-[80px] md:w-[110px] md:h-[100px] object-cover"/>
                                </div>
                                <div className='md:pl-[20px] pt-[10px] items-start flex-[0_0_100%] md:flex-1 flex'>
                                    <div className='flex-1 mr-[9px] md:mr-1'>
                                        <p className="text-gray-500 text-sm font-medium">{selectedEquipment.manufacturer.title}</p>
                                        <p className="font-semibold text-[14px] leading-[18px] md:leading-[22px] md:text-[16px]">{selectedEquipment.name_en}</p>
                                    </div>
                                    <div className='border border-gray-300 p-[5px] rounded-[4px] md:mr-[20px]'>
                                        <img src={selectedEquipment.manufacturer.image} alt="Logo"
                                         className="h-[30px] w-[50px] md:h-[40px] md:w-[65px] object-contain"/>
                                    </div>
                                </div>
                            </div>

                            {/* Seller Dropdown */}
                            <div className='flex gap-3 flex-wrap'>
                                <div className="flex-[0_0_100%] lg:flex-1">
                                    <label className="text-gray-500 text-sm">Seller</label>
                                    <select
                                        aria-placeholder={"Where did you purchase it from?"}
                                        className="w-full border border-gray-300 p-2 rounded-md mt-1"
                                        value={data.seller}
                                        onChange={(e) => handleSellerChange(e, "seller")}
                                    >
                                        <option value="">Where did you purchase it from?</option>
                                        {sellers.length > 0 && sellers.map((seller) => (
                                            <option key={seller.id} value={seller.id}>
                                                {seller.title}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.seller && <p className="text-red-500 text-sm mt-1 font-medium">{errors.seller}</p>}
                                </div>

                                {/* Serial Number Input */}
                                <div className="flex-[0_0_100%] md:flex-1">
                                    <label className="text-gray-500 text-sm">Enter Serial Number</label>
                                    <input
                                        type="text"
                                        className="w-full border border-gray-300 p-2 rounded-md mt-1"
                                        placeholder="XX-YYYY-ZZZZ"
                                        value={data.serial_number}
                                        onChange={(e) => handleFieldChange('serial_number', e.target.value)}
                                    />
                                </div>

                                {/* Purchase Date Input */}
                                <div className="flex-[0_0_100%] md:flex-1 relative" >
                                    <label className="text-gray-500 text-sm">Purchase Date</label>
                                    <div className='relative'>
                                        <input
                                        id="purchase-date-input"
                                            type="date"
                                            className="w-full border border-gray-300 p-2 rounded-md mt-1 appearance-none pr-[25px]"
                                            value={data.purchase_date}
                                            onChange={(e) => handleFieldChange('purchase_date', e.target.value)}
                                            onClick={() => document.getElementById('purchase-date-input').showPicker()}

                                        />
                                        <FaCalendarAlt className="absolute top-[39%] right-3 bottom-8 text-gray-500" onClick={() => document.getElementById('purchase-date-input').showPicker()}/>
                                    </div>
                                    {errors.purchase_date && <p className="text-red-500 text-sm mt-1 font-medium">{errors.purchase_date}</p>}
                                </div>
                            </div>

                            {/* Attach Invoice */}
                            {selectedSeller !== "4LAx2" && (
                            <div className="my-3 flex flex-col">
                                <label className="text-gray-500 text-sm">Attach Invoice</label>
                                <div className='flex'>
                                    <div
                                        className="flex flex-auto justify-center items-center  text-center cursor-pointer rounded-md border border-dashed border-gray-900/25">
                                        <input
                                            type="file"
                                            className="hidden"
                                            id="invoice-upload"
                                            onChange={(e) =>{
                                             handleFieldChange('invoice', e.target.files[0]);
                                             handleFileChange(e);
                                            }}
                                            accept="image/png, image/jpg, image/jpeg, application/pdf"
                                            ref={fileInputRef} // Attach the ref to the input
                                        />
                                        <label htmlFor="invoice-upload"
                                            className="flex flex-col items-center cursor-pointer w-100 flex-[0_0_100%] p-[10px] md:p-[15px]">
                                            <MdAdd className="text-gray-600 text-2xl md:text-3xl"/>
                                            <span className="text-gray-600 font-medium text-sm">ADD INVOICE</span>
                                        </label>
                                    </div>
                                     {/* Previews */}
                                    {file && (
                                        <div className="flex overflow-x-auto md:flex-1 flex-auto">
                                        <div className="relative  ml-[10px] flex justify-center items-center flex-[0_0_90px] h-[100px] md:flex-[0_0_100px] md:h-[107px] border border-solid border-gray-200 rounded-md p-[6px]">
                                            {file.type === 'application/pdf' ? (
                                            <BsFillFileEarmarkPdfFill className='text-[50px] text-gray-500'/>
                                            ) : (
                                            <img
                                                className="h-[92px] object-cover cursor-pointer"
                                                src={previewUrl}
                                                alt="File Preview"
                                            />
                                            )}
                                            <span
                                            className="absolute top-[3px] right-[4px] text-[#ff0000] bg-[#F3F4F6] w-[26px] h-[26px] flex items-center justify-center cursor-pointer rounded-full"
                                            onClick={handleRemoveFile}
                                            >
                                            <IoClose className='text-[18px]' />
                                            </span>
                                        </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            )}
                            {selectedSeller === "4LAx2" && (
                                <div className="my-3">
                                    <label className="flex items-center space-x-2 text-gray-700">
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() =>{
                                                setIsChecked(!isChecked); // Toggle the checkbox value
                                                setErrors((prevErrors) => {
                                                    const newErrors = { ...prevErrors };
                                                    delete newErrors.terms; // Remove the error for the checkbox
                                                    return newErrors;
                                                  });
                                            }}
                                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                                        />
                                        <span className='text-[14px] md:text-[16px]'>
                                            I agree with the{" "}
                                            <span
                                                className="text-[#89BE31] underline font-medium cursor-pointer"
                                                onClick={() => setShowTermModal(true)}
                                            >
                                                terms and conditions
                                            </span>{" "}
                                            of servicing equipment sold by other sellers.
                                        </span>
                                    </label>
                                    {errors.terms && <p className="text-red-500 text-sm mt-1 font-medium">{errors.terms}</p>}
                                </div>
                            )} 
                            {/* Submit Button */}
                            <div className="pt-[10px]">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full px-4 md:py-3 py-2 min-h-[40px] md:min-h-[48px] relative rounded-lg text-white font-semibold  text-[14px] md:text-md bg-blue-500 text-[#fff] hover:bg-[#0e4a81] rounded-md transition-all"
                                >
                                    {/* {loading ? 'Adding...' : 'ADD ASSET'} */}
                                    {loading ? (
                                        <span className="loader absolute top-[10px] md:top-[12px] h-5 md:h-6 md:w-6 w-5 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                                        ) : (
                                        'ADD ASSET'
                                    )}
                                </button>
                                <div className='lg:pl-[15px] mt-4'>
                                    {error && (
                                        <InputError className='bg-red-600 px-[15px] py-[10px] text-white'
                                                    message={error}></InputError>
                                    )}

                                    {success && (
                                        <InputError className='bg-green-600 px-[15px] py-[10px] text-white'
                                                    message={success}></InputError>
                                    )}
                                </div>
                            </div>
                        </form>
                    )}
                    {/* Terms & Conditions Modal */}
                    {showTermModal && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 p-2 flex items-center justify-center z-50">
                            <div className="bg-white rounded-lg max-w-[600px] w-full">
                                <div className="flex justify-between items-center p-4 border-b">
                                    <h3 className="text-lg font-semibold">Service Terms of Other Sellers</h3>
                                    <IoClose onClick={() => setShowTermModal(false)}
                                    className="text-gray-500 hover:text-gray-700 text-2xl cursor-pointer"/>
                                </div>
                                <div className='px-4 py-4'>
                                    <p className='text-[14px] md:text-[16px]'><strong>Non-Warranty Service:</strong> Service requests for equipment not purchased from known sellers are provided strictly <strong>out of warranty</strong>. We do not bear any responsibility for the warranty of the machine.</p>
                                    <p className="mt-2 text-[14px] md:text-[16px]"><strong>Warranty Disclaimer:</strong> Our service may <strong>void existing warranties</strong>. It is the customer’s responsibility to confirm the impact with the original seller or manufacturer.</p>
                                    <p className="mt-2 text-[14px] md:text-[16px]"><strong>Liability:</strong> We are not liable for any pre-existing conditions, damages, or warranty-related issues arising from the service.</p>
                                    <p className="mt-2 text-[14px] md:text-[16px]"><strong>Customer Acknowledgment:</strong> By proceeding, the customer confirms that they have reviewed and agreed to these terms and conditions, accepting full responsibility for the impact of service on their equipment’s warranty and performance.</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>

    );
};

export default AddEditEquipment;
