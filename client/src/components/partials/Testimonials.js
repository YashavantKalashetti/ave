import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const GOLD = '#c8a96e';
const GAP = 24;
const SLIDE_MS = 700;
const AUTO_MS = 4500;

const getYoutubeEmbed = (url) => {
    if (!url) return '';
    if (url.includes('/embed/')) return url;
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
};

const initialsFromName = (name) =>
    String(name || '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('');

const ArrowButton = ({ direction, onClick, disabled }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={direction === 'prev' ? 'Previous reviews' : 'Next reviews'}
        className="testimonial-arrow"
        style={{
            width: 46,
            height: 46,
            borderRadius: '50%',
            border: `1.5px solid ${GOLD}`,
            background: '#ffffff',
            color: GOLD,
            cursor: disabled ? 'default' : 'pointer',
            opacity: disabled ? 0.35 : 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 18px rgba(0,0,0,0.08)',
            transition: 'transform 0.2s ease, background 0.2s ease',
            flexShrink: 0,
        }}
    >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {direction === 'prev' ? (
                <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
                <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            )}
        </svg>
    </button>
);

const ReviewPhoto = ({ review, compact = false }) => {
    const [failedUrl, setFailedUrl] = useState(null);
    const url = String(review.imageUrl || '').trim()
        .replace(/^http:\/\/res\.cloudinary\.com\//i, 'https://res.cloudinary.com/');
    if (url && failedUrl !== url) {
        return (
            <img
                src={url}
                alt={review.name}
                onError={() => setFailedUrl(url)}
                style={{
                    width: compact ? 40 : '100%',
                    height: compact ? 40 : '100%',
                    borderRadius: compact ? '50%' : 10,
                    objectFit: compact ? 'cover' : 'contain',
                    display: compact ? 'inline-block' : 'block',
                    verticalAlign: 'middle',
                    marginRight: compact ? 8 : 0,
                }}
            />
        );
    }
    if (compact) return null;
    return <div className="review-initials" aria-hidden="true">{initialsFromName(review.name)}</div>;
};

const TestimonialCard = ({ review }) => (
    <figure className="testimonial-card">
        <div className="testimonial-media">
            {review.mediaType === 'youtube' && review.youtubeURL ? (
                <iframe
                    src={getYoutubeEmbed(review.youtubeURL)}
                    title={`${review.name} review`}
                    style={{
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        borderRadius: 10,
                        boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                        display: 'block',
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            ) : <ReviewPhoto review={review} />}
        </div>

        <figcaption className="testimonial-caption">
            <p className="testimonial-byline">
                {review.mediaType === 'youtube' && review.youtubeURL && <ReviewPhoto review={review} compact />}
                {review.name}{review.role ? ` - ${review.role}` : ''}
            </p>
            <blockquote className="testimonial-quote">
                <p style={{ color: '#1d1d1f', margin: 0, fontSize: '1rem', lineHeight: 1.55, fontWeight: 600 }}>
                    “{review.quote}”
                </p>
            </blockquote>
        </figcaption>
    </figure>
);

export default function Testimonials() {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [offset, setOffset] = useState(0);
    const [animating, setAnimating] = useState(true);
    const [autoPaused, setAutoPaused] = useState(false);
    const [itemWidth, setItemWidth] = useState(0);
    const [visible, setVisible] = useState(2);
    const viewportRef = useRef(null);
    const touchStartX = useRef(0);

    const canSlide = testimonials.length > 1;

    const slideItems = useMemo(() => {
        if (testimonials.length === 0) return [];
        if (!canSlide) return testimonials;
        return [...testimonials, ...testimonials.slice(0, Math.max(visible, 1))];
    }, [testimonials, visible, canSlide]);

    useEffect(() => {
        fetch('/api/testimonials/')
            .then(r => r.json())
            .then(data => setTestimonials(data.testimonials || []))
            .catch(() => setTestimonials([]))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const updateVisible = () => setVisible(window.innerWidth <= 900 ? 1 : 2);
        updateVisible();
        window.addEventListener('resize', updateVisible);
        return () => window.removeEventListener('resize', updateVisible);
    }, []);

    useEffect(() => {
        setOffset(0);
    }, [visible, testimonials.length]);

    useEffect(() => {
        const measure = () => {
            if (!viewportRef.current) return;
            const w = viewportRef.current.offsetWidth;
            const nextWidth = (w - GAP * (visible - 1)) / visible;
            setItemWidth(nextWidth > 0 ? nextWidth : 0);
        };
        measure();
        const observer = typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(measure)
            : null;
        if (observer && viewportRef.current) observer.observe(viewportRef.current);
        window.addEventListener('resize', measure);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [testimonials.length, visible]);

    const goNext = useCallback(() => {
        if (!canSlide) return;
        setAnimating(true);
        setOffset(prev => prev + 1);
    }, [canSlide]);

    const goPrev = useCallback(() => {
        if (!canSlide) return;
        if (offset === 0) {
            setAnimating(false);
            setOffset(testimonials.length);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setAnimating(true);
                    setOffset(testimonials.length - 1);
                });
            });
            return;
        }
        setAnimating(true);
        setOffset(prev => prev - 1);
    }, [canSlide, offset, testimonials.length]);

    const goTo = (index) => {
        if (!canSlide) return;
        setAnimating(true);
        setOffset(index);
    };

    useEffect(() => {
        if (!canSlide || autoPaused || itemWidth === 0) return;
        const timer = setInterval(goNext, AUTO_MS);
        return () => clearInterval(timer);
    }, [canSlide, autoPaused, itemWidth, goNext]);

    const handleTransitionEnd = () => {
        if (offset >= testimonials.length) {
            setAnimating(false);
            setOffset(0);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => setAnimating(true));
            });
        }
    };

    const onTouchStart = (e) => {
        touchStartX.current = e.changedTouches[0].clientX;
        setAutoPaused(true);
    };

    const onTouchEnd = (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (dx > 50) goPrev();
        else if (dx < -50) goNext();
        setTimeout(() => setAutoPaused(false), 1200);
    };

    if (loading || testimonials.length === 0) {
        return null;
    }

    const step = itemWidth + GAP;
    const translateX = offset * step;
    const activeIndex = ((offset % testimonials.length) + testimonials.length) % testimonials.length;

    return (
        <div>
            <section id="reviews" className="mt-2 mt-4" style={{ background: '#fafafa', padding: '56px 0 64px' }}>
                <style>{`
                    .testimonial-carousel-row {
                        display: flex;
                        align-items: center;
                        gap: 16px;
                    }
                    .testimonial-carousel-viewport {
                        overflow: hidden;
                        width: 100%;
                        max-width: 1100px;
                        margin: 0 auto;
                        touch-action: pan-y;
                    }
                    .testimonial-carousel-track {
                        display: flex;
                        will-change: transform;
                    }
                    .testimonial-carousel-slide {
                        flex-shrink: 0;
                    }
                    .testimonial-arrow:hover:not(:disabled) {
                        background: ${GOLD} !important;
                        color: #ffffff !important;
                        transform: scale(1.06);
                    }
                    .testimonial-card {
                        width: 100%;
                        min-height: 240px;
                        height: 240px;
                        margin: 0;
                        display: flex;
                        flex-direction: row;
                        align-items: stretch;
                        gap: 20px;
                        text-align: left;
                        background: #ffffff;
                        border: 1px solid #ececec;
                        border-radius: 14px;
                        padding: 14px;
                        box-sizing: border-box;
                    }
                    .testimonial-media {
                        width: 130px;
                        height: 100%;
                        flex-shrink: 0;
                    }
                    .review-initials {
                        width: 100%;
                        height: 100%;
                        border-radius: 10px;
                        background: #1a1a1a;
                        color: ${GOLD};
                        display: grid;
                        place-items: center;
                        font-weight: 800;
                        font-size: 1.6rem;
                        letter-spacing: 0.06em;
                    }
                    .testimonial-caption {
                        height: 100%;
                        flex: 1;
                        min-width: 0;
                        display: flex;
                        flex-direction: column;
                        justify-content: flex-start;
                        overflow: hidden;
                    }
                    .testimonial-byline {
                        margin: 0 0 12px;
                        flex-shrink: 0;
                        font-weight: 600;
                        color: ${GOLD};
                        font-size: 0.95rem;
                    }
                    .testimonial-quote {
                        margin: 0;
                        flex: 1;
                        min-height: 0;
                        overflow-y: auto;
                        scrollbar-width: none;
                        -ms-overflow-style: none;
                    }
                    .testimonial-quote::-webkit-scrollbar {
                        display: none;
                    }
                    @media (max-width: 900px) {
                        .testimonial-card {
                            height: auto;
                            min-height: 220px;
                            flex-direction: column;
                        }
                        .testimonial-media {
                            width: 100%;
                            height: 160px;
                        }
                        .testimonial-carousel-row {
                            gap: 10px;
                        }
                        .testimonial-arrow {
                            width: 38px !important;
                            height: 38px !important;
                        }
                    }
                `}</style>

                <div className="max-w-screen-xl mx-auto px-4 md:px-8">
                    <div className="text-center">
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <h2 style={{ padding: '10px', borderBottom: `2px solid ${GOLD}`, color: '#1d1d1f' }}>
                                WHAT PEOPLE ARE SAYING
                            </h2>
                        </div>

                        <div
                            style={{ margin: '30px 0 24px' }}
                            onMouseEnter={() => setAutoPaused(true)}
                            onMouseLeave={() => setAutoPaused(false)}
                        >
                            <div className="testimonial-carousel-row">
                                <ArrowButton direction="prev" onClick={goPrev} disabled={!canSlide} />

                                <div
                                    ref={viewportRef}
                                    className="testimonial-carousel-viewport"
                                    onTouchStart={onTouchStart}
                                    onTouchEnd={onTouchEnd}
                                >
                                    <div
                                        className="testimonial-carousel-track"
                                        onTransitionEnd={handleTransitionEnd}
                                        style={{
                                            gap: GAP,
                                            transform: itemWidth ? `translateX(-${translateX}px)` : 'none',
                                            transition: animating
                                                ? `transform ${SLIDE_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`
                                                : 'none',
                                        }}
                                    >
                                        {slideItems.map((review, i) => (
                                            <div
                                                key={`${review._id}-${i}`}
                                                className="testimonial-carousel-slide"
                                                style={{ width: itemWidth || undefined }}
                                            >
                                                <TestimonialCard review={review} />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <ArrowButton direction="next" onClick={goNext} disabled={!canSlide} />
                            </div>

                            {canSlide && (
                                <div className="mt-6">
                                    <ul style={{ display: 'flex', justifyContent: 'center', gap: 4, listStyle: 'none', padding: 0, margin: 0, flexWrap: 'wrap' }}>
                                        {testimonials.map((review, idx) => (
                                            <li key={review._id}>
                                                <button
                                                    type="button"
                                                    style={{
                                                        width: activeIndex === idx ? 22 : 12,
                                                        height: 12,
                                                        borderRadius: 999,
                                                        margin: 2,
                                                        border: 'none',
                                                        cursor: 'pointer',
                                                        background: activeIndex === idx ? GOLD : '#d1d1d6',
                                                        transition: 'all 0.2s ease',
                                                    }}
                                                    onClick={() => goTo(idx)}
                                                    aria-label={`Show review from ${review.name}`}
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
