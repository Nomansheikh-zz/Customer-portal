import React, { useState, useEffect, useRef } from 'react';
import IconsSet from '../../icons/icon';
import axios from "axios";
import { FiChevronDown } from "react-icons/fi";


function CustomDropdown({btnTitle,data,axInvoices,isServices,...props}) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };
    const [isLoading, setIsLoading] = useState(false);
    const downloadAxInvoice = async (e, fileName) => {
        e.preventDefault(); // Prevent default anchor behavior
        setIsLoading(true); // Start loading
        try {
            const response = await axios.get(`/download-ax-invoice/${fileName}`, {
                responseType: 'blob', // Important for binary data
            });

            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            window.open(url, '_blank'); // Open in a new tab
        } catch (error) {
            console.error('Error viewing invoice:', error);
        }
    };
    const downloadFiles = () => {
        const checkboxes = document.querySelectorAll("#dropdownContent input[type='checkbox']");
        checkboxes.forEach((checkbox, index) => {
            if (checkbox.checked) {
                console.log(`Downloading file ${index + 1}`);
                // Add actual download logic here
            }
        });
    };

    const handleClickOutside = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
            setIsDropdownOpen(false);
        }
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="relative  md:inline-block text-left" ref={dropdownRef}>
            <button onClick={toggleDropdown} className="md:w-[auto] w-[100%] px-4 py-2 bg-blue-500 hover:bg-[#2e6bcd] transition text-white rounded leading-[1.2] flex items-center justify-between">
                {
                    btnTitle ? 'Download Documents' : 'Download Multiple Invoice'
                }
                <FiChevronDown className='ml-2 text-[20px] relative top-[1px]' />
            </button>
            {isDropdownOpen && (
                <div id="dropdownContent" className="absolute mt-2 md:w-64 w-full bg-white border rounded shadow-lg z-10 right-[0] overflow-y-auto max-h-[360px]">
                                <div className="dropdown-header py-[4px] px-[8px] border border-l-0 border-r-0 bg-gray-50">
                                    <h5 className='text-[16px]  font-[600] text-left'>Documents</h5>
                                </div>
                                <ul className='py-1 h-30 overflow-y-auto v-scrollbar-custom'>
                                    <li className='px-4 hover:bg-[#ebedef] transition flex justify-between items-center cursor-pointer py-[8px]'>
                                        {data.quotationPDF ? (
                                            <a href={data.quotationPDF} download className='flex flex-[1] justify-between items-center'>
                                                <span className='text-[14px]'>Quotation</span>
                                                <IconsSet.DownloadICon/>
                                            </a>
                                        ) : (
                                            <a href='javascript:void(0);' className='flex flex-[1] justify-between items-center'>
                                                <span className='text-[14px]'>Quotation</span>
                                                <span className='text-[14px]'>(Not available yet)</span>
                                            </a>
                                        )}
                                    </li>
                                    <li className='px-4 hover:bg-[#ebedef] transition flex justify-between items-center cursor-pointer border-t-[1px] py-[8px]'>
                                        {data.serviceReportPDF ? (
                                            <a href={data.serviceReportPDF} download className='flex flex-[1] justify-between items-center'>
                                                <span className='text-[14px]'>Job Report </span>
                                                <IconsSet.DownloadICon/>
                                            </a>
                                        ) : (
                                            <a href='javascript:void(0);' className='flex flex-[1] justify-between items-center'>
                                                <span className='text-[14px]'>Job Report</span>
                                                <span className='text-[14px]'>(Not available yet)</span>
                                            </a>
                                        )}
                                    </li>
                                    {axInvoices.length ==  0 && (
                                        data.invoicePDF ? (
                                            <li className='px-4 hover:bg-[#ebedef] transition flex justify-between items-center cursor-pointer border-t-[1px] py-[8px]'>
                                                <a href={data.invoicePDF} download className='flex flex-[1] justify-between items-center'>
                                                    <span className='text-[14px]'>Invoice</span>
                                                    <IconsSet.DownloadICon/>
                                                </a>
                                            </li>
                                        ) : (
                                            <li className='px-4 hover:bg-[#ebedef] transition flex justify-between items-center cursor-pointer border-t-[1px] py-[8px]'>
                                                <a href='javascript:void(0);' className='flex flex-[1] justify-between items-center'>
                                                    <span className='text-[14px]'>Invoice</span>
                                                    <span className='text-[14px]'>(Not available yet)</span>
                                                </a>
                                            </li>
                                        )
                                    )}
                                </ul>
                            {axInvoices.length > 0 && (
                                <div>
                                    <div className=" dropdown-header py-[4px] px-[8px] border-b-[1px] bg-gray-50">
                                        <h5 className='text-[16px]  font-[600] text-left'>Invoice</h5>
                                    </div>
                                    <ul className='py-1 h-30 overflow-y-auto v-scrollbar-custom'>
                                        {axInvoices.map((item, index) => (
                                            <li
                                                className={`${
                                                    index > 0
                                                        ? 'flex justify-between items-center cursor-pointer border-t-[1px] py-[8px] px-4 hover:bg-[#ebedef] transition'
                                                        : 'flex justify-between items-center cursor-pointer py-[8px] px-4 hover:bg-[#ebedef] transition'
                                                }`}
                                            >
                                            <a href='#' download className='flex flex-[1] justify-between items-center'  onClick={(e) => downloadAxInvoice(e, item.ax_sales_order_invoice)}  disabled={isLoading}>
                                                <span className='text-[14px]'>{item.ax_sales_order_invoice}</span>
                                                <IconsSet.DownloadICon/>
                                            </a>
                                        </li>
                                        ))}
                                    </ul>
                                    </div>
                                    )}
                </div>
            )}
        </div>
    );
}

export default CustomDropdown;
