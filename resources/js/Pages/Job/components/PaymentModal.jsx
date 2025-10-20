import React, {useState, useEffect} from 'react'
import { IoClose } from "react-icons/io5";
import { IoCard } from "react-icons/io5";
import IconsSet from '../../../../icons/icon';
import { AiOutlineBank } from "react-icons/ai";
import { FaApple } from "react-icons/fa";
import PaymentForm from '@/Components/PaymentForm';
import TextArea from '@/Components/TextArea';
import {useForm} from "@inertiajs/react";
import InputError from "@/Components/InputError";
import { Inertia } from "@inertiajs/inertia";
import {BsCopy, BsImage} from "react-icons/bs";
const PaymentModal = ({isOpen, onClose,jobData,quotationData ,loadFrames, props,jobPaymentData,jobCustomerData,btnRejectLoading,isPayBeforeRepair,hasPermissionToApproveQuotation,setRejectQuotationModalState}) => {
  const { spherey_api_url, access_token, auth} = props;
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isApplePaySupported, setIsApplePaySupported] = useState(false);
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState(false);
  const [fileName, setFileName] = useState("Upload a file");
  const [bankWireAccountNumber, setBankWireAccountNumber] = useState(import.meta.env.VITE_BANKWIRE_ACCOUNT_NUMBER);
  const [bankWireIBAN, setBankWireIBAN] = useState(import.meta.env.VITE_BANKWIRE_IBAN);
  const [bankWireBeneficiaryName, setBankWireBeneficiaryName] = useState(import.meta.env.VITE_BANKWIRE_BENEFICIARY_NAME);
  const [bankWireSwiftCode, setBankWireSwiftCode] = useState(import.meta.env.VITE_BANKWIRE_SWIFT_CODE);
   /* const successMessage = props.flash?.success;
    const errorMessage = props.flash?.error;*/

  //const [note, setNote] = useState('');
  //const [file, setFile] = useState(null);
  // pay by bank wire fields
  const { data, setData, post, processing, errors, reset } = useForm({
        file:  null,
        job_id:  '',
        user_id:  auth ? auth.encoded_user_id : '' ,
        access_token:  access_token ?? access_token,
    });
  useEffect(() => {
    // Detect MacBook or iOS device
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) || /Mac/.test(navigator.platform);

    if (isIOS) {
      setIsApplePaySupported(false);
    }
  }, []);

   // Handle body overflow
   useEffect(() => {
    if (isOpen) {
      document.body.classList.add('overflow-hidden');
        if(jobData){
            const job_id = jobData.encoded_id;
            setData('job_id',job_id);
        }
    } else {
      document.body.classList.remove('overflow-hidden');
    }

    // Cleanup when component unmounts
    return () => document.body.classList.remove('overflow-hidden');
  }, [isOpen]);
    useEffect(() => {
        if(quotationData){
            let amount = (jobPaymentData && jobPaymentData.job_payments) ? jobPaymentData.job_payments[0].partial_remaining_amount : quotationData.total;
            setAmount(amount);
        }

    }, [quotationData,jobPaymentData]);
    const handleCloseBtn = (e) => {
        e.preventDefault()
        onClose();
    };
    const payByWire = (e) => {
        e.preventDefault();
        post(route("pay-by.bankwire"));
    };
    const handleTextareaChange = (e) => {
        handleFieldChange('bank_transfer_reference', e.target.value);
    };
    const handleFileChange = (e) => {
        handleFieldChange('file', e.target.files[0]);
        const file = e.target.files[0];
        setFileName(file ? file.name : "Choose file");
    };
    const handleFieldChange = (field, value) => {

        setData((prevData) => ({
            ...prevData,
            [field]: value !== null ? value : '', // Ensure empty string for null
        }));

        // Clear the specific error when the field updates
        if (errors[field]) {
          //  setError(field, null);
        }
    };
    const rejectQuotationCall= () =>{

        setRejectQuotationModalState(true)
    }
    const copyToClipboard = async (text) => {
        if (!navigator.clipboard) {
            //alert("Clipboard copying is not supported in your browser.");
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            //alert("Copied to clipboard!"); // Optional alert
        } catch (err) {
            //console.error("Failed to copy: ", err);
           // alert("Failed to copy text.");
        }

    };
  if (!isOpen) return null;
  return (
      <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[10px]">
        <div className="bg-white rounded-lg shadow-lg  w-full max-w-[850px] max-h-full overflow-y-auto">
          {/* Modal Header */}
          <div className="flex justify-between items-start p-4 border-b">
            <h3 className="text-[16px] md:text-xl lg:text-xl font-semibold">Select Payment Method</h3>
            <span onClick={handleCloseBtn} className={`text-gray-500 hover:text-gray-700 text-[26px] cursor-pointer mt-[4px]`}>
                <IoClose className='text-[24px]' />
            </span>
          </div>

          {/* Modal Content */}
            <div className="pt-[25px] pb-[30px] px-[15px]  overflow-y-auto">
                <p className="text-[12px] md:text-xl md:text-md">Please complete the payment to approve the quotation</p>
                <div
                    className='bg-[#E5F9F6] flex flex-wrap justify-between items-center border border-[#D3F0EC] px-[15px] md:px-[20px] pt-[7px] md:pt-[15px] pb-[8px] md:pb-[16px] md:mt-[13px] rounded-[6px]'>
                    <div className=''>
                        <span className='text-[#443F52] uppercase text-[16px] font-bold'>PAYMENT</span>
                        <h3 className='text-[#00D189] text-[24px] md:text-[32px] font-bold leading-[1]'>{amount} <span
                            className='text-[14px]'>SAR</span></h3>
                    </div>
                    <IconsSet.Receipt/>
                </div>
                <div
                    className='bg-[#7676801F] rounded-[9px] p-[5px] mt-[25px] inline-flex flex-wrap items-center mb-[25px]'>
              <span onClick={() => setPaymentMethod("card")}
                    className={`flex items-center text-[16px] px-[15px] py-[8px] md:py-[10px] cursor-pointer  rounded-[7px] ${
                        paymentMethod === "card" ? "border border-[#0000000A] bg-[#fff]" : ""
                    }
                `}>
                <IoCard className='text-[#b0b0b0] text-[18px] mr-[10px]'/>
                Pay by Card
              </span>
                    <span
                        onClick={() => setPaymentMethod("wire")}
                        className={`flex items-center text-[16px] px-[15px] py-[8px] md:py-[10px] cursor-pointer rounded-[7px] ${
                            paymentMethod === "wire" ? "border border-[#0000000A] bg-[#fff]" : ""
                        } ${(jobData && jobData.status_id === 33 && !jobData.is_warranty && jobCustomerData && jobCustomerData.terms !== 'CASH') ? "hidden" : ""}`}
                    >
                    <AiOutlineBank className="text-[#b0b0b0] text-[18px] mr-[10px]"/>
                Pay by Wire
                </span>
                    {isApplePaySupported && (
                        <span onClick={() => setPaymentMethod("apple")}
                              className={`flex items-center text-[16px] px-[15px]  py-[8px] md:py-[10px] cursor-pointer rounded-[7px] ${
                                  paymentMethod === "apple" ? "border border-[#0000000A] bg-[#fff]" : ""
                              }
                `}>
                Pay with <FaApple/>Pay
              </span>
                    )}
                </div>


                {paymentMethod === "card" && (
                    <div className='card-pay'>
                        <PaymentForm loadFrames jobData={jobData} quotationData={quotationData}
                                     jobPaymentData={jobPaymentData} btnRejectLoading={btnRejectLoading}
                                     isPayBeforeRepair={isPayBeforeRepair}
                                     hasPermissionToApproveQuotation={hasPermissionToApproveQuotation}
                                     setRejectQuotationModalState={setRejectQuotationModalState}/>
                    </div>
                )}

                {paymentMethod === "wire" && (
                    <form onSubmit={payByWire}>
                        {/*  {successMessage && (
                    <div className="alert alert-success">
                        {successMessage}
                    </div>
                )}
                {errorMessage && (
                    <div className="alert alert-danger">
                        {errorMessage}
                    </div>
                )}*/}
                        <div className='wire'>
                            <span
                                className='text-[#443F52] font-semibold text-[14px] pb-1 block'>BANK TRANSFER DETAILS</span>
                            <div className=' border border-gray-300 rounded-md px-[10px] pt-[5px] pb-[15px]'>
                                <div className='flex mt-[10px]'>
                                    <span className='mr-[10px] text-[#413E4D] font-bold min-w-[101px]'>Number:</span>
                                    <span className="text-[#6F838F] flex items-center">
                           {bankWireAccountNumber}
                                        <BsCopy
                                            onClick={() => copyToClipboard(bankWireAccountNumber)}
                                            className="cursor-pointer text-[18px] ml-2 text-[#D3D3D3]"
                                        />
                    </span>
                                </div>
                                <div className='flex mt-[10px]'>
                                    <span className='mr-[10px] text-[#413E4D] font-bold min-w-[101px]'>IBAN:</span>
                                    <span className='text-[#6F838F]'>{bankWireIBAN}</span>
                                </div>
                                <div className='flex mt-[10px]'>
                                    <span className='mr-[10px] text-[#413E4D] font-bold min-w-[101px]'>Title:</span>
                                    <span className='text-[#6F838F]'>{bankWireBeneficiaryName}</span>
                                </div>
                                {/* <div className='flex mt-[10px]'>
                  <span className='mr-[10px] text-[#413E4D] font-bold min-w-[101px]'>Address</span>
                  <span className='text-[#6F838F]'>Second Industrial Area, Dammam,34334</span>
                </div>*/}
                                {/*<div className='flex mt-[10px]'>
                                    <span className='mr-[10px] text-[#413E4D] font-bold min-w-[101px]'>Swift/BIC</span>
                                    <span className='text-[#6F838F]'>{bankWireSwiftCode}</span>
                                </div>*/}
                            </div>
                            <div className='mt-[20px] mb-[15px]'>
                                <p className='text-[#443F52] font-semibold text-[14px] mb-1'>Please upload proof of
                                    transfer.</p>
                                <input
                                    id="file"
                                    type="file"
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                                <label
                                    htmlFor="file"
                                    className="cursor-pointer border border-gray-300 rounded-md p-3 w-full flex items-center justify-between bg-white"
                                >
                                    <span>{fileName}</span>
                                    <span className="text-blue-500 font-semibold">Browse</span>
                                </label>
                            </div>
                            <InputError message={errors.file} className="mt-2"/>
                            <div className="flex justify-end gap-2">
                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className={`relative flex items-center justify-center w-[150px] text-white font-medium rounded-md text-[16px] px-5 pt-[9px] pb-[10px] bg-[#4994ec] hover:bg-[#3f80cd] transition-all focus:outline-none min-h-[35px] ${
                                        processing ? "opacity-75 cursor-not-allowed" : ""
                                    }`}
                                >
                                    {processing ? (
                                        <span
                                            className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                                    ) : (
                                        "Submit Now"
                                    )}
                                </button>
                                {/* Reject Button */}
                                {/*{isPayBeforeRepair && hasPermissionToApproveQuotation  && (
                        <button
                            onClick={rejectQuotationCall}
                            type="button"
                            className="relative flex items-center justify-center w-[150px] text-white font-medium rounded-md text-[16px] px-5 pt-[9px] pb-[10px] bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 transition-all focus:outline-none min-h-[35px]"
                        >
                            {btnRejectLoading ? (
                                <span
                                    className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                            ) : (
                                "Reject"
                            )}
                        </button>
                    )}*/}

                            </div>
                        </div>
                    </form>
                )}

                {paymentMethod === "apple" && (
                    <div className='card-pay'>
                        Pay by apple pay
                    </div>
                )}

                {/* <div className='flex flex-wrap'>
                <div className='flex-[0_0_100%] mb-[15px]'>
                    <InputLabel value="Card Number" className='mb-1' />
                    <div className='relative'>
                        <TextInput placeholder="42424242424242" type="number"  className="w-full pl-[35px]"/>
                        <IoCard  className='absolute top-[12px] text-[#b0b0b0] text-[18px] ml-[10px]'/>
                    </div>
                </div>
                <div className='flex-1 pr-[10px]'>
                    <InputLabel value="Valid" className='mb-1' />
                    <TextInput placeholder="MM/YY" type="number" length='4'  className="w-full"/>
                </div>
                <div className='flex-1 pl-[10px]'>
                    <InputLabel value="CVV" className='mb-1' />
                    <TextInput placeholder="100"  className="w-full"/>
                </div>

            </div> */}

            </div>

        </div>
      </div>
  )
}

export default PaymentModal;
