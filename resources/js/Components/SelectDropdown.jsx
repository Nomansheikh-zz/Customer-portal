import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function SelectField({ className = '',url = '',id= null,value =null,onChange}) {
    const [options, setOptions] = useState([]);
    const [selectedValue, setSelectedValue] = useState(id?id:'');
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

    const handleSelectChange = (event) => {
        setSelectedValue(event.target.value);
        onChange(event.target.value);
    };

    return (
        <div className="flex flex-col items-start">
            <select
                value={selectedValue}
                onChange={handleSelectChange}
                className={
                    'border-gray-300 focus:border-gray-300 focus:ring-gray-300 rounded-md shadow-sm ' +
                    className
                }
            >
                <option value="">Select an option...</option>
                {options.map(option => (
                    <option key={option.id} value={option.id}>{option.title}</option>
                ))}
            </select>
        </div>
    );
}
