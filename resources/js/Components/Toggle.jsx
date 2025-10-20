// src/Toggle.js
import React, { useEffect, useState } from 'react';

const Toggle = ({status,toggleSwitch,id}) => {
    return (
        <div className="flex items-center">
            <div
                className={`w-10 h-6 flex items-center bg-gray-300 rounded-full p-1 cursor-pointer ${status === 'active' ? 'bg-green-500' : 'bg-gray-300'}`}
                onClick={()=>toggleSwitch(status,id)}
            >
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-300 ease-in-out ${status === 'active' ? 'translate-x-4' : ''}`}></div>
            </div>
        </div>
  );
};

export default Toggle;
