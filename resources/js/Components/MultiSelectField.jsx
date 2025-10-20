import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Select from 'react-select';

export default function MultiSelectField({ className = '', url = '', onChange }) {
    const [options, setOptions] = useState([]);
    const [selectedValues, setSelectedValues] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        // Fetch options when the component mounts
        axios.get(url)
            .then(response => {
                // Assuming the response data is an array of options
                setOptions(response.data.data);
            })
            .catch(error => {
                console.error('Error fetching options:', error);
            });
    }, []); // Empty dependency array ensures this effect runs only once on mount

    const handleSelectChange = (selectedOptions) => {
        setSelectedValues(selectedOptions.map(option => option.value));
        onChange(selectedOptions.map(option => option.value)); // Notify parent component of the selection change
    };

    return (
        <div className="flex flex-col items-start">
            <Select
                isMulti
                options={options.map(option => ({ value: option.id, label: option.title }))}
                value={selectedValues.map(value => ({ value, label: options.find(option => option.id === value).title }))}
                onChange={handleSelectChange}
                className={className}
                autoFocus={true}
            />
        </div>
    );
}
