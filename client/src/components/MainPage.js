import { useLayoutEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./HomePreview.css";
import { usePreview } from './PortfolioPreview';
import FAQs from "./partials/FAQs";
import Stats from "./partials/Stats";
import Testimonials from "./partials/Testimonials";
import ProjectVideo from "./partials/Project-video";
import Vision from "./partials/Vision";
import Needs from "./partials/Needs";
import HomeContact from "./partials/HomeContact";
import Packages from "./partials/Packages";
import HowItWorks from "./partials/HowItWorks";
import Partners from "./partials/Partners";
import FadeIn from "./partials/FadeIn";
import ProjectShowcase from "./partials/ProjectShowcase";

const MainPage = () => {
    const { hash, search } = useLocation();
    const comparison = process.env.NODE_ENV === 'development' && new URLSearchParams(search).get('design');
    const preview = usePreview();
    useLayoutEffect(() => {
        if (hash !== '#enquiry') return;
        const target = document.getElementById('enquiry');
        if (!target) return;

        // The featured projects above the form can change height after loading.
        const align = () => {
            const header = document.querySelector('nav.navbar');
            const top = target.parentElement.getBoundingClientRect().top;
            window.scrollTo({ top: window.scrollY + top - (header?.offsetHeight || 0), behavior: 'instant' });
        };
        align();
        const observer = new ResizeObserver(align);
        observer.observe(target.parentElement.parentElement);
        const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
        const stop = () => {
            observer.disconnect();
            events.forEach(event => window.removeEventListener(event, stop));
        };
        events.forEach(event => window.addEventListener(event, stop, { passive: true }));
        return stop;
    }, [hash]);

    return ( 
        <div className={preview ? 'ave-preview' : undefined}>
            {comparison && (
                <Link className="ave-compare" to={preview ? '/?design=original' : '/?design=preview'}>
                    {preview ? 'View original' : 'View preview'}
                </Link>
            )}
            <ProjectVideo/>
            {preview && (
                <section className="ave-intro" aria-label="Construction and interiors">
                    <div>
                        <p>AVE Construction and Interiors</p>
                        <h1>Building homes in <em>Vijayapura.</em></h1>
                        <div className="ave-scope">Planning and design <b>·</b> Construction <b>·</b> Interiors <b>·</b> Renovation</div>
                    </div>
                    <div className="ave-actions">
                        <Link to="/projects?design=preview">View projects <span aria-hidden="true">↗</span></Link>
                        <Link to="/?design=preview#enquiry">Enquire now <span aria-hidden="true">↓</span></Link>
                    </div>
                </section>
            )}
            <FadeIn><Vision/></FadeIn>
            <FadeIn><Needs/></FadeIn>
            <ProjectShowcase preview={preview}/>
            <FadeIn><Packages/></FadeIn>
            <FadeIn><HowItWorks/></FadeIn>
            <FadeIn><HomeContact/></FadeIn>
            <FadeIn><Testimonials/></FadeIn>
            <FadeIn><Stats animate={preview}/></FadeIn>
            <FadeIn><FAQs/></FadeIn>
            <Partners/>
        </div>
     );
}
 
export default MainPage;
