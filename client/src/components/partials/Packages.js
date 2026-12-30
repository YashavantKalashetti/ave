import { Link } from "react-router-dom";
import { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { PACKAGE_LIST as packages, CATEGORY_ROWS as categoryRows, CATEGORY_ICONS, CATEGORY_KEYS as categoryKeys } from '../../data/packageCatalog';

const GOLD = '#c8a96e';
const DARK = '#1a1a1a';

const Packages = () => {
    const [openCategory, setOpenCategory] = useState(null);
    const panelRefs = useRef({});
    const rowRefs = useRef({});
    const sectionRef = useRef(null);

    const toggle = (cat) => setOpenCategory(prev => prev === cat ? null : cat);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) {
                    setOpenCategory(null);
                }
            },
            { threshold: 0, rootMargin: '0px 0px -8px 0px' }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    useLayoutEffect(() => {
        if (!openCategory) {
            Object.values(panelRefs.current).forEach(el => {
                if (el) el.style.minHeight = '';
            });
            Object.values(rowRefs.current).forEach(el => {
                if (el) el.style.minHeight = '';
            });
            return;
        }

        requestAnimationFrame(() => {
            const rows = categoryRows[openCategory] || [];

            rows.forEach((_, rowIdx) => {
                const rowEls = packages
                    .map(pkg => rowRefs.current[`${openCategory}-${rowIdx}-${pkg.name}`])
                    .filter(Boolean);
                const maxRowH = Math.max(...rowEls.map(el => el.offsetHeight), 0);
                rowEls.forEach(el => { el.style.minHeight = `${maxRowH}px`; });
            });

            const heights = packages.map(pkg => {
                const el = panelRefs.current[pkg.name];
                return el ? el.offsetHeight : 0;
            });
            const max = Math.max(...heights, 0);
            packages.forEach(pkg => {
                const el = panelRefs.current[pkg.name];
                if (el) el.style.minHeight = `${max}px`;
            });
        });
    }, [openCategory]);

    const cardStyle = (pkg) => ({
        borderRadius: 12,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        boxShadow: pkg.highlight
            ? `0 8px 40px ${pkg.color}40`
            : '0 4px 20px rgba(0,0,0,0.10)',
        border: `2px solid ${pkg.highlight ? pkg.color : '#e8e0d5'}`,
        background: '#fff',
        transition: 'box-shadow 0.2s',
    });

    const headerStyle = (pkg) => ({
        background: pkg.color,
        padding: '28px 24px 20px',
        textAlign: 'center',
        minHeight: 196,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
    });

    return (
        <section id="packages" ref={sectionRef} style={{ background: '#ffffff', padding: '60px 16px' }}>
            <style>{`
                .packages-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 20px;
                    max-width: 1200px;
                    margin: 0 auto;
                    align-items: stretch;
                }
                @media (max-width: 992px) {
                    .packages-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
                <p style={{ color: GOLD, fontWeight: 700, letterSpacing: '0.15em', fontSize: '0.85rem', marginBottom: 8 }}>
                    WHAT WE OFFER
                </p>
                <h2 style={{ fontWeight: 800, fontSize: 'clamp(1.4rem, 3vw, 2rem)', color: DARK, margin: 0 }}>
                    OUR TURNKEY CONSTRUCTION PACKAGES
                </h2>
                <p style={{ color: '#666', marginTop: 12, fontSize: '0.95rem', maxWidth: 560, margin: '12px auto 0' }}>
                    Come visit our experience centre — no substandard products, no surprises later.
                    Click any category to compare all packages side by side.
                </p>
                <div style={{ width: 60, height: 3, background: GOLD, margin: '16px auto 0', borderRadius: 2 }} />
            </div>

            <div className="packages-grid">
                {packages.map((pkg) => (
                    <div key={pkg.name} style={cardStyle(pkg)}>
                        <div style={headerStyle(pkg)}>
                            <div style={{
                                height: 28,
                                marginBottom: 10,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                {pkg.highlight && (
                                    <div style={{
                                        background: '#fff', color: pkg.color,
                                        fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.1em',
                                        padding: '3px 14px', borderRadius: 20, display: 'inline-block',
                                    }}>
                                        MOST POPULAR
                                    </div>
                                )}
                            </div>
                            <h3 style={{ color: '#fff', fontWeight: 800, fontSize: '1.3rem', margin: 0, letterSpacing: '0.1em' }}>
                                {pkg.name}
                            </h3>
                            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.82rem', margin: '8px 0 16px', minHeight: 40, lineHeight: 1.5 }}>
                                {pkg.tagline}
                            </p>
                            <Link to="/#enquiry" style={{
                                display: 'inline-block', background: '#fff', color: pkg.color,
                                fontWeight: 800, fontSize: '0.82rem', letterSpacing: '0.08em',
                                padding: '10px 24px', borderRadius: 6, textDecoration: 'none',
                            }}>
                                GET A QUOTE →
                            </Link>
                        </div>

                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            {categoryKeys.map((cat) => {
                                const isOpen = openCategory === cat;
                                const rows = categoryRows[cat] || [];
                                return (
                                    <div key={cat} style={{ borderBottom: '1px solid #f0ebe4' }}>
                                        <button
                                            onClick={() => toggle(cat)}
                                            style={{
                                                width: '100%', textAlign: 'left',
                                                padding: '14px 20px',
                                                minHeight: 52,
                                                boxSizing: 'border-box',
                                                background: isOpen ? '#fdf8f2' : '#fff',
                                                border: 'none', cursor: 'pointer',
                                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                fontWeight: 700, fontSize: '0.85rem', color: isOpen ? pkg.color : DARK,
                                                letterSpacing: '0.03em',
                                                transition: 'all 0.15s',
                                            }}
                                        >
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <span style={{ fontSize: '1rem' }}>{CATEGORY_ICONS[cat]}</span>
                                                {cat}
                                            </span>
                                            <span style={{
                                                fontSize: '1.1rem', color: pkg.color,
                                                transition: 'transform 0.2s',
                                                display: 'inline-block',
                                                transform: isOpen ? 'rotate(180deg)' : 'none',
                                            }}>▾</span>
                                        </button>

                                        {isOpen && (
                                            <ul
                                                ref={el => { panelRefs.current[pkg.name] = el; }}
                                                style={{
                                                margin: 0, padding: '4px 20px 16px 20px',
                                                listStyle: 'none', background: '#fdf8f2',
                                                boxSizing: 'border-box',
                                            }}>
                                                {rows.map((row, i) => {
                                                    const item = row[pkg.key];
                                                    const isLast = i === rows.length - 1;
                                                    return (
                                                    <li
                                                        key={i}
                                                        ref={el => { rowRefs.current[`${cat}-${i}-${pkg.name}`] = el; }}
                                                        style={{
                                                        display: 'flex', alignItems: 'flex-start', gap: 8,
                                                        fontSize: '0.82rem', color: item ? '#444' : '#bbb', lineHeight: 1.6,
                                                        padding: '8px 0', boxSizing: 'border-box',
                                                        borderBottom: isLast ? 'none' : '1px dashed #e8e0d5',
                                                    }}>
                                                        {item ? (
                                                            <>
                                                                <span style={{ color: pkg.color, fontWeight: 700, flexShrink: 0, marginTop: 2 }}>✓</span>
                                                                <span style={{ whiteSpace: 'pre-line' }}>{item}</span>
                                                            </>
                                                        ) : (
                                                            <span style={{ paddingLeft: 20 }}>—</span>
                                                        )}
                                                    </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                    </div>
                ))}
            </div>
        </section>
    );
};

export default Packages;
