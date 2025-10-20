import React, {useState, useEffect} from 'react'
import { IoClose } from "react-icons/io5";
import moment from 'moment';
import { GrHistory } from "react-icons/gr";

const ActivityLog = ({jobHistoryData}) => {

    const [isLogModalOpen, setIsLogModalOpen] = useState(false);
    
    const LogModal = () => {
        setIsLogModalOpen(true);
    }

    const closeLogModal = () => {
        setIsLogModalOpen(false)
    };

  return (
    <div>
        <span
            onClick={LogModal}
            className="md:mr-[15px] flex items-center cursor-pointer bg-[#707275] hover:bg-[#707275] min-w-[90px] text-white block rounded text-center pt-[6px] pb-[7px] px-[15px] font-[500] text-[16px] transition-all md:mr-0 mr-[5px]">
            <GrHistory className='mr-2 text-[14px]'/> Logs
        </span>

        {isLogModalOpen && (
            <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[10px]">
                <div className="bg-white rounded-lg shadow-lg  w-full max-w-[850px] max-h-full overflow-y-auto">
                    {/* Modal Header */}
                    <div className="flex justify-between items-start p-4 border-b">
                        <h3 className="text-[16px] md:text-xl lg:text-xl font-semibold">Activity Logs</h3>
                        <span onClick={closeLogModal} className={`text-gray-500 hover:text-gray-700 text-[26px] cursor-pointer mt-[4px]`}>
                            <IoClose className='text-[24px]' />
                        </span>
                    </div>

                    {/* Modal Content */}
                    <div className="pt-[25px] pb-[30px] px-[15px]">
                        <div className='mb-[20px]'>
                            <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg max-h-[400px] overflow-y-auto ">
                                <table className="table-auto min-w-full divide-y divide-gray-200 shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                                    <thead className="bg-gray-50 sticky top-0">
                                        <tr>
                                            <th scope="col" className="px-2 md:px-4 py-3 text-[13px]  font-medium tracking-wider text-left text-gray-500 uppercase min-w-[200px] w-[400px]">
                                                Activity 
                                            </th>
                                            <th scope="col" className="px-2 md:px-4 py-3 text-[13px]  font-medium tracking-wider text-left text-gray-500 uppercase min-w-[200px] w-[250px]">
                                                User
                                            </th>
                                            <th scope="col" className="px-2 md:px-4 py-3 text-[13px]  font-medium tracking-wider text-left text-gray-500 uppercase min-w-[180px] w-[180px]">
                                                Platform
                                            </th>
                                            <th scope="col" className=" px-2 md:px-4 py-3 text-[13px]  font-medium tracking-wider text-left text-gray-500 uppercase  min-w-[160px] w-[300px]">
                                                Date & Time
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                    {jobHistoryData && jobHistoryData.length > 0 ? (
                                        jobHistoryData.map((log, key) => (
                                            <tr key={key}>
                                                <td className="px-2 md:px-4 py-4 text-[13px] text-gray-500  max-w-[200px]">
                                                    <span className='text-[13px] block font-[500]'>{log.module.replace(/_/g, ' ')}</span>
                                                </td>
                                                
                                                <td className="px-2 md:px-4 py-4 text-[13px] text-gray-500  max-w-[200px]">
                                                    {log.user.first_name} {log.user.last_name}
                                                </td>

                                                <td className="px-2 md:px-4 py-4 text-[13px] text-gray-500  max-w-[180px]">
                                                    {log.is_mobile ? 'Mobile' : 'Web' }
                                                </td>

                                                <td className="px-2 md:px-4 py-4 text-[13px] text-gray-500  max-w-[300px]">
                                                    <span className='text-[13px] text-[#4c657a]'>{moment(log.formated_created_at).format("MMMM DD, YYYY h:mmA")}</span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-2 md:px-4 py-4 text-[12px] text-gray-500  max-w-[200px] text-center">
                                                No record found.
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}    
    </div>
  )
}

export default ActivityLog;
