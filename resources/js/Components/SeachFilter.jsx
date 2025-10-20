import React, { useState, useRef, useEffect } from "react";
import Datepicker from "react-tailwindcss-datepicker";

const SearchFilter = ({ filters, onFilterChange, technicians, items, onDateChange , selectedTechnician, selectedItem, onTechnicianSelect, onItemSelect,onStatusChange, onStatusChangeInList }) => {
    const [inputValues, setInputValues] = useState({
        technician: "",
        item: "",
        status: ""
    });
    // const handleStatusChange = (status) => {
    //     onStatusChange(status); // Pass the status data to the parent component
    // };
    // const handleTechnicianSelect = (technician) => {
    //     setSelectedTechnician(technician);
    //     onTechnicianSelect(technician); // Call the handler function passed from the List component
    // };
    //
    // const handleItemSelect = (item) => {
    //     setSelectedItem(item);
    //     onItemSelect(item); // Call the handler function passed from the List component
    // };

    const [suggestions, setSuggestions] = useState({
        technician: [],
        item: [],
        status: ["pending", "in-progress", "on-hold", "complete"] // Add status options here
    });

    const [selectedItems, setSelectedItems] = useState({
        technician: "",
        item: "",
        status: ""
    });

    const [showCloseButtons, setShowCloseButtons] = useState({
        technician: false,
        item: false,
        status: false
    });

    const [showSuggestions, setShowSuggestions] = useState({
        technician: false,
        item: false,
        status: false
    });

    const [focusedInput, setFocusedInput] = useState(null);

    const inputRefs = useRef({
        technician: null,
        item: null,
        status: null
    });

    // useEffect(() => {
    //   document.addEventListener("mousedown", handleClickOutside);
    //   return () => {
    //     document.removeEventListener("mousedown", handleClickOutside);
    //   };
    // }, []);

    // const handleClickOutside = (event) => {
    //   if (inputRefs.current[focusedInput] && !inputRefs.current[focusedInput].contains(event.target)) {
    //     setShowSuggestions((prev) => ({
    //       ...prev,
    //       [focusedInput]: false
    //     }));
    //   }
    // };


    const inputWrapperRef = useRef(null);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

    const handleClickOutside = (event) => {
    if (inputWrapperRef.current && !inputWrapperRef.current.contains(event.target)) {
      // If the click event target is outside the input wrapper, close all suggestion boxes
      setShowSuggestions({
        technician: false,
        item: false,
        status: false
      });
    }
  };

    const handleInputFocus = (field) => {
        setFocusedInput(field);

        // Reset suggestions and update based on current input value
        setSuggestions((prev) => ({
            ...prev,
            [field]: []
        }));

        // Hide suggestion boxes of other input fields
        Object.keys(showSuggestions).forEach((inputField) => {
            if (inputField !== field) {
                setShowSuggestions((prev) => ({
                    ...prev,
                    [inputField]: false
                }));
            }
        });

        generateSuggestions(inputValues[field], field);

        setShowSuggestions((prev) => ({
            ...prev,
            [field]: true
        }));
    };

    const handleInputChange = (e, field) => {
        const { value } = e.target;

        setInputValues((prev) => ({
            ...prev,
            [field]: value
        }));

        // Open suggestion box if there is any input or if the field is focused
        setShowSuggestions((prev) => ({
            ...prev,
            [field]: value.trim() !== "" || focusedInput === field
        }));

        // Call onFilterChange only if the input value has changed
        if (inputValues[field] !== value) {
            const updatedFilters = {
                ...inputValues,
                [field]: value
            };
            onFilterChange(updatedFilters);
        }

        generateSuggestions(value, field); // Update suggestions based on current input value

        // Directly call onFilterChange with the status value
        if (field === "status") {
            onFilterChange({ ...inputValues, [field]: value });
        }
    };
    const generateSuggestions = (value, field) => {
        let fetchedSuggestions = [];

        // Populate suggestions based on the input field
        if (field === "technician" && Array.isArray(technicians)) {
            fetchedSuggestions = technicians
                .filter((technician) =>
                    technician.name.toLowerCase().includes(value.toLowerCase())
                )
                .map((technician) => technician.name);
        } else if (field === "item" && Array.isArray(items)) {
            fetchedSuggestions = items
                .filter((item) =>
                    item.title.toLowerCase().includes(value.toLowerCase())
                )
                .map((item) => item.title);
        } else if (field === "status") {
            fetchedSuggestions = suggestions.status.map((status) =>
                status.charAt(0).toUpperCase() + status.slice(1)
            ); // Capitalize status options
        }

        setSuggestions((prev) => ({
            ...prev,
            [field]: fetchedSuggestions
        }));
    };
    const handleSuggestionSelect = (item, field) => {
        // Check which field is being selected and call the respective function to update the state in the List component
        // if (field === 'technician') {
        //     onTechnicianSelect(item);
        // }
        // if (field === 'item') {
        //     onItemSelect(item);
        // }
        // if (field === 'status') {
        //     onStatusChange(item);
        // }


        if (field === 'technician') {
            onTechnicianSelect(item);
        } else if (field === 'item') {
            onItemSelect(item);
        } else if (field === 'status') {
            onStatusChange(item); // Corrected function call here
        }

        setSelectedItems((prev) => ({
            ...prev,
            [field]: item
        }));
        setInputValues((prev) => ({
            ...prev,
            [field]: item
        }));
        setShowCloseButtons((prev) => ({
            ...prev,
            [field]: true
        }));
        setShowSuggestions((prev) => ({
            ...prev,
            [field]: false
        }));

        const updatedFilters = {
            ...inputValues,
            [field]: item
        };
        onFilterChange(updatedFilters);
    };

    const handleClear = (field) => {
        setSelectedItems((prev) => ({
            ...prev,
            [field]: ""
        }));
        setInputValues((prev) => ({
            ...prev,
            [field]: ""
        }));
        setShowCloseButtons((prev) => ({
            ...prev,
            [field]: false
        }));
        setShowSuggestions((prev) => ({
            ...prev,
            [field]: false
        }));
        const updatedFilters = {
            ...inputValues,
            [field]: "" // Ensure the field is cleared in the updatedFilters
        };
            // console.log(field);
        if (field === 'technician') {
            onTechnicianSelect(null);
        }
        if (field === 'item') {
            onItemSelect(null);
        }
        if (field === 'status') {
            onStatusChange(null);
        }
        onFilterChange(updatedFilters);
    };

    const handleValueChange = (newValue) => {
        setValue(newValue);
        onDateChange(newValue, filters);
    };

    const [value, setValue] = useState({
        startDate: null,
        endDate: null
    });

    const handleResetFilter = () => {
        // Clear all selected items
        setSelectedItems({
            technician: "",
            item: "",
            status: ""
        });

        // Clear input values
        setInputValues({
            technician: "",
            item: "",
            status: ""
        });

        // Reset date picker value
        setValue({
            startDate: null,
            endDate: null
        });

        // Hide close buttons and suggestions
        setShowCloseButtons({
            technician: false,
            item: false,
            status: false
        });

        setShowSuggestions({
            technician: false,
            item: false,
            status: false
        });

        // Clear filters
        const updatedFilters = {
            technician: "",
            item: "",
            status: ""
        };

        onFilterChange(updatedFilters);
        onDateChange(null);
        onTechnicianSelect(null);
        onItemSelect(null);
        onStatusChange(null);
    };

    const handleStatusChange = (status) => {
        onStatusChangeInList(status); // Pass the status data to the parent component
    };

    return (
        <div className="flex flex-wrap justify-between items-center mb-5 bg-white shadow-sm rounded-full py-3 px-[20px]">
             {/* Datepicker */}
            <div className="flex-[0_0_370px] custom-datepicker flex items-center mr-[5px]">
                <label className="flex-[0_0_90px] mr-[10px]">Select Date:</label>
                <Datepicker
                    value={value}
                    onChange={handleValueChange}
                    showShortcuts={true}
                    showFooter={true}
                    displayFormat={"DD-MMM-YYYY"}
                />
            </div>
            {/* Input Fields */}
            <div className="flex flex-wrap flex-1 justify-end">
                <div ref={inputWrapperRef} className="flex flex-wrap gap-2 items-center">
                    {Object.keys(inputValues).map((field) => (
                        <div key={field} className="relative w-[200px]  xl:w-52 2xl:w-w-56" ref={(el) => (inputRefs.current[field] = el)}>

                            <div className="flex bg-[#fff] min-h-[40px] justify-between jus rounded-md border border-gray-300 focus:border-blue-500 px-2 items-center flex-wrap">
                                {selectedItems[field] && (
                                    <span className="font-bold text-[14px] relative w-[93%] truncate">{selectedItems[field]}
                                        <input
                                        type="text"
                                        {...(field === "status" && { readOnly: true })} // Add condition to make status input read-only
                                        className="absolute opacity-[0] top-[0] left-[0] w-[100%] h-[100%] f-shadow-none text-[14px] px-2 py-2 w-full border-0 rounded-md focus:shadow-[none] focus:shadow-[transparent] focus:shadow-[0_0_0_0_rgba(0,0,0,0.0)]"
                                        placeholder={`Search by ${field}...`}
                                        onFocus={() => handleInputFocus(field)}
                                        onClick={(e) => handleInputChange(e, field)} // Use onChange event to trigger handleInputChange
                                        // value={selectedItems[field] || inputValues[field]}
                                         />
                                    </span>

                                )}
                                 {!selectedItems[field] && ( // Render input field only if item is not selected
                                <input
                                    type="text"
                                    {...(field === "status" && { readOnly: true })} // Add condition to make status input read-only
                                    className="flex-1 f-shadow-none text-[14px] px-2 py-2 w-full border-0 rounded-md focus:shadow-[none] focus:shadow-[transparent] focus:shadow-[0_0_0_0_rgba(0,0,0,0.0)]"
                                    placeholder={`Search by ${field}...`}
                                    onFocus={() => handleInputFocus(field)}
                                    onClick={(e) => handleInputChange(e, field)} // Use onChange event to trigger handleInputChange
                                    // value={selectedItems[field] || inputValues[field]}
                                />
                                )}
                                {showCloseButtons[field] && (
                                    <span className="close cursor-pointer" onClick={() => handleClear(field)}>
                                        X
                                    </span>
                                )}
                            </div>
                            {showSuggestions[field] && suggestions[field].length > 0 && (
                                <div className="absolute bg-white border border-gray-300 rounded-md mt-1 w-full overflow-y-auto max-h-[300px] z-10">
                                    {suggestions[field].map((suggestion, index) => (
                                        <div
                                            key={index}
                                            className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                                            onClick={() => handleSuggestionSelect(suggestion, field)}
                                        >
                                            {suggestion}
                                        </div>
                                    ))}
                                </div>
                            )}

                        </div>

                    ))}
                    <span className="px-2 py-1 text-[14px] ml-[5px]  font-bold cursor-pointer rounded-md bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/10" onClick={handleResetFilter}>Reset Filter</span>


                </div>
            </div>
        </div>
    );
};

export default SearchFilter;
