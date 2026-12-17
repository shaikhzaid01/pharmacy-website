import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import NavigationLoader from '@/components/NavigationLoader';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => title ? `${title} - ${appName}` : appName,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const app = (
            <MotionConfig reducedMotion="user">
                <TooltipProvider delayDuration={0}>
                    <NavigationLoader />
                    <App {...props} />
                    <Toaster />
                </TooltipProvider>
            </MotionConfig>
        );

        if (!el) return;

        const root = createRoot(el);
        root.render(app);
    },
    progress: {
        color: '#0F766E',
    },
});

// This will set light / dark mode on load...
if (typeof window !== 'undefined') {
    initializeTheme();
}
