import React, { useEffect, useState } from "react";
import { Frames, CardNumber, ExpiryDate, Cvv } from "frames-react";
import visa from "../../assets/visa.svg";
import mastercard from "../../assets/mastercard.svg";
import discover from "../../assets/discover.svg";
import dinersclub from "../../assets/diners-club.svg";
import americanexpress from "../../assets/american-express.svg";

const PaymentForm = ({ jobData, loadFrames,quotationData,jobPaymentData,btnRejectLoading,isPayBeforeRepair,setRejectQuotationModalState,hasPermissionToApproveQuotation}) => {
   //console.log('loadFrames',loadFrames);
    const paymentIcons = {
        visa: visa,
        mastercard: mastercard,
        discover: discover,
        dinersclub: dinersclub,
        americanexpress: americanexpress,
    };
    const [paymentMethod, setPaymentMethod] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isCardValid, setIsCardValid] = useState(false);
    const [framesloader, setframesloader] = useState(true);

    //  Effect to handle loading state based on loadFrames prop
    useEffect(() => {
      if (loadFrames) {
          setframesloader(true); // Show loader when loadFrames is true
      }
    }, [loadFrames]);

    // Handle when Frames is ready
    const handleFramesReady = () => {
        setframesloader(false); // Hide loader once Frames is loaded
    };

    const handleCardTokenized = async (event) => {
        let { token } = event;
        let amount  = 0;
        if(quotationData){
            amount = (jobPaymentData && jobPaymentData.job_payments) ? jobPaymentData.job_payments[0].partial_remaining_amount : quotationData.total;
        }
        //console.log("token", token);

        try {
            const response = await axios.post(route("payment.process"), {
                job_id: jobData.encoded_id,
                token,
                amount,
            });
            //console.log(response);
            if (response?.data?.redirect) {
                window.location.href = response.data.redirect;
            } else {
               // alert("Payment Successful!");
            }
        } catch (error) {
            //console.error(error);
            //alert("Payment Failed! " + error.response.data.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCardTokenizationFailed = (event) => {
        //console.log("handleCardTokenizationFailed");
        Frames.enableSubmitForm();
    };

    const handleCardSubmitted = (event) => {
        //console.log("handleCardSubmitted");
        Frames.enableSubmitForm();
    };

    const handleSubmit = async (e) => {
        //console.log("handleSubmit");
        e.preventDefault();
        if (Frames.isCardValid()) {
            setLoading(true);
            Frames.submitCard(); // Trigger Frames to tokenize card data
        } else {
            alert("invalid card details");
        }
    };

    const handlePaymentMethodChanged = (event) => {
        //console.log("PAYMENT_METHOD_CHANGED: %o", event);
        let pm = event.paymentMethod;

        if (pm) {
            var name = pm.toLowerCase();

            // Set payment method as the corresponding icon
            if (paymentIcons[name]) {
                setPaymentMethod(paymentIcons[name]);
            } else {
                setPaymentMethod(null); // Fallback if no matching icon
            }
        } else {
            setPaymentMethod(null);
        }
    };

    const handleCardValidationChanged = (event) => {
        //console.log('handleCardValidationChanged: %o', event);
        // Update validation state
        setIsCardValid(event.isValid);
    };
    const rejectQuotationCall= () =>{

        setRejectQuotationModalState(true)
    }
    return (
      <div className="relative">

       {/* Show loader when loading is true */}
       {framesloader && <span className="loader absolute left-[0] right-[0] m-auto top-[20%]  h-[50px] w-[50px] border-[6px] border-t-[#0000001a] border-[#93C52C] rounded-full animate-spin "></span>}

        {/* Render Frames component only when loadFrames is true and loading is false */}
        {loadFrames && (
            <Frames
                config={{
                    debug: true,
                    publicKey: import.meta.env.VITE_CHECKOUT_PUBLIC_KEY,
                    localization: {
                        cardNumberPlaceholder: "0000-0000-0000-0000",
                        expiryMonthPlaceholder: "MM",
                        expiryYearPlaceholder: "YY",
                        cvvPlaceholder: "CVV",
                    },
                    style: {
                        base: {
                            fontSize: "17px",
                            height: "45px",
                            border: "1px solid #d1d5db",
                            padding: "10px 55px 10px 10px",
                            borderRadius: "4px",
                        },
                    },
                }}
                //ready={() => {}}
                ready={handleFramesReady} //  Called when Frames is ready
                frameActivated={(e) => {
                }}
                frameFocus={(e) => {
                }}
                frameBlur={(e) => {
                }}
                frameValidationChanged={(e) => {
                }}
                paymentMethodChanged={handlePaymentMethodChanged}
                cardValidationChanged={handleCardValidationChanged}
                cardSubmitted={handleCardSubmitted}
                cardTokenized={handleCardTokenized}
                cardTokenizationFailed={handleCardTokenizationFailed}
                cardBinChanged={(e) => {
                }}
            >
                <span className='text-[#443F52] font-semibold text-[14px] pb-1 block'>CARD INFORMATION</span>
                <div className="card-field mb-[15px] relative">
                    <CardNumber/>
                    {paymentMethod && (
                        <img
                            src={paymentMethod}
                            className="h-[30px] w-[40px] absolute top-[50%] right-[10px] translate-y-[-50%]"
                        />
                    )}
                </div>
                <div className="flex flex-wrap">
                    <div className="card-field mb-[15px] flex-1 pr-[7px] md:pr-[10px]">
                        <ExpiryDate/>
                    </div>
                    <div className="card-field mb-[15px] flex-1 pl-[7px] md:pl-[10px]">
                        <Cvv/>
                    </div>
                </div>
                <div className="flex justify-end gap-2">
                    <button
                        onClick={handleSubmit}
                        disabled={!isCardValid || loading}
                        className={`relative flex items-center min-h-[43px] justify-center w-[150px] text-white font-medium rounded-md text-[16px] px-5 pt-[9px] pb-[10px] transition-all focus:outline-none ml-auto ${
                            isCardValid
                                ? "bg-[#4994ec] hover:bg-[#3f80cd]"
                                : "bg-gray-400 cursor-not-allowed"
                        }`}
                    >
                        {loading ? <span
                            className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin "></span> : 'Pay Now'}
                    </button>
                    {/* Reject Button */}
                    {/*{isPayBeforeRepair && hasPermissionToApproveQuotation && (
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
            </Frames>

        )}
      </div>
    );
};

export default PaymentForm;
