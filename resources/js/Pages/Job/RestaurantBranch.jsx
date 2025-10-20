import {Head, router, usePage} from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from "@/Components/PrimaryButton";
import FilterSelect from "@/Components/FilterSelect";
import React, {useState,useEffect, useRef } from 'react';
import AddEditRestaurantModal from "@/Pages/Job/components/AddEditRestaurantModal";
import { FaEdit } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";
import AddBranchListing from "@/Pages/Job/components/AddBranchListing";
import AddEditBranchModal from "@/Pages/Job/components/AddEditBranchModal";
import axios from "axios";
import { BsShop } from "react-icons/bs";
import GoogleMapModal from "@/Components/GoogleMapModal";
import { MdClear} from "react-icons/md";
import { FiSearch } from "react-icons/fi";
import {usePermissions} from "@/Contexts/PermissionsProvider";



export default  function RestaurantBranch(props) {

    const [isAddEditRestaurantModalOpen, setIsAddEditRestaurantModalOpen] = useState(false);
    const [isAddEditBranchModalOpen, setIsAddEditBranchModalOpen] = useState(false);
    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurant, setSelectedRestaurant] = useState({});
    const [selectedBranch, setSelectedBranch] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
    const [loading, setLoading] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const {resetPermissions, setPermissions} = usePermissions();
    const [allPermissions, setAllPermissions] = useState(false);
    useEffect(() => {
        const { permissions = [], is_all_permission } = props.auth.permission_checks || {};
        const roleTitle = props.auth.user?.role?.title;
        const hasAllPermissions = is_all_permission || roleTitle === 'Customer';
        setPermissions(permissions);
        setAllPermissions(hasAllPermissions);
    }, [props.auth.user]);
    const closeRestaurantModal = () => {
        setSelectedRestaurant({})
        setIsAddEditRestaurantModalOpen(false)
    };
    const openRestaurantModal = (item) => {
        if(item){
            setSelectedRestaurant(item)
        }
        setIsAddEditRestaurantModalOpen(true);
    };
    const openBranchModal = (item) => {
        setSelectedRestaurantId("");
        if(item){
            setSelectedRestaurantId(item.encoded_id)
        }
        setIsAddEditBranchModalOpen(true);

    };
    const closeBranchModal = () => {
        setSelectedRestaurant("")
        setIsAddEditBranchModalOpen(false)
    };
    const fetchRestaurant = (page, filters = {}, setLoadingFromProps = null) => {
        let filtersParams = createUrlString(filters, page);
        if (setLoadingFromProps) {
            setLoadingFromProps(true);
        } else {
            setLoading(true);
        }
        axios.get(`/api/restaurants/${filtersParams}`)
            .then(response => {
                setRestaurants(response.data.data.data); // Set the invoices for the current page
                setCurrentPage(response.data.data.current_page); // Update currentPage state
                setLastPage(response.data.data.last_page); // Update lastPage state
                if (setLoadingFromProps) {
                    setLoadingFromProps(false);
                } else {
                    setLoading(false);
                }
            })
            .catch(error => {
                console.error('Error fetching restaurant:', error);
                if (setLoadingFromProps) {
                    setLoadingFromProps(false);
                } else {
                    setLoading(false);
                }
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
        fetchRestaurant(currentPage,"");
    }
    useEffect(() => {
        fetchRestaurant(currentPage);
    }, [currentPage]);
    return(
        <AuthenticatedLayout
            auth={props.auth}
            header={""}
            pageTitle="Restaurants & Branches"
            AddRestaurantButton={true}
            openRestaurantModal={openRestaurantModal}
            className="textreduce"

        >
            <Head title="RESTAURANTS & BRANCHES" />
            <div className="py-5 md:px-0 px-3">
                <div className="xl:container mx-auto  lg:px-5 space-y-6">
                    <div className='flex md:flex xl:flex flex-wrap justify-between items-start mb-5 bg-[#f7ffeb] border-[1px] rounded-md border-[#cee3af] py-3 px-[10px] md:px-[16px] wrp-filter'>
                        <div className={`search-box flex-[auto] flex bg-[#fff] h-[40px] justify-between jus rounded-[4px] border border-[#cbcfd6] focus:border-blue-500 px-[13px] items-center flex-wrap `}>
                            <input
                            type="text"
                            className="flex-1 f-shadow-none text-[14px] pl-[0] pr-[5px] pt-[0] pb-[0] w-full border-0 rounded-md focus:shadow-[none] focus:shadow-[transparent] focus:shadow-[0_0_0_0_rgba(0,0,0,0.0)]"
                            placeholder='Search By Restaurant'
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
                        <span className="min-h-[30px] flex items-center px-[15px] pt-[8px] pb-[9px] text-[14px] ml-[10px] font-[500] cursor-pointer rounded-[4px] bg-[#95c630] hover:bg-[#8baf3d] text-[#fff] border-none transition-all" onClick={(e) => fetchRestaurant(1,searchValue)} >Search</span>
                    </div>
                    <div className="flex justify-center bg-gray-100 !mt-0">
                        <div className="w-full relative bg-white rounded-md min-h-[400px]">
                            {loading ? (
                                <tr>
                                    <td colSpan="10" className="px-4 py-3 text-sm text-center ">
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="spinner"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : !loading  && restaurants && restaurants.length === 0 ? (
                                <div className='text-center flex min-h-[400px]  flex-col justify-center items-center '>
                                    <p className='font-semibold'>No Records Here </p>
                                    {allPermissions &&
                                        <span onClick={openRestaurantModal}
                                              className='mt-2 bg-[#89be31] hover:bg-[#8baf3d] text-[#fff]  font-semibold rounded-md cursor-pointer py-3 px-4 w-[200px]'>
                                         Add Restaurant
                                        </span>
                                    }

                                </div>
                            ) : !loading && restaurants && restaurants.length > 0 ? (
                                <div className="px-[10px] md:px-[20px] py-[20px]">
                                {restaurants.map((item) => (
                                        <div key={item.id} className="p-4 md:p-6 mb-4 border-[1px] border-[#ddd] border-solid rounded-xl shadow-md">
                                            <div className="flex flex-wrap justify-between items-center mb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-[55px] h-[55px] rounded-full bg-gray-200 text-gray-500">
                                                        {item.image_url ? (
                                                            <img className="w-[55px] h-[55px] rounded-full object-cover" src={item.image_url} alt={item.title} />
                                                        ) : (
                                                            <span className="w-[55px] h-[55px] flex items-center justify-center text-gray-500 text-[10px] font-bold leading-[12px] text-center">
                                                                <BsShop className='text-[25px]'/>
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h3 className="text-lg font-semibold">{item.title}</h3>
                                                </div>
                                                <div className="flex gap-3 mt-3 md:mt-0 ">
                                                    {allPermissions &&
                                                    <>
                                                    <button onClick={() => openRestaurantModal(item)} className="flex items-center bg-blue-100 text-blue-500 hover:bg-blue-200 px-4 pt-[9px] pb-[7px] rounded-md text-sm font-medium">
                                                        <FaEdit className='text-[16px] relative top-[-1px] mr-1' />Edit Restaurant
                                                    </button>
                                                    <button onClick={() => openBranchModal(item)} className="bg-[#89be31] hover:bg-[#8baf3d] text-white px-4 pt-[8px] pb-[8px] rounded-md text-sm font-medium">
                                                        Add Branch
                                                    </button>
                                                    </>
                                                }
                                                </div>
                                            </div>
                                            {item.branches.data && item.branches.data.length > 0 && (
                                                <AddBranchListing branches={item.branches.data} fetchRestaurant={fetchRestaurant} allPermissions={allPermissions}/>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>
            <AddEditRestaurantModal isOpen={isAddEditRestaurantModalOpen} onClose={closeRestaurantModal} restaurant={selectedRestaurant} fetchRestaurant={fetchRestaurant}/>
            <AddEditBranchModal isOpen={isAddEditBranchModalOpen} onClose={closeBranchModal} restaurant_id={selectedRestaurantId} fetchRestaurant={fetchRestaurant}/>
            <GoogleMapModal isOpen={false}></GoogleMapModal>
        </AuthenticatedLayout>
    );
}
