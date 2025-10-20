import { Head, Link } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Import Axios
import Pagination from '@/Components/Pagination';
import IconsSet from '../../../icons/icon';
import FilterTop from "@/Components/FilterTop";
import moment from 'moment';

export default function List({ auth }) {
    const [invoices, setInvoices] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [open, setOpen] = useState(false);
    const [currentInvoiceNo, setCurrentInvoiceNo] = useState(null);
    const [filters, setFilters] = useState({});
    const [loading, setLoading] = useState(false);
    const searchText = `Search by job number, branch name, sales order, invoice reference`;
    useEffect(() => {
        fetchInvoices(currentPage, filters);
    }, [currentPage]); // Fetch invoices whenever currentPage changes

    const fetchInvoices = (page, filters = {}) => {
        let filtersParams = createUrlString(filters, page);
        axios.get(`/api/invoice/list${filtersParams}`)
            .then(response => {
                setInvoices(response.data.data.data); // Set the invoices for the current page
                setCurrentPage(response.data.data.current_page); // Update currentPage state
                setLastPage(response.data.data.last_page); // Update lastPage state
            })
            .catch(error => {
                console.error('Error fetching invoices:', error);
            });
    };

    // Handle search action
    const handleSearch = (filtersParams) => {
        setFilters(filtersParams);
        fetchInvoices(1, filtersParams);
    };

    // Handle reset action
    const handleReset = () => {
        setFilters({});
        fetchInvoices(1, {});
    };

    const createUrlString = (filtersParams, page = 1) => {
        const { search, invoice_customer_status, dateRange } = filtersParams;
        const params = new URLSearchParams();
        params.append('page', page);
        if (search) {
            params.append('search', search);
        }
        if (dateRange?.startDate) {
            params.append('start_date', formatDate(dateRange.startDate));
        }
        if (dateRange?.endDate) {
            params.append('end_date', formatDate(dateRange.endDate));
        }

        return params.toString() ? `?${params.toString()}` : '';
    };

    const formatDate = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed, so add 1
        const day = String(d.getDate()).padStart(2, '0'); // Ensure day is two digits
        return `${year}-${month}-${day}`;
    };

    const handlePageChange = (page) => {
        setCurrentPage(page); // Update currentPage state to trigger useEffect
    };

    const renderPageNumbers = () => {
        const pageNumbers = [];
        for (let i = 1; i <= lastPage; i++) {
            pageNumbers.push(
                <button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`mx-1 px-3 py-1 rounded-md ${currentPage === i ? 'bg-gray-300' : 'bg-gray-200 hover:bg-gray-300'}`}
                >
                    {i}
                </button>
            );
        }
        return pageNumbers;
    };

    const handleOpen = (invoiceNo) => {
        setOpen(prevOpen => (prevOpen && currentInvoiceNo === invoiceNo) ? false : true);
        setCurrentInvoiceNo(invoiceNo);
    };

    const DateDisplay = ({ date }) => {
        const formattedDate = new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });

        return formattedDate;
    };

    const downloadAxInvoice = async (e, fileName) => {
        e.preventDefault(); // Prevent default anchor behavior
        setLoading(true); // Start loading
        try {
            const response = await axios.get(`/download-ax-invoice/${fileName}`, {
                responseType: 'blob', // Important for binary data
            });

            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            setLoading(false);
            window.open(url, '_blank'); // Open in a new tab
        } catch (error) {
            setLoading(false);
            console.error('Error viewing invoice:', error);
        }
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            header={""}
            pageTitle="Invoice"
            showButton={false}
            showFilterButton={true}
        >
            <Head title="Invoice" />
            {loading && (
                <div className="fixed top-0 left-0 w-full h-full bg-opacity-75 bg-gray-800 flex items-center justify-center z-50">
                    <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-100"></div>
                </div>
            )}
            <div className="py-7">
                <div className="xl:container mx-auto sm:px-6 lg:px-8 space-y-6">
                    <div className="">
                        {/* <div className="flex invoices-center flex-row justify-between mb-4">
                            <h2 className="text-[20px] font-bold">Invoice Listing</h2>
                            <PrimaryButton onClick={() => { window.location.href = "/invoices/create"; }} className="ml-0">Add Invoice</PrimaryButton>
                        </div> */}
                        <FilterTop onSearch={handleSearch} onSearchTitle={searchText} onSearchPlaceholder={searchText} onReset={handleReset} setFilters={setFilters} wrapperClass="lg:!flex-[auto] !md:mb-0 mt-[10px] lg:mt-0" CustomMbNone="md:mb-0 lg:mb-0 !flex" orderdatepicker="!order-1 !mt-0" ordersearch="!order-2" ShowFilterButton="hidden" />
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 min-h-[170px]">
                                <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-3 py-3 text-left text-sm font-semibold tracking-wider w-[120px]">Job Number</th>
                                    <th className="px-3 py-3 text-left text-sm font-semibold tracking-wider">Branch Name</th>
                                    <th className="px-3 py-3 text-left text-sm font-semibold tracking-wider">Sales Order</th>
                                    <th className="px-3 py-3 text-left text-sm font-semibold tracking-wider">Invoice</th>
                                    <th className="px-3 py-3 text-left text-sm font-semibold tracking-wider">Date</th>
                                    <th className="px-3 py-3 text-left text-sm font-semibold tracking-wider">Action</th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {invoices && invoices.length > 0 ?
                                    (invoices.map(invoice => (
                                    <tr className="relative">
                                        <td className="px-3 py-3  text-[13px]">{invoice.job_number}</td>
                                        <td className="px-3 py-3  text-[13px] w-[250px]">{invoice.branch_name}</td>
                                        <td className="px-3 py-3  text-[13px] w-[250px]">{invoice.ax_sales_order}</td>
                                        <td className="px-3 py-3  text-[13px]">{invoice.ax_sales_order_invoice}</td>
                                        <td className="px-3 py-3 whitespace-nowrap  text-[13px]">{moment(invoice.invoice_date).format("MMMM DD, YYYY h:mmA")}</td>
                                        <td className="px-3 py-3 w-[50px] align-middle text-[13px] cursor-pointer"
                                            title="Download Invoice">
                                            <a href='#' download className='flex flex-[1] justify-between items-center'  onClick={(e) => downloadAxInvoice(e, invoice.ax_sales_order_invoice)}  disabled={loading}>
                                            <span className="flex items-center justify-center">
                                            <IconsSet.DownloadICon />
                                            </span>
                                            </a>
                                        </td>
                                    </tr>
                                    ))
                                    ) : (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-3 text-sm text-center">No record found.</td>
                                    </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-end mt-0">
                            <Pagination currentPage={currentPage} lastPage={lastPage} onPageChange={handlePageChange} />
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
