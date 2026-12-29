import { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import Logout from "../authPages/logout";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { NavLink, Link, useNavigate } from "react-router-dom";
import './nav.css'
import homeIcon from '../../images/ave.jpeg'
import { usePreview } from '../PortfolioPreview'

const NavBar = () => {
    const suffix = usePreview() ? '?design=preview' : '';

    const { user } = useContext(AuthContext)
    const navigate = useNavigate()
    const scrollTo = (id) => {
        const el = document.getElementById(id)
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' })
        } else {
            navigate('/' + suffix)
            setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 300)
        }
    }

    return (
        <nav className="navbar" style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
            background: 'rgba(255, 255, 255, 0.72)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 80,
            padding: '0 24px',
        }}>
            {/* Centered group: logo + nav links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>

                {/* Logo */}
                <Link to={'/' + suffix} style={{ lineHeight: 0, flexShrink: 0, marginRight: 100 }}>
                    <img
                        src={homeIcon}
                        alt="AVE Logo"
                        style={{
                            height: 68,
                            width: 'auto',
                            objectFit: 'contain',
                            display: 'block',
                        }}
                    />
                </Link>

                <NavLink
                    className={({ isActive }) => `nav-link fw-bold${isActive ? ' active' : ''}`}
                    style={{ fontSize: '1.05rem', letterSpacing: '0.05em', color: '#1d1d1f', position: 'relative' }}
                    to={'/' + suffix}
                >Home</NavLink>

                <NavLink
                    className={({ isActive }) => `nav-link fw-bold${isActive ? ' active' : ''}`}
                    style={{ fontSize: '1.05rem', letterSpacing: '0.05em', color: '#1d1d1f', position: 'relative' }}
                    to={'/projects' + suffix}
                >Projects</NavLink>

                <NavLink
                    className={({ isActive }) => `nav-link fw-bold${isActive ? ' active' : ''}`}
                    style={{ fontSize: '1.05rem', letterSpacing: '0.05em', color: '#1d1d1f', position: 'relative' }}
                    to="/about"
                    onClick={() => window.scrollTo(0, 0)}
                >About Us</NavLink>

                <button
                    className="nav-link fw-bold border-0 bg-transparent"
                    style={{ fontSize: '1.05rem', letterSpacing: '0.05em', color: '#1d1d1f', position: 'relative' }}
                    onClick={() => scrollTo('enquiry')}
                >Contact</button>

                {/* Admin dropdown */}
                {user?.isAdmin && (
                    <div className="dropdown">
                        <button
                            className="nav-link fw-bold dropdown-toggle border-0 bg-transparent"
                            data-bs-toggle="dropdown"
                            style={{ fontSize: '1.05rem', letterSpacing: '0.05em', color: '#1d1d1f' }}
                        >
                            Admin
                        </button>
                        <ul className="dropdown-menu">
                            <li><NavLink className="dropdown-item" to="/admin/projects">Manage Projects</NavLink></li>
                            <li><NavLink className="dropdown-item" to="/admin/quotations">Enquiry Quotations</NavLink></li>
                            <li><NavLink className="dropdown-item" to="/admin/quotes">Construction BOQ &amp; Quotation</NavLink></li>
                            <li><NavLink className="dropdown-item" to="/admin/interiors">Interior BOQ &amp; Quotation</NavLink></li>
                            <li><NavLink className="dropdown-item" to="/admin/partners">Manage Partners</NavLink></li>
                            <li><NavLink className="dropdown-item" to="/admin/testimonials">Manage Reviews</NavLink></li>
                            <li><NavLink className="dropdown-item" to="/admin/featured">⭐ Featured Showcase</NavLink></li>
                            <li><hr className="dropdown-divider" /></li>
                            <li className="dropdown-item"><Logout /></li>
                        </ul>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default NavBar;
