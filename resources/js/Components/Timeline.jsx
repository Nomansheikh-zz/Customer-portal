import React from 'react';
import {formatTime} from "@/Components/utils";
const Timeline = ({ statusHistories }) => {
    return (
        <>
        <ul className='mt-4 mb-2 min-h-[230px] max-h-[230px] overflow-y-scroll'>
            {statusHistories.map(history => (
                <li key={history.id} className='relative pl-[85px] before:absolute before:w-[1px] before:bg-[#48a9fe]
                    before:left-[68px] before:top-0 before:h-[100%] pb-[10px] last:pb-[3px]'>
                        <span className='w-[12px] h-[12px] inline-block border-[2px] border-solid bg-[#fff]
                        border-[#48a9fe] rounded-full absolute left-[63px] top-[5px]'></span>
                    {
                        history.status_id === 1 ?
                        <p className='text-[14px] font-semibold text-orange-600'>{history.text}</p>
                        :
                        <></>
                    }
                    {
                        history.status_id === 2 ?
                        <p className='text-[14px] text-sky-400 font-semibold'>{history.text}</p>
                        :
                        <></>
                    }
                    {
                        history.status_id === 3 ?
                        <p className='text-[14px] text-red-700 font-semibold'>{history.text}</p>
                        :
                        <></>
                    }
                    {
                        history.status_id === 4 ?
                        <p className='text-[14px] text-green-700 font-semibold'>{history.text}</p>
                        :
                        <></>
                    }
                    
                    <span className='absolute top-[2px] text-[12px] text-green-700 font-medium left-0 w-[61px]'>{formatTime(history.formatted_date)}</span>

                    {history.reason && history.reason_id !== null && history.reason_id !== '' ? (
                        <p className='text-[12px] mt-[7px]'> <b>Reason:</b>  {history.reason.title}</p>
                    ) : null}
                </li>
            ))}
        </ul>
        </>
    );
};
export default Timeline ;


