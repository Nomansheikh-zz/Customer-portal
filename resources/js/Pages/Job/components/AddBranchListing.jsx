import React, {useState, useEffect} from 'react'
import _ from 'lodash';
import { FaEdit } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";
import AddEditBranchModal from "@/Pages/Job/components/AddEditBranchModal";

const AddBranchListing = ({branches ,fetchRestaurant,allPermissions}) => {
    const [isAddEditBranchModalOpen, setIsAddEditBranchModalOpen] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState({});
    const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
    const closeBranchModal = () => {
        setSelectedBranch({})
        setIsAddEditBranchModalOpen(false)
    };
    const openBranchModal = (item) => {
        if(item){
            setSelectedBranch({})
            setSelectedRestaurantId("")
            if(item['branches']){
                setSelectedBranch(item['branches']['data'][0])
                setSelectedRestaurantId(item['branches']['data'][0].encode_restaurant_id)
            }else{
                setSelectedBranch(item)
                setSelectedRestaurantId(item.encode_restaurant_id)
            }
        }
        setIsAddEditBranchModalOpen(true);
    };
  return (

    <div className="overflow-x-auto max-h-[350px] v-scrollbar-custom">
        <table className="w-full min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
                <tr>
                <th className="px-2 py-3 text-left text-[13px] w-[270px]">Branch</th>
                <th className="px-2 py-3 text-left text-[13px] w-[330px]" >Location</th>
                <th className="px-2 py-3 text-left text-[13px] w-[180px]">City</th>
                <th className="px-2 py-3 text-left text-[13px] w-[200px]">Contact Person</th>
                <th className="px-2 py-3 text-left text-[13px] w-[150px]">Contact Number</th>
                <th className="px-2 py-3">Action</th>
                </tr>
            </thead>
            <tbody className='bg-white divide-y divide-gray-200 '>
            {branches.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 ">
                    <td className="px-2 py-3 text-left text-[13px]">{item.title}</td>
                    <td className="px-2 py-3 text-left text-[13px]">{item.address}</td>
                    <td className="px-2 py-3 text-left text-[13px]">{item.city}</td>
                    <td className="px-2 py-3 text-left text-[13px]">{item.contact_name}</td>
                    <td className="px-2 py-3 text-left text-[13px]">{item.phone}</td>
                    <td className="px-2 py-3 text-center">
                        <div className="flex gap-2 justify-center">
                            {allPermissions &&
                            <button className="text-blue-500 hover:text-blue-600" onClick={() => openBranchModal(item)}>
                                <FaEdit />
                            </button>
                            }
                            {/* <button className="text-red-500 hover:text-red-600">
                                <RiDeleteBinLine />
                            </button> */}
                        </div>
                    </td>
                </tr>
                ))}

            </tbody>
        </table>
        <AddEditBranchModal isOpen={isAddEditBranchModalOpen} onClose={closeBranchModal} branch={selectedBranch} restaurant_id={selectedRestaurantId} fetchRestaurant={fetchRestaurant}/>
    </div>
  )
}

export default AddBranchListing;
