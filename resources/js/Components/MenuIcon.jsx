import react, { useState } from 'react';
import { TfiAlignJustify } from "react-icons/tfi";

const  MenuIcon =() =>  {

    const openMenu = () => {
        document.body.classList.add("menu-open");
    };


    return (
           
        <div>
            <TfiAlignJustify onClick={openMenu} className='md:mr-[45px] cursor-pointer w-[21px] h-[21px] ml-[14px] md:hidden'/>

        </div>  
    );
};

export default MenuIcon;


