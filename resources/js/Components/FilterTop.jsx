import React, { useState, useRef, useEffect } from "react";
import Datepicker from "react-tailwindcss-datepicker";
import FilterSelect from "@/Components/FilterSelect";
import { FiSearch } from "react-icons/fi";
import { MdClear, MdKeyboardArrowDown, MdOutlineKeyboardArrowUp } from "react-icons/md";
import { PiExportBold } from "react-icons/pi";

const SearchFilter = ({
    options,
    region_options,
    restaurant_options,
    branch_options,
    onSearchTitle,
    onSearchPlaceholder,
    onSearch,
    records,
    onReset,
    onExport,
    exportLoading,
    onFiltersUpdate,
    wrapperClass="",
    CustomMbNone="",
    jobfilter="",
    orderdatepicker="",
    ordersearch="",
    ShowFilterButton="",
    initSelectedStatus='',
    initDateRangeValue={
        startDate: null,
        endDate: null
    },
}) => {

    const initFilters = {
        branch: null,
        region: null,
        restaurant: null,
    }

    const [value, setValue] = useState(initDateRangeValue);

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedStatus, setSelectedStatus] = useState(initSelectedStatus);
    const [selectedFilters, setSelectedFilters]= useState(initFilters);
    const debounceTimeout = useRef(null);
    const [isFilterVisible, setIsFilterVisible] = useState(false);

    useEffect(() => {
        handleSearch();
    }, []);

    // useEffect(() => {
    //     handleSearch();
    // }, [selectedFilters, selectedStatus, value, searchQuery]);

    const handleKeyDown = (event) => {
        if (event.key === 'Enter') {
            handleSearch();
        }
    };

    const clearSearch = () => {
        setSearchQuery('');
        const filters = {
            search: '',
            job_customer_status: selectedStatus.value,
            dateRange: value,
            selectedFilters: selectedFilters
        };
        onSearch(filters);
    };

    // Handle the Search
    const handleSearch = () => {
        // Clear existing timeout
        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        // Set new timeout
        debounceTimeout.current = setTimeout(() => {
            const filters = {
                search: searchQuery,
                job_customer_status: selectedStatus.value,
                dateRange: value,
                selectedFilters: selectedFilters
            };
            onSearch(filters);  // Call parent onSearch function
        }, 500); // 500ms debounce time

    };

    // Handle Reset Filter
    const handleReset = () => {
        setValue({ startDate: null, endDate: null });
        setSearchQuery("");
        setSelectedStatus("");
        setSelectedFilters(initFilters);
        onReset();  // Call parent onReset function
    };

    const updateSelectedFilters = (key, value) => {
        setSelectedFilters(previousState => {
            return { ...previousState, [key]: value }
        });
        const updatedSelectedFilters = { ...selectedFilters, [key]: value };
        onFiltersUpdate(updatedSelectedFilters);
    };

    const toggleFilter = () => {
        setIsFilterVisible(!isFilterVisible);
    
        // Add or remove class on body
        if (!isFilterVisible) {
          document.body.classList.add("filter-active");
        } else {
          document.body.classList.remove("filter-active");
        }
    };

    const handleExport = () => {
        onExport();
    };
  
   

    return (
        <div className="flex md:flex xl:flex flex-wrap justify-between items-start mb-5 bg-[#f7ffeb] border-[1px] rounded-md border-[#cee3af] py-3 px-[10px] md:px-[16px] wrp-filter">
            {/* Datepicker */}
            <div className={`mob-filter-toggle flex-[0_0_100%] lg:flex-[0_0_300px] order-2 lg:order-3 mt-[10px]  custom-datepicker  flex items-center date-picker left-filter ${CustomMbNone} ${orderdatepicker}`}>
                <label className="pr-[9px] text-[#5F6774] text-[14px] lg:flex hidden">Date:</label>
                <Datepicker
                    value={value}
                    onChange={newValue => setValue(newValue)}
                    showShortcuts={true}
                />
            </div>
            {/* Input Fields */}
            <div className="flex flex-wrap flex-1 order-3 lg:order-2 w-[100%]">
                {options && (
                    
                    <div className={`flex flex-wrap items-center flex-[1] right-filter mt-[10px] mb-0 mob-filter-toggle ${jobfilter} w-[100%]`}>
                        <span className="text-[#5F6774] text-[14px] pr-[4px] lg:flex hidden">Filter by:</span>
                        <div className="flex-[0_0_50%] lg:flex-[0_0_23%] max-w-[50%] lg:max-w-[23%] min-w-[auto] w-[auto] pr-[5px] lg:px-[5px] status-box mb-2 md:mb-2 lg:mb-0">
                           
                                <FilterSelect
                                    placeholder="Status"
                                    value={selectedStatus}
                                    options={options}
                                    onChange={(v) => setSelectedStatus(v)}
                                />
                                {/* <select
                                    className="flex-1 f-shadow-none text-[14px] pl-2 pr-[28px] pt-[0] pb-[0] w-full border-0 rounded-md focus:shadow-none"
                                    value={selectedStatus} // Set initial value as blank
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                >
                                    <option value="">
                                        All
                                    </option>
                                    {options.map((status) => (
                                        <option key={status.id} value={status.id}>
                                            {status.title}
                                        </option>
                                    ))}
                                </select> */}
                        </div>
                        <div className="flex-[0_0_50%] lg:flex-[0_0_23%] max-w-[50%] lg:max-w-[23%] min-w-[auto] w-[auto] pl-[5px] lg:px-[5px] lg:mb-0 mb-2 md:mb-2 lg:mb-0">
                            <FilterSelect
                                placeholder="Region"
                                options={region_options}
                                value={selectedFilters.region}
                                onChange={(v) => updateSelectedFilters('region', v)}
                            />
                        </div>
                        <div className="flex-[0_0_50%] lg:flex-[0_0_23%] max-w-[50%] lg:max-w-[23%] min-w-[auto] w-[auto] pr-[5px] lg:px-[5px] mb-2 md:mb-2 lg:mb-0">
                            <FilterSelect
                                placeholder="Restaurant"
                                options={restaurant_options}
                                value={selectedFilters.restaurant}
                                onChange={(v) => { updateSelectedFilters('branch', null); updateSelectedFilters('restaurant', v); }}
                            />
                        </div>
                        <div className="flex-[0_0_50%] lg:flex-[0_0_23%] max-w-[50%] lg:max-w-[23%] min-w-[auto] w-[auto]  pl-[5px] lg:px-[5px] lg:mb-0 mb-2 md:mb-2 lg:mb-0">
                            <FilterSelect
                                placeholder="Branch"
                                options={branch_options}
                                value={selectedFilters.branch}
                                onChange={(v) => updateSelectedFilters('branch', v)}
                            />
                        </div>
                    </div>
                )}
            </div>
            <div className={` flex flex-wrap items-center flex-[0_0_100%]  order-1  justify-start ${wrapperClass} ${ordersearch}`}>
                <div className={`search-box flex-[auto] flex bg-[#fff] h-[40px] justify-between jus rounded-[4px] border border-[#cbcfd6] focus:border-blue-500 px-[13px] items-center flex-wrap `}>
                    <input
                        type="text"
                        className="flex-1 f-shadow-none text-[14px] pl-[0] pr-[5px] pt-[0] pb-[0] w-full border-0 rounded-md focus:shadow-[none] focus:shadow-[transparent] focus:shadow-[0_0_0_0_rgba(0,0,0,0.0)]"
                        placeholder={onSearchPlaceholder}
                        title={onSearchTitle}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    {/* {searchQuery && ( */}
                    {searchQuery ? (
                        <button
                            type="button"
                            onClick={clearSearch}
                            className=""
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
                <div className={`show-filter flex-[0_0_100%] flex md:hidden ${ShowFilterButton}` }>
                    {isFilterVisible ? (
                        <span className="flex items-center text-[#89BE33] text-[14px] mt-[10px]" onClick={toggleFilter}>Hide filters <MdOutlineKeyboardArrowUp /></span>
                    ) : (
                        <span className="flex items-center text-[#89BE33] text-[14px] mt-[10px] " onClick={toggleFilter}>Show filters <MdKeyboardArrowDown /></span>
                    )}
                </div>
                    
               
               
            </div>
            <div className="flex order-4 flex-[0_0_100%]  justify-end">
                {records && records.length > 0 && (
                <span onClick={!exportLoading && handleExport} className="flex items-center text-[16px] font-[500] cursor-pointer text-[#89BE31] border-b-[1px] border-solid pb-0 border-[#89BE31] leading-[1] mt-[9px] bg-transparent">Export 
                    {exportLoading ? (
                        <span className="loader ml-2 h-4 w-4 border-2 border-t-transparent border-[#89BE31] rounded-full animate-spin"></span>
                    ) : (
                        <PiExportBold className="ml-1 text-[16px]"/>
                    ) }
                </span>
                )}

                {(
                    (selectedFilters.branch) 
                    || (selectedFilters.restaurant) 
                    || (selectedFilters.region)
                    || (selectedStatus)
                    || (searchQuery)
                    || (value.startDate)
                    || (value.endDate)
                )
                && (
                    <span className="ml-[20px] text-[14px] font-[500] cursor-pointer text-[#89BE31] border-b-[1px] border-solid pb-0 border-[#89BE31] leading-[1] mt-[9px]" onClick={handleReset}>Clear</span>
                )}
            </div>
        </div>
    );
};
// 
export default SearchFilter;
