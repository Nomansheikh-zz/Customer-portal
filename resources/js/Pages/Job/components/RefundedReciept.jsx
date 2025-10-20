import React, {useState, useEffect} from 'react'
import { IoClose } from "react-icons/io5";




const RefundedReciept = ({isOpen, onClose, jobData , file}) => {

    const handleCloseBtn = (e) => {
        e.preventDefault()
        onClose();
    };

    if (!isOpen) return null;
  return (
    <form>
      <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[10px]">
        <div className="relative bg-white p-[20px] rounded-md w-[500px]">
          {/* Modal Header */}
          <div className="flex justify-between ">
            <span onClick={handleCloseBtn} className={`text-gray-500 hover:text-gray-700 text-[26px] cursor-pointer mt-[4px] ml-auto`}>
                <IoClose className='text-[24px]' />
            </span>
          </div>

          {/* Modal Content */}
            <div className="pt-[20px] pb-[10px] overflow-y-auto">
                <img className="w-full h-[350px] max-h-[350px]  object-contain" src={file} alt="Preview" />
            </div>

        </div>
      </div>
    </form>
  )
}

export default RefundedReciept;
