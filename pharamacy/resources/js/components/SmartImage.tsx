import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    priority?: boolean;
    wrapperClassName?: string;
}

/**
 * Progressive image loader with subtle shimmer placeholder and smooth opacity fade-in.
 * Automatically uses `loading="lazy"` and `decoding="async"` for below-the-fold images.
 */
export default function SmartImage({
    src,
    alt = '',
    className,
    wrapperClassName,
    priority = false,
    onLoad,
    ...props
}: SmartImageProps) {
    const [loaded, setLoaded] = useState(false);

    return (
        <div className={cn('relative overflow-hidden', !loaded && 'skeleton-shimmer', wrapperClassName)}>
            <img
                src={src}
                alt={alt}
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={priority ? 'high' : undefined}
                onLoad={(e) => {
                    setLoaded(true);
                    onLoad?.(e);
                }}
                onError={() => setLoaded(true)}
                className={cn(
                    'transition-opacity duration-300 ease-out',
                    loaded ? 'opacity-100' : 'opacity-0',
                    className
                )}
                {...props}
            />
        </div>
    );
}
