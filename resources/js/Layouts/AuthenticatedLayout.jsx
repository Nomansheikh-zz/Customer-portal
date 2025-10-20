import { useState } from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link } from '@inertiajs/react';
import MainMenu from '@/Components/MainMenu';

export default function Authenticated({ auth, header, children, pageTitle = false,showButton = false,jobId = null,jobType = null,jobStatus = null, hideNav = false,AddRestaurantButton=false,openRestaurantModal, className, AddMember=false}) {
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);

    return (
        <div>
            <div className={`min-h-screen bg-gray-100 md:ml-[50px] ${className || ""}`}>
            {!hideNav && (
                <nav className="h-[48px] relative">
                    <div className="mx-auto px-2 md:px-4 sm:px-5 lg:px-6 bg-white border-b border-gray-100 fixed top-[0] w-[100%] z-10 max-w-[100%]">
                        <ApplicationLogo className="block h-9 w-auto fill-current text-gray-800 "
                            pageTitle={pageTitle}
                            showButton={showButton}
                            jobId={jobId}
                            jobType={jobType}
                            jobStatus={jobStatus}
                            AddRestaurantButton={AddRestaurantButton}
                            openRestaurantModal={openRestaurantModal}
                            AddMember={AddMember}
                            auth={auth}
                        />



                                <div className="hidden space-x-8 sm:-my-px sm:ml-10 sm:flex">
                                    {/* <NavLink href={route('scheduler')} active={route().current('scheduler')}>
                                        Dashboard
                                    </NavLink>
                                    <NavLink href={route('technicians.index')} active={route().current('technicians.index')}>
                                        Technicians
                                    </NavLink>
                                    <NavLink href={route('items.index')} active={route().current('items.index')}>
                                        Items
                                    </NavLink>
                                    <NavLink href={route('operations.index')} active={route().current('operations.index')}>
                                        Operations
                                    </NavLink> */}
                                {/*   <NavLink href={route('schedulers.index')} active={route().current('schedulers.index')}>
                                        Scheduler
                                    </NavLink>*/}
                                    {/* <NavLink  href={route('schedulers.create')} active={route().current('schedulers.create')}>
                                        Upload PWO
                                    </NavLink> */}
                                    {/*<li>*/}
                                    {/*    <NavLink to="/services" active={route().current('schedulers.index')}>Scheduler</NavLink>*/}
                                    {/*    <ul>*/}
                                    {/*        <li><NavLink href={route('schedulers.index')} active={route().current('schedulers.index')}>Scheduler</NavLink></li>*/}
                                    {/*        <li><NavLink href={route('schedulers.create')} active={route().current('schedulers.create')}>Upload PWO</NavLink></li>*/}
                                    {/*    </ul>*/}
                                    {/*</li>*/}

                                </div>


                            {/* <div className="hidden sm:flex sm:items-center sm:ml-6">
                                <div className="ml-3 relative">
                                    <Dropdown>
                                        <Dropdown.Trigger>
                                            <span className="inline-flex rounded-md">
                                                <button
                                                    type="button"
                                                    className="inline-flex w-full justify-center  rounded-md bg-white px-3 py-2 text-[14px] font-semibold text-gray-900  ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                                                >
                                                    {auth.user.name}

                                                    <svg
                                                        className="-mr-1 relative top-[1px] right-[-1px] w-5 text-gray-400"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                </button>
                                            </span>
                                        </Dropdown.Trigger>

                                        <Dropdown.Content>
                                            <Dropdown.Link href={route('profile.edit')}>Profile</Dropdown.Link>
                                            <Dropdown.Link href={route('logout')} method="post" as="button">
                                                Log Out
                                            </Dropdown.Link>
                                        </Dropdown.Content>
                                    </Dropdown>
                                </div>
                            </div>

                            <div className="-mr-2 flex items-center sm:hidden">
                                <button
                                    onClick={() => setShowingNavigationDropdown((previousState) => !previousState)}
                                    className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:bg-gray-100 focus:text-gray-500 transition duration-150 ease-in-out"
                                >
                                    <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                                        <path
                                            className={!showingNavigationDropdown ? 'inline-flex' : 'hidden'}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M4 6h16M4 12h16M4 18h16"
                                        />
                                        <path
                                            className={showingNavigationDropdown ? 'inline-flex' : 'hidden'}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>
                            </div> */}

                    </div>

                    {/* <div className={(showingNavigationDropdown ? 'block' : 'hidden') + ' sm:hidden'}>
                        <div className="pt-2 pb-3 space-y-1">
                            <ResponsiveNavLink href={route('scheduler')} active={route().current('scheduler')}>
                                Dashboard
                            </ResponsiveNavLink>
                        </div>

                        <div className="pt-4 pb-1 border-t border-gray-200">
                            <div className="px-4">
                                <div className="font-medium text-base text-gray-800">
                                    {auth.user.name}
                                </div>
                                <div className="font-medium text-sm text-gray-500">{auth.user.email}</div>
                            </div>

                            <div className="mt-3 space-y-1">
                                <ResponsiveNavLink href={route('profile.edit')}>Profile</ResponsiveNavLink>
                                <ResponsiveNavLink method="post" href={route('logout')} as="button">
                                    Log Out
                                </ResponsiveNavLink>
                            </div>
                        </div>
                    </div> */}
                </nav>
                 )}

                {header && (
                    <header className="bg-white shadow">
                        <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">{header}</div>
                    </header>
                )}

                <main>{children}</main>
            </div>
            <MainMenu auth={auth}/>
        </div>
    );
}
