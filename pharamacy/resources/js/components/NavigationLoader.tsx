import { router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export default function NavigationLoader() {
    const [loading, setLoading] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        const removeStart = router.on('start', () => {
            if (timerRef.current) window.clearTimeout(timerRef.current);
            timerRef.current = window.setTimeout(() => setLoading(true), 80);
        });

        const stop = () => {
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
                timerRef.current = null;
            }
            setLoading(false);
        };

        const removeFinish = router.on('finish', stop);

        return () => {
            removeStart();
            removeFinish();
            if (timerRef.current) window.clearTimeout(timerRef.current);
        };
    }, []);

    return (
        <AnimatePresence>
            {loading && (
                <motion.div
                    initial={{ scaleX: 0, opacity: 0.9 }}
                    animate={{ scaleX: 0.85, opacity: 1 }}
                    exit={{ scaleX: 1, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    style={{ backgroundColor: 'var(--p-primary, #0F766E)', transformOrigin: 'left' }}
                    className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none"
                />
            )}
        </AnimatePresence>
    );
}
