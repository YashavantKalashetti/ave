import { useEffect, useState } from 'react';

const GOLD = '#c8a96e';
const DARK = '#1d1d1f';

const MAX_VISIBLE = 5;

const PartnerCard = ({ partner, itemVw }) => (
    <div className="partner-card" style={{
        width: `var(--partner-width, ${itemVw}vw)`,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px var(--partner-padding, 32px)',
        boxSizing: 'border-box',
    }}>
        <img
            src={partner.logo}
            alt="partner"
            style={{
                height: 'var(--logo-height, 100px)',
                maxWidth: 'var(--logo-max-width, 85%)',
                objectFit: 'contain',
                display: 'block',
                filter: 'grayscale(20%)',
                transition: 'filter 0.3s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.filter = 'grayscale(0%)')}
            onMouseLeave={e => (e.currentTarget.style.filter = 'grayscale(20%)')}
        />
    </div>
);

const Partners = () => {
    const [partners, setPartners] = useState([]);

    useEffect(() => {
        fetch('/api/partners/')
            .then(r => r.json())
            .then(({ partners }) => setPartners(partners || []))
            .catch(() => {});
    }, []);

    if (partners.length === 0) return null;

    if (partners.length === 1) {
        return (
            <section style={{ background: '#ffffff', padding: '52px 20px 60px', textAlign: 'center' }}>
                <Heading />
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 36 }}>
                    <PartnerCard partner={partners[0]} itemVw={20} />
                </div>
            </section>
        );
    }

    const visible  = Math.min(partners.length, MAX_VISIBLE);
    const itemVw   = 100 / visible;
    const duration = Math.max(12, partners.length * 5);
    const list     = [...partners, ...partners];

    return (
        <section style={{ background: '#ffffff', padding: '52px 0 60px', overflow: 'hidden' }}>
            <Heading />

            <div style={{ position: 'relative', overflow: 'hidden', marginTop: 40 }}>
                <div style={{
                    position: 'absolute', top: 0, left: 0, bottom: 0, width: '8vw',
                    background: 'linear-gradient(to right, #ffffff 40%, transparent)',
                    zIndex: 2, pointerEvents: 'none',
                }} />
                <div style={{
                    position: 'absolute', top: 0, right: 0, bottom: 0, width: '8vw',
                    background: 'linear-gradient(to left, #ffffff 40%, transparent)',
                    zIndex: 2, pointerEvents: 'none',
                }} />

                <div
                    className="partner-track"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        animation: `partnersMarquee ${duration}s linear infinite`,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.animationPlayState = 'paused')}
                    onMouseLeave={e => (e.currentTarget.style.animationPlayState = 'running')}
                >
                    {list.map((partner, i) => (
                        <PartnerCard key={`${partner._id}-${i}`} partner={partner} itemVw={itemVw} />
                    ))}
                </div>
            </div>

            <style>{`
                @keyframes partnersMarquee {
                    0%   { transform: translateX(0); }
                    100% { transform: translateX(calc(-${partners.length} * var(--partner-width, ${itemVw}vw))); }
                }
            `}</style>
        </section>
    );
};

const Heading = () => (
    <div style={{ textAlign: 'center', padding: '0 20px' }}>
        <p style={{ color: GOLD, fontWeight: 700, letterSpacing: '0.18em', fontSize: '0.78rem', margin: '0 0 8px' }}>
            WHO WE WORK WITH
        </p>
        <h2 style={{ fontWeight: 800, fontSize: 'clamp(1.4rem, 3vw, 2rem)', color: DARK, margin: 0 }}>
            OUR TRUSTED PARTNERS
        </h2>
        <div style={{ width: 60, height: 3, background: GOLD, margin: '14px auto 0', borderRadius: 2 }} />
    </div>
);

export default Partners;
