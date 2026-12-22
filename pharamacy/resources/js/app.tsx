import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => title ? `${title} - ${appName}` : appName,
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob<{ default: ComponentType<any> }>('./pages/**/*.tsx'),
        ).then((module) => module.default),
    setup({ el, App, props }) {
        const app = (
            <LazyMotion features={domAnimation}>
                <MotionConfig reducedMotion="user">
                    <TooltipProvider delayDuration={0}>
                        <ErrorBoundary>
                            <App {...props} />
                        </ErrorBoundary>
                        <Toaster />
                    </TooltipProvider>
                </MotionConfig>
            </LazyMotion>
        );

        if (!el) return;

        const root = createRoot(el);
        root.render(app);
    },
    progress: false,
});

// This will set light / dark mode on load...
if (typeof window !== 'undefined') {
    initializeTheme();
}
