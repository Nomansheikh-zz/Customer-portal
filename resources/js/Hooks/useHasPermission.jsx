import { usePermissions } from '@/Contexts/PermissionsProvider';

const useHasPermission = (permissions, mode = 'any') => {
    const { permissions: userPermissions, hasAllPermissions } = usePermissions();

    // If the user has all permissions, bypass the permission checks
    if (hasAllPermissions) {
      return true;
    }
  
    // Check for 'any' or 'all' mode
    const hasPermission =
      mode === 'all'
        ? permissions.every(permission => userPermissions.includes(permission)) // All required
        : permissions.some(permission => userPermissions.includes(permission)); // Any one
  
    return hasPermission;
};

export default useHasPermission;