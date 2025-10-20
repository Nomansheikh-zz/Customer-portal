import React, { createContext, useContext, useEffect, useState } from 'react';

const PermissionsContext = createContext({
    permissions: [],
    initialPermissions: [],
    hasAllPermissions: false, // Add this field to track has_all_permissions
    setPermissions: ([]) => {},
    resetPermissions: ([]) => {},
    overridePermissions: ([]) => {},
    resetOriginalPermissions: ([]) => {},
});

export const PermissionsProvider = ({ initialPermissions = [], initialHasAllPermissions = false, children }) => {
    const [permissions, setPermissions] = useState(initialPermissions);
    const [hasAllPermissions, setHasAllPermissions] = useState(initialHasAllPermissions);
    const [originalPermissions, setOriginalPermissions] = useState(initialPermissions); // Keep a copy of the original permissions

    const resetPermissions = () => {
        setPermissions([]);
        setHasAllPermissions(false);
    };

    // Reset to original permissions
    const resetOriginalPermissions = () => setPermissions(originalPermissions);

    // Override permissions temporarily
    const overridePermissions = (newPermissions) => setPermissions(newPermissions);

    // When `initialPermissions` change (e.g., on login), update both states
    useEffect(() => {
        setOriginalPermissions(initialPermissions);
        setPermissions(initialPermissions);
    }, [initialPermissions]);
    
    return (
        <PermissionsContext.Provider value={{ permissions, initialPermissions: originalPermissions, hasAllPermissions, setHasAllPermissions, setPermissions, resetPermissions, overridePermissions, resetOriginalPermissions }}>
            {children}
        </PermissionsContext.Provider>
    );
};

export const usePermissions = () => useContext(PermissionsContext);
