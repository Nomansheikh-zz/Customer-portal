import {Head, Link, useForm} from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from "@/Components/PrimaryButton";
import React, {useState,useEffect} from 'react';
import { FiEdit } from "react-icons/fi";
import { FaCircleArrowRight } from "react-icons/fa6";

export default  function Add({auth,item}) {
  
    return(
        <AuthenticatedLayout
            auth={auth}
            header={""}
            pageTitle="Review Job"
        >
           <div className="py-5 md:px-0 px-3">
            <div className="xl:container mx-auto  lg:px-5 space-y-6">
                <div className='bg-[#fff] px-[25px] pt-[25px] pb-[35px] shadow-md rounded-md'>
                    <h2 className='mb-[20px] text-[22px]'>Request a Service</h2>
                    <div className='grid grid-cols-12 gap-6'>
                        <div className='col-span-12 lg:col-span-7 gap-6 md:px-0 px-[15px]'>
                            <div className='border rounded-md h-[100%]'>
                                <div className='flex justify-between px-[15px] py-[15px] bg-[#f8f8fa]'>
                                    <span
                                    className='text-[#6a6a72] text-[14px] md:text-[16px] uppercase font-[500] '>Service Details</span>
                                    <span className='cursor-pointer'>
                                        <FiEdit className='text-[#6a6a72] text-[22px]'/>
                                    </span>
                                </div>

                                <div className='px-[15px] py-[15px]'>
                                    <div className='flex items-center justify-between'>
                                        <span className='text-[16px]'>Regular Maintenance</span>
                                        <span className='bg-[#75890c] text-[#fff] text-[14px] rounded-[2px] px-[14px] py-[5px]'>Dec 11, 2024 2 PM-4 PM</span>
                                    </div>
                                    <p className='mt-[20px] text-[14px]'>W34H+259, Plot B 21, Block 13 A Gulshan-e-Iqbal, Karachi, Karachi City, Sindh, Pakistan</p>
                                    <span className='block text-[16px] font-[500] mt-[10px]'>Customer: <span className='font-[400]'>Muhammad</span></span>

                                </div>
                            </div>
                        </div>
                        <div className='col-span-12 lg:col-span-5'>
                            <div className='border rounded-md h-[100%]'>
                                <div className='flex justify-between px-[15px] py-[15px] bg-[#f8f8fa]'>
                                    <span
                                    className='text-[#6a6a72] text-[14px] md:text-[16px] uppercase font-[500] '>Service Problem</span>
                                    <span className='cursor-pointer'>
                                        <FiEdit className='text-[#6a6a72] text-[22px]'/>
                                    </span>
                                </div>
                                <div className='px-[15px] py-[15px]'>
                                    <p className='text-[14px]'>W34H+259, Plot B 21, Block 13 A Gulshan-e-Iqbal, Karachi, Karachi City, Sindh, Pakistan</p>
                                </div>
                            </div>

                        </div>
                    </div>
                    <div className="flex items-center justify-end mt-4">
                        <PrimaryButton className="ml-4 py-3 px-4 ">
                        <span className='text-[16px]'>Request Service</span> <FaCircleArrowRight className='text-[16px] ml-2 color-[#fff]'/>
                        </PrimaryButton>
                    </div>
                </div>

            </div>

           </div>

        </AuthenticatedLayout>

    );
}
