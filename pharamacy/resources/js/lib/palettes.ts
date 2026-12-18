import type { CSSProperties } from 'react';

export interface ThemePalette {
    id: string;
    name: string;
    tagline: string;
    color_primary: string;
    color_secondary: string;
    color_accent: string;
    color_background: string;
    color_surface: string;
    color_text: string;
}

export const CURATED_PALETTES: ThemePalette[] = [
    {
        id: 'clinical-jade',
        name: 'Clinical Jade (Default)',
        tagline: 'Botanical jade & deep navy ink for high-trust clinical clarity',
        color_primary: '#0F766E',
        color_secondary: '#0B1324',
        color_accent: '#0D9488',
        color_background: '#F7FAF9',
        color_surface: '#FFFFFF',
        color_text: '#0B1324',
    },
    {
        id: 'apothecary-cobalt',
        name: 'Apothecary Cobalt',
        tagline: 'Precision cobalt & midnight slate for modern hospital pharmacies',
        color_primary: '#1D4ED8',
        color_secondary: '#0F172A',
        color_accent: '#0284C7',
        color_background: '#F8FAFC',
        color_surface: '#FFFFFF',
        color_text: '#0F172A',
    },
    {
        id: 'botanical-sage',
        name: 'Botanical Sage',
        tagline: 'Forest sage & warm linen for neighborhood apothecaries',
        color_primary: '#15803D',
        color_secondary: '#0D261B',
        color_accent: '#16A34A',
        color_background: '#F8FAF8',
        color_surface: '#FFFFFF',
        color_text: '#111827',
    },
    {
        id: 'editorial-charcoal',
        name: 'Editorial Charcoal',
        tagline: 'Obsidian slate & warm paper for authoritative editorial presence',
        color_primary: '#1E293B',
        color_secondary: '#090D16',
        color_accent: '#0369A1',
        color_background: '#FAF9F6',
        color_surface: '#FFFFFF',
        color_text: '#0F172A',
    },
    {
        id: 'royal-sapphire',
        name: 'Royal Sapphire Care',
        tagline: 'Deep sapphire & crisp mist for institutional pharmacy portals',
        color_primary: '#3730A3',
        color_secondary: '#1E1B4B',
        color_accent: '#0284C7',
        color_background: '#F8FAFC',
        color_surface: '#FFFFFF',
        color_text: '#0F172A',
    },
];

export function getThemeCssVars(settings?: {
    color_primary?: string;
    color_secondary?: string;
    color_accent?: string;
    color_background?: string;
    color_surface?: string;
    color_text?: string;
} | null): CSSProperties {
    const primary = settings?.color_primary || '#0F766E';
    const secondary = settings?.color_secondary || '#0B1324';
    const accent = settings?.color_accent || '#0D9488';
    const bg = settings?.color_background || '#F7FAF9';
    const surface = settings?.color_surface || '#FFFFFF';
    const text = settings?.color_text || '#0B1324';

    return {
        '--p-primary': primary,
        '--p-secondary': secondary,
        '--p-accent': accent,
        '--p-bg': bg,
        '--p-surface': surface,
        '--p-text': text,
        '--p-primary-soft': `color-mix(in srgb, ${primary} 11%, transparent)`,
        '--p-primary-border': `color-mix(in srgb, ${primary} 26%, transparent)`,
        '--p-primary-deep': `color-mix(in srgb, ${primary} 68%, #071917)`,
        '--p-primary-darker': `color-mix(in srgb, ${primary} 48%, #051211)`,
    } as CSSProperties;
}
