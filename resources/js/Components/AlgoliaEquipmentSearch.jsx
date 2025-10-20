import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import _ from 'lodash';
import {FaSearch} from "react-icons/fa";

const AlgoliaEquipmentSearch = ({updateValue, selectEquipment}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [keyword, setKeyword] = useState('');
    const [records, setRecords] = useState([]);
    const [isSelected, setIsSelected] = useState(false);
    const url = `https://017cgnzmh7-dsn.algolia.net/1/indexes/${import.meta.env.VITE_APP_ALGOLIA_INDEX}/query?x-algolia-agent=Algolia%20for%20vanilla%20JavaScript%203.32.0&x-algolia-application-id=${import.meta.env.VITE_APP_ALGOLIA_APPLICATION_ID}&x-algolia-api-key=${import.meta.env.VITE_APP_ALGOLIA_API_KEY}`;

    useEffect(() => {
        if (keyword.length >=3) {
            getAlgoliaEquipments(keyword);
        } else {
            setRecords([]);
        }
    }, [keyword]);

    const getAlgoliaEquipments = useCallback(

        _.debounce(async (keyword) => {
           /* if (keyword.length < 3) {
                setRecords([]); // Don't search if less than 3 characters
                return;
            }*/

            setIsLoading(true);
            try {
                const response = await axios.post(url, {
                    params: `query=${keyword}`,
                    filters: 'active=1',
                });
                setRecords(response.data.hits || []);
                setIsSelected(false);
            } catch (error) {
                setRecords([]);
            } finally {
                setIsLoading(false);
            }
        }, 300), // 300ms debounce
        []
    );
    const handleChange = (e) => {
        setKeyword(e.target.value);
    };

    const handleKeyUp = (e) => {
        e.preventDefault();
        setKeyword(e.target.value);
    };
    const handleSelectEquipment= (e) => {
        setIsSelected(true);
        selectEquipment(e)
    }

    useEffect(() => {
        if (updateValue === '') {
            setKeyword('');
            setRecords([]);
            parent.add_asset_form.name[outerIndex] = '';
        }
    }, [updateValue]);

    return (
        <div className="p-4 relative">
            <div className="relative">
                <input
                    type="text"
                    placeholder="Search by equipment name or brand"
                    className="w-full border border-gray-300 p-2 pr-10 rounded-md"
                    value={keyword}
                    onKeyUp={handleKeyUp}
                    onChange={handleChange}
                    name="keyword"
                    autoComplete="off"
                    //onFocus={() => setShowDropdown(true)}
                />
                <FaSearch className="absolute right-3 top-3 text-gray-400"/>
            </div>

            {keyword && !isSelected && (
                <div
                    className="absolute bg-white border border-gray-300 w-[90%] md:w-[96.33%]  rounded-md mt-1 max-h-48 overflow-y-auto z-10">
                    {records.length > 0 ? (
                        records.map((eq) => (
                            <div
                                key={eq.id}
                                className="flex items-center space-x-1 md:space-x-3 p-2 border-b border-gray-300 last:border-b-0 hover:bg-gray-100 cursor-pointer"
                                onClick={() => handleSelectEquipment(eq)}
                            >
                                <img src={eq.image} alt={eq.name_en}
                                     className="w-12 h-12 object-cover rounded"/>
                                <div className="flex-1">
                                    <p className="font-semibold text-sm">{eq.manufacturer.title}</p>
                                    <p className="text-gray-500 text-sm leading-[18px] my-1">{eq.name_en}</p>
                                    <p className="text-gray-600 text-sm">{eq.reference}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="p-2 text-gray-500">No results found</p>
                    )}
                </div>
            )}
        </div>
)
    ;
};

export default AlgoliaEquipmentSearch;
