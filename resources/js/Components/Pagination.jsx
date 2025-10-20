import { useState } from "react";
import { ImArrowLeft2, ImArrowRight2  } from "react-icons/im";
const Pagination = ({ currentPage, lastPage, onPageChange }) => {
    const renderPageNumbers = () => {
        const pageNumbers = [];
        const [maxVisiblePages, setMaxVisiblePages] = useState(window.outerWidth < 991 ? 1 : 10)
        // console.log(maxVisiblePages);
        // Calculate the block of 10 pages based on the current page
        const startPage = Math.floor((currentPage - 1) / maxVisiblePages) * maxVisiblePages + 1;
        const endPage = Math.min(startPage + maxVisiblePages - 1, lastPage);

        // Render the first page if not included in the visible range
        if (startPage > 1) {
            pageNumbers.push(
                <button
                    key={1}
                    onClick={() => onPageChange(1)}
                    className={`mx-1 px-3 py-1 rounded-md ${currentPage === 1 ? 'bg-gray-300' : 'bg-gray-200 hover:bg-gray-300'}`}
                >
                    {1}
                </button>
            );
            // Add ellipsis if the start page is greater than 2
            if (startPage > 2) {
                pageNumbers.push(<span key="ellipsis-start">...</span>);
            }
        }

        // Render the range of pages for the current block
        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(
                <button
                    key={i}
                    onClick={() => onPageChange(i)}
                    className={`mx-1 px-3 py-2 rounded-md ${currentPage === i ? 'bg-gray-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
                >
                    {i}
                </button>
            );
        }

        // Render the last page if not included in the visible range
        if (endPage < lastPage) {
            if (endPage < lastPage - 1) {
                pageNumbers.push(<span key="ellipsis-end">...</span>);
            }
            pageNumbers.push(
                <button
                    key={lastPage}
                    onClick={() => onPageChange(lastPage)}
                    className={`mx-1 px-3 py-1 rounded-md ${currentPage === lastPage ? 'bg-gray-300' : 'bg-gray-200 hover:bg-gray-300'}`}
                >
                    {lastPage}
                </button>
            );
        }

        return pageNumbers;
    };

    return (
        <div className="flex flex-row justify-between mt-4 items-center">
            <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="bg-gray-200 px-2 md:px-4 py-2 rounded-md disabled:opacity-50 mb-2 md:mb-0 md:mr-2 md:inline-block hidden">Previous</button>
            <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="bg-gray-200 px-2 md:px-4 py-2 text-[14px] rounded-md disabled:opacity-50 mr-2 md:hidden"><ImArrowLeft2 /></button>
            <div className="flex justify-center md:justify-start pagination-button-wrp">
                {renderPageNumbers()}
            </div>
            <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === lastPage} className="bg-gray-200 px-2 md:px-4 py-2 rounded-md disabled:opacity-50 w-[55px] md:w-[92px] ml-2 md:inline-block hidden">Next</button>
            <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === lastPage} className="bg-gray-200 px-2 md:px-4 py-2 text-[14px] rounded-md disabled:opacity-50 ml-2 md:hidden"><ImArrowRight2 /></button>
        </div>
    );
};

export default Pagination;
