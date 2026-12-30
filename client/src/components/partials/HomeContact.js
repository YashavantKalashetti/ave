import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { CONTACT_SOCIAL } from '../../constants/contactSocial';

const SocialIconLink = ({ href, label, bg, children, disabled }) => {
  const baseStyle = {
    width: 46,
    height: 46,
    borderRadius: '50%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: bg,
    boxShadow: '0 3px 12px rgba(0,0,0,0.12)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    opacity: disabled ? 0.45 : 1,
    cursor: disabled ? 'default' : 'pointer',
  };

  if (disabled || !href) {
    return (
      <span title={`${label} link coming soon`} style={baseStyle} aria-label={label}>
        {children}
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      title={label}
      aria-label={label}
      style={{ ...baseStyle, textDecoration: 'none' }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'scale(1.08)';
        e.currentTarget.style.boxShadow = '0 5px 16px rgba(0,0,0,0.18)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 3px 12px rgba(0,0,0,0.12)';
      }}
    >
      {children}
    </a>
  );
};

const HomeContact = () => {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', location: '', dimensions: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/data/quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          mobileNo: formData.phone,
          location: formData.location,
          dimensions: formData.dimensions,
          requirements: formData.message,
        }),
      });
      if (response.ok) {
        setSubmitted(true);
        toast.success('Thank you! We will get back to you shortly.');
        setFormData({ name: '', phone: '', email: '', location: '', dimensions: '', message: '' });
      } else {
        const { error } = await response.json();
        toast.error(error || 'Something went wrong. Please try again.');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="enquiry" style={styles.section}>
      {/* Top Banner */}
      <div style={styles.banner}>
        <h2 style={styles.bannerHeading}>LOOKING TO BUILD YOUR DREAM HOME?</h2>
        <p style={styles.bannerSub}>Get a free consultation from our experts today — no obligation, no surprises.</p>
      </div>

      {/* Two-column contact area */}
      <div className="contact-grid" style={styles.grid}>

        {/* Left: Contact Info */}
        <div style={styles.infoCol}>
          <h3 style={styles.infoTitle}>GET IN TOUCH</h3>
          <div style={styles.divider} />

          <div style={styles.infoItem}>
            <span style={styles.icon}>📍</span>
            <div>
              <p style={styles.infoLabel}>OFFICE ADDRESS</p>
              <p style={styles.infoText}>#45, Ashram Road, Near BLDEA Engineering College, Vijayapura – 586101</p>
              <a
                href="https://maps.app.goo.gl/X6XMtk4495VCb9Aj7"
                target="_blank"
                rel="noreferrer"
                style={{ display: 'inline-block', marginTop: '8px', fontSize: '0.78rem', color: '#c8a96e', fontWeight: 600, letterSpacing: '0.06em', textDecoration: 'none' }}
              >
                📌 VIEW ON GOOGLE MAPS →
              </a>
            </div>
          </div>

          <div style={styles.infoItem}>
            <span style={styles.icon}>📞</span>
            <div>
              <p style={styles.infoLabel}>PHONE</p>
              <a href="tel:+917676751561" style={styles.infoLink}>+91 7676751561</a>
            </div>
          </div>

          <div style={styles.infoItem}>
            <span style={styles.icon}>✉️</span>
            <div>
              <p style={styles.infoLabel}>EMAIL</p>
              <a href="mailto:aveconstructionandinteriors@gmail.com" style={styles.infoLink}>aveconstructionandinteriors@gmail.com</a>
            </div>
          </div>

          <div style={styles.infoItem}>
            <span style={styles.icon}>🕐</span>
            <div>
              <p style={styles.infoLabel}>WORKING HOURS</p>
              <p style={styles.infoText}>Monday – Saturday: 10:00 AM – 8:00 PM</p>
            </div>
          </div>

          <div style={styles.infoItem}>
            <span style={styles.icon}>🌐</span>
            <div>
              <p style={styles.infoLabel}>CONNECT WITH US</p>
              <div style={styles.socialRow}>
                <SocialIconLink
                  href={`https://wa.me/${CONTACT_SOCIAL.whatsapp}`}
                  label="Chat on WhatsApp"
                  bg="#25D366"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="white">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </SocialIconLink>

                <SocialIconLink
                  href={CONTACT_SOCIAL.facebook}
                  label="Follow on Facebook"
                  bg="#1877F2"
                  disabled={!CONTACT_SOCIAL.facebook}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </SocialIconLink>

                <SocialIconLink
                  href={CONTACT_SOCIAL.instagram}
                  label="Follow on Instagram"
                  bg="linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)"
                  disabled={!CONTACT_SOCIAL.instagram}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                  </svg>
                </SocialIconLink>

                <SocialIconLink
                  href={CONTACT_SOCIAL.youtube}
                  label="Subscribe on YouTube"
                  bg="#FF0000"
                  disabled={!CONTACT_SOCIAL.youtube}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </SocialIconLink>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Quick Enquiry Form */}
        <div style={styles.formCol}>
          <h3 style={styles.formTitle}>QUICK ENQUIRY</h3>
          <div style={styles.dividerDark} />

          {submitted ? (
            <div style={styles.successBox}>
              <p style={{ fontSize: '2rem' }}>✅</p>
              <h4>Thank You!</h4>
              <p>We've received your enquiry and will contact you within 24 hours.</p>
              <button style={styles.resetBtn} onClick={() => setSubmitted(false)}>Send Another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name *</label>
                <input
                  style={styles.input}
                  type="text"
                  name="name" maxLength={100}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div className="contact-row" style={styles.row}>
                <div style={{ ...styles.inputGroup, flex: 1 }}>
                  <label style={styles.label}>Phone / WhatsApp *</label>
                  <input
                    style={styles.input}
                    type="tel"
                    name="phone" maxLength={24}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 XXXXX XXXXX"
                    required
                  />
                </div>
                <div style={{ ...styles.inputGroup, flex: 1 }}>
                  <label style={styles.label}>Email *</label>
                  <input
                    style={styles.input}
                    type="email"
                    name="email" maxLength={254}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    required
                  />
                </div>
              </div>

              <div className="contact-row" style={styles.row}>
                <div style={{ ...styles.inputGroup, flex: 1 }}>
                  <label style={styles.label}>Location / Area *</label>
                  <input
                    style={styles.input}
                    type="text"
                    name="location" maxLength={200}
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="City / Area / Locality"
                    required
                  />
                </div>
                <div style={{ ...styles.inputGroup, flex: 1 }}>
                  <label style={styles.label}>Plot / Area Dimensions *</label>
                  <input
                    style={styles.input}
                    type="text"
                    name="dimensions" maxLength={120}
                    value={formData.dimensions}
                    onChange={handleChange}
                    placeholder="e.g. 30x40 ft, 1200 sq ft"
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Your Requirements *</label>
                <textarea
                  style={{ ...styles.input, height: '110px', resize: 'vertical' }}
                  name="message" required maxLength={4000}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your project — type of construction, plot size, location, budget..."
                />
              </div>

              <button type="submit" disabled={loading} style={styles.submitBtn}>
                {loading ? 'SUBMITTING...' : 'SUBMIT ENQUIRY →'}
              </button>

            </form>
          )}
        </div>
      </div>
    </section>
  );
};

const styles = {
  section: {
    fontFamily: "'Inter', sans-serif",
    background: '#ffffff',
  },

  /* Banner */
  banner: {
    background: '#f5eedb',
    color: '#1d1d1f',
    textAlign: 'center',
    padding: '60px 20px',
    borderBottom: '1px solid #e8d9b8',
  },
  bannerHeading: {
    fontSize: 'clamp(1.4rem, 3vw, 2.4rem)',
    fontWeight: 800,
    letterSpacing: '0.03em',
    marginBottom: '12px',
    color: '#1d1d1f',
  },
  bannerSub: {
    fontSize: '1rem',
    color: '#6e6e73',
    maxWidth: '600px',
    margin: '0 auto',
  },

  /* Grid */
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    background: '#ffffff',
    gap: '20px',
    padding: '24px 20px 40px',
  },

  /* Info Column */
  infoCol: {
    background: '#ffffff',
    color: '#1d1d1f',
    padding: '50px 40px',
    border: '2px solid #e5c77a',
    borderRadius: '8px',
  },
  infoTitle: {
    fontSize: '1.3rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: '#c8a96e',
    marginBottom: '8px',
  },
  divider: {
    width: '50px',
    height: '3px',
    background: '#c8a96e',
    marginBottom: '32px',
  },
  infoItem: {
    display: 'flex',
    gap: '16px',
    marginBottom: '28px',
    alignItems: 'flex-start',
  },
  icon: {
    fontSize: '1.3rem',
    marginTop: '2px',
    flexShrink: 0,
  },
  infoLabel: {
    fontSize: '0.7rem',
    fontWeight: 700,
    letterSpacing: '0.12em',
    color: '#c8a96e',
    margin: '0 0 4px 0',
  },
  infoText: {
    color: '#1d1d1f',
    margin: 0,
    lineHeight: 1.6,
    fontSize: '0.95rem',
  },
  infoLink: {
    color: '#1d1d1f',
    textDecoration: 'none',
    fontSize: '0.95rem',
    display: 'block',
    lineHeight: 1.8,
  },
  socialRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginTop: '6px',
    flexWrap: 'wrap',
  },

  /* Form Column */
  formCol: {
    background: '#ffffff',
    color: '#1d1d1f',
    padding: '50px 40px',
    border: '2px solid #e5c77a',
    borderRadius: '8px',
  },
  formTitle: {
    fontSize: '1.3rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: '#c8a96e',
    marginBottom: '8px',
  },
  dividerDark: {
    width: '50px',
    height: '3px',
    background: '#c8a96e',
    marginBottom: '32px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  row: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.72rem',
    fontWeight: 700,
    letterSpacing: '0.1em',
    color: '#6b5f52',
  },
  input: {
    background: '#fff',
    border: '1px solid #d6cfc5',
    borderRadius: '4px',
    color: '#000000',
    padding: '11px 14px',
    fontSize: '0.95rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  submitBtn: {
    background: '#c8a96e',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '15px',
    fontWeight: 800,
    fontSize: '0.9rem',
    letterSpacing: '0.08em',
    cursor: 'pointer',
    marginTop: '4px',
  },
  note: {
    fontSize: '0.82rem',
    color: '#6b7280',
    textAlign: 'center',
    margin: 0,
  },
  successBox: {
    textAlign: 'center',
    padding: '40px 20px',
    color: '#d1d5db',
  },
  resetBtn: {
    background: 'transparent',
    border: '1px solid #c8a96e',
    color: '#c8a96e',
    borderRadius: '4px',
    padding: '10px 24px',
    cursor: 'pointer',
    marginTop: '16px',
    fontWeight: 600,
  },
};

export default HomeContact;
