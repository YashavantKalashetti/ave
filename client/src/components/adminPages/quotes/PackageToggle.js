import { PACKAGES } from '../../../utils/quoteCalc';

const PackageToggle = ({ value, onChange, hint }) => (
    <div style={{ background: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, border: '1px solid #eadfb8' }}>
        <div style={{ fontWeight: 800, letterSpacing: '0.08em', fontSize: 12, marginBottom: 10 }}>
            CHOOSE PACKAGE
        </div>
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 10,
        }}>
            {PACKAGES.map((pkg) => {
                const on = value === pkg.key;
                return (
                    <button
                        key={pkg.key}
                        type="button"
                        onClick={() => onChange(pkg.key)}
                        style={{
                            background: on ? pkg.color : '#fff',
                            color: on ? (pkg.key === 'premium' ? '#111111' : '#ffffff') : '#1a1a1a',
                            border: `2px solid ${pkg.color}`,
                            borderRadius: 12,
                            padding: '16px 12px',
                            fontWeight: 800,
                            letterSpacing: '0.08em',
                            textAlign: 'center',
                            cursor: 'pointer',
                            boxShadow: on ? `0 8px 24px ${pkg.color}55` : 'none',
                        }}
                    >
                        <div style={{ fontSize: '1.05rem' }}>{pkg.label}</div>
                        <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.9, marginTop: 4, letterSpacing: 0 }}>
                            {pkg.tagline}
                        </div>
                    </button>
                );
            })}
        </div>
        {hint && <p style={{ margin: '10px 0 0', color: '#333333', fontSize: '0.88rem' }}>{hint}</p>}
    </div>
);

export default PackageToggle;
