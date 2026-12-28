import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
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
    const { hash } = useLocation();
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
        <div>
            <ProjectVideo/>
            <FadeIn><Vision/></FadeIn>
            <FadeIn><Needs/></FadeIn>
            <ProjectShowcase/>
            <FadeIn><Packages/></FadeIn>
            <FadeIn><HowItWorks/></FadeIn>
            <FadeIn><HomeContact/></FadeIn>
            <FadeIn><Testimonials/></FadeIn>
            <FadeIn><Stats/></FadeIn>
            <FadeIn><FAQs/></FadeIn>
            <Partners/>
        </div>
     );
}
 
export default MainPage;
