import { NavLink, useLocation } from 'react-router-dom';
import { GOLD, BLACK } from '../../../utils/villaQuoteEngine';

const links = [
    { to: '/admin/quotes', label: 'Dashboard', end: true },
    { to: '/admin/quotes/new', label: 'New Quotation', match: '/admin/quotes/new' },
    { to: '/admin/boq', label: 'Create BOQ', match: '/admin/boq' },
    { to: '/admin/complete-boq', label: 'Complete BOQ' },
];

const QuoteShell = ({ title, subtitle, actions, children }) => {
    const location = useLocation();
    return (
    <div className="quote-app" style={{ background: '#f6f4ef', minHeight: '100%', padding: '20px 0 48px', color: '#1a1a1a' }}>
        <style>{`
            .quote-app, .quote-app p, .quote-app h2, .quote-app h5, .quote-app h6,
            .quote-app label, .quote-app span, .quote-app td, .quote-app th, .quote-app strong, .quote-app small,
            .quote-app button, .quote-app a, .quote-app li, .quote-app option {
                color: #1a1a1a;
                font-weight: 600 !important;
            }
            .quote-app .villa-tier-pill,
            .quote-app .villa-package-card {
                display: inline-flex !important;
                align-items: center;
                justify-content: center;
                text-align: center;
                white-space: nowrap;
                line-height: 1 !important;
                box-sizing: border-box;
            }
            .quote-app .villa-tier-badge {
                display: inline-table !important;
                width: auto !important;
                min-width: 104px !important;
                height: 24px !important;
                padding: 0 18px !important;
                margin: 0 !important;
                border-radius: 24px !important;
                line-height: 24px !important;
                text-align: center !important;
                vertical-align: middle;
                color: #111111 !important;
                font-size: 11px !important;
                font-weight: 700 !important;
                box-shadow: none !important;
                background: transparent !important;
                position: relative !important;
            }
            .quote-app .villa-tier-badge .villa-tier-badge-fill {
                position: absolute !important;
                left: 0 !important;
                right: 0 !important;
                top: 3px !important;
                height: 24px !important;
                border-radius: 24px !important;
                z-index: 0 !important;
            }
            .quote-app .villa-tier-badge.is-standard .villa-tier-badge-fill { background: #4a7c59 !important; }
            .quote-app .villa-tier-badge.is-premium .villa-tier-badge-fill { background: #c8a96e !important; }
            .quote-app .villa-tier-badge.is-luxury .villa-tier-badge-fill { background: #8b1a1a !important; }
            .quote-app .villa-tier-badge.is-off .villa-tier-badge-fill { background: #6f6a60 !important; }
            .quote-app .villa-tier-badge.is-hybrid .villa-tier-badge-fill,
            .quote-app .villa-tier-badge.is-custom .villa-tier-badge-fill { background: #111111 !important; }
            .quote-app .villa-tier-badge .villa-tier-badge-text {
                display: table-cell !important;
                vertical-align: middle !important;
                line-height: 1 !important;
                color: #111111 !important;
                font-weight: 700 !important;
                font-size: 11px !important;
                padding: 0 !important;
                background: transparent !important;
                position: relative !important;
                z-index: 2 !important;
            }
            .quote-app .villa-tier-badge::before,
            .quote-app .villa-tier-badge::after {
                display: none !important;
                content: none !important;
                background: none !important;
                width: 0 !important;
                height: 0 !important;
            }
            .quote-app .villa-tier-pill.is-on.is-standard,
            .quote-app .villa-package-card.is-on.is-standard {
                background-color: transparent !important;
                background-image: linear-gradient(#4a7c59, #4a7c59);
                background-repeat: no-repeat;
                background-size: 100% calc(100% - 3px);
                background-position: 0 3px;
                border-color: #4a7c59 !important;
            }
            .quote-app .villa-tier-pill.is-on.is-premium,
            .quote-app .villa-package-card.is-on.is-premium {
                background-color: transparent !important;
                background-image: linear-gradient(#c8a96e, #c8a96e);
                background-repeat: no-repeat;
                background-size: 100% calc(100% - 3px);
                background-position: 0 3px;
                border-color: #c8a96e !important;
            }
            .quote-app .villa-tier-pill.is-on.is-luxury,
            .quote-app .villa-package-card.is-on.is-luxury {
                background-color: transparent !important;
                background-image: linear-gradient(#8b1a1a, #8b1a1a);
                background-repeat: no-repeat;
                background-size: 100% calc(100% - 3px);
                background-position: 0 3px;
                border-color: #8b1a1a !important;
            }
            .quote-app .villa-tier-badge.is-premium,
            .quote-app .villa-tier-badge.is-premium .villa-tier-badge-text {
                color: #111111 !important;
            }
            .quote-app .villa-tier-badge.is-standard,
            .quote-app .villa-tier-badge.is-standard .villa-tier-badge-text,
            .quote-app .villa-tier-badge.is-luxury,
            .quote-app .villa-tier-badge.is-luxury .villa-tier-badge-text,
            .quote-app .villa-tier-badge.is-off,
            .quote-app .villa-tier-badge.is-off .villa-tier-badge-text {
                color: #ffffff !important;
            }
            .quote-app .villa-tier-badge.is-hybrid,
            .quote-app .villa-tier-badge.is-hybrid .villa-tier-badge-text,
            .quote-app .villa-tier-badge.is-custom,
            .quote-app .villa-tier-badge.is-custom .villa-tier-badge-text {
                color: #c8a96e !important;
            }
            .quote-app label {
                font-weight: 600;
                font-size: 0.86rem;
                margin-bottom: 4px;
                display: inline-block;
            }
            .quote-app {
                accent-color: ${GOLD};
            }
            .quote-app a:not(.btn):not(.quote-tab),
            .quote-app .btn-link {
                color: ${GOLD} !important;
                text-decoration: none;
                font-weight: 600;
            }
            .quote-app a:not(.btn):not(.quote-tab):hover,
            .quote-app .btn-link:hover {
                color: #b38f4f !important;
            }
            .quote-app .form-control,
            .quote-app .form-select,
            .quote-app textarea,
            .quote-app input[type="number"],
            .quote-app input[type="date"],
            .quote-app input[type="email"],
            .quote-app input[type="text"] {
                color: #1a1a1a !important;
                background: #ffffff !important;
                border: 1px solid #cfc6b0;
                font-weight: 600;
            }
            .quote-app .form-control:focus,
            .quote-app .form-select:focus,
            .quote-app textarea:focus,
            .quote-app input:focus,
            .quote-app .btn:focus,
            .quote-app .btn:focus-visible,
            .quote-app .quote-tab:focus,
            .quote-app .quote-tab:focus-visible {
                border-color: ${GOLD} !important;
                box-shadow: 0 0 0 0.2rem rgba(201, 162, 39, 0.35) !important;
                outline: none !important;
            }
            .quote-app .form-control::placeholder {
                color: #6f6a60 !important;
            }
            .quote-app table thead th {
                background: #111111 !important;
                color: #ffffff !important;
                border-color: #111111 !important;
            }
            .quote-app .table {
                color: #1a1a1a;
                --bs-table-color: #1a1a1a;
                --bs-table-bg: #ffffff;
            }
            .quote-app .quote-tab {
                background: #ffffff;
                color: #1a1a1a !important;
                border: 1px solid #d9cda8;
                font-weight: 600;
                padding: 8px 14px;
                border-radius: 8px;
            }
            .quote-app .quote-tab.is-on {
                background: #C9A227;
                color: #111111 !important;
                border-color: #C9A227;
            }
            .quote-app .quote-dark,
            .quote-app .quote-dark p,
            .quote-app .quote-dark div,
            .quote-app .quote-dark span,
            .quote-app .quote-dark label,
            .quote-app .quote-dark h2,
            .quote-app .quote-dark strong {
                color: #ffffff !important;
            }
            .quote-app .quote-dark .form-control,
            .quote-app .quote-dark .form-select {
                color: #1a1a1a !important;
                background: #ffffff !important;
            }
            .quote-app .quote-gold,
            .quote-app .quote-dark .quote-gold {
                color: #C9A227 !important;
            }
            .quote-app .quote-dark .btn-outline-light,
            .quote-app .quote-dark .btn {
                color: #111111 !important;
                border-color: #c8a96e !important;
                background: #c8a96e !important;
                font-weight: 600;
            }
            .quote-app .quote-dark .btn-outline-light:hover,
            .quote-app .quote-dark .btn-outline-light:focus {
                color: #111111 !important;
                background: #c8a96e !important;
                border-color: #c8a96e !important;
            }
            .quote-app .active::after,
            .quote-app a.active::after {
                display: none !important;
                content: none !important;
                height: 0 !important;
            }
            @media print {
                .quote-app { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            }
        `}</style>
        <div className="container" style={{ maxWidth: 1280 }}>
            <div style={{
                background: BLACK, color: '#fff', borderRadius: 14, padding: '18px 22px',
                borderBottom: `3px solid ${GOLD}`,
            }} className="quote-dark">
                <div className="quote-gold" style={{ letterSpacing: '0.18em', fontSize: 11, fontWeight: 600 }}>AVE CONSTRUCTION & INTERIORS</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
                    <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#fff', whiteSpace: 'nowrap' }}>{title}</h2>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', marginLeft: 'auto' }}>{actions}</div>
                </div>
                {subtitle && <p style={{ margin: '4px 0 0', color: '#f0f0f0', fontSize: '0.9rem' }}>{subtitle}</p>}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0 18px' }}>
                {links.map((link) => {
                    const isOn = link.match
                        ? location.pathname.startsWith(link.match)
                        : location.pathname === link.to;
                    return (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end={link.end}
                        className={isOn ? 'quote-tab is-on' : 'quote-tab'}
                        style={{
                            textDecoration: 'none',
                            padding: '8px 14px',
                            borderRadius: 20,
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            letterSpacing: '0.04em',
                            background: isOn ? GOLD : '#fff',
                            color: BLACK,
                            border: `1px solid ${isOn ? GOLD : '#e4d9b5'}`,
                        }}
                    >
                        {link.label}
                    </NavLink>
                    );
                })}
            </div>
            {children}
        </div>
    </div>
    );
};

export default QuoteShell;
