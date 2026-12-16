import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { MotionConfig } from 'framer-motion';
import NavigationLoader from '@/components/NavigationLoader';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => title || appName,
    layout: () => null,
    strictMode: true,
    withApp(app) {
        return (
            <MotionConfig reducedMotion="user">
                <TooltipProvider delayDuration={0}>
                    <NavigationLoader />
                    {app}
                    <Toaster />
                </TooltipProvider>
            </MotionConfig>
        );
    },
    progress: {
        color: '#0F766E',
    },
});

// This will set light / dark mode on load...
initializeTheme();
