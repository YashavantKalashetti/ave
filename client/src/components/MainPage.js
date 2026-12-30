import { Link } from "react-router-dom";
import "./HomePreview.css";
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
    return (
        <div className="ave-preview">
            <ProjectVideo/>

                <section className="ave-intro" aria-label="Construction and interiors">
                    <div>
                        <p>AVE Construction and Interiors</p>
                        <h1>Designing and building <em>exceptional spaces.</em></h1>
                        <div className="ave-scope">Planning and design <b>·</b> Construction <b>·</b> Interiors <b>·</b> Renovation</div>
                    </div>
                    <div className="ave-actions">
                        <Link to="/projects">View projects <span aria-hidden="true">↗</span></Link>
                        <Link to="/#enquiry">Enquire now <span aria-hidden="true">↓</span></Link>
                    </div>
                </section>
            <FadeIn><Vision/></FadeIn>
            <FadeIn><Needs/></FadeIn>
            <ProjectShowcase/>
            <FadeIn><Packages/></FadeIn>
            <FadeIn><HowItWorks/></FadeIn>
            <FadeIn><HomeContact/></FadeIn>
            <FadeIn><Testimonials/></FadeIn>
            <FadeIn><Stats animate/></FadeIn>
            <FadeIn><FAQs/></FadeIn>
            <Partners/>
        </div>
     );
}

export default MainPage;
