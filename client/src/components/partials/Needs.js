import { useState } from 'react';
import planningPicture  from "../../images/planning and design.jpeg";
import constructionPicture from "../../images/construction.jpeg";
import interiorPicture  from "../../images/interiors.jpg";
import renovationPicture from "../../images/renovation.jpeg";

const NAVY = '#0d0d0d';

const services = [
    {
        label: 'PLANNING & DESIGN',
        img: planningPicture,
        desc: 'Our licensed architects design with purpose — balancing aesthetics, function and your unique vision at every step.',
    },
    {
        label: 'CONSTRUCTION',
        img: constructionPicture,
        desc: 'Built on trust and precision, our construction team delivers quality structures that stand the test of time.',
    },
    {
        label: 'INTERIORS',
        img: interiorPicture,
        desc: 'From concept to completion, our interior designers craft spaces that reflect your personality, taste and lifestyle.',
    },
    {
        label: 'RENOVATION',
        img: renovationPicture,
        desc: 'We transform existing spaces with premium materials and skilled craftsmanship, on time and within budget.',
    },
];

const Needs = () => {
    const [flipped, setFlipped] = useState(null);

    return (
        <section id="services" style={{ background: '#fafafa', padding: '70px 20px' }}>

            {/* Heading */}
            <div style={{ textAlign: 'center', marginBottom: '56px' }}>
                <p style={{ color: '#c8a96e', fontWeight: 700, letterSpacing: '0.18em', fontSize: '0.78rem', margin: '0 0 8px' }}>OUR SERVICES</p>
                <h2 style={{ margin: 0, color: '#1d1d1f', fontWeight: 800, fontSize: 'clamp(1.2rem, 2.5vw, 2rem)', letterSpacing: '0.03em' }}>
                    ONE STOP SOLUTION FOR ALL YOUR NEEDS
                </h2>
                <div style={{ height: 3, background: '#c8a96e', marginTop: 14, borderRadius: 2, width: '60px', margin: '14px auto 0' }} />
            </div>

            {/* Card grid */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 'clamp(28px, 5vw, 70px)',
            }}>
                {services.map(({ label, img, desc }) => (
                    <div key={label} className="needs-card-wrap" data-flipped={flipped === label}
                        onClick={event => {
                            if (!event.target.closest('button')) setFlipped(current => current === label ? null : label);
                        }}>
                    <div className="needs-card">

                        {/* ── Front face ── */}
                        <div className="card--side" style={{ background: NAVY, overflow: 'hidden', padding: 0 }}>
                            <img
                                src={img}
                                alt={label}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                        </div>

                        {/* ── Back face ── */}
                        <div className="card--side card--side--back">
                            <p style={{ margin: 0, color: '#f5f5f7', fontWeight: 700, fontSize: '0.78rem', letterSpacing: '0.12em' }}>
                                {label}
                            </p>
                            <p style={{ margin: 0, color: '#d1d5db', fontSize: '0.76rem', lineHeight: 1.6, textAlign: 'center', padding: '0 30px' }}>
                                {desc}
                            </p>
                            <button
                                onClick={() => document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' })}
                                style={{
                                    background: '#f5f5f7', color: NAVY, border: 'none',
                                    borderRadius: 4, padding: '8px 20px',
                                    fontWeight: 700, fontSize: '0.75rem',
                                    letterSpacing: '0.08em', cursor: 'pointer',
                                }}
                            >
                                GET DETAILS
                            </button>
                        </div>

                    </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Needs;
