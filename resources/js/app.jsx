import './bootstrap';
import '../css/app.css';

import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { PermissionsProvider } from '@/Contexts/PermissionsProvider';

const appName = window.document.getElementsByTagName('title')[0]?.innerText || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./Pages/${name}.jsx`, import.meta.glob('./Pages/**/*.jsx')),
    setup({ el, App, props }) {
        const { permissions = [], is_all_permission } = props.initialPage.props.auth.permission_checks || {};
        const roleTitle = props.initialPage.props.auth.user?.role?.title;
        const hasAllPermissions = is_all_permission || roleTitle === 'Customer';

        const root = createRoot(el);
        root.render(<PermissionsProvider initialPermissions={permissions} initialHasAllPermissions={hasAllPermissions}>
            <App {...props} />
        </PermissionsProvider>);
    },
    progress: {
        color: '#4B5563',
    },
});
