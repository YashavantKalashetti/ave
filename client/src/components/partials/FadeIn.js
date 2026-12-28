import { useRef, useEffect, useState } from 'react';

/**
 * Wraps children in a div that fades up into view when it enters
 * the viewport — Apple-style scroll animation.
 *
 * Props:
 *  delay  (ms) — stagger offset, default 0
 *  style  — extra styles on the wrapper div
 */
const FadeIn = ({ children, delay = 0, style = {} }) => {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    obs.disconnect();
                }
            },
            { threshold: 0.08 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(28px)',
                transition: `opacity 0.75s cubic-bezier(0.4,0,0.2,1) ${delay}ms,
                             transform 0.75s cubic-bezier(0.4,0,0.2,1) ${delay}ms`,
                ...style,
            }}
        >
            {children}
        </div>
    );
};

export default FadeIn;
