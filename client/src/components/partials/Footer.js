import { Link, useNavigate } from "react-router-dom";
import { usePreview } from '../PortfolioPreview';
import PreviewFooter from "./PreviewFooter";
import { CONTACT_SOCIAL } from "../../constants/contactSocial";

const Footer = () => {
    const navigate = useNavigate();
    if (usePreview()) {
        return <PreviewFooter/>;
    }

    const scrollToEnquiry = () => {
        const el = document.getElementById('enquiry');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        } else {
            navigate('/');
            setTimeout(() => document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' }), 300);
        }
    };

    return ( 
        <div className="footer">

            <div className="footer-rows mt-4">
                <div className="" style={{ maxWidth: "300px" }}>
                    <h4 style={{ letterSpacing: "0.06em", lineHeight: 1.35 }}>AVE CONSTRUCTION AND INTERIORS</h4>
                    <p style={{ margin: 0, lineHeight: 1.7, letterSpacing: "0.04em", fontWeight: 600 }}>
                        LISTEN BETTER.<br />
                        PLAN BETTER.<br />
                        BUILD BETTER.
                    </p>
                </div>

                <div className="footer-links">
                    <h4>Quick Links</h4>
                    <ul style={{listStyle:"none"}}>
                        <li>Help</li>
                        <li>
                            <a href="#enquiry" onClick={(e) => { e.preventDefault(); scrollToEnquiry(); }}>
                                Contact
                            </a>
                        </li>
                        <li><Link to="/careers">Careers</Link></li>
                    </ul>
                </div>

                <div className="footer-links">
                    <h4>Follow Us</h4>
                    <ul style={{listStyle:"none"}}>
                        <li>
                            <a href={CONTACT_SOCIAL.instagram} target="_blank" rel="noopener noreferrer">
                                Instagram
                            </a>
                        </li>
                        <li>
                            <a href={CONTACT_SOCIAL.facebook} target="_blank" rel="noopener noreferrer">
                                Facebook
                            </a>
                        </li>
                        <li>
                            <a href={CONTACT_SOCIAL.youtube} target="_blank" rel="noopener noreferrer">
                                YouTube
                            </a>
                        </li>
                    </ul>
                </div>
                
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                <small className="mt-5 mb-5" style={{ opacity: 0.85 }}>
                    &copy; 2026 AVE Construction &amp; Interiors. All Rights Reserved.
                </small>
            </div>
        </div>
    );
}
 
export default Footer;
