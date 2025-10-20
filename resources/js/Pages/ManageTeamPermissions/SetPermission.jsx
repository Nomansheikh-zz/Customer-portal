import {Head, router, useForm, usePage} from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import React, {useState,useEffect, useRef } from 'react';
import { FaArrowRight } from "react-icons/fa";
import InviteMember from "@/Pages/ManageTeamPermissions/components/InviteMember";
import { IoMdArrowBack,IoIosArrowUp,IoIosArrowDown } from "react-icons/io";
import { FaPlus } from "react-icons/fa6";
import { FaTimes } from "react-icons/fa";
import FilterImageWithSelect from "@/Components/FilterImageWithSelect";
import { FaCircleArrowRight,} from 'react-icons/fa6';
import PrimaryButton from "@/Components/PrimaryButton";
import axios from "axios";
import FilterSelect from "@/Components/FilterSelect";
import InputError from "@/Components/InputError";
//import RestaurantSection from "@/Pages/ManageTeamPermissions/components/RestaurantSection";

export default function SetPermission(props) {

    const [isOpen, setIsOpen] = useState(false);
    const [isInviteMemberModalOpen, setIsInviteMemberModalOpen] = useState(false);
    const [branchPermissions, setBranchPermissions] = useState(false);
    const [checkedItems, setCheckedItems] = useState({
        manageAsset: false,
        manageJob: false
    });
    const [openDropdowns, setOpenDropdowns] = useState({1:true});
    const [showAdminOptions, setShowAdminOptions] = useState(false);
    const [showBrandOptions, setShowBrandOptions] = useState(false);
    const [selectedValue, setSelectedValue] = useState(null);
    const [permissionGroups, setPermissionGroups] = useState(null);
    const [loading, setLoading] = useState(false);
    const [restaurant, setRestaurant] = useState({});
    const [selectedRestaurants, setSelectedRestaurants] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isChecked, setIsChecked] = useState(false);
    const [showBranchPermissions, setShowBranchPermissions] = useState(false); // New state variable
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [errorCheckbox, setErrorCheckboxValidation] = useState({});
    const setErrorMessage = (errorMessage) => {
        setError(errorMessage);

        setTimeout(() => {
            setError(null);
        }, 3000);
    }
    const openInviteMemberModal = () => {
        setIsInviteMemberModalOpen(true);

    };
    const closeInviteMemberModal = () => {
        setIsInviteMemberModalOpen(false)
    };

    const handleAdminClick = () => {
        setShowAdminOptions((prev) => !prev);
        setShowBrandOptions(false);
        setIsAdmin(true);
        setRestaurants([]);
        setSelectedRestaurants([]);
        setBranchPermissions(false);
    };

    const handleBrandClick = () => {
        setShowBrandOptions((prev) => !prev);
        setShowAdminOptions(false);
        setBranchPermissions(false);
        setIsAdmin(false);
        setIsChecked(false);  // Uncheck the checkbox
        setRestaurants([]);
        setSelectedRestaurants([]);
        addRestaurant();
    };

    const toggleDropdown = (dropdownId) => {
        setOpenDropdowns((prev) => ({
            ...prev,
            [dropdownId]: !prev[dropdownId]
        }));
    };

    const handleBranchPermissions = (restaurant_id)=>{
        setRestaurants(prevRestaurants =>
            prevRestaurants.map(r =>
                r.id === restaurant_id ? { ...r, is_restaurant_permission: true } : r
            )
        );
        addBranch(restaurant_id)
    }

    const handleCheckboxChange = (restaurant_id, event, id, isParent = false, children = []) => {

        if (!selectedRestaurants[restaurant_id]) {
            setErrorCheckboxValidation(prev => ({
                ...prev,
                [restaurant_id]: "Please select a restaurant first!"
            }));
            return;
        }

        // ✅ Restaurant selected → Error message remove
        setErrorCheckboxValidation(prev => ({
            ...prev,
            [restaurant_id]: null
        }));

        const { checked } = event.target;
        setSelectedRestaurants(prev => {
            const updatedSelections = { ...prev };

            let permissionGroups = updatedSelections[restaurant_id]?.permission_group_ids ?? [];

            if (isParent) {
                if (checked) {
                    // Add parent group with all child permissions
                    permissionGroups = [
                        ...permissionGroups.filter(group => group.group_id !== id),
                        { group_id: id, permission_ids: children.map(child => child.id) }
                    ];
                } else {
                    // Remove the entire parent group
                    permissionGroups = permissionGroups.filter(group => group.group_id !== id);
                }
            } else {
                // Find the group the child belongs to
                let groupIndex = permissionGroups.findIndex(group => group.permission_ids.includes(id));

                if (checked) {
                    if (groupIndex !== -1) {
                        // Add child permission to the existing group
                        permissionGroups[groupIndex].permission_ids.push(id);
                    } else {
                        // If the group does not exist, create it (find parent group first)
                        let parentGroup = children.find(child => child.id === id)?.parent_id;
                        if (parentGroup) {
                            permissionGroups.push({ group_id: parentGroup, permission_ids: [id] });
                        }
                    }
                } else {
                    if (groupIndex !== -1) {
                        // Remove child permission
                        permissionGroups[groupIndex].permission_ids = permissionGroups[groupIndex].permission_ids.filter(childId => childId !== id);

                        // If no permissions left, remove the group
                        if (permissionGroups[groupIndex].permission_ids.length === 0) {
                            permissionGroups = permissionGroups.filter(group => group.group_id !== permissionGroups[groupIndex].group_id);
                        }
                    }
                }
            }

            return {
                ...updatedSelections,
                [restaurant_id]: {
                    ...updatedSelections[restaurant_id],
                    permission_group_ids: permissionGroups
                }
            };
        });
    };
    const handleCheckboxChangeByBranch = (restaurant_id, branch_id, event, id, isParent = false, children = [], parent_id = null) => {

        if (!selectedRestaurants[restaurant_id]?.branches?.[branch_id]) {
            setErrorCheckboxValidation(prev => ({
                ...prev,
                [`${restaurant_id}-${branch_id}`]: "Please select a branch first!"
            }));
            return;
        }
        setErrorCheckboxValidation(prev => ({
            ...prev,
            [`${restaurant_id}-${branch_id}`]: null
        }));

        const { checked } = event.target;

        setSelectedRestaurants(prev => {
            // ✅ Make a deep copy to preserve state correctly
            const updatedSelections = structuredClone(prev);

            if (!updatedSelections[restaurant_id]) {
                updatedSelections[restaurant_id] = { branches: {} };
            }
            if (!updatedSelections[restaurant_id].branches[branch_id]) {
                updatedSelections[restaurant_id].branches[branch_id] = { permission_group_ids: [] };
            }
            let branchPermissions = updatedSelections[restaurant_id].branches[branch_id].permission_group_ids || [];

            if (isParent) {
                if (checked) {
                    if (!branchPermissions.some(group => group.group_id === id)) {
                        branchPermissions.push({ group_id: id, permission_ids: children.map(child => child.id) });
                    }
                } else {
                    branchPermissions = branchPermissions.filter(group => group.group_id !== id);
                }
            } else {
                let parentGroupIndex = branchPermissions.findIndex(group => group.group_id === parent_id);
                let childExistsInGroup = parentGroupIndex !== -1 && branchPermissions[parentGroupIndex]?.permission_ids?.includes(id);

                if (checked) {
                    if (parentGroupIndex !== -1) {
                        if (!childExistsInGroup) {
                            branchPermissions[parentGroupIndex].permission_ids.push(id);
                        }
                    } else {
                        branchPermissions.push({ group_id: parent_id, permission_ids: [id] });
                    }
                } else {
                    if (parentGroupIndex !== -1) {
                        branchPermissions[parentGroupIndex].permission_ids = branchPermissions[parentGroupIndex].permission_ids.filter(childId => childId !== id);
                        if (branchPermissions[parentGroupIndex].permission_ids.length === 0) {
                            branchPermissions.splice(parentGroupIndex, 1);
                        }
                    }
                }
            }
            updatedSelections[restaurant_id].branches[branch_id].permission_group_ids = branchPermissions;
            return { ...updatedSelections };
        });
    };

    const isAnyChecked = checkedItems.manageAsset || checkedItems.manageJob;

    // Handle Parent Checkbox Change
    const handleParentChange = (index) => {
        setPermissionGroups((prev) => {
        const newCategories = [...prev];
        const parentState = !newCategories[index].checked;

        newCategories[index].checked = parentState;
        newCategories[index].permission = newCategories[index].permission.map((child) => ({
            ...child,
            checked: parentState,
        }));

        return newCategories;
        });
    };

    // Handle Child Checkbox Change
    const handleChildChange = (parentIndex, childIndex) => {
        setPermissionGroups((prev) => {
        const newCategories = [...prev];
        newCategories[parentIndex].permission[childIndex].checked =
            !newCategories[parentIndex].permission[childIndex].checked;

        // **Fix:** Parent should be checked if any child is checked
        const anyChildChecked = newCategories[parentIndex].permission.some((child) => child.checked);
        newCategories[parentIndex].checked = anyChildChecked;

        return newCategories;
        });
    };


    const fetchPermissionGroups = async (filters = {}) => {
        await axios.get(`/api/permission-groups/list`)
            .then(response => {
                const data = response.data.data
                setPermissionGroups(data);
            })
            .catch(error => {
            });
    };
    const handleRestaurantChange = (id, value) => {
        setSelectedRestaurants(prev => ({
            ...prev,
            [id]: value,
        }));
    }
    const handleBranchChange = (restaurantId, branchIndex, value) => {
        setSelectedRestaurants(prev => {
            const restaurantData = prev[restaurantId] || {};
            const updatedBranches = Array.isArray(restaurantData.branches) ? [...restaurantData.branches] : [];

            // Ensure the branch index exists before updating
            updatedBranches[branchIndex] = value;

            return {
                ...prev,
                [restaurantId]: {
                    ...prev[restaurantId],
                    branches: updatedBranches
                }
            };
        });
    };

    const handlePermissionChange = (id, permission) => {
        setPermissions(prev => ({
            ...prev,
            [id]: {
                ...prev[id],
                [permission]: !prev[id]?.[permission]
            }
        }));
    };
    const [restaurants, setRestaurants] = useState([]);
    const [branches, setBranches] = useState([]);
    const addRestaurant = () => {
        const newRestaurant = {
            id: restaurants.length + 1,
            name: `Restaurant ${restaurants.length + 1}`,
            is_restaurant_permission : false,
        };
        setRestaurants([...restaurants, newRestaurant]);
    };
    const removeRestaurant = (id) => {
        setRestaurants(prev => prev.filter(restaurant => restaurant.id !== id));
        if(selectedRestaurants && selectedRestaurants[id]){
            setSelectedRestaurants(prev => {
                const updatedSelections = { ...prev };
                delete updatedSelections[id];
                return updatedSelections;
            });
        }

    };
    const addBranch = (restaurantId) => {
        setRestaurants((prevRestaurants) =>
            prevRestaurants.map((restaurant) =>
                restaurant.id === restaurantId
                    ? {
                        ...restaurant,
                        branches: [
                            ...(restaurant.branches ?? []), // Ensures it's an array
                            {
                                id: (restaurant.branches?.length || 0) + 1,
                                name: `Branch ${(restaurant.branches?.length || 0) + 1}`,
                            },
                        ],
                    }
                    : restaurant
            )
        );
    };
    const removeBranch = (restaurantId, branchId) => {
        setRestaurants((prevRestaurants) =>
            prevRestaurants.map((restaurant) =>
                restaurant.id === restaurantId
                    ? {
                        ...restaurant,
                        branches: restaurant.branches?.filter(branch => branch.id !== branchId), // Remove branch by id
                    }
                    : restaurant
            )
        );
        if(selectedRestaurants &&  selectedRestaurants[restaurantId]['branches'] && selectedRestaurants[restaurantId]['branches'][branchId]) {
            setSelectedRestaurants(prev => {
                const updatedSelections = {...prev};
                delete updatedSelections[restaurantId]['branches'][branchId];
                return updatedSelections;
            });
        }
    };
    useEffect(() => {
        if(props){
            fetchPermissionGroups();
        }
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

    },[props]);
    useEffect(() => {
        if(props.viewPermission){
            const selectedPermission = JSON.parse(props.viewPermission);
            console.log(selectedPermission)
            let index = 0;
            Object.values(selectedPermission).forEach(permission => {
                console.log(permission);
                // Create a new restaurant object
                var newRestaurant = null
                if(permission.branches){
                     newRestaurant = {
                        id: index,
                        name: `Restaurant ${index}`,
                        is_restaurant_permission: true,
                    };
                    let branchIndex = 0;
                    newRestaurant.branches = [];
                    // Iterate over branches
                    permission.branches?.forEach(branch => {
                        newRestaurant.branches.push({
                            id: branchIndex,
                            name: `Branch ${branchIndex}`,
                        });
                        branchIndex++;
                    });

                }else{
                     newRestaurant = {
                        id: index,
                        name: `Restaurant ${index}`,
                        is_restaurant_permission: false,
                    };
                }
                setRestaurants(prevRestaurants => [...prevRestaurants, newRestaurant]);
                setSelectedRestaurants(prevSelectedRestaurants => ({
                    ...prevSelectedRestaurants,
                    [newRestaurant.id]: permission
                }));
                index++;
            });


            if(props.isAdmin){
                setIsAdmin(props.isAdmin);
                setShowBrandOptions(false);
                setShowAdminOptions(true);
            }else{
                setIsAdmin(false);
                setShowAdminOptions(false);
                setShowBrandOptions(true);
            }
        }

    },[props.viewPermission]);
    useEffect(() => {
        // Edit screen se aaye ho toh saare dropdowns open honge
        const initialDropdownState = Object.fromEntries(
            restaurants.map(restaurant => [restaurant.id, true])
        );
        setOpenDropdowns(initialDropdownState);
    }, [restaurants]);
    // Determine if the button should be enabled (either checkbox checked or restaurant selected)
    //const isButtonEnabled = isChecked || Object.keys(selectedRestaurants).length > 0;
    const [isButtonEnabled, setIsButtonEnabled] = useState(false);

    useEffect(() => {
        let hasRestaurantPermission = false;
        let hasBranchLevelPermission = false;

        for (const restaurant of Object.values(selectedRestaurants)) {
            if (restaurant.branches) {
                for (const branch of Object.values(restaurant.branches)) {
                    if(branch === undefined){
                        continue;
                    }
                    if (!branch || !branch.permission_group_ids) {
                        hasBranchLevelPermission = false;
                        hasRestaurantPermission = false;
                        break; // Exit loop if invalid branch
                    }

                    else if (branch.permission_group_ids.length === 0) {
                        hasBranchLevelPermission = false;
                        hasRestaurantPermission = false;
                        break; // Exit loop if a branch has an empty permission list
                    }else{
                        hasBranchLevelPermission = true; // At least one branch has valid permissions
                    }


                }
            }else{
                if (!restaurant || !restaurant.permission_group_ids) {
                    hasRestaurantPermission = false;
                    hasBranchLevelPermission = false;
                    break; // Exit loop early if invalid restaurant
                }

                else if (restaurant.permission_group_ids.length === 0) {
                    hasRestaurantPermission = false;
                    hasBranchLevelPermission = false;
                    break; // Exit loop if a restaurant has an empty permission list
                }else {
                    hasRestaurantPermission = true; // If the restaurant itself has permissions, it's valid
                }
            }
        }

        console.log("rest hasPermission:", hasRestaurantPermission); // Debugging
        console.log("branch hasPermission:", hasRestaurantPermission); // Debugging
console.log(( hasBranchLevelPermission))
        setIsButtonEnabled(isChecked || hasRestaurantPermission || hasBranchLevelPermission);
    }, [isChecked, selectedRestaurants]);

    const { data, setData, post, processing, errors, reset } = useForm({
        is_all_permission : 0,
        selectedRestaurants : null,
        user_id : null
    });
    useEffect(() => {
        if(props.user_id){
            setData((prev) => ({
                ...prev,
                user_id: props.user_id
            }));
        }
    },[props.user_id]);
    useEffect(() => {
            setData((prev) => ({
                ...prev,
                is_all_permission: isAdmin ? 1 : 0
            }));
    },[isAdmin]);
    useEffect(() => {
        if(selectedRestaurants){
            setData((prev) => ({
                ...prev,
                selectedRestaurants: selectedRestaurants
            }));
        }
    },[selectedRestaurants]);
    const updatePermission = (e) => {
        e.preventDefault();
        post(route("update.customer.member"));
    };
    return(
        <AuthenticatedLayout
            auth={props.auth}
            header={""}
            pageTitle="Set Permission"
        >
            <Head title="Manage Team" />
            <div className="py-5 md:px-0 px-3">
                <div className="xl:container mx-auto lg:px-5 space-y-10">
                    {error && (
                        <InputError className='bg-red-600 px-[15px] py-[10px] text-white' message={error}></InputError>
                    )}

                    {success && (
                        <InputError className='bg-green-600 px-[15px] py-[10px] text-white' message={success}></InputError>
                    )}
                    <div className="bg-white rounded-md mx-auto min-h-[360px] shadow-md pt-4 pb-[35px] px-4 md:px-6 flex  flex-col ">
                        <div class="border-gray-300 border-b border-solid mb-4">
                                <h3 class="pb-2 text-[18px] font-medium flex items-center" >Assign Permissions For Member</h3>
                        </div>
                        <div className='md:w-[630px] lg:w-[700px] mb-[40px]'>
                            <div className="flex items-center space-x-4 mb-2">
                                <label className="flex items-center cursor-pointer" onChange={handleAdminClick}>
                                    <input
                                        type="radio"
                                        name="permission"
                                        value="admin"
                                        className="hidden peer"
                                        checked={
                                            showAdminOptions
                                        }
                                    />
                                    <div className="w-4 h-4 border-2 border-[#95c630] rounded-full flex items-center justify-center peer-checked:bg-[#95c630]">
                                        <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                    </div>
                                    <span className='ml-1.5 text-[15px] md:text-[16px]'>Administrator</span>
                                </label>
                            </div>
                            <div className="flex items-center space-x-4">
                                <label className="flex items-center cursor-pointer" onChange={handleBrandClick}>
                                    <input
                                        type="radio"
                                        name="permission"
                                        value="user"
                                        checked={
                                           showBrandOptions
                                        }
                                        className="hidden peer"
                                    />
                                    <div className="w-4 h-4 border-2 border-[#95c630] rounded-full flex items-center justify-center peer-checked:bg-[#95c630]">
                                        <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                    </div>
                                    <span className='ml-1.5 text-[15px] md:text-[16px]'>Restaurant/Branch specific requirements</span>
                                </label>
                            </div>
                            {showAdminOptions &&(
                                <div className='mt-5'>
                                    <label class="flex space-x-2 rounded-[5px] text-lg font-medium text-gray-700 bg-gray-200 border-md p-2 cursor-pointer">
                                        <input checked={isChecked}
                                        onChange={(e) => setIsChecked(e.target.checked)}   type="checkbox" class="w-4.5 h-4.5 text-[#95c630] border-[#95c630] rounded focus:ring-transparent mt-0.5 "/>
                                        <span className='text-[14px] md:text-[16px] font-medium leading-tight'>I understand that Administrator will have full access of all branches and Restaurant</span>
                                    </label>
                                </div>
                            )}
                            {showBrandOptions &&(
                            <div>
                                {restaurants.map((restaurant) => (
                                    <div key={restaurant.id} value={`restaurant-${selectedRestaurants?.[restaurant.id]?.label}`}
                                         className="bg-gray-100 rounded-[5px] shadow-md mt-5">
                                        <button
                                            className="w-full text-left p-2 flex justify-between items-center bg-gray-200 hover:bg-gray-300"
                                            onClick={() => toggleDropdown(restaurant.id)}
                                        >
                                            <span className="text-sm font-medium">{selectedRestaurants?.[restaurant.id]?.label}</span>
                                            <div className='flex'>
                                            {openDropdowns[restaurant.id] && (
                                                <button
                                                className="text-red-500 hover:text-red-700 mr-2 border-r border-[#a0a5ae] pr-2 border-solid text-[14px]"
                                                onClick={() => removeRestaurant(restaurant.id)}
                                                >
                                                    <FaTimes/>
                                                </button>
                                                )}
                                                <span>{openDropdowns[restaurant.id] ? <IoIosArrowUp/> : <IoIosArrowDown/>}</span>
                                            </div>
                                        </button>
                                        {/* Remove Button (Cross Icon) */}

                                        {openDropdowns[restaurant.id] && (
                                            <div className="p-3 md:p-4 pb-3 md:pb-4 pt-4 text-gray-700">
                                                {/* <p className="flex items-center justify-between pb-1 mb-0 border-b cursor-pointer" onClick={openBrandSelectModal}>
                                                    Select Restaurant <FaArrowRight />
                                                </p> */}
                                                <label>Select Restaurant</label>
                                                <FilterSelect
                                                    placeholder="Select Restaurant"
                                                    options={props.restaurants.map((value) => {
                                                        const isSelectedInAnotherDropdown = Object.values(selectedRestaurants).some(
                                                            (selected) => selected.value === value.encoded_restaurant_id && selected.value !== selectedRestaurants[restaurant.id]?.value
                                                        );
                                                        return {
                                                            label: value.restaurant_title,
                                                            value: value.encoded_restaurant_id,
                                                            isDisabled: isSelectedInAnotherDropdown,
                                                        }
                                                    })}


                                                    value={selectedRestaurants[restaurant.id]}
                                                    onChange={(value) =>{
                                                        handleRestaurantChange(restaurant.id, value);
                                                        setErrorCheckboxValidation(prev => ({
                                                            ...prev,
                                                            [restaurant.id]: null // ✅ Restaurant selected → Error remove
                                                        }));
                                                    }}
                                                />
                                                {errorCheckbox[restaurant.id] && (
                                                    <p className="text-red-500 font-medium text-sm mt-1">{errorCheckbox[restaurant.id]}</p>
                                                )}
                                                {!restaurant.is_restaurant_permission ? (
                                                    <div>
                                                        <span className="text-[13px] text-[#848884]">Select permission at restaurant level</span>
                                                        {permissionGroups && permissionGroups.length > 0 &&

                                                            permissionGroups.map((item) => (
                                                                    <label key={item.id}
                                                                           className="flex space-x-2 text-lg font-medium text-gray-700 cursor-pointer mt-2 mb-2">
                                                                        <input
                                                                            type="checkbox"
                                                                            name="item.name"
                                                                            className="w-4.5 h-4.5 text-[#95c630] border-[#95c630] rounded focus:ring-transparent"
                                                                            checked={selectedRestaurants[restaurant.id]?.permission_group_ids?.some(group => group.group_id === item.id) || false}
                                                                            onChange={(event) => handleCheckboxChange(restaurant.id, event, item.id, true, [])}
                                                                        />
                                                                        <span
                                                                            className="text-[16px] font-medium leading-tight">{item.name}</span>
                                                                    </label>

                                                                )
                                                            )}
                                                        {/* <label
                                                            className="flex space-x-2 text-lg font-medium text-gray-700 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                name="manageJob"
                                                                className="w-4.5 h-4.5 text-[#95c630] border-[#95c630] rounded focus:ring-transparent"
                                                                checked={checkedItems.manageJob}
                                                                onChange={handleCheckboxChange}
                                                            />
                                                            <span className="text-[16px] font-medium leading-tight">Manage Job</span>
                                                        </label>*/}
                                                        {/*{!restaurant.is_restaurant_permission && (*/}
                                                            <p className='text-[14px] md:text-[16px] mt-5 text-[#89BE31] underline font-[600] font-sm cursor-pointer'
                                                            onClick={() => handleBranchPermissions(restaurant.id)}>
                                                                For branch specific permission, tab here.
                                                            </p>
                                                      {/*  )}*/}
                                                    </div>
                                                ) : (restaurant.branches?.map((branch) => (
                                                            <div  key={branch.id} value={`branch-${branch.id}`} className='mt-3'>
                                                                {/* <p className="flex items-center justify-between pb-1 mb-0 border-b cursor-pointer" onClick={openBrandSelectModal}>
                                                            Select Branch <FaArrowRight />
                                                        </p> */}
                                                                <div className=''>
                                                                    <div className='flex flex-wrap items-center'>
                                                                        <label>Select Branch</label>
                                                                        <button onClick={() => removeBranch(restaurant.id,branch.id)}
                                                                        className="text-red-500 hover:text-red-700 ml-auto text-[14px]"
                                                                        >

                                                                            <FaTimes/>
                                                                        </button>
                                                                    </div>
                                                                    <FilterSelect
                                                                        options={props.branches.map((value) => {
                                                                            const isSelectedInAnotherDropdown = Object.values(selectedRestaurants).some(
                                                                                (selected) =>
                                                                                    selected?.branches?.some != undefined && selected?.branches?.some(branch => branch?.value === value.encoded_id) &&
                                                                                    branch !== undefined &&
                                                                                    selectedRestaurants[restaurant.id]?.branches?.[branch.id]?.value !== value.encoded_id
                                                                            );

                                                                            return {
                                                                                label: value.title,
                                                                                value: value.encoded_id,
                                                                                encoded_restaurant_id: value.encoded_restaurant_id,
                                                                                isDisabled: isSelectedInAnotherDropdown, // Disable if selected in another dropdown
                                                                            }
                                                                        }).filter(
                                                                            (br) => br.encoded_restaurant_id === selectedRestaurants?.[restaurant.id]?.value
                                                                        )}
                                                                        value={selectedRestaurants[restaurant.id]?.branches?.[branch.id] || null}
                                                                        isMulti={false}
                                                                        onChange={(value) => {
                                                                             handleBranchChange(restaurant.id, branch.id, value);
                                                                            // ✅ Remove error message on selection
                                                                            setErrorCheckboxValidation(prev => ({
                                                                                ...prev,
                                                                                [`${restaurant.id}-${branch.id}`]: null
                                                                            }));
                                                                        }}

                                                                    />
                                                                    {errorCheckbox[`${restaurant.id}-${branch.id}`] && (
                                                                        <span className="text-red-500 text-sm mt-1 font-medium">
                                                                            {errorCheckbox[`${restaurant.id}-${branch.id}`]}
                                                                        </span>
                                                                    )}

                                                                    <div className="pt-[15px]">
                                                                        {restaurant.is_restaurant_permission && !loading && permissionGroups && permissionGroups.length > 0 &&
                                                                            permissionGroups.map((item) => (
                                                                                <div key={item.id} className="mb-4">
                                                                                    {/* Parent Checkbox */}
                                                                                    <label className="flex space-x-2 text-lg font-medium text-gray-700 cursor-pointer mt-2 mb-2">
                                                                                        <input
                                                                                            type="checkbox"
                                                                                            className="w-4.5 h-4.5 text-[#95c630] border-[#95c630] rounded focus:ring-transparent"
                                                                                            checked={
                                                                                                selectedRestaurants[restaurant.id]?.branches?.[branch.id]?.permission_group_ids?.some(group => group.group_id === item.id
                                                                                                ) || false
                                                                                            }
                                                                                            onChange={(event) => handleCheckboxChangeByBranch(restaurant.id, branch.id,event, item.id, true, item.permission)}
                                                                                        />
                                                                                        <span className="text-[16px] font-medium leading-tight">{item.name}</span>
                                                                                    </label>

                                                                                    {/* Child Checkboxes */}
                                                                                    <div className="ml-6 mt-2">
                                                                                        {item.permission.map((child) => (
                                                                                            <label key={child.id}
                                                                                                   className="flex space-x-2 text-lg font-medium text-gray-700 cursor-pointer mt-2">
                                                                                                <input
                                                                                                    type="checkbox"
                                                                                                    checked={
                                                                                                        selectedRestaurants[restaurant.id]?.branches?.[branch.id]?.permission_group_ids?.some(
                                                                                                            (group) => group.permission_ids.includes(child.id)
                                                                                                        ) || false
                                                                                                    }
                                                                                                    onChange={(event) => handleCheckboxChangeByBranch(restaurant.id, branch.id, event, child.id, false, item.permission,item.id)}
                                                                                                    className="w-4 h-4 text-[#95c630] border-[#95c630] rounded focus:ring-transparent"
                                                                                                />
                                                                                                <span
                                                                                                    className="text-[16px] font-medium leading-tight">{child.name}</span>
                                                                                            </label>
                                                                                        ))}
                                                                                    </div>
                                                                                </div>
                                                                            ))
                                                                        }
                                                                    </div>
                                                                </div>

                                                            </div>
                                                        )
                                                    )

                                                )
                                                }
                                                {restaurant.is_restaurant_permission && (
                                                <button onClick={() => addBranch(restaurant.id)}
                                                        className='mt-5 text-[#89BE31] font-[600] underline font-sm cursor-pointer'>Add
                                                    more branch
                                                </button>
                                                )}

                                            </div>
                                        )}
                                    </div>
                                ))}

                                <button onClick={addRestaurant}
                                        class="px-3 mt-5 py-2 flex items-center font-semibold rounded-lg bg-[#95c630] hover:bg-[#8baf3d] text-[#fff] border-none transition-all focus:outline-none ">
                                    <span className='mr-1'><FaPlus/></span>
                                    <span className="text-sm font-medium"> Select Restaurant</span>
                                </button>


                            </div>
                            )}
                        </div>
                        {props.viewPermission ? (
                            <div className="flex items-center justify-end  pt-[15px] col-12 border-t mt-auto">
                                <form onSubmit={updatePermission}>
                                    <PrimaryButton
                                        type="submit"
                                        disabled={!isButtonEnabled || processing}
                                        className={`ml-4 py-3 px-4 min-w-[150px] min-h-[40px] justify-center ${isButtonEnabled ? "bg-[#95c630] text-white" : "bg-gray-400 text-gray-200 cursor-not-allowed"}`}
                                    >
                                        {processing ? (
                                            <span
                                                className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                                        ) : (
                                            <>
                                            <span className='text-[16px]'>Update Permission</span> <FaCircleArrowRight
                                            className='text-[16px] ml-2 color-[#fff]'/>
                                            </>
                                        )}
                                    </PrimaryButton>
                                    {/*<PrimaryButton type={"submit"} disabled={!isButtonEnabled}
                                                   className={`ml-4 py-3 px-4 ${isButtonEnabled ? "bg-[#95c630] text-white" : "bg-gray-400 text-gray-200 cursor-not-allowed"}`}
                                    >
                                        <span className='text-[16px]'>Update Permission</span> <FaCircleArrowRight
                                        className='text-[16px] ml-2 color-[#fff]'/>
                                    </PrimaryButton>*/}
                                </form>

                            </div>
                        ) : (
                            <div className="flex items-center justify-end  pt-[15px] col-12 border-t mt-auto">
                                <PrimaryButton disabled={!isButtonEnabled}
                                               className={`ml-4 py-3 px-4 ${isButtonEnabled ? "bg-[#95c630] text-white" : "bg-gray-400 text-gray-200 cursor-not-allowed"}`}
                                               onClick={openInviteMemberModal}>
                                    <span className='text-[16px]'>Invite Member</span> <FaCircleArrowRight
                                    className='text-[16px] ml-2 color-[#fff]'/>
                                </PrimaryButton>
                            </div>
                        )}
                    </div>
                    <InviteMember isOpen={isInviteMemberModalOpen} onClose={closeInviteMemberModal}
                                  selectedRestaurants={selectedRestaurants} isAdmin={isAdmin}/>
                </div>
            </div>

        </AuthenticatedLayout>
    );
}
