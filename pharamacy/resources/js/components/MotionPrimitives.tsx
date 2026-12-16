import { motion } from 'framer-motion';
import type { PropsWithChildren } from 'react';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PageTransition({ pageKey, children }: PropsWithChildren<{ pageKey: string }>) {
    return (
        <motion.div
            key={pageKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
        >
            {children}
        </motion.div>
    );
}

export function RevealSection({
    children,
    className = '',
    delay = 0,
}: PropsWithChildren<{ className?: string; delay?: number }>) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.28, delay, ease: EASE_OUT_EXPO }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function BentoCard({
    children,
    className = '',
    hover = true,
}: PropsWithChildren<{ className?: string; hover?: boolean }>) {
    return (
        <motion.div
            whileHover={hover ? { y: -2 } : undefined}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            style={{ backgroundColor: 'var(--p-surface)' }}
            className={`rounded-3xl border border-slate-200/90 shadow-xs transition-colors ${className}`}
        >
            {children}
        </motion.div>
    );
}

export function StaggerGrid({
    children,
    className = '',
}: PropsWithChildren<{ className?: string }>) {
    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            variants={{
                hidden: {},
                visible: {
                    transition: {
                        staggerChildren: 0.04,
                    },
                },
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function StaggerItem({
    children,
    className = '',
}: PropsWithChildren<{ className?: string }>) {
    return (
        <motion.div
            variants={{
                hidden: { opacity: 0, y: 10 },
                visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.28, ease: EASE_OUT_EXPO },
                },
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
