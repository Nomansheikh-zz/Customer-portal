import React, { useState } from "react";
import Select, { components } from "react-select";

const FilterImageWithSelect = ({
  placeholder,
  options = [],
  value,
  onChange,
  isMulti = false,  
}) => {
  const allOption = { label: "Select All", value: "all" };

  const [selectedValues, setSelectedValues] = useState(value || []);

  // Check if all options are selected
  const isAllSelected = selectedValues.length === options.length;

  // Modified options (Add "Select All" only if multi-select is enabled)
  const modifiedOptions = isMulti ? [allOption, ...options] : options;

  const handleChange = (selected) => {
    if (!selected) {
      setSelectedValues([]);
      onChange([]);
      return;
    }
  
    // Ensure selected is always an array
    const selectedArray = Array.isArray(selected) ? selected : [selected];
  
    if (isMulti) {
      const allSelected = selectedArray.find((opt) => opt.value === "all");
  
      if (allSelected) {
        setSelectedValues(options);
        onChange(options);
      } else {
        setSelectedValues(selectedArray);
        onChange(selectedArray);
      }
    } else {
      setSelectedValues(selectedArray);
      onChange(selectedArray);
    }
  };

//   const clearSelection = () => {
//     setSelectedValues([]);
//     onChange([]);
//   };

  // Custom Option Rendering (with checkbox + image)
  const customOption = (props) => {
    const { data, innerRef, innerProps } = props;
    const isSelected =
      data.value === "all" ? isAllSelected : selectedValues.some(opt => opt.value === data.value);

    return (
      <div
        ref={innerRef}
        {...innerProps}
        className={`flex items-center gap-2 px-2 py-1 cursor-pointer ${
          isSelected ? "bg-blue-400 text-white" : "hover:bg-gray-100"
        }`}
      >
        <input
          type="checkbox"
          checked={isSelected}
          readOnly
        />
        {data.image && (
          <img src={data.image} alt={data.label} className="w-5 h-5 rounded-full" />
        )}
        <span>{data.label}</span>
      </div>
    );
  };

  // Custom rendering for Multi-Value Display
  const customMultiValue = ({ data, index }) => {
    // "Select All" should only show when all options are selected, and only once
    if (isAllSelected && index === 0) {
      return <div className="flex items-center gap-1"> <span>Select All</span> </div>;
    }
    if (isAllSelected) return null; // Prevents duplicate Select All

    return (
      <div key={data.value} className="flex items-center gap-1">
        {data.image && (
          <img src={data.image} alt={data.label} className="w-4 h-4 rounded-full" />
        )}
        <span className="mr-1">{data.label},</span>
      </div>
    );
  };

  return (
    <div className="relative">
      <Select
        isMulti={isMulti}
        placeholder={placeholder}
        styles={{
          control: (provided) => ({
            ...provided,
            boxShadow: "none",
            borderColor: "#cbcfd6",
            fontSize: "14px",
          }),
        }}
        value={isAllSelected ? [allOption] : selectedValues} // Fix: Show "Select All" only once
        options={modifiedOptions}
        onChange={handleChange}
        components={{
          Option: customOption,
          MultiValue: customMultiValue,
        }}
        hideSelectedOptions={false}
      />
    </div>
  );
};

export default FilterImageWithSelect;
