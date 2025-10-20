import React from 'react';
import useHasPermission from '@/Hooks/useHasPermission';
import { Link } from '@inertiajs/react';

const LinkWrapper = ({ permissions, mode = 'any', children, ...props }) => {
    const hasPermission = useHasPermission(permissions, mode);
    const Wrapper = hasPermission ? Link : 'div';

    // Create a filtered version of props
    const filteredProps = { ...props };
    if (!hasPermission) {
        delete filteredProps.href; // Remove href if permission is missing
    }

    return <Wrapper {...(hasPermission ? props : { className: `${props.className} cursor-not-allowed opacity-50` })}>
        {children}
    </Wrapper>;
};
  
export default LinkWrapper;