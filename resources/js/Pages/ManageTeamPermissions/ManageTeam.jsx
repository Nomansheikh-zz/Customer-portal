import {Head, router, usePage} from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import React, {useState,useEffect, useRef } from 'react';
import {FaEdit, FaRegEdit} from "react-icons/fa";
import { FiUser } from "react-icons/fi";
import axios from "axios";
import {BsShop} from "react-icons/bs";
import AddBranchListing from "@/Pages/Job/components/AddBranchListing";
import Pagination from "@/Components/Pagination";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { RiDeleteBinLine } from "react-icons/ri";
import { MdClear} from "react-icons/md";
import { FiSearch } from "react-icons/fi";
import InputError from "@/Components/InputError";
import {Inertia} from "@inertiajs/inertia";

export default  function ManageTeam(props) {
    const { spherey_api_url } = usePage().props;
    const [isAddEditRestaurantModalOpen, setIsAddEditRestaurantModalOpen] = useState(false);
    const [isAddEditBranchModalOpen, setIsAddEditBranchModalOpen] = useState(false);
    const [members, setMembers] = useState([]);
    const [selectedRestaurant, setSelectedRestaurant] = useState({});
    const [selectedBranch, setSelectedBranch] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
    const [loading, setLoading] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [totalMember, setTotalMember] = useState("");
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [deleteError, setDeleteError] = useState(null);
    const [deleteSuccess, setDeleteSuccess] = useState(null);
    const fetchMembers = (page, filters = {}) => {
        let filtersParams = createUrlString(filters, page);
            setLoading(true);
        axios.get(`/api/customer-members/${filtersParams}`)
            .then(response => {
                setMembers(response.data.data.data); // Set the invoices for the current page
                setCurrentPage(response.data.data.current_page); // Update currentPage state
                setLastPage(response.data.data.last_page); // Update lastPage state
                setTotalMember(response.data.data.total); // Update lastPage state
                 setLoading(false);

            })
            .catch(error => {
                setLoading(false);

            });
    };
    const createUrlString = (filtersParams, page = 1) => {
        //const { search, invoice_customer_status, dateRange } = filtersParams;
        const params = new URLSearchParams();
        params.append('page', page);
        if (searchValue && filtersParams) {
            params.append('search', searchValue);
        }
        /*if (dateRange?.startDate) {
            params.append('start_date', formatDate(dateRange.startDate));
        }
        if (dateRange?.endDate) {
            params.append('end_date', formatDate(dateRange.endDate));
        }*/

        return params.toString() ? `?${params.toString()}` : '';
    };
    const clearSearch= () =>{
        setSearchValue("");
        fetchMembers(currentPage,"");
    }
    const handlePageChange = (page) => {
        setCurrentPage(page); // Update currentPage state to trigger useEffect
    };
    useEffect(() => {
        fetchMembers(currentPage);
        if(props?.flash?.success){
            setSuccessMessage(props.flash.success);
            setTimeout(() => {
                setSuccess(null);
            }, 3000);
        }

        if(props?.flash?.error){
            setErrorMessage(props.flash.error);
            setTimeout(() => {
                setError(null);
            }, 3000);
        }
    }, [currentPage]);
    const setSuccessMessage = (successMessage) => {
        setSuccess(successMessage);

        setTimeout(() => {
            setSuccess(null);
        }, 3000);
    }
    const setErrorMessage = (errorMessage) => {
        setError(errorMessage);

        setTimeout(() => {
            setError(null);
        }, 3000);
    }

      // Toggle Active/Deactivated state per row
    const toggleStatus = async (id,status) => {
        var statusValue = status === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE'
        setMembers(members.map(member =>
            member.encoded_id === id ? { ...member, status: statusValue } : member
        ));
        const params = {
            access_token: props.access_token,
            id: id,
            status: statusValue,
        };
        await axios.put(
            `${spherey_api_url}customer-portal-web/customer-member/status/update`,
            params
            ).then((response) => {
            })
            .catch(error => {
            });
    };


    const statusColor = {
        "DEACTIVATED": "#b91c1c",
        "ACTIVE": "#28a745",
    }


    const [openDropdowns, setOpenDropdowns] = useState({});

    // Function to toggle dropdown
    const toggleDropdown = (id) => {
        setOpenDropdowns((prev) => ({
            ...Object.fromEntries(Object.keys(prev).map(key => [key, false])), // Close all other dropdowns
            [id]: !prev[id], // Toggle the clicked one
        }));
    };

    // Function to handle actions and close dropdown
    const handleAction = (id, action) => {
        console.log(`Performing ${action} action on item ${id}`);
        setOpenDropdowns({}); // Close the dropdown
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest(".dropdown-container")) {
                setOpenDropdowns({});
            }
        };

        document.addEventListener("click", handleClickOutside);
        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, []);


    const [deleteMemberModal, setDeleteMemberModal] = useState(null);
    const [deleteLoader, setDeleteLoader] = useState(false);
    const [disableYes, setDisableYes] = useState(false);
    const [disableNo, setDisableNo] = useState(false);

    const openDeleteModal = (memberId) => {
        setDeleteMemberModal(memberId);
    };

    const closeDeleteModal = () => {
        setDeleteMemberModal(null);
        setDisableYes(false);
        setDisableNo(false);
    };

    const confirmDeleteMember = async () => {
        setDeleteLoader(true);
        setDisableNo(true);
        const params = {
            access_token: props.access_token,
            id: deleteMemberModal,
        };
        await axios.delete(
            `${spherey_api_url}customer-portal-web/customer-member/remove`,
            {params}
        ).then((response) => {
            setDeleteSuccess(response?.data?.response?.messages[0]);
            setTimeout(() => {
                setDeleteLoader(false);
                setDeleteSuccess(null)
                closeDeleteModal();
                fetchMembers();
            }, 3000);

        })
        .catch(error => {
            setDeleteError(error?.response?.data?.error?.messages[0]);
            setTimeout(() => {
                setDeleteLoader(false);
                setDeleteError(null)
                closeDeleteModal();
            }, 3000);
        });

    };
    const handleSearch = () => {
        fetchMembers(1, { search: searchValue });
    };
    const handleEdit = (id) => {
            Inertia.visit(route('manageteampermissions.editpermission', {user_id: id}));
    };
    return(
        <AuthenticatedLayout
            auth={props.auth}
            header={""}
            pageTitle="Manage Team"
            AddMember={true}
        >
            <Head title="Manage Team" />
            <div className="py-5 md:px-0 px-3">
                <div className="xl:container mx-auto  lg:px-5 space-y-6">
                    {error && (
                        <InputError className='bg-red-600 px-[15px] py-[10px] text-white' message={error}></InputError>
                    )}

                    {success && (
                        <InputError className='bg-green-600 px-[15px] py-[10px] text-white' message={success}></InputError>
                    )}
                    <div className='flex md:flex xl:flex flex-wrap justify-between items-start mb-5 bg-[#f7ffeb] border-[1px] rounded-md border-[#cee3af] py-3 px-[10px] md:px-[16px] wrp-filter'>
                        <div className={`search-box flex-[auto] flex bg-[#fff] h-[40px] justify-between jus rounded-[4px] border border-[#cbcfd6] focus:border-blue-500 px-[13px] items-center flex-wrap `}>
                            <input
                            type="text"
                            className="flex-1 f-shadow-none text-[14px] pl-[0] pr-[5px] pt-[0] pb-[0] w-full border-0 rounded-md focus:shadow-[none] focus:shadow-[transparent] focus:shadow-[0_0_0_0_rgba(0,0,0,0.0)]"
                            placeholder='Search By Name, Email Or Phone Number '
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            />

                            {searchValue ? (

                                <button
                                    type="button"
                                    className=""
                                    onClick={() => {
                                       clearSearch()
                                    }}
                                >
                                    <MdClear className="text-[#cbcfd6] text-[20px]"/> {/* Unicode for the X icon */}
                                </button>
                            ) : (

                                <button type="button" className="">
                                    <FiSearch className="text-[#cbcfd6] text-[18px]"/>
                                </button>
                             )}

                        </div>
                        <span className="min-h-[30px] flex items-center px-[15px] pt-[8px] pb-[9px] text-[14px] ml-[10px] font-[500] cursor-pointer rounded-[4px] bg-[#95c630] hover:bg-[#8baf3d] text-[#fff] border-none transition-all" onClick={handleSearch}>Search</span>
                    </div>


                    <div className="overflow-x-auto relative">
                        <div className="">
                            <table className="min-w-full divide-y divide-gray-200 dropdowncustom">
                                <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-2 py-3 text-left text-sm font-semibold ">Name</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold ">Phone</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold ">Email</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold ">Status</th>
                                    <th className="px-2 py-3 text-left text-sm font-semibold text-center">Action</th>
                                </tr>
                                </thead>

                                <tbody className="bg-white divide-y divide-gray-200">

                                {loading ? (
                                    <tr>
                                        <td colSpan="10" className="px-4 py-3 text-sm text-center ">
                                            <div
                                                className="className='text-center flex min-h-[400px] flex-col justify-center items-center bg-white">
                                                <div className="spinner"></div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : !loading && members && members.length === 0 ? (
                                    <tr key={0}>
                                        <td colSpan="5">
                                            <div className="className='text-center flex min-h-[400px] flex-col justify-center items-center bg-white">
                                                <p className='font-semibold text-[18px]'>No Member Found </p>
                                                <button onClick={() => window.location.href = "/manage-permission"}
                                                        className="text-center mt-[10px] justify-center text-[18px] bg-[#89be31] hover:bg-[#8baf3d] text-white min-w-[200px] px-4 py-2 rounded-md flex items-center">
                                                    + Member
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    ) : !loading && members && members.length > 0 ? (
                                     members.map((item) => (
                                            <tr key={item.id}>
                                                <td className="px-2 py-3 text-[13px] ">
                                                    <div
                                                        className="flex items-center w-[170px] md:w-auto"
                                                    >
                                                        <div
                                                            className="w-[40px] h-[40px] md:w-[45px] md:h-[45px] flex-[0_0_40px]  md:flex-[0_0_45px] bg-gray-300 flex items-center justify-center rounded-full mr-3 md:mr-4">
                                                            {item.profile_pic_url ? (
                                                                <FiUser className=' text-[#808080] text-[22px] md:text-[24px]'/>
                                                                // <img className="w-[38px] h-[38px] rounded-full object-cover" src={item.profile_pic_url}  />
                                                            ) : (
                                                                <FiUser className=' text-[#808080] text-[22px] md:text-[24px]'/>
                                                            )}

                                                        </div>
                                                        <h3 className="font-semibold capitalize text-[14px]">{item.first_name} {item.last_name}</h3>
                                                    </div>

                                                </td>
                                                <td className="px-2 py-3 text-[13px] ">
                                                    {item.phone_number || "-"}

                                                </td>
                                                <td className="px-2 py-3 text-[13px] ">
                                                    {item.email || "-"}

                                                </td>
                                                <td className="px-2 py-3 text-[13px] ">

                                                    <div className='flex items-center flex-wrap w-[160px] justify-center'>
                                                        <span
                                                            className="bg-green-500 text-white  text-xs px-2 py-[4px] text-ca rounded"
                                                            style={{background: statusColor[item.status]}}>
                                                            {item.status || "-"}
                                                        </span>
                                                        <button
                                                            onClick={() => toggleStatus(item.encoded_id, item.status)}
                                                            className={`w-12 h-[22px] flex items-center bg-gray-300 rounded-full p-1 transition duration-300 ml-2 ${
                                                                item.status === 'ACTIVE' ? "bg-green-500" : "bg-gray-400"
                                                            }`}
                                                        >
                                                            <div
                                                                className={`w-[18px] h-[18px] bg-white rounded-full  transform transition duration-300 ${
                                                                    item.status === 'DEACTIVATED' ? "translate-x-6" : "translate-x-0"
                                                                }`}
                                                            />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="px-2 py-3 text-[13px] text-center">
                                                    <div className="relative inline-block text-left dropdown-container">
                                                        <button
                                                          type="button"
                                                          onClick={() => toggleDropdown(item.id)}
                                                          className="inline-flex w-full justify-center rounded-[4px] bg-white px-1 py-[7px] text-sm font-semibold text-gray-900 shadow-xs ring-1 ring-gray-300 hover:bg-gray-50"
                                                          aria-expanded={openDropdowns[item.id] || false}
                                                          aria-haspopup="true"
                                                        >
                                                            <HiOutlineDotsVertical className='text-[18px]'/>
                                                        </button>
                                                        {openDropdowns[item.id] && (
                                                            <div className="absolute dropdown-last right-0 z-10 mt-2 w-[150px] origin-top-right divide-y divide-gray-100 rounded-md bg-white shadow-lg ring-1 ring-black/5">
                                                                <div className="py-1">
                                                                    <button  onClick={() => handleEdit(item.encoded_id)} className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                                                        <FaRegEdit className="text-gray-600 text-[18px]" /> Edit
                                                                    </button>
                                                                </div>
                                                                <div className="py-1">
                                                                    <button   onClick={() => openDeleteModal(item.encoded_id)} className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                                                        <RiDeleteBinLine className="text-gray-600 text-[18px]"/> Delete
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))

                                ) : null}

                                </tbody>
                            </table>
                        </div>
                        {(members && members.length > 0) && (
                            <div className="flex justify-between mt-0 items-center px-2">
                                <div className="mt-4 text-[14px]">Total <strong>{totalMember}</strong> members found</div>
                                <Pagination currentPage={currentPage} lastPage={lastPage} onPageChange={handlePageChange} />
                            </div>
                        )}

                        {deleteMemberModal && (
                            <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[5px]">
                                <div className="bg-white rounded-lg shadow-lg  w-full max-w-[520px] max-h-full">
                                    <div className="flex justify-between items-center p-4 border-b">
                                        <h3 className="text-[14px] md:text-[16px] font-semibold">Delete Member</h3>
                                        <button
                                            onClick={closeDeleteModal}
                                            className={`text-gray-500 hover:text-gray-700 text-[26px] mt-[-20px] ${deleteLoader && 'pointer-events-none opacity-50'}`}
                                        >
                                            &times;
                                        </button>
                                    </div>
                                    <div className="p-4 text-[14px] md:text-[14px] lg:text-[16px]">
                                        {deleteError && (
                                            <InputError className='bg-red-600 px-[15px] py-[10px] text-white' message={deleteError}></InputError>
                                        )}

                                        {deleteSuccess && (
                                            <InputError className='bg-green-600 px-[15px] py-[10px] text-white' message={deleteSuccess}></InputError>
                                        )}
                                        Are you sure you want to delete this member?
                                    </div>
                                    <div className="flex justify-end p-4 border-t">
                                        <button
                                            onClick={() => {
                                                setDisableYes(true);
                                                setDisableNo(false);
                                                closeDeleteModal();
                                            }}
                                            className={`text-white font-medium rounded-lg text-sm px-5 pt-[8px] pb-[8px] focus:outline-none bg-[#959595] mr-3
                                            ${disableNo ? 'pointer-events-none opacity-50' : ''}`}
                                        >
                                            No
                                        </button>
                                        <button
                                            onClick={confirmDeleteMember}
                                            type="submit"
                                            className={`relative flex items-center justify-center w-[83px] focus:outline-none text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-5 pt-[7px] pb-[8px] dark:bg-red-600 dark:hover:bg-red-700
                                            ${disableYes ? 'pointer-events-none opacity-50' : ''}`}
                                        >
                                            {deleteLoader ? (
                                                <span className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                                            ) : 'Yes'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
        );
}
