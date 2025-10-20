import React from 'react';
import PropTypes from 'prop-types';
import useHasPermission from '@/Hooks/useHasPermission';

const HasPermission = ({ permissions, mode = 'any', children, fallback = null }) => {
    const hasPermission = useHasPermission(permissions, mode);

    if (!hasPermission) {
        return fallback ? <>{fallback}</> : null; // Render fallback if provided, otherwise render nothing
    }

    return <>{children}</>;
};

// Prop validation
HasPermission.propTypes = {
    permissions: PropTypes.arrayOf(PropTypes.string).isRequired, // Array of permission strings
    mode: PropTypes.oneOf(['any', 'all']), // Restrict mode to 'any' or 'all'
    children: PropTypes.node.isRequired, // Children to render when permission is granted
    fallback: PropTypes.node, // Optional fallback content
};
  
export default HasPermission;
