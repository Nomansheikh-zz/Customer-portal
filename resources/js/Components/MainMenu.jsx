import react, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import Logout from '../../assets/icon-logout.png';
import spherysymbol from '../../assets/sphery-symbol.png';
import { LiaFileInvoiceDollarSolid } from "react-icons/lia";
import { MdOutlineDashboard } from "react-icons/md";
import { FiUser } from "react-icons/fi";
import { HiOutlineClipboardList } from "react-icons/hi";
import { MdOutlineLogout } from "react-icons/md";
import HasPermission from '@/Components/HasPermission';
import { usePermissions } from '@/Contexts/PermissionsProvider';
import { Inertia } from '@inertiajs/inertia';
import { IoIosList } from "react-icons/io";
import { BsShop } from "react-icons/bs";
import { AiOutlineTeam } from "react-icons/ai";


const MainMenu =({auth}) => {
    const {resetPermissions, setPermissions, setHasAllPermissions} = usePermissions();
    const [role, setRole] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseEnter = () => {
        setIsHovered(true);
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
    };

    const handleCloseMenu = () => {
        document.body.classList.remove("menu-open");
    };

    const handleLogout = () => {
        resetPermissions()
        Inertia.post(route('logout'));
    };

    // Auth Context Filling
    // Update permissions when initialPage changes
    useEffect(() => {
        const { permissions = [], is_all_permission } = auth.permission_checks || {};
        const roleTitle = auth.user?.role?.title;
        const hasAllPermissions = is_all_permission || roleTitle === 'Customer';
        setPermissions(permissions); // Dynamically update permissions
        setHasAllPermissions(hasAllPermissions);
        setRole(roleTitle);
    }, [auth.user]);
    // Auth Context Filling End

    return (
        <>
        <div className="overflow-hidden  transition-[0.3s] mx-auto fixed top-0 left-0 w-[50px] md:hover:w-[234px] bottom-0 bg-[#f8f8fa] border-r border-solid border-[#ececee] z-20 main-menu">
            <div className="pt-4 sm:-my-px sm:block">
                <button
                    type="button"
                    className="absolute right-[10px] top-[10px] md:hidden"
                    onClick={handleCloseMenu}
                >
                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg> {/* Unicode for the X icon */}
                </button>
                <div className='w-full text-[14px] py-[15px] text-[#6a6a72] flex items-center menu-item-nav'>
                    <img src={spherysymbol} alt="Logo" className='mr-[10px] rounded-full  h-[30px] ml-[14px] me-[9px]'/>
                    <p className='text-[12px] flex-wrap whitespace-nowrap w-[170px] overflow-hidden overflow-ellipsis'>
                        Welcome!
                        <span className='font-[900] text-[16px] block'>Customer Portal</span>
                    </p>
                </div>

                <Link  onClick={handleCloseMenu} className={`w-full text-[14px] px-[15px] py-[15px] flex items-center menu-item-nav whitespace-nowrap ${
                            route().current('index') ? 'active' : 'text-[#6a6a72] hover:text-[#6a6a72]'
                        }`} href={route('index')} active={route().current('index')}>
                    <MdOutlineDashboard className='text-[#808080]'/> Dashboard
                </Link>

                <HasPermission permissions={['view-jobs']}>
                    <Link onClick={handleCloseMenu} className={`w-full text-[14px] px-[15px] py-[15px] flex items-center menu-item-nav whitespace-nowrap ${
                                route().current('jobs.list') ? 'active' : 'text-[#6a6a72] hover:text-[#6a6a72]'
                            }`} href={route('jobs.list')}>
                        <HiOutlineClipboardList className='text-[#808080]'/> Jobs
                    </Link>
                </HasPermission>
                <HasPermission permissions={['view-equipments']}>
                    <Link  onClick={handleCloseMenu} className={`w-full text-[14px] px-[15px] py-[15px] flex items-center menu-item-nav whitespace-nowrap ${
                        route().current('restaurant-branches') ? 'active' : 'text-[#6a6a72] hover:text-[#6a6a72]'
                    }`} href={route('restaurant-branches')} active={route().current('index')}>
                        <BsShop className='text-[#808080] text-[16px] !h-[20px] !flex-[0_0_21px]'/> Restaurants
                    </Link>
                </HasPermission>
                {role === 'Customer' &&
                <Link  onClick={handleCloseMenu} className={`w-full text-[14px] px-[15px] py-[15px] flex items-center menu-item-nav whitespace-nowrap ${
                    route().current('manageteampermissions.manageteam') ? 'active' : 'text-[#6a6a72] hover:text-[#6a6a72]'
                }`} href={route('manageteampermissions.manageteam')} active={route().current('manageteampermissions.manageteam')}>
                    <AiOutlineTeam className='text-[#808080] '/> Member Management
                </Link>
                }
                {/* <Link className={`w-full text-[14px] px-[15px] py-[15px] flex items-center menu-item-nav whitespace-nowrap ${
                            route().current('invoice.list') ? 'active' : 'text-[#6a6a72] hover:text-[#6a6a72]'
                        }`} href={route('invoice.list')}>
                    <LiaFileInvoiceDollarSolid className='text-[#808080]'/> Invoices
                </Link> */}
                <div className='absolute text-[14px] bottom-[0] whitespace-nowrap  hover:text-[#6a6a72] w-full px-[9px] py-[15px] text-[#6a6a72] flex items-center menu-item-nav justify-between'>
                    <div className='flex items-center mr-2'>
                        <span className='mr-[8px] flex justify-center items-center w-[32px] h-[32px]'>
                            <FiUser className='non-fill !h-[24px] !flex-[0_0_21px] !mr-[0] text-[#808080]'/>
                        </span>
                        {auth && (
                            <>
                            <div className='flex-auto'>
                                <span title={`${auth.user.first_name} ${auth.user.last_name}`}  className='text-[13px] block text-left leading-[18px] text-[#6a6a72] mt-[2px] text-ellipsis overflow-hidden w-[230px] md:w-[145px]'>{auth.user.first_name} {auth.user.last_name}</span>
                            </div>
                            </>
                        )}
                    </div>
                    <Link onClick={handleLogout} className='text-[14px] flex justify-end  flex-[0_0_17px] whitespace-nowrap  hover:text-[#6a6a72] w-full text-[#6a6a72]  items-center menu-item-nav' as="button">
                        <div className="relative logout">
                            <MdOutlineLogout
                                src={Logout}
                                alt="Logout"
                                className='text-[22px] text-[#808080]'
                            />
                            <div className="absolute tooltip-logout top-[-1px] left-[-60px] transform  bg-gray-700 text-white text-[12px] rounded-md px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                Logout
                            </div>
                        </div>
                     </Link>
                </div>
            </div>
        </div>
        </>
    );
};

export default MainMenu ;

