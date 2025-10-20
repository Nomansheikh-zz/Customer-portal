import React, {useState, useEffect} from 'react'
import { AiOutlineInfoCircle,AiOutlineFilePdf  } from "react-icons/ai";
import { BsImage } from "react-icons/bs";
import RefundedReciept from '@/Pages/Job/components/RefundedReciept';
import playbutton from "../../../../assets/play-button.png";

const PaymentInformation = ({isOpen, onClose,jobPaymentData,jobStatusId}) => {

    const [isRefundedModalOpen, setIsRefundedModalOpen] = useState(false);
    const [image, setImage] = useState('');

    const Refunded  = (file) => {

        setImage(file)
        setIsRefundedModalOpen(true)
    };
    const closeRefundedModal = () => {
        setIsRefundedModalOpen(false)
    };
    const downloadPDF = (filePath) => {
        const link = document.createElement('a');
        link.href = filePath;
        link.setAttribute('target', '_blank');
        link.download = filePath.split('/').pop(); // Extracts the file name from the path
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    //if (!isOpen) return null;

  return (
    <div>
        <div className='mb-[20px] bg-[#F8F7F9] border px-[12px] pt-[10px] pb-[7px] md:px-[20px] md:pt-[16px] md:pb-[14px] rounded-md'>

            {/*{jobPaymentData.job_payments && jobPaymentData.job_payments[0].balance_refund == 0 && jobPaymentData.job_payments[0].balance_amount != "0.00" &&
                <>
                <span
                    className='font-bold text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1 mt-0'>YOUR BALANCE</span>
                    <h3 className='text-[#00D189] text-[32px] font-bold leading-8'>{jobPaymentData.job_payments[0].balance_amount != "0.00"
                        ?
                        'SAR ' + '+' + new Intl.NumberFormat('en-US', {
                            style: 'decimal',
                        }).format(Math.abs(jobPaymentData.job_payments[0].balance_amount))
                        : "-"} <span className='text-[14px]'></span></h3>
                    <p className='text-[#6c757d] text-[16px] leading-6'>
                        According to the payment history, you have an overpayment. Our customer service will contact you
                        to settle the balance.
                    </p>
                </>
            }*/}

            {/* {jobPaymentData.job_payment_refund && jobPaymentData.job_payment_refund.balance_refund == 1 &&
                <>
                <span
                        className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-bold block mt-0'>Payment Refunded</span>
                <div className='mb-[20px] flex items-center justify-between border-b first:border-b-[0] last:border-b-[0] py-[5px]'>
                    <span className='text-[14px] block font-[500] '>{jobPaymentData.job_payment_refund.balance_amount != '0.00'
                        ? new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: 'SAR'
                        }).format(jobPaymentData.job_payment_refund.balance_amount  * -1)
                        : "-"}</span>
                    <div className='flex items-center'>
                        <span className='text-[13px] text-[#4c657a] align-midle'>{jobPaymentData.job_payment_refund.updated_at_converted_text}</span>
                        {jobPaymentData.job_payment_refund.file_type == 'pdf' ? (
                            <AiOutlineFilePdf onClick={() => downloadPDF(jobPaymentData.job_payment_refund.refund_file_path)} className='cursor-pointer text-[18px] ml-1 relative top-[-1px] text-[#9fc54c]'/>
                        ) : (
                            <BsImage onClick={() => Refunded(jobPaymentData.job_payment_refund.refund_file_path)} className='cursor-pointer text-[18px] ml-1 relative top-[-1px] text-[#9fc54c]'/>
                        )}
                    </div>
                </div>
                </>
            } */}


               {/* {jobPaymentData.job_payment_refund && jobPaymentData.job_payment_refund.balance_refund === 1 && (
                    <>
                    <span
                    className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mb-1'>Payment Refunded</span>
                    <div className="mb-[15px] overflow-x-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg max-h-[300px] overflow-y-auto v-scrollbar-custom">
                        <table className="table-auto min-w-full divide-y divide-gray-200 shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                             Table Header
                            <thead className="bg-gray-50">
                                <tr className="bg-gray-200 text-gray-600">
                                    <th  scope="col"
                                        className="min-w-[160px] md:min-w-[auto] px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]">
                                            Date & Time
                                    </th>
                                    <th
                                            scope="col"
                                            className="px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                        >Amount
                                    </th>
                                    <th
                                        scope="col"
                                            className="px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                        >
                                        Document
                                    </th>
                                </tr>
                            </thead>

                             Table Body
                            <tbody className="bg-white divide-y divide-gray-200">
                                <tr>
                                    <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                        <span className='text-[13px] text-[#4c657a] align-midle'>{jobPaymentData.job_payment_refund.updated_at_converted_text}</span>
                                    </td>
                                    <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                        <span className='text-[14px] block font-[500]'>
                                          {jobPaymentData.job_payment_refund.balance_amount != '0.00'
                                              ? (
                                                  <>
                                                  <span
                                                      className="inline-flex items-center rounded-[4px] bg-yellow-50 px-3 text-[11px] font-bold leading-[1] pt-[5px] pb-[6px] text-[#6c757d]"
                                                      style={{background: "#E0E0E0", color: "#707275"}}>
                                                    PAID
                                                  </span>
                                                      {'  SAR ' + new Intl.NumberFormat('en-US', {style: 'decimal'}).format(Math.abs(jobPaymentData.job_payment_refund.balance_amount))}
                                                  </>
                                              )
                                              : "-"}
                                        </span>
                                    </td>
                                    <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                        {jobPaymentData.job_payment_refund.file_type == 'pdf' ? (
                                            <AiOutlineFilePdf onClick={() => downloadPDF(jobPaymentData.job_payment_refund.refund_file_path)} className='cursor-pointer text-[18px] ml-1 relative top-[-1px] text-[#9fc54c]'/>
                                        ) : (
                                            <BsImage onClick={() => Refunded(jobPaymentData.job_payment_refund.refund_file_path)} className='cursor-pointer text-[18px] ml-1 relative top-[-1px] text-[#9fc54c]'/>
                                        )}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    </>
                )}*/}



            <span
                    className='text-[#4c657a]  pb-[2px] text-[14px] md:text-[16px] uppercase font-[500] block mt-0 mb-1'>Payment Information</span>
                    <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg max-h-[300px] overflow-y-auto v-scrollbar-custom">
                        {jobPaymentData.job_payments && jobPaymentData.job_payments.length > 0 && (
                            <table className="table-auto min-w-full divide-y divide-gray-200 shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                                <thead className="bg-gray-50">
                                <tr>

                                    <th
                                        scope="col"
                                        className="min-w-[160px] md:min-w-[auto] px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                    >
                                        Date & Time
                                    </th>
                                    {jobPaymentData.job_payments[0].balance_refund == 1 || jobPaymentData.current_quotation_total_remaining_amount < 0 || jobPaymentData.current_quotation_total_remaining_amount == 0 ?
                                        <th
                                            scope="col"
                                            className="px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                        >
                                            Amount Paid Already
                                        </th>
                                        :
                                        <th
                                            scope="col"
                                            className="px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                        >
                                            Amount to be paid
                                        </th>
                                    }

                                    {jobPaymentData.job_payments[0].balance_refund == 1 || jobPaymentData.current_quotation_total_remaining_amount < 0 ?
                                        <th
                                            scope="col"
                                            className="px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                        >
                                            Total refund
                                        </th>
                                        :
                                        <th
                                            scope="col"
                                            className="px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                        >
                                            Amount to pay
                                        </th>
                                        }
                                    {/* <th
                                        scope="col"
                                        className="px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                    >
                                        Payment
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-2 md:px-4 py-3 text-[11px] md:text-xs font-medium tracking-wider text-left text-gray-500 uppercase max-w-[200px]"
                                    >
                                        Document
                                    </th>*/}

                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                               {/* {jobPaymentData.job_payments.map((item) => (*/}
                               {jobPaymentData.job_payments[0] &&
                                        <tr>
                                            <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                                <span
                                                    className='text-[13px] text-[#4c657a] '>{jobPaymentData.job_payments[0].updated_at_converted_text}</span>
                                            </td>
                                            {/*<td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                            <span
                                                className='text-[14px] block font-[500] '>{item.amount_paid
                                                ? new Intl.NumberFormat('en-US', {
                                                    style: 'currency',
                                                    currency: 'SAR'
                                                }).format(item.amount_paid)
                                                : "-"}</span>
                                            </td>*/}
                                            {/*<td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                            <span
                                                className='text-[14px] block font-[500] '>{item.partial_amount
                                                ? new Intl.NumberFormat('en-US', {
                                                    style: 'currency',
                                                    currency: 'SAR'
                                                }).format(item.partial_amount)
                                                : "-"}</span>
                                            </td>*/}
                                            <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500 max-w-[200px]">
                                                                    <span className="text-[14px] block font-[500]">
                                                                        { jobPaymentData.job_payments[0].balance_refund == 1 || jobPaymentData.current_quotation_total_remaining_amount < 0
                                                                                ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'SAR' })
                                                                                    .format(jobPaymentData.job_payments[0].amount_paid_already)
                                                                            :  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'SAR' })
                                                                                .format(jobPaymentData.job_payments[0].amount_paid_already)
                                                                        }
                                                                    </span>
                                            </td>

                                            <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">

                                                < span className = "text-[14px] block font-[500]" >
                                                { jobPaymentData.current_quotation_total_remaining_amount != 0
                                                        ? new Intl.NumberFormat('en-US', {
                                                            style: 'currency',
                                                            currency: 'SAR'
                                                        })
                                                            .format(Math.abs(jobPaymentData.current_quotation_total_remaining_amount))

                                                    : jobPaymentData.job_payments?.[0]?.partial_remaining_amount
                                                        ? new Intl.NumberFormat('en-US', {
                                                            style: 'currency',
                                                            currency: 'SAR'
                                                        })
                                                            .format(jobPaymentData.job_payments[0].partial_remaining_amount)
                                                        : "-"
                                            }
                                                </span>
                                            </td>
                                            {/* <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                            <span
                                                className='text-[14px] block font-[500] '>{item.payment_status
                                                ? item.payment_status
                                                : "-"}</span>
                                            </td>*/}
                                            {/* <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                                {item.payment_mode === 'QUOTATION_ACCEPT' ? (
                                                    <span
                                                        className='text-[13px] text-[#4c657a] bg-[#cb5c00] text-[12px] font-medium px-3 pt-[4px] pb-[5px] text-[#fff] rounded-[4px]'>Unpaid</span>
                                                ) : (
                                                    <span
                                                        className='text-[13px] text-[#4c657a]'>{item.payment_mode}</span>
                                                )}
                                            </td>
                                            <td className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px]">
                                                {item.payment_mode !== 'CREDIT' && item.payment_mode !== 'QUOTATION_ACCEPT' && (
                                                    <>
                                                        {item.file_type === 'pdf' ? (
                                                            <AiOutlineFilePdf
                                                                onClick={() => downloadPDF(item.file_path)}
                                                                className="cursor-pointer text-[18px] ml-3 relative top-[-1px] text-[#9fc54c]"
                                                            />
                                                        ) : (
                                                            <BsImage
                                                                onClick={() => Refunded(item.file_path)}
                                                                className="cursor-pointer text-[18px] ml-3 relative top-[-1px] text-[#9fc54c]"
                                                            />
                                                        )}
                                                    </>
                                                )}
                                            </td>*/}
                                        </tr>
                               }
                               {/* ))}*/}
                                {jobPaymentData.job_payments && jobPaymentData.job_payments.length === 1 && jobPaymentData.job_payments[0].payment_mode === 'ALREADY_PAID' && jobPaymentData.job_payments[0].payment_verified === 1 && (
                                    <tr key={0}>
                                        <td colSpan="4" className="text-center px-4 py-4 text-gray-500">No record
                                            found
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        )}
                    </div>
            <RefundedReciept isOpen={isRefundedModalOpen} onClose={closeRefundedModal} file={image}/>
        </div>
    </div>

  )
}

export default PaymentInformation;
