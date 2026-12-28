import { NavLink } from 'react-router-dom';
import { GOLD, BLACK } from '../../../utils/interiorQuoteCalc';

const links = [
    { to: '/admin/interiors', label: 'Dashboard', end: true },
    { to: '/admin/interiors/new', label: 'New Quotation' },
    { to: '/admin/interiors/masters', label: 'Admin Panel' },
];

const InteriorShell = ({ title, subtitle, actions, children }) => (
    <div className="quote-app" style={{ background: '#f6f4ef', minHeight: '100%', padding: '20px 0 48px', color: '#1a1a1a' }}>
        <style>{`
            .quote-app, .quote-app p, .quote-app h2, .quote-app h5, .quote-app h6,
            .quote-app label, .quote-app span, .quote-app td, .quote-app strong, .quote-app small {
                color: #1a1a1a;
            }
            .quote-app label { font-weight: 700; font-size: 0.86rem; margin-bottom: 4px; display: inline-block; }
            .quote-app .form-control, .quote-app .form-select, .quote-app textarea {
                color: #1a1a1a !important; background: #ffffff !important; border: 1px solid #cfc6b0;
            }
            .quote-app table thead th {
                background: #111111 !important; color: #ffffff !important; border-color: #111111 !important;
            }
            .quote-app .quote-dark, .quote-app .quote-dark div, .quote-app .quote-dark span, .quote-app .quote-dark strong {
                color: #ffffff !important;
            }
            .quote-app .interior-preview-totals,
            .quote-app .interior-preview-totals div,
            .quote-app .interior-preview-totals span,
            .quote-app .interior-preview-totals strong {
                color: #ffffff !important;
            }
            .quote-app .interior-preview-totals .interior-preview-grand,
            .quote-app .interior-preview-totals .interior-preview-grand span,
            .quote-app .interior-preview-totals .interior-preview-grand strong {
                color: #C9A227 !important;
            }
            .quote-app .quote-gold { color: #C9A227 !important; }
            .quote-app .active::after, .quote-app a.active::after { display: none !important; content: none !important; }
            @media print { .quote-app { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
        `}</style>
        <div className="container" style={{ maxWidth: 1280 }}>
            <div className="quote-dark" style={{
                background: BLACK, color: '#fff', borderRadius: 14, padding: '18px 22px',
                display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
                alignItems: 'center', borderBottom: `3px solid ${GOLD}`,
            }}>
                <div>
                    <div className="quote-gold" style={{ letterSpacing: '0.18em', fontSize: 11, fontWeight: 800 }}>AVE CONSTRUCTION & INTERIORS</div>
                    <h2 style={{ margin: '4px 0 0', fontSize: '1.35rem', color: '#fff' }}>{title}</h2>
                    {subtitle && <p style={{ margin: '4px 0 0', color: '#f0f0f0', fontSize: '0.9rem' }}>{subtitle}</p>}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0 18px' }}>
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end={link.end}
                        className={({ isActive }) => (isActive ? 'quote-tab is-on' : 'quote-tab')}
                        style={({ isActive }) => ({
                            textDecoration: 'none',
                            padding: '8px 14px',
                            borderRadius: 20,
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            letterSpacing: '0.04em',
                            background: isActive ? GOLD : '#fff',
                            color: BLACK,
                            border: `1px solid ${isActive ? GOLD : '#e4d9b5'}`,
                        })}
                    >
                        {link.label}
                    </NavLink>
                ))}
            </div>
            {children}
        </div>
    </div>
);

export default InteriorShell;
