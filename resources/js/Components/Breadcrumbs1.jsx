import React from 'react';
import { Link,usePage } from "@inertiajs/react";

const Breadcrumbs = () => {
    const { props } = usePage();
    const breadcrumbs = props.breadcrumbs || [];
    console.log(props);
    return (
        <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
                {/* Always start with the home breadcrumb */}
                <li className="breadcrumb-item">
                    <Link href="/">Home</Link>
                </li>

                {/* Dynamically render the rest of the breadcrumbs */}
                {breadcrumbs.map((breadcrumb, index) => {
                    const isLast = index === breadcrumbs.length - 1;

                    return (
                        <li key={index} className={`breadcrumb-item ${isLast ? 'active' : ''}`}>
                            {isLast ? (
                                // If it's the last part of the path, just display the text without a link
                                breadcrumb.text
                            ) : (
                                // Otherwise, create a link to the current breadcrumb item
                                <Link href={breadcrumb.url}>{breadcrumb.text}</Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};

export default Breadcrumbs;
