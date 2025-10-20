import React, { useState } from "react";
import SearchFilter from "@/Components/SeachFilter";
import { Link } from "@inertiajs/react";

const Listing = ({ title, header, data, technicians,onRowSelect , items,onFilterChange, onDateChange,openModal,selectedTechnician, electsedItem, onTechnicianSelect, onItemSelect, onStatusChangeInList  }) => {
    const [selectedRowId, setSelectedRowId] = useState(null); // State to store the selected row id

    const handleUpdateClick = (rowId,fab,doc,material) => {
        // Call the onRowSelect function passed from the List component
        onRowSelect(rowId,fab,doc,material);
        openModal(); // Open the modal
        // Set other states or perform actions as needed
    };
    const getRowClassName = (rowId) => {
        return selectedRowId === rowId ? "bg-gray-200" : "";
    };

    const getColorStyle = (value) => {
        const backgroundColor = value === 'Incomplete' ? '#FFCCCC' : '#C8E6C9'; // Soft red and green tones
        return {
            backgroundColor,
            padding: '4px 8px',
            borderRadius: '4px',
            color: '#000' // Black text color for better contrast
        };
    };
    const handleStatusChange = (status) => {
        onStatusChangeInList(status); // Pass the status data to the List component
    };

    const formatTime = (timeString) => {
        if (!timeString) return ""; // Check if timeString is provided
        return timeString.split(':').slice(0, 2).join(':');
    };

    return (
        <div>
            <h2 className="mt-0 mb-3 text-xl text-neutral-950 font-semibold">{title}</h2>
            <SearchFilter technicians={technicians}
                          items={items}
                          onFilterChange={onFilterChange}
                          onDateChange={onDateChange}
                          selectedTechnician={selectedTechnician}
                          selectedItem={selectedItem}

                          onTechnicianSelect={onTechnicianSelect}
                          onStatusChange={handleStatusChange} // Pass handleStatusChange as prop
                          onItemSelect={onItemSelect} /> {/* Pass the onDateChange prop */}
            <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    {header?.map((head, index) => (
                        <td key={index} className="px-4 py-3 whitespace-nowrap text-sm font-semibold">{head}</td>
                    ))}
                </tr>
                </thead>
                <tbody className="bg-white  divide-gray-200">
                {data?.length === 0 ? (
                    <tr>
                        <td colSpan={header.length} className="text-center py-4" style={{ textAlign: 'center' }}>
                            <b>No data available</b>
                        </td>
                    </tr>
                ) : (
                    data?.map((item, index) => (
                        <tr key={index} className={getRowClassName(item.id)} >
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[2%]">{item.pwo_schedule.pwo}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[2%]">{item.pwo_schedule.production_date}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[3%]">
                                <span className="inline-flex items-center rounded-md bg-yellow-50 px-3 py-1 text-sm font-medium"
                                      style={{backgroundColor: item?.status?.color, borderColor: "#ffc107"}}>
                                    {item?.status?.title && item.status.title.charAt(0).toUpperCase() + item.status.title.slice(1)}
                                </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[20%] text-wrap">{item.operations.title}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[3%]">
                                <span style={getColorStyle(item.fabrication)}>{item.fabrication}</span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[3%]">
                                <span style={getColorStyle(item.document)}>{item.document}</span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[3%]">
                                <span style={getColorStyle(item.wh_material)}>{item.wh_material}</span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[25%] text-wrap">{item.title}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm w-[5%]">{formatTime(item.operation_start)} - {formatTime(item.operation_end)}</td>
                            <td className="text-left">
                                <div className="relative inline-block text-left w-[5%]">
                                    {/*<button type="button" onClick={openModal} className="block text-white bg-blue-700 hover:bg-blue-800 focus:ring-2 focus:outline-none focus:ring-blue-300 font-regular rounded-md text-sm px-3 py-1 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">Update</button>*/}
                                    <button type="button" onClick={() => handleUpdateClick(item.id, item.fabrication, item.document, item.wh_material)} className="block text-white bg-blue-700 hover:bg-blue-800 focus:ring-2 focus:outline-none focus:ring-blue-300 font-regular rounded-md text-sm px-3 py-1 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">Update</button>
                                </div>
                            </td>
                        </tr>
                    ))
                )}
                </tbody>
            </table>
            </div>
        </div>
    );
}

export default Listing;
