import { Link } from 'react-router-dom';
import Instagram from '@mui/icons-material/Instagram';
import Facebook from '@mui/icons-material/Facebook';
import YouTube from '@mui/icons-material/YouTube';
import WhatsApp from '@mui/icons-material/WhatsApp';
import { CONTACT_SOCIAL } from '../../constants/contactSocial';
import './PreviewFooter.css';

function Skyline() {
    return (
        <svg className="ave-skyline" viewBox="0 0 740 395" aria-hidden="true" fill="currentColor">
            <defs>
                <pattern id="ave-slats" width="7" height="8" patternUnits="userSpaceOnUse">
                    <rect width="3" height="8" fill="currentColor"/>
                </pattern>
                <pattern id="ave-windows" width="20" height="24" patternUnits="userSpaceOnUse">
                    <rect width="14" height="17" fill="currentColor"/>
                </pattern>
                <pattern id="ave-hatch" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
                    <rect width="4" height="13" fill="currentColor"/>
                </pattern>
            </defs>
            <circle cx="632" cy="83" r="57" fill="none" stroke="#dfbd83" strokeWidth="2"/>
            <g stroke="currentColor" fill="none" strokeWidth="2">
                <path d="M310 258V62l9-38 9 38v196M310 62l18 22-18 22 18 22-18 22 18 22-18 22 18 22-18 22M223 62h292v11H223zM230 62l89-38 167 38M470 73v63l-5 7 5 6 6-6"/>
                <path d="M470 148l-31 18h62zM678 302V165l45-27v164M695 155v146M269 273v-89h32v80"/>
            </g>
            <path d="M224 73h39v19h-39zM298 74h31v19h-31zM435 164h70v6h-70z"/>
            <path fill="url(#ave-windows)" d="M530 121h82v139h-82z"/>
            <path fill="url(#ave-slats)" d="M615 153h42v134h-42z"/>
            <path fill="#231f20" d="M315 310V218h171v-30h145v120z"/>
            <path d="M300 214h200v10H300zM476 180h166v12H476zM326 224h14v88h-14zM480 192h14v114h-14zM617 192h13v116h-13zM364 256h293v13H364z"/>
            <path fill="url(#ave-slats)" d="M505 201h55v55h-55zM353 231h68v77h-68z"/>
            <g fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M432 306v-73h36v73M571 255v-54h34v54M588 201v54M505 306v-31h100v31M538 275v31M572 275v31"/>
                <path d="M232 320v-84M686 317v-70" strokeWidth="4"/>
            </g>
            <path d="M232 197q-55 71 0 86 55-15 0-86M686 210l-22 49 22 33 22-33z"/>
            <path fill="#231f20" d="M0 395Q383 251 740 313V395Z"/>
            <path d="M0 395Q383 251 740 313" fill="none" stroke="currentColor" strokeWidth="4"/>
            <path fill="url(#ave-hatch)" d="M390 395l93-77q129-9 257 13v64z"/>
        </svg>
    );
}

export default function PreviewFooter() {
    return (
        <footer className="ave-end">
            <Skyline/>
            <div className="ave-end-copy">
                <h2>AVE CONSTRUCTION AND INTERIORS</h2>
                <p className="ave-end-tagline">LISTEN BETTER. PLAN BETTER. BUILD BETTER.</p>
                <nav aria-label="Footer">
                    <Link to="/about">About Us</Link>
                    <Link to="/projects?design=preview">Projects</Link>
                    <Link to="/tours">360° tours</Link>
                    <Link to="/careers">Careers</Link>
                    <Link to="/?design=preview#enquiry">Contact</Link>
                </nav>
                <div className="ave-end-social">
                    <a href={CONTACT_SOCIAL.instagram} aria-label="Instagram"><Instagram/></a>
                    <a href={CONTACT_SOCIAL.facebook} aria-label="Facebook"><Facebook/></a>
                    <a href={CONTACT_SOCIAL.youtube} aria-label="YouTube"><YouTube/></a>
                    <a href={`https://wa.me/${CONTACT_SOCIAL.whatsapp}`} aria-label="WhatsApp"><WhatsApp/></a>
                </div>
                <div className="ave-end-meta">
                    <a href="tel:+917676751561">+91 76767 51561</a>
                    <a href="https://maps.app.goo.gl/X6XMtk4495VCb9Aj7" target="_blank" rel="noopener noreferrer">Vijayapura office ↗</a>
                </div>
                <small>© {new Date().getFullYear()} AVE Construction and Interiors. All rights reserved.</small>
            </div>
        </footer>
    );
}
