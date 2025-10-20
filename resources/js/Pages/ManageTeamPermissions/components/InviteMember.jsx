import React, {useState, useEffect} from 'react'
import {useForm, usePage} from '@inertiajs/react';
import _ from 'lodash';
import { IoClose } from "react-icons/io5";
import TextInput from '@/Components/TextInput';
import InputLabel from "@/Components/InputLabel";
import { MdClear} from "react-icons/md";
import { FiSearch } from "react-icons/fi";
import InputError from "@/Components/InputError";

const InviteMember = ({ isOpen, onClose,selectedRestaurants,isAdmin}) => {

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number: "",
  });
    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        email: "",
        phone_number: "",
        is_all_permission : 0,
        selectedRestaurants : null
    });
    useEffect(() => {
        if(selectedRestaurants){
            setData((prev) => ({
                ...prev,
                selectedRestaurants: selectedRestaurants
            }));
        }
    },[selectedRestaurants]);
    useEffect(() => {
        if(isAdmin){
            setData((prev) => ({
                ...prev,
                is_all_permission: isAdmin ? 1 : 0
            }));
        }
    },[isAdmin]);
  // Handle Input Change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };



    const handleCloseBtn = (e) => {
    e.preventDefault()
    onClose();
    };

    const submitInvite = (e) => {
        e.preventDefault();
        post(route("invite.customer.member"));
    };
    const handleOnChange = (event) => {
        setData(event.target.name, event.target.type === 'checkbox' ? event.target.checked : event.target.value);
    };
  if (!isOpen) return null;
  return (

      <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[5px] py-[5px]">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-[650px] max-h-full overflow-auto">
              {/* Modal Header */}
              <div className="flex justify-between items-start p-4 border-b">
                  <h3 className="text-[16px] md:text-xl lg:text-xl font-semibold">Invite Member</h3>
                  <span onClick={handleCloseBtn}
                        className="text-gray-500 hover:text-gray-700 text-[26px] cursor-pointer mt-[4px]">
        <IoClose className="text-[24px]"/>
      </span>
              </div>

              {/* Modal Content */}
              <div className="p-4 ">
                  <form onSubmit={submitInvite}>
                      <div className="flex flex-wrap pt-[6px] pb-[10px]">
                          <div className="mb-[20px] flex-[0_0_100%]">
                              <InputLabel htmlFor="name" value="Name*" className="mb-1"/>
                              <TextInput
                                  name="name"
                                  value={data.name}
                                  onChange={handleOnChange}
                                  className="w-full"
                                  type="text"
                                  placeholder="Enter your name"
                              />
                              <InputError message={errors.name} className="mt-2"/>
                          </div>

                          <div className="mb-[20px] flex-[0_0_100%] md:flex-[0_0_50%] md:pr-[10px]">
                              <InputLabel htmlFor="email" value="Email*" className="mb-1"/>
                              <TextInput
                                  name="email"
                                  value={data.email}
                                  onChange={handleOnChange}
                                  className="w-full"
                                  type="email"
                                  placeholder="Enter your email"
                              />
                              <InputError message={errors.email} className="mt-2"/>
                          </div>

                          <div className="mb-[20px] flex-[0_0_100%] md:flex-[0_0_50%] md:pl-[10px]">
                              <InputLabel htmlFor="phone_number" value="Phone*" className="mb-1"/>
                              <TextInput
                                  name="phone_number"
                                  value={data.phone_number}
                                  onChange={handleOnChange}
                                  className="w-full"
                                  type="tel"
                                  placeholder="Enter your phone number"
                              />
                              <InputError message={errors.phone_number} className="mt-2"/>
                          </div>
                      </div>

                      {/* Modal Footer - Moved Inside the Form */}
                      <div className="flex justify-end flex-col pt-4 border-t">
                          <div className="flex justify-end">
                              <button
                                  type="submit"
                                  className={`${processing && 'pointer-events-none disabled'} min-h-[36px] relative flex items-center justify-center w-[83px] text-white font-medium rounded-lg text-sm px-5 pt-[8px] pb-[8px] bg-[#4994ec] hover:bg-[#3f80cd] transition-all focus:outline-none`}
                              >
                                  {processing ? (
                                      <span
                                          className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                                  ) : (
                                      'Submit'
                                  )}
                              </button>
                          </div>
                      </div>
                  </form>
              </div>
          </div>
      </div>

  )
}

export default InviteMember;
