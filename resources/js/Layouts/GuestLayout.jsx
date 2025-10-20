import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import SphereyLogo from '../../assets/Spherey-logo.png';

export default function Guest({ children }) {
    return (
        <div className="w-full fixed h-screen lg:min-h-screen flex flex-col justify-center items-center pt-0 sm:pt-0 bg-gray-100">
            <div className='logo'>
                <Link href="/">
                    <img src={SphereyLogo} alt="Logo" className='max-w-[150px]'/>
                </Link>
            </div>

            <div className="w-80 md:w-96 lg:w-128 mt-6 px-6 py-4 bg-white shadow-md overflow-hidden rounded-lg">
                {children}
            </div>
        </div>
    );
}
