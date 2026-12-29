import { useEffect, useMemo, useRef, useState } from 'react';
import carouselBg from '../../images/aashadow-image.jpg';
import { imageUrl } from '../projectPages/galleryData';

const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1622675363311-3e1904dc1885?ixlib=rb-4.0.3&auto=format&fit=crop&w=870&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=870&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=870&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=870&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cd4f?q=80&w=870&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=870&auto=format&fit=crop',
];

const shuffle = (arr) => {
    const list = [...arr];
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
};

const expandForLoop = (images) => {
    const base = images.length > 0 ? images : FALLBACK_IMAGES;
    let list = [...base];
    while (list.length < 8) list = [...list, ...base];
    return list;
};

const ProjectMarquee = ({ images, direction = 'rtl', paused = false }) => {
    const loop = useMemo(() => {
        const base = expandForLoop(images);
        return [...base, ...base];
    }, [images]);

    const duration = Math.max(36, loop.length * 2.4);
    const trackClass = direction === 'ltr' ? 'stats-marquee-track stats-marquee-ltr' : 'stats-marquee-track stats-marquee-rtl';

    return (
        <div style={{
            flex: 1,
            overflow: 'hidden',
            borderRadius: '14px',
            position: 'relative',
            minHeight: 0,
        }}>
            <div
                className={trackClass}
                style={{
                    animationDuration: `${duration}s`,
                    animationPlayState: paused ? 'paused' : 'running',
                }}
            >
                {loop.map((src, i) => (
                    <div
                        key={`${src}-${i}`}
                        style={{
                            flexShrink: 0,
                            width: 200,
                            height: '100%',
                            marginRight: 14,
                            borderRadius: 12,
                            overflow: 'hidden',
                        }}
                    >
                        <img
                            src={imageUrl(src, 480)}
                            loading="lazy"
                            decoding="async"
                            alt="project"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: 'block',
                            }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

function useCountProgress(animate) {
    const ref = useRef(null);
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        if (!animate) return;
        if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setProgress(1);
            return;
        }
        let frame;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            const start = performance.now();
            const tick = now => {
                const t = Math.min(1, Math.max(0, (now - start) / 7000));
                setProgress(t);
                if (t < 1) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        }, { threshold: 0.5 });
        observer.observe(ref.current);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [animate]);
    return [ref, progress];
}

function CountUp({ value, progress }) {
    const count = Math.floor(parseInt(value, 10) * progress);
    return <span style={{ fontVariantNumeric: 'tabular-nums' }}>
        <span aria-hidden="true">{count}{value.endsWith('+') ? '+' : ''}</span>
        <span className="visually-hidden">{value}</span>
    </span>;
}

export default function Stats({ animate = false }) {
    const [statsRef, progress] = useCountProgress(animate);
    const [projectImages, setProjectImages] = useState([]);
    const [carouselPaused, setCarouselPaused] = useState(false);

    useEffect(() => {
        fetch('/api/data/')
            .then(r => r.json())
            .then(({ projects }) => {
                const urls = (projects || []).flatMap(p => {
                    const main = p.mainPicture ? [p.mainPicture] : [];
                    const interiors = (Array.isArray(p.images) ? p.images : []).filter(Boolean);
                    return [...main, ...interiors];
                });
                setProjectImages(shuffle([...new Set(urls)]));
            })
            .catch(() => {});
    }, []);

    const { topImages, bottomImages } = useMemo(() => {
        const source = projectImages.length > 0 ? projectImages : shuffle([...FALLBACK_IMAGES]);
        const top = source.filter((_, i) => i % 2 === 0);
        const bottom = source.filter((_, i) => i % 2 === 1);
        return {
            topImages: top.length > 0 ? shuffle(top) : shuffle(source),
            bottomImages: bottom.length > 0 ? shuffle(bottom) : shuffle(source),
        };
    }, [projectImages]);

    const stats = [
        { data: '200', title: 'Customers' },
        { data: '20+', title: 'Projects' },
        { data: '5+', title: 'Cities' },
    ];

    return (
        <section style={{ background: '#fafafa', padding: '16px 16px 48px' }}>
            <style>{`
                .stats-marquee-track {
                    display: flex;
                    width: max-content;
                    height: 100%;
                    will-change: transform;
                }
                .stats-marquee-ltr {
                    animation: statsMarqueeLTR linear infinite;
                }
                .stats-marquee-rtl {
                    animation: statsMarqueeRTL linear infinite;
                }
                @keyframes statsMarqueeLTR {
                    0%   { transform: translateX(-50%); }
                    100% { transform: translateX(0); }
                }
                @keyframes statsMarqueeRTL {
                    0%   { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
            `}</style>

            <div
                className="row max-w-screen-xl mx-auto px-4 text-gray-600 gap-x-12 items-start justify-between lg:flex md:px-8"
                style={{ display: 'flex', margin: '0' }}
            >
                <div className="col-md-7 sm:hidden lg:block lg:max-w-xl">
                    <div
                        onMouseEnter={() => setCarouselPaused(true)}
                        onMouseLeave={() => setCarouselPaused(false)}
                        style={{
                            borderRadius: '20px',
                            height: '100%',
                            width: '100%',
                            minHeight: 580,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 14,
                            overflow: 'hidden',
                            border: '2px solid #e5c77a',
                            padding: 14,
                            boxSizing: 'border-box',
                            position: 'relative',
                            backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.72)), url(${carouselBg})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            cursor: 'default',
                        }}
                    >
                        <ProjectMarquee images={topImages} direction="ltr" paused={carouselPaused} />
                        <ProjectMarquee images={bottomImages} direction="rtl" paused={carouselPaused} />
                    </div>
                </div>

                <div className="stat-container col-md-5 mt-6 gap-12 sm:mt-0 md:flex lg:block">
                    <div className="max-w-2xl">
                        <h3 className="text-gray-800 text-3xl font-semibold sm:text-4xl">
                            We do our best to make customers happy
                        </h3>
                        <p className="mt-3 max-w-xl">
                            We are committed to delivering quality, transparency, and personalized service at every stage. From planning to handover, we listen to your needs, maintain high standards, and work to turn your vision into a home you’ll be proud of.
                        </p>
                    </div>
                    <div className="flex-none mt-6 md:mt-0 lg:mt-6" style={{ margin: '20px' }}>
                        <ul
                            ref={statsRef}
                            className="inline-grid gap-y-8 gap-x-14 grid-cols-2"
                            style={{
                                listStyleType: 'none',
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gridTemplateRows: '1fr 1fr',
                            }}
                        >
                            {stats.map((item, idx) => (
                                <li key={idx} className="stat-holder">
                                    <h4 className="text-4xl text-indigo-600 font-semibold">
                                        {animate ? <CountUp value={item.data} progress={progress}/> : item.data}
                                    </h4>
                                    <p className="font-medium">{item.title}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
};
