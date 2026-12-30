import { Link } from "react-router-dom";
import { useState, useRef, useEffect, useCallback } from 'react';

const GOLD = '#c8a96e';
const BG   = '#fafafa';
const TEXT = '#1d1d1f';
const MUTED = '#6e6e73';
const SLIDE_MS = 900;
const CHAR_DELAY_MS = 42;
const TYPING_START_DELAY_MS = 400;
const PAUSE_AFTER_TYPING_MS = 3000;

const getStepTypingDuration = (text = '') =>
    TYPING_START_DELAY_MS + text.length * CHAR_DELAY_MS + PAUSE_AFTER_TYPING_MS;

const TypingText = ({ text, isActive, instant = false }) => {
    const [visibleLength, setVisibleLength] = useState(0);

    useEffect(() => {
        if (!text || !isActive) return undefined;
        if (instant) {
            setVisibleLength(text.length);
            return undefined;
        }

        setVisibleLength(0);
        let index = 0;
        let intervalId;

        const startDelay = setTimeout(() => {
            intervalId = setInterval(() => {
                index += 1;
                setVisibleLength(index);
                if (index >= text.length) clearInterval(intervalId);
            }, CHAR_DELAY_MS);
        }, TYPING_START_DELAY_MS);

        return () => {
            clearTimeout(startDelay);
            if (intervalId) clearInterval(intervalId);
        };
    }, [text, isActive, instant]);

    if (!text) return null;

    const shown = isActive && !instant ? visibleLength : text.length;

    return (
        <p
            className="journey-typing-text"
            style={{ color: MUTED, fontSize: '0.95rem', fontWeight: 600, margin: 0, lineHeight: 1.55, minHeight: '4.5em' }}
            aria-label={text}
        >
            {text.slice(0, shown)}
            {isActive && !instant && shown < text.length && (
                <span className="journey-typing-cursor" aria-hidden="true">|</span>
            )}
        </p>
    );
};

const steps = [
    {
        step: '01',
        title: 'Consultation',
        icon: '📞',
        subtitle: '',
        description: 'We understand your vision, budget, lifestyle, and timeline before recommending the right solution.',
    },
    {
        step: '02',
        title: 'Design & Planning',
        icon: '📐',
        subtitle: '',
        description: 'Our architects and designers create detailed layouts, 3D concepts, and plans tailored to your needs.',
    },
    {
        step: '03',
        title: 'Transparent Agreement',
        icon: '📝',
        subtitle: '',
        description: 'Clear scope of work, fixed pricing, timelines and no hidden surprises — everything documented before work begins.',
    },
    {
        step: '04',
        title: 'Construction Execution',
        icon: '🏗',
        subtitle: '',
        description: 'From foundation to roofing, our experienced team delivers quality workmanship with regular progress updates.',
    },
    {
        step: '05',
        title: 'Interior & Finishing',
        icon: '✨',
        subtitle: '',
        description: 'Beautiful interiors, premium materials, modular solutions, lighting, and flawless finishing touches.',
    },
    {
        step: '06',
        title: 'Handover',
        icon: '🏡',
        subtitle: '',
        description: 'After quality inspections, we hand over your completed dream home — ready for you to move in.',
    },
];

const benefits = [
    '10-Year Structural Warranty',
    'Dedicated Project Manager',
    'Transparent Pricing',
    'On-Time Delivery',
];

const HowItWorks = () => {
    const [activeStep, setActiveStep] = useState(-1);
    const [isPlaying, setIsPlaying] = useState(false);
    const [maxStepReached, setMaxStepReached] = useState(-1);
    const [journeyComplete, setJourneyComplete] = useState(false);
    const [arrowPos, setArrowPos] = useState(null);

    const trackRef = useRef(null);
    const lineRef = useRef(null);
    const circleRefs = useRef([]);

    const getCircleCenterX = (el, track) => {
        const trackRect = track.getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        return rect.left - trackRect.left + rect.width / 2;
    };

    const updateArrowPosition = useCallback(() => {
        if (activeStep < 0 || !trackRef.current || !lineRef.current) {
            setArrowPos(null);
            return;
        }

        const track = trackRef.current;
        const line = lineRef.current;
        const current = circleRefs.current[activeStep];
        if (!current) return;

        const trackRect = track.getBoundingClientRect();
        const lineRect = line.getBoundingClientRect();
        const top = lineRect.top - trackRect.top + lineRect.height / 2;

        let left;
        const next = circleRefs.current[activeStep + 1];
        if (next) {
            left = (getCircleCenterX(current, track) + getCircleCenterX(next, track)) / 2;
        } else {
            const prev = circleRefs.current[activeStep - 1];
            left = prev
                ? (getCircleCenterX(prev, track) + getCircleCenterX(current, track)) / 2
                : getCircleCenterX(current, track);
        }

        setArrowPos({ left, top });
    }, [activeStep]);

    useEffect(() => {
        const frame = requestAnimationFrame(() => updateArrowPosition());
        window.addEventListener('resize', updateArrowPosition);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', updateArrowPosition);
        };
    }, [updateArrowPosition]);

    useEffect(() => {
        if (activeStep > maxStepReached) {
            setMaxStepReached(activeStep);
        }
    }, [activeStep, maxStepReached]);

    useEffect(() => {
        if (maxStepReached >= steps.length - 1 && !isPlaying && activeStep >= 0) {
            setJourneyComplete(true);
        }
    }, [maxStepReached, isPlaying, activeStep]);

    useEffect(() => {
        if (!isPlaying || activeStep < 0) return;
        if (activeStep >= steps.length - 1) {
            setIsPlaying(false);
            return;
        }
        const text = steps[activeStep].description || steps[activeStep].subtitle || '';
        const delay = SLIDE_MS + getStepTypingDuration(text);
        const timer = setTimeout(() => {
            setActiveStep((prev) => prev + 1);
        }, delay);
        return () => clearTimeout(timer);
    }, [isPlaying, activeStep]);

    useEffect(() => {
        if (activeStep < 0) return;
        const node = circleRefs.current[activeStep]?.closest('.journey-timeline-item');
        const viewport = trackRef.current?.parentElement;
        if (!node || !viewport || viewport.scrollWidth <= viewport.clientWidth) return;
        const offset = node.getBoundingClientRect().left - viewport.getBoundingClientRect().left;
        viewport.scrollTo({
            left: viewport.scrollLeft + offset + (node.offsetWidth - viewport.clientWidth) / 2,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
        });
    }, [activeStep]);

    const handleStepClick = (index) => {
        if (journeyComplete) {
            setActiveStep(index);
            setIsPlaying(false);
            return;
        }
        if (activeStep === -1) {
            if (index === 0) {
                setActiveStep(0);
                setMaxStepReached(0);
                setJourneyComplete(false);
                setIsPlaying(true);
            }
            return;
        }
        if (index <= activeStep) {
            setActiveStep(index);
            setIsPlaying(index < steps.length - 1);
        }
    };

    const handleReplayJourney = () => {
        setActiveStep(0);
        setMaxStepReached(0);
        setJourneyComplete(false);
        setIsPlaying(true);
    };

    const progressPct = journeyComplete
        ? 100
        : activeStep < 0
            ? 0
            : (activeStep / (steps.length - 1)) * 100;

    return (
        <section id="journey" style={{ background: BG, padding: '70px 20px', overflow: 'visible' }}>
            <style>{`
                @keyframes journeyPulse {
                    0%, 100% { box-shadow: 0 0 0 4px ${BG}, 0 0 0 6px ${GOLD}55; }
                    50%      { box-shadow: 0 0 0 4px ${BG}, 0 0 0 12px ${GOLD}88; }
                }
                .journey-timeline {
                    max-width: 1140px;
                    margin: 0 auto;
                    overflow-x: auto;
                    overflow-y: visible;
                    padding: 18px 12px 12px;
                    -webkit-overflow-scrolling: touch;
                }
                .journey-timeline-track {
                    display: flex;
                    align-items: flex-start;
                    justify-content: space-between;
                    position: relative;
                    min-width: min(100%, 900px);
                    padding: 14px 12px 8px;
                    overflow: visible;
                }
                .journey-timeline-line {
                    position: absolute;
                    top: 50px;
                    left: 8%;
                    right: 8%;
                    height: 3px;
                    background: ${GOLD}33;
                    border-radius: 2px;
                    z-index: 0;
                }
                .journey-timeline-line-fill {
                    height: 100%;
                    background: ${GOLD};
                    border-radius: 2px;
                    transition: width ${SLIDE_MS}ms ease-in-out;
                }
                .journey-timeline-arrow {
                    position: absolute;
                    left: 0;
                    top: 0;
                    transform: translate(-50%, -50%);
                    z-index: 2;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    pointer-events: none;
                    padding: 0 6px;
                    background: transparent;
                    transition: left ${SLIDE_MS}ms cubic-bezier(0.4, 0, 0.2, 1),
                                top ${SLIDE_MS}ms cubic-bezier(0.4, 0, 0.2, 1);
                }
                .journey-timeline-arrow-icon {
                    display: block;
                    line-height: 1;
                }
                .journey-timeline-item {
                    flex: 1;
                    min-width: 130px;
                    text-align: center;
                    position: relative;
                    z-index: 1;
                    padding: 0 6px;
                    box-sizing: border-box;
                    border: none;
                    background: transparent;
                    font: inherit;
                    overflow: visible;
                }
                .journey-timeline-item:disabled {
                    cursor: not-allowed;
                }
                .journey-timeline-item:not(:disabled) {
                    cursor: pointer;
                }
                .journey-timeline-node-wrap {
                    display: flex;
                    justify-content: center;
                    padding: 8px 0;
                    overflow: visible;
                }
                .journey-timeline-node {
                    width: 72px;
                    height: 72px;
                    flex-shrink: 0;
                    border-radius: 50%;
                    border: 2px solid ${GOLD};
                    background: #ffffff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.65rem;
                    margin: 0 auto 18px;
                    box-shadow: 0 0 0 4px ${BG}, 0 0 0 6px ${GOLD}44;
                    transition: transform 0.25s ease, background 0.25s ease, box-shadow 0.25s ease;
                    overflow: visible;
                }
                .journey-timeline-item:not(:disabled):hover .journey-timeline-node {
                    transform: scale(1.06);
                }
                .journey-timeline-node--start {
                    animation: journeyPulse 2s ease-in-out infinite;
                }
                .journey-timeline-node--active {
                    background: ${GOLD};
                    box-shadow: 0 0 0 4px ${BG}, 0 0 0 6px ${GOLD};
                    transform: scale(1.08);
                }
                .journey-timeline-node--done {
                    background: #fff;
                    border-color: ${GOLD};
                }
                .journey-timeline-node--locked {
                    opacity: 0.38;
                    border-color: #d1d1d6;
                    box-shadow: 0 0 0 4px ${BG};
                }
                .journey-slide-track {
                    display: flex;
                    transition: transform ${SLIDE_MS}ms cubic-bezier(0.4, 0, 0.2, 1);
                    will-change: transform;
                }
                .journey-typing-cursor {
                    display: inline-block;
                    color: ${GOLD};
                    font-weight: 300;
                    margin-left: 2px;
                    animation: journeyCursorBlink 0.75s step-end infinite;
                }
                @keyframes journeyCursorBlink {
                    50% { opacity: 0; }
                }
                .journey-replay-btn {
                    margin-top: 16px;
                    border: none;
                    background: transparent;
                    color: ${GOLD};
                    font-weight: 700;
                    font-size: 0.82rem;
                    letter-spacing: 0.06em;
                    cursor: pointer;
                    text-decoration: underline;
                    text-underline-offset: 3px;
                }
                .journey-replay-btn:hover {
                    color: #a8894f;
                }
                @media (max-width: 900px) {
                    .journey-timeline-track {
                        min-width: 780px;
                        justify-content: flex-start;
                        gap: 8px;
                    }
                    .journey-timeline-line {
                        left: 5%;
                        right: 5%;
                    }
                    .journey-timeline-item {
                        flex: 0 0 120px;
                    }
                }
            `}</style>

            <div style={{ textAlign: 'center', backgroundColor: '#f5eedb', margin: '0 -20px 48px', padding: '24px 20px' }}>
                <h2 style={{ color: TEXT, fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', margin: 0, letterSpacing: '0.04em' }}>
                    YOUR DREAM HOME JOURNEY
                </h2>
                <div style={{ width: 60, height: 3, background: GOLD, margin: '16px auto 0', borderRadius: 2 }} />
                {activeStep === -1 && (
                    <p style={{ color: MUTED, fontSize: '0.9rem', marginTop: 16, marginBottom: 0 }}>
                        Click <strong style={{ color: GOLD }}>Step 01</strong> to begin — the journey will slide through all 6 steps
                    </p>
                )}
                {isPlaying && activeStep >= 0 && activeStep < steps.length - 1 && !journeyComplete && (
                    <p style={{ color: MUTED, fontSize: '0.85rem', marginTop: 16, marginBottom: 0 }}>
                        Moving to Step {steps[activeStep + 1].step}…
                    </p>
                )}
                {journeyComplete && (
                    <p style={{ color: MUTED, fontSize: '0.9rem', marginTop: 16, marginBottom: 0 }}>
                        Journey complete —{' '}
                        <button
                            type="button"
                            className="journey-replay-btn"
                            onClick={handleReplayJourney}
                            style={{ fontSize: '0.9rem', marginTop: 0 }}
                        >
                            REPLAY FULL JOURNEY
                        </button>
                    </p>
                )}
            </div>

            <div className="journey-timeline">
                <div className="journey-timeline-track" ref={trackRef}>
                    <div className="journey-timeline-line" ref={lineRef} aria-hidden="true">
                        <div className="journey-timeline-line-fill" style={{ width: `${progressPct}%` }} />
                    </div>

                    {arrowPos && !journeyComplete && (
                        <div
                            className="journey-timeline-arrow"
                            aria-hidden="true"
                            style={{ left: arrowPos.left, top: arrowPos.top }}
                        >
                            <svg
                                className="journey-timeline-arrow-icon"
                                width="54"
                                height="14"
                                viewBox="0 0 54 14"
                                fill="none"
                                aria-hidden="true"
                            >
                                {[0, 1, 2, 3].map((i) => (
                                    <path
                                        key={i}
                                        d={`M ${5 + i * 12} 1.5 L ${11 + i * 12} 7 L ${5 + i * 12} 12.5`}
                                        stroke={GOLD}
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        opacity={0.35 + i * 0.22}
                                    />
                                ))}
                            </svg>
                        </div>
                    )}

                    {steps.map((s, index) => {
                        const clickable = journeyComplete
                            ? true
                            : activeStep === -1
                                ? index === 0
                                : index <= activeStep;
                        const isActive = activeStep === index;
                        const isDone = !journeyComplete && activeStep > index;
                        const isStart = activeStep === -1 && index === 0;
                        const isLocked = !journeyComplete && activeStep >= 0 && index > activeStep;

                        let nodeClass = 'journey-timeline-node';
                        if (isLocked) nodeClass += ' journey-timeline-node--locked';
                        else if (isActive) nodeClass += ' journey-timeline-node--active';
                        else if (isDone) nodeClass += ' journey-timeline-node--done';
                        else if (isStart) nodeClass += ' journey-timeline-node--start';

                        return (
                            <button
                                key={s.step}
                                type="button"
                                className="journey-timeline-item"
                                disabled={!clickable}
                                onClick={() => handleStepClick(index)}
                                aria-label={`${s.step} ${s.title}${!clickable ? ' (locked)' : ''}`}
                                aria-current={isActive ? 'step' : undefined}
                            >
                                <div className="journey-timeline-node-wrap">
                                    <div
                                        className={nodeClass}
                                        aria-hidden="true"
                                        ref={(el) => { circleRefs.current[index] = el; }}
                                    >
                                        {s.icon}
                                    </div>
                                </div>
                                <p style={{
                                    color: isActive ? GOLD : isLocked ? '#bbb' : GOLD,
                                    fontWeight: 800,
                                    fontSize: '0.72rem',
                                    letterSpacing: '0.14em',
                                    margin: '0 0 6px',
                                }}>
                                    {s.step}
                                </p>
                                <h4 style={{
                                    color: isActive ? TEXT : isLocked ? '#bbb' : TEXT,
                                    fontWeight: 800,
                                    fontSize: '0.88rem',
                                    margin: '0 0 8px',
                                    lineHeight: 1.35,
                                }}>
                                    {s.title}
                                </h4>
                                {s.subtitle ? (
                                    <p style={{
                                        color: isLocked ? '#ccc' : MUTED,
                                        fontSize: '0.78rem',
                                        fontWeight: 600,
                                        margin: 0,
                                        lineHeight: 1.45,
                                    }}>
                                        {s.subtitle}
                                    </p>
                                ) : null}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div style={{
                maxWidth: 480,
                margin: '36px auto 0',
                overflow: 'hidden',
                minHeight: activeStep >= 0 ? 200 : 48,
            }}>
                {activeStep >= 0 ? (
                    <div
                        className="journey-slide-track"
                        style={{ transform: `translateX(-${activeStep * 100}%)` }}
                    >
                        {steps.map((s, idx) => (
                            <div
                                key={s.step}
                                style={{
                                    minWidth: '100%',
                                    padding: '0 8px',
                                    boxSizing: 'border-box',
                                    textAlign: 'center',
                                }}
                            >
                                <div style={{
                                    background: '#ffffff',
                                    border: `2px solid ${GOLD}`,
                                    borderRadius: 14,
                                    padding: '24px 20px',
                                    boxShadow: '0 8px 28px rgba(0,0,0,0.07)',
                                }}>
                                    <p style={{ color: GOLD, fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.12em', margin: '0 0 8px' }}>
                                        STEP {s.step}
                                    </p>
                                    <h3 style={{ color: TEXT, fontWeight: 800, fontSize: '1.2rem', margin: '0 0 12px' }}>
                                        {s.icon} {s.title}
                                    </h3>
                                    <TypingText
                                        text={s.description || s.subtitle}
                                        isActive={activeStep === idx}
                                        instant={journeyComplete}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ textAlign: 'center', color: MUTED, fontSize: '0.88rem', margin: 0 }}>
                        Your journey details will appear here
                    </p>
                )}

            </div>

            <div style={{
                maxWidth: 720,
                margin: '48px auto 0',
                padding: '28px 24px',
                borderTop: `1px solid ${GOLD}55`,
                borderBottom: `1px solid ${GOLD}55`,
            }}>
                <ul style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '14px 24px',
                }}>
                    {benefits.map((item) => (
                        <li key={item} style={{
                            color: TEXT,
                            fontWeight: 600,
                            fontSize: '0.95rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                        }}>
                            <span style={{ color: GOLD, fontWeight: 800, fontSize: '1.1rem' }}>✓</span>
                            {item}
                        </li>
                    ))}
                </ul>
            </div>

            <div style={{ textAlign: 'center', marginTop: 40 }}>
                <Link
                    to="/#enquiry"
                    style={{
                        display: 'inline-block',
                        background: GOLD,
                        color: '#ffffff',
                        fontWeight: 800,
                        padding: '14px 36px',
                        borderRadius: 4,
                        textDecoration: 'none',
                        letterSpacing: '0.08em',
                        fontSize: '0.9rem',
                        boxShadow: '0 4px 16px rgba(200, 169, 110, 0.35)',
                        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                    onMouseEnter={e => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(200, 169, 110, 0.45)';
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 16px rgba(200, 169, 110, 0.35)';
                    }}
                >
                    GET FREE CONSULTATION
                </Link>
            </div>
        </section>
    );
};

export default HowItWorks;
