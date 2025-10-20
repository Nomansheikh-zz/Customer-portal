import React from 'react';
import {countries} from 'countries-list';

const CountryDropdown = ({ value, onChange ,className}) => {
    const countryOptions = Object.values(countries).map(country => (
        <option key={country.name} value={country.name}>
            {country.name}
        </option>
    ));

    return (
        <select value={value} onChange={e => onChange(e.target.value)}
                className={
                    className + ' border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm '
                }
        >
            <option value="">Select a country</option>
            {countryOptions}
        </select>
    );
};

export default CountryDropdown;
