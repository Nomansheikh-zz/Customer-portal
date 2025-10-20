import react, { useState,useEffect } from 'react';
import Select, { components } from 'react-select'


const FilterSelect =({
  placeholder, 
  options, 
  value, 
  onChange, 
  isMulti=false,
  handleScroll = undefined,
  loading
}) => {

    
    const customStyles = {
        control: (provided) => ({
          ...provided,
          //minHeight: "34px",
          //height: "34px",
          boxShadow: "none",
          borderColor: "#cbcfd6",
          fontSize: "14px"
        }),
        valueContainer: (provided) => ({
          ...provided,
          //height: "30px",    
          padding: "0 6px",
          boxShadow:"none"
        }),
        input: (provided) => ({
          ...provided,
          margin: "0", 
          boxShadow:"none"      // Remove extra margin
        }),
        indicatorsContainer: (provided) => ({
          ...provided,
          //height: "30px",
          boxShadow: "none",
          border:"none"     
        }),
        option: (base) => ({
            ...base,
            fontSize: "14px"
        }),
    };

    // Custom MultiValue Component
	const customMultiValue = ({ index, getValue, data, ...props }) => {
		const maxValues = 1;
		const valueLength = getValue().length;

		// Render the first 2 values normally
		if (index < maxValues) {
		return <components.MultiValue {...props} />;
		}

		// Render `+n more` for the rest
		if (index === maxValues) {
		return (
			<div style={{ padding: '0 2px', fontSize: '12px', color: '#666' }}>
			+{valueLength - maxValues} more
			</div>
		);
		}

		// Do not render anything for values beyond the 3rd
		return null;
	};


	return (
	<>
		<Select
			isMulti={isMulti}
			placeholder={placeholder}
			styles={customStyles}
			value={value}
			options={options}
			onChange={(newValue) => {
        // Prevent event dispatch if value hasn't changed
        if (JSON.stringify(newValue) !== JSON.stringify(value)) {
            onChange(newValue);
        }
      }}
      isLoading={loading}
      onMenuScrollToBottom={handleScroll ? (e) => {
        handleScroll(e);
      } : undefined}
			className="single-select-filter "
			components={{ 
        MultiValue: customMultiValue,
      }} // Attach the custom MultiValue component
      hideSelectedOptions={false} // Ensure selected options are not removed from the dropdown
		/>
	</>
    );
};

export default FilterSelect ;

