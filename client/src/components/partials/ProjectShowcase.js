import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import bgImg from '../../images/explore-our-work-bg.jpg';

const GOLD = '#C9A227';
const OVERLAY_OPACITY = 0.93; /* 92–95% premium film */

/* ── Intro text ─────────────────────────────────────────────────── */
const IntroContent = () => (
    <div style={{
        position: 'absolute', inset: 0, zIndex: 2,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '0 20px',
        pointerEvents: 'none',
    }}>
        <div style={{ width: 48, height: 2, background: GOLD, marginBottom: 28 }} />
        <p style={{
            color: 'rgba(255,255,255,0.55)', fontWeight: 700,
            letterSpacing: '0.28em', fontSize: '0.72rem', margin: '0 0 20px',
        }}>
            AVE CONSTRUCTION AND INTERIORS
        </p>
        <h2 style={{
            color: '#ffffff', fontWeight: 800,
            fontSize: 'clamp(2.4rem, 6vw, 5rem)',
            lineHeight: 1.05, margin: '0 0 24px', letterSpacing: '-0.02em',
        }}>
            EXPLORE<br />
            <span style={{ color: GOLD }}>OUR WORK</span>
        </h2>
        <p style={{
            color: 'rgba(255,255,255,0.45)',
            fontSize: 'clamp(0.88rem, 1.3vw, 1rem)',
            maxWidth: 420, lineHeight: 1.75, margin: '0 0 52px',
        }}>
            From concept to completion — a curated showcase of our finest
            construction and interior projects.
        </p>
        <div style={{ animation: 'showcaseBob 2s ease-in-out infinite' }}>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.68rem', letterSpacing: '0.22em', margin: '0 0 8px' }}>
                BRUSH TO REVEAL · SCROLL TO EXPLORE
            </p>
            <div style={{ width: 1, height: 36, background: `linear-gradient(to bottom, ${GOLD}, transparent)`, margin: '0 auto' }} />
        </div>
    </div>
);

/* ── Project text ───────────────────────────────────────────────── */
const ProjectContent = ({ project, preview }) => {
    if (!project) return null;
    return (
        <div className="showcase-details" style={{
            position: 'absolute', inset: 0, zIndex: 2,
            display: 'flex', flexDirection: 'column',
            justifyContent: 'center', padding: '0 6% 80px',
            maxWidth: '52%',
        }}>
            <p style={{ color: GOLD, fontWeight: 700, letterSpacing: '0.22em', fontSize: '0.72rem', margin: '0 0 14px' }}>
                FEATURED PROJECT
            </p>

            {/* Project name */}
            <h2 style={{
                color: '#ffffff', fontWeight: 800,
                fontSize: 'clamp(1.8rem, 4vw, 3.2rem)',
                lineHeight: 1.1, margin: '0 0 18px', letterSpacing: '-0.01em',
            }}>
                {project.name}
            </h2>

            {/* Site details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '0 0 24px' }}>
                {project.location && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        <span style={{ color: GOLD, fontSize: '0.7rem', letterSpacing: '0.12em', fontWeight: 700, minWidth: 90, paddingTop: 2 }}>LOCATION</span>
                        <span style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', lineHeight: 1.5 }}>{project.location}</span>
                    </div>
                )}
                {project.dimensions && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        <span style={{ color: GOLD, fontSize: '0.7rem', letterSpacing: '0.12em', fontWeight: 700, minWidth: 90, paddingTop: 2 }}>DIMENSIONS</span>
                        <span style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', lineHeight: 1.5 }}>{project.dimensions}</span>
                    </div>
                )}
                {project.duration && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        <span style={{ color: GOLD, fontSize: '0.7rem', letterSpacing: '0.12em', fontWeight: 700, minWidth: 90, paddingTop: 2 }}>DURATION</span>
                        <span style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', lineHeight: 1.5 }}>{project.duration} months</span>
                    </div>
                )}
            </div>

            {/* Social links */}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {preview && project._id && (
                    <a className="ave-project-details" href={`/projects/${project._id}?design=preview`}>View project ↗</a>
                )}
                {project.instagramURL && (
                    <a
                        href={project.instagramURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: 7,
                            padding: '8px 18px', borderRadius: 30,
                            background: 'linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)',
                            color: '#fff', fontWeight: 700,
                            fontSize: '0.72rem', letterSpacing: '0.1em',
                            textDecoration: 'none',
                            boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                            transition: 'opacity 0.25s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.opacity = '0.82'}
                        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                        {/* Instagram icon */}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                        </svg>
                        VIEW ON INSTAGRAM
                    </a>
                )}
                {project.facebookURL && (
                    <a
                        href={project.facebookURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: 7,
                            padding: '8px 18px', borderRadius: 30,
                            background: '#1877f2',
                            color: '#fff', fontWeight: 700,
                            fontSize: '0.72rem', letterSpacing: '0.1em',
                            textDecoration: 'none',
                            boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                            transition: 'opacity 0.25s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.opacity = '0.82'}
                        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                        {/* Facebook icon */}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
                        </svg>
                        VIEW ON FACEBOOK
                    </a>
                )}
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════════ */

const ProjectShowcase = ({ preview = false }) => {
    const [projects, setProjects] = useState([]);
    /* Keep the introduction visible independently of the project feed. */
    useEffect(() => {
        const controller = new AbortController();
        const readProjects = async url => {
            try {
                const response = await fetch(url, { signal: controller.signal });
                if (!response.ok) return [];
                const data = await response.json();
                return Array.isArray(data.projects) ? data.projects.filter(Boolean) : [];
            } catch {
                return [];
            }
        };
        const load = async () => {
            let selection = await readProjects('/api/data/featured');
            if (!selection.length && !controller.signal.aborted) {
                const all = await readProjects('/api/data/');
                const featured = all.filter(p => p.featured)
                    .sort((a, b) => (a.featuredOrder || 0) - (b.featuredOrder || 0));
                selection = featured.length ? featured : all;
            }
            if (!controller.signal.aborted) setProjects(selection.slice(0, 5));
        };
        load();
        return () => controller.abort();
    }, []);

    const [rawIndex, setRawIndex]   = useState(0);
    const [prevIndex, setPrevIndex] = useState(null);
    const [animKey, setAnimKey]     = useState(0);
    const [dir, setDir]             = useState(1);

    const containerRef      = useRef(null);
    const stickyRef         = useRef(null);
    const introBgRef        = useRef(null);
    const projBgRefs        = useRef([]);
    const projOverlayRef    = useRef(null);
    const progressBarRef    = useRef(null);
    const canvasRef         = useRef(null);   /* scratch-reveal canvas */
    const rippleContainerRef = useRef(null);  /* DOM container for ripple divs */
    const canvasInitDone    = useRef(false);  /* filled dark exactly once */
    const isIntroRef        = useRef(true);
    const brushActiveRef    = useRef(false);  /* true only once intro is fully pinned */
    const lastTextIdx       = useRef(0);
    const lastSwitchMs      = useRef(0);
    const lastRippleMs      = useRef(0);      /* throttle ripple spawn */
    const mouseTargetRef    = useRef(null);
    const mouseSmoothRef    = useRef(null);
    const brushPaintRafRef  = useRef(null);

    /* ── Scroll-lerp driver refs ─────────────────────────────────── */
    const targetRef  = useRef(0);   /* target slide read from scroll position */
    const currentRef = useRef(0);   /* lerped display value that drives DOM */
    const rafRef     = useRef(null);

    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [lightboxIdx, setLightboxIdx]   = useState(null);
    const imgIntervalRef    = useRef(null);
    const brushRef          = useRef(null);  /* always points to latest handleBrush */
    const lightboxTouchX    = useRef(null);

    /* ── Initialise / reset scratch canvas ───────────────────────── */
    const resetCanvas = () => {
        const c = canvasRef.current;
        if (!c) return;
        const W = window.innerWidth;
        const H = window.innerHeight;
        c.width        = W;
        c.height       = H;
        c.style.width  = W + 'px';
        c.style.height = H + 'px';
        /* Charcoal film — photo subtly visible until brushed away */
        const ctx = c.getContext('2d');
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = `rgba(11, 11, 11, ${OVERLAY_OPACITY})`;
        ctx.fillRect(0, 0, W, H);
    };

    /* ── Spawn a CSS ripple div at (x, y) ───────────────────────── */
    const spawnRipple = (x, y) => {
        const container = rippleContainerRef.current;
        if (!container) return;
        const el = document.createElement('div');
        el.style.cssText = [
            `position:absolute`,
            `left:${x}px`,
            `top:${y}px`,
            `width:0`,
            `height:0`,
            `border:1.5px solid rgba(201,162,39,0.55)`,
            `border-radius:50%`,
            `transform:translate(-50%,-50%)`,
            `pointer-events:none`,
            `animation:rippleWave 0.85s ease-out forwards`,
        ].join(';');
        container.appendChild(el);
        setTimeout(() => el.remove(), 900);
    };

    /* useLayoutEffect: runs synchronously after DOM mutation, BEFORE browser paint.
       Fills canvas black exactly once — zero flash of the photo underneath. */
    useLayoutEffect(() => {
        if (canvasInitDone.current) return;
        canvasInitDone.current = true;
        resetCanvas();
    });

    /* Re-init on window resize */
    useEffect(() => {
        window.addEventListener('resize', resetCanvas);
        return () => window.removeEventListener('resize', resetCanvas);
    }, []);

    /* ── Sync isIntroRef ─────────────────────────────────────────── */
    useEffect(() => { isIntroRef.current = rawIndex === 0; }, [rawIndex]);

    /* ── Cleanup navbar class on unmount ─────────────────────────── */
    useEffect(() => () => document.body.classList.remove('showcase-intro'), []);

    /* ── ESC / arrows for lightbox ───────────────────────────────── */
    useEffect(() => {
        const onKey = (e) => {
            if (lightboxIdx === null) return;
            const p = projects[Math.max(0, rawIndex - 1)];
            const imgs = (p?.images || []).filter(Boolean);
            if (imgs.length === 0) return;

            if (e.key === 'Escape') setLightboxIdx(null);
            if (e.key === 'ArrowLeft' && imgs.length > 1) {
                const next = (lightboxIdx - 1 + imgs.length) % imgs.length;
                setLightboxIdx(next);
                setActiveImgIdx(next);
                clearInterval(imgIntervalRef.current);
            }
            if (e.key === 'ArrowRight' && imgs.length > 1) {
                const next = (lightboxIdx + 1) % imgs.length;
                setLightboxIdx(next);
                setActiveImgIdx(next);
                clearInterval(imgIntervalRef.current);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [lightboxIdx, rawIndex, projects]);

    /* ── Auto-advance image carousel when project changes ────────── */
    useEffect(() => {
        setActiveImgIdx(0);
        setLightboxIdx(null);
        clearInterval(imgIntervalRef.current);
        const pi = Math.max(0, rawIndex - 1);
        const p  = projects[pi];
        if (!p || rawIndex === 0) return;
        /* Field is `images` in the DB, not `pictures` */
        const imgs = (p.images || []).filter(Boolean);
        if (imgs.length < 2) return;
        imgIntervalRef.current = setInterval(
            () => setActiveImgIdx(prev => (prev + 1) % imgs.length),
            5000,
        );
        return () => clearInterval(imgIntervalRef.current);
    }, [rawIndex, projects]);

    /* ── rAF smooth lerp animation loop ─────────────────────────── */
    useEffect(() => {
        if (projects.length === 0) {
            brushActiveRef.current = true;
            return;
        }
        const TOTAL = projects.length + 1;
        const LERP  = 0.028;   /* lower = slower / smoother */

        const tick = () => {
            const t    = targetRef.current;
            const c    = currentRef.current;
            const next = Math.abs(t - c) < 0.001 ? t : c + (t - c) * LERP;
            currentRef.current = next;

            /* Intro BG */
            const introOp = Math.max(0, Math.min(1, 1 - next));
            if (introBgRef.current) introBgRef.current.style.opacity = introOp;

            /* Project BGs — true vertical carousel: slide i sits at (i+1 - next)*100vh */
            projects.forEach((_, i) => {
                const offset = (i + 1) - next;           /* >0 = below, <0 = above */
                const vy     = Math.max(-1, Math.min(1, offset)) * 100; /* clamp ±100% */
                const el     = projBgRefs.current[i];
                if (el) {
                    el.style.opacity   = '1';
                    el.style.transform = `translateY(${vy}%)`;
                }
            });

            /* Dark overlay */
            if (projOverlayRef.current)
                projOverlayRef.current.style.opacity = Math.max(0, Math.min(1, next));

            /* Progress bar */
            if (progressBarRef.current)
                progressBarRef.current.style.width = `${(next / (TOTAL - 1)) * 100}%`;

            /* Brush — active for the entire intro slide (next < 1 means intro is on screen) */
            if (next < 1) {
                brushActiveRef.current = true;
            } else {
                brushActiveRef.current = false;
            }

            /* Discrete text switch (throttled) */
            const discreteIdx = Math.min(TOTAL - 1, Math.max(0, Math.round(next)));
            const now = Date.now();
            if (discreteIdx !== lastTextIdx.current && now - lastSwitchMs.current >= 700) {
                const prev = lastTextIdx.current;
                setPrevIndex(prev);
                setDir(discreteIdx > prev ? 1 : -1);
                setRawIndex(discreteIdx);
                setAnimKey(k => k + 1);
                lastTextIdx.current  = discreteIdx;
                lastSwitchMs.current = now;
            }

            rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
            return () => {
                cancelAnimationFrame(rafRef.current);
                document.body.classList.remove('showcase-intro');
                document.body.classList.remove('showcase-active');
            };
    }, [projects]);

    /* ── Scroll driver — maps page scroll → targetRef ────────────── */
    useEffect(() => {
        if (projects.length === 0) return;
        const TOTAL = projects.length + 1;

        const onScroll = () => {
            const el     = containerRef.current;
            const sticky = stickyRef.current;
            if (!el || !sticky) return;

            /*
             * The sticky child is pinned (top === 0) exactly while the
             * showcase is the active scroll region. Once the container
             * scrolls fully past, the sticky element moves off-screen with
             * it and its top is no longer 0.
             * We use this as the ground-truth for navbar visibility.
             */
            const stickyTop = sticky.getBoundingClientRect().top;
            const isPinned  = Math.abs(stickyTop) < 2;   /* tolerance 2px */

            if (isPinned) {
                document.body.classList.add('showcase-active');
            } else {
                document.body.classList.remove('showcase-active');
                document.body.classList.remove('showcase-intro');
            }

            const rect = el.getBoundingClientRect();
            const totalScrollable = el.offsetHeight - sticky.offsetHeight;
            if (totalScrollable <= 0) return;
            const scrolled = Math.max(0, -rect.top);
            const progress = Math.min(1, scrolled / totalScrollable);
            targetRef.current = progress * (TOTAL - 1);
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener('scroll', onScroll);
    }, [projects]);

    /* ── Window brush listener — must be before early return ──────── */
    useEffect(() => {
        const onMove = (e) => { if (brushRef.current) brushRef.current(e); };
        const onLeave = () => {
            mouseTargetRef.current = null;
            mouseSmoothRef.current = null;
            if (brushPaintRafRef.current) {
                cancelAnimationFrame(brushPaintRafRef.current);
                brushPaintRafRef.current = null;
            }
        };
        const onTouch = event => {
            if (event.type === 'touchstart' || event.touches.length !== 1) onLeave();
            if (event.touches.length !== 1) return;
            onMove(event.touches[0]);
        };
        const stage = stickyRef.current;
        stage?.addEventListener('touchstart', onTouch, { passive: true });
        stage?.addEventListener('touchmove', onTouch, { passive: true });
        stage?.addEventListener('touchend', onLeave);
        stage?.addEventListener('touchcancel', onLeave);
        stage.addEventListener('mousemove', onMove);
        stage.addEventListener('mouseleave', onLeave);
        return () => {
            stage?.removeEventListener('touchstart', onTouch);
            stage?.removeEventListener('touchmove', onTouch);
            stage?.removeEventListener('touchend', onLeave);
            stage?.removeEventListener('touchcancel', onLeave);
            stage.removeEventListener('mousemove', onMove);
            stage.removeEventListener('mouseleave', onLeave);
            onLeave();
        };
    }, []);

    const TOTAL        = projects.length + 1;  /* 0=intro, 1..n=projects */
    const isIntro      = rawIndex === 0;
    const projectIndex = Math.max(0, rawIndex - 1);
    const exitAnim     = dir > 0 ? 'showcaseExitUp'  : 'showcaseExitDown';
    const enterAnim    = dir > 0 ? 'showcaseEnterUp' : 'showcaseEnterDown';

    const currentProject = projects[projectIndex];
    const galleryImgs    = currentProject ? (currentProject.images || []).filter(Boolean) : [];

    const openLightbox = (idx) => {
        setLightboxIdx(idx);
        setActiveImgIdx(idx);
        clearInterval(imgIntervalRef.current);
    };

    const stepLightbox = (delta) => {
        if (galleryImgs.length < 2 || lightboxIdx === null) return;
        const next = (lightboxIdx + delta + galleryImgs.length) % galleryImgs.length;
        setLightboxIdx(next);
        setActiveImgIdx(next);
        clearInterval(imgIntervalRef.current);
    };

    const navBtnStyle = {
        position: 'absolute',
        top: '50%',
        transform: 'translateY(-50%)',
        width: 48,
        height: 48,
        borderRadius: '50%',
        border: `1.5px solid ${GOLD}`,
        background: 'rgba(11,11,11,0.55)',
        color: GOLD,
        fontSize: '1.5rem',
        lineHeight: 1,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background 0.2s ease, transform 0.2s ease',
        zIndex: 21,
    };

    /* ── Organic circular reveal at (x, y) ─────────────────────────── */
    const paintOrganicReveal = (x, y) => {
        const c = canvasRef.current;
        if (!c) return;
        const ctx = c.getContext('2d');

        /* Layered soft blobs for an organic, premium mask */
        const blobs = [
            { dx: 0,   dy: 0,   r: 220, strength: 1 },
            { dx: -28, dy: 20,  r: 155, strength: 0.55 },
            { dx: 32,  dy: -16, r: 135, strength: 0.42 },
            { dx: 14,  dy: 28,  r: 110, strength: 0.28 },
        ];

        ctx.globalCompositeOperation = 'destination-out';
        blobs.forEach(({ dx, dy, r, strength }) => {
            const bx = x + dx;
            const by = y + dy;
            const grad = ctx.createRadialGradient(bx, by, 0, bx, by, r);
            grad.addColorStop(0,    `rgba(0,0,0,${strength})`);
            grad.addColorStop(0.28, `rgba(0,0,0,${strength * 0.82})`);
            grad.addColorStop(0.58, `rgba(0,0,0,${strength * 0.38})`);
            grad.addColorStop(0.82, `rgba(0,0,0,${strength * 0.08})`);
            grad.addColorStop(1,    'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(bx, by, r, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalCompositeOperation = 'source-over';

        const now = Date.now();
        if (now - lastRippleMs.current > 80) {
            lastRippleMs.current = now;
            spawnRipple(x, y);
        }
    };

    const brushPaintLoop = () => {
        if (!brushActiveRef.current || !mouseTargetRef.current) {
            brushPaintRafRef.current = null;
            return;
        }
        const target = mouseTargetRef.current;
        if (!mouseSmoothRef.current) {
            mouseSmoothRef.current = { x: target.x, y: target.y };
        }
        const smooth = mouseSmoothRef.current;
        smooth.x += (target.x - smooth.x) * 0.22;
        smooth.y += (target.y - smooth.y) * 0.22;
        paintOrganicReveal(smooth.x, smooth.y);
        if (Math.hypot(target.x - smooth.x, target.y - smooth.y) < 0.5) {
            brushPaintRafRef.current = null;
            return;
        }
        brushPaintRafRef.current = requestAnimationFrame(brushPaintLoop);
    };

    /* ── Brush handler — smooth mouse-following mask ─────────────── */
    const handleBrush = (e) => {
        if (!brushActiveRef.current) return;
        const c = canvasRef.current;
        if (!c) return;
        const rect = c.getBoundingClientRect();
        const x = (e.clientX - rect.left) * c.width / rect.width;
        const y = (e.clientY - rect.top) * c.height / rect.height;
        mouseTargetRef.current = { x, y };
        if (!mouseSmoothRef.current) {
            // Paint immediately so even a tap shorter than a frame leaves a mark.
            brushPaintLoop();
        } else if (!brushPaintRafRef.current) {
            brushPaintRafRef.current = requestAnimationFrame(brushPaintLoop);
        }
    };

    /* Keep brushRef current every render so the window listener always has latest handler */
    brushRef.current = handleBrush;

    return (
        <div className="project-showcase" ref={containerRef} style={{ height: projects.length ? `${(TOTAL + 1) * 70}vh` : '100vh' }}>
            <div
                ref={stickyRef}
                style={{
                    position: 'sticky', top: 0, height: '100vh', overflow: 'hidden',
                    cursor: isIntro ? 'crosshair' : 'default',
                    touchAction: isIntro ? 'pan-y pinch-zoom' : 'auto',
                }}
            >

                {/* ══ INTRO BACKGROUND ════════════════════════════════ */}
                <div ref={introBgRef} style={{ position: 'absolute', inset: 0, opacity: 1 }}>
                    {/* Full-window photo — img tag guarantees 100% coverage */}
                    <img
                        src={bgImg}
                        alt=""
                        style={{
                            position: 'absolute', inset: 0,
                            width: '100%', height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center',
                            display: 'block',
                        }}
                    />

                    {/* Aurora orbs — visible through the scratched areas */}
                    <div className="ave-orb ave-orb-gold" />
                    <div className="ave-orb ave-orb-blue" />

                    {/* ★ SCRATCH CANVAS — dark shade, erased by mouse ★ */}
                    <canvas
                        ref={canvasRef}
                        style={{
                            position: 'absolute',
                            top: 0, left: 0,
                            /* explicit CSS px size set in resetCanvas */
                        }}
                    />
                </div>

                {/* ══ PROJECT BACKGROUNDS ══════════════════════════════ */}
                {projects.map((p, i) => (
                    <div
                        key={p._id}
                        ref={el => (projBgRefs.current[i] = el)}
                        style={{
                            position: 'absolute', inset: 0,
                            backgroundImage: `url(${p.mainPicture})`,
                            backgroundSize: 'cover', backgroundPosition: 'center',
                            opacity: 1,
                            transform: 'translateY(100%)',  /* starts below, rAF drives position */
                            willChange: 'transform',
                        }}
                    />
                ))}

                {/* ══ PROJECT OVERLAY ══════════════════════════════════ */}
                <div ref={projOverlayRef} style={{
                    position: 'absolute', inset: 0, zIndex: 1,
                    opacity: 0, pointerEvents: 'none',
                    transition: 'opacity 0.6s ease',
                    willChange: 'opacity',
                    background: `linear-gradient(105deg, rgba(11,11,11,0.88) 0%, rgba(11,11,11,0.52) 55%, rgba(11,11,11,0.14) 100%)`,
                }} />

                {/* ══ EXIT TEXT ════════════════════════════════════════ */}
                {prevIndex !== null && (
                    <div key={`exit-${animKey}`} style={{
                        position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none',
                        animation: `${exitAnim} 0.9s cubic-bezier(0.4,0,1,1) forwards`,
                    }}>
                        {prevIndex === 0
                            ? <IntroContent />
                            : <ProjectContent project={projects[prevIndex - 1]} />}
                    </div>
                )}

                {/* ══ ENTER TEXT ═══════════════════════════════════════ */}
                <div key={`enter-${animKey}`} style={{
                    position: 'absolute', inset: 0, zIndex: 4,
                    animation: `${enterAnim} 0.95s cubic-bezier(0,0,0.2,1) forwards`,
                }}>
                    {isIntro
                        ? <IntroContent />
                        : <ProjectContent project={projects[projectIndex]} preview={preview} />}
                </div>

                {/* ══ COUNTER ══════════════════════════════════════════ */}
                {!isIntro && (
                    <div style={{ position: 'absolute', top: 40, right: '6%', zIndex: 5, textAlign: 'right' }}>
                        <span style={{ color: '#fff', fontWeight: 800, fontSize: 'clamp(2rem,4vw,3rem)', lineHeight: 1 }}>
                            {String(projectIndex + 1).padStart(2, '0')}
                        </span>
                        <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '1.2rem' }}>
                            {' '}/ {String(projects.length).padStart(2, '0')}
                        </span>
                    </div>
                )}

                {/* ══ DOTS (intro only) ════════════════════════════════ */}
                {isIntro && (
                    <div style={{
                        position: 'absolute', right: '2.5%', top: '50%',
                        transform: 'translateY(-50%)', zIndex: 5,
                        display: 'flex', flexDirection: 'column', gap: 8,
                    }}>
                        {Array.from({ length: projects.length + 1 }).map((_, i) => (
                            <div key={i} style={{
                                width: 3, borderRadius: 3,
                                height: i === rawIndex ? 28 : 10,
                                background: i === rawIndex ? GOLD : 'rgba(255,255,255,0.3)',
                                transition: 'height 0.35s ease, background 0.35s ease',
                            }} />
                        ))}
                    </div>
                )}

                {/* ══ RIGHT-SIDE 3-IMAGE HORIZONTAL CAROUSEL ═══════════ */}
                {!isIntro && (() => {
                    const p    = projects[projectIndex];
                    const imgs = p ? (p.images || []).filter(Boolean) : [];
                    if (imgs.length === 0) return null;

                    const total = imgs.length;
                    /* Build the 3 visible slots (with wrap-around) */
                    const slots = total === 1
                        ? [{ src: imgs[0], idx: 0, role: 'active' }]
                        : total === 2
                        ? [
                            { src: imgs[(activeImgIdx - 1 + total) % total], idx: (activeImgIdx - 1 + total) % total, role: 'side' },
                            { src: imgs[activeImgIdx],                        idx: activeImgIdx,                        role: 'active' },
                          ]
                        : [
                            { src: imgs[(activeImgIdx - 1 + total) % total], idx: (activeImgIdx - 1 + total) % total, role: 'side' },
                            { src: imgs[activeImgIdx],                        idx: activeImgIdx,                        role: 'active' },
                            { src: imgs[(activeImgIdx + 1) % total],          idx: (activeImgIdx + 1) % total,          role: 'side' },
                          ];

                    return (
                        <div
                            className="showcase-deck" key={`carousel-${rawIndex}`}
                            style={{
                                position: 'absolute',
                                right: 20,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                zIndex: 5,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 10,
                                animation: 'deckIn 0.65s cubic-bezier(0.4,0,0.2,1) forwards',
                            }}
                        >
                            {/* Three images in a row */}
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                {slots.map(({ src, idx, role }) => {
                                    const active = role === 'active';
                                    return (
                                        <div
                                            key={idx}
                                            onClick={() => {
                                                if (active) openLightbox(idx);
                                                else {
                                                    setActiveImgIdx(idx);
                                                    clearInterval(imgIntervalRef.current);
                                                }
                                            }}
                                            style={{
                                                width: active ? 'var(--deck-main, 260px)' : 'var(--deck-side, 160px)',
                                                height: active ? 'var(--deck-main-height, 172px)' : 'var(--deck-side-height, 106px)',
                                                borderRadius: 9,
                                                overflow: 'hidden',
                                                flexShrink: 0,
                                                cursor: active ? 'zoom-in' : 'pointer',
                                                border: active
                                                    ? `2px solid ${GOLD}`
                                                    : '1.5px solid rgba(255,255,255,0.15)',
                                                opacity: active ? 1 : 0.45,
                                                boxShadow: active
                                                    ? '0 8px 28px rgba(0,0,0,0.65)'
                                                    : '0 2px 8px rgba(0,0,0,0.3)',
                                                transition: 'all 0.7s cubic-bezier(0.4,0,0.2,1)',
                                            }}
                                        >
                                            <img
                                                src={src} alt=""
                                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                            />
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Dot indicators */}
                            <div style={{ display: 'flex', gap: 5 }}>
                                {imgs.map((_, i) => (
                                    <div
                                        key={i}
                                        onClick={() => { setActiveImgIdx(i); clearInterval(imgIntervalRef.current); }}
                                        style={{
                                            width: i === activeImgIdx ? 20 : 5,
                                            height: 3, borderRadius: 3,
                                            background: i === activeImgIdx ? GOLD : 'rgba(255,255,255,0.3)',
                                            cursor: 'pointer',
                                            transition: 'width 0.35s ease, background 0.35s ease',
                                        }}
                                    />
                                ))}
                            </div>

                            {/* Counter */}
                            <span style={{
                                color: 'rgba(255,255,255,0.38)',
                                fontSize: '0.55rem', letterSpacing: '0.15em', fontWeight: 600,
                            }}>
                                {String(activeImgIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                                {'  '}· CLICK TO ZOOM
                            </span>
                        </div>
                    );
                })()}

                {/* ══ LIGHTBOX — zoomed image with prev/next ═══════════ */}
                {lightboxIdx !== null && galleryImgs[lightboxIdx] && (
                    <div
                        onClick={() => setLightboxIdx(null)}
                        onTouchStart={(e) => { lightboxTouchX.current = e.changedTouches[0].clientX; }}
                        onTouchEnd={(e) => {
                            if (lightboxTouchX.current === null || galleryImgs.length < 2) return;
                            const delta = e.changedTouches[0].clientX - lightboxTouchX.current;
                            if (Math.abs(delta) > 50) stepLightbox(delta > 0 ? -1 : 1);
                            lightboxTouchX.current = null;
                        }}
                        style={{
                            position: 'absolute', inset: 0, zIndex: 20,
                            background: 'rgba(0,0,0,0.88)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            animation: 'lightboxIn 0.3s ease forwards',
                            cursor: 'zoom-out',
                        }}
                    >
                        {galleryImgs.length > 1 && (
                            <button
                                type="button"
                                aria-label="Previous image"
                                onClick={(e) => { e.stopPropagation(); stepLightbox(-1); }}
                                style={{ ...navBtnStyle, left: '3%' }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(201,162,39,0.22)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(11,11,11,0.55)'; }}
                            >‹</button>
                        )}

                        <img
                            key={galleryImgs[lightboxIdx]}
                            src={galleryImgs[lightboxIdx]}
                            alt="Project gallery"
                            onClick={e => e.stopPropagation()}
                            style={{
                                maxWidth: '72vw', maxHeight: '78vh',
                                borderRadius: 10,
                                border: `2px solid ${GOLD}`,
                                boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
                                animation: 'lightboxZoom 0.35s cubic-bezier(0.4,0,0.2,1) forwards',
                                cursor: 'default',
                                userSelect: 'none',
                            }}
                        />

                        {galleryImgs.length > 1 && (
                            <button
                                type="button"
                                aria-label="Next image"
                                onClick={(e) => { e.stopPropagation(); stepLightbox(1); }}
                                style={{ ...navBtnStyle, right: '3%' }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(201,162,39,0.22)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(11,11,11,0.55)'; }}
                            >›</button>
                        )}

                        <div style={{
                            position: 'absolute', bottom: 28, left: '50%',
                            transform: 'translateX(-50%)',
                            color: 'rgba(255,255,255,0.75)',
                            fontSize: '0.78rem', letterSpacing: '0.18em', fontWeight: 600,
                        }}>
                            {String(lightboxIdx + 1).padStart(2, '0')} / {String(galleryImgs.length).padStart(2, '0')}
                            {galleryImgs.length > 1 && (
                                <span style={{ color: 'rgba(255,255,255,0.35)', marginLeft: 12 }}>
                                    ← → TO BROWSE
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            aria-label="Close"
                            onClick={(e) => { e.stopPropagation(); setLightboxIdx(null); }}
                            style={{
                                position: 'absolute', top: 24, right: 28,
                                background: 'rgba(255,255,255,0.12)', border: 'none',
                                color: '#fff', fontSize: '1.4rem', lineHeight: 1,
                                width: 36, height: 36, borderRadius: '50%',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                zIndex: 21,
                            }}
                        >×</button>
                    </div>
                )}

                {/* ══ PROGRESS BAR ═════════════════════════════════════ */}
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0,
                    height: 3, background: 'rgba(255,255,255,0.1)', zIndex: 5,
                }}>
                    <div ref={progressBarRef} style={{ height: '100%', width: '0%', background: GOLD, willChange: 'width' }} />
                </div>

                {/* ══ RIPPLE CONTAINER ═════════════════════════════════ */}
                <div ref={rippleContainerRef} style={{
                    position: 'absolute', inset: 0, zIndex: 6,
                    pointerEvents: 'none', overflow: 'hidden',
                }} />

            </div>

            <style>{`
                .ave-orb {
                    position: absolute; border-radius: 50%;
                    filter: blur(90px); pointer-events: none;
                }
                .ave-orb-gold {
                    width: 500px; height: 500px;
                    background: radial-gradient(circle, rgba(201,162,39,0.22), transparent 70%);
                    top: -150px; left: -120px;
                    animation: orbGold 28s ease-in-out infinite;
                }
                .ave-orb-blue {
                    width: 560px; height: 560px;
                    background: radial-gradient(circle, rgba(30,60,140,0.2), transparent 70%);
                    bottom: -180px; right: -140px;
                    animation: orbBlue 35s ease-in-out infinite;
                }
                @keyframes orbGold {
                    0%,100% { transform:translate(0,0) scale(1); }
                    40%     { transform:translate(80px,60px) scale(1.1); }
                }
                @keyframes orbBlue {
                    0%,100% { transform:translate(0,0) scale(1); }
                    40%     { transform:translate(-70px,-80px) scale(1.1); }
                }
                @keyframes showcaseExitUp {
                    0%   { opacity: 1; transform: translateY(0);      }
                    40%  { opacity: 0.4; }
                    100% { opacity: 0; transform: translateY(-110px); }
                }
                @keyframes showcaseEnterUp {
                    0%   { opacity: 0; transform: translateY(110px); }
                    30%  { opacity: 0.5; }
                    100% { opacity: 1; transform: translateY(0);     }
                }
                @keyframes showcaseExitDown {
                    0%   { opacity: 1; transform: translateY(0);     }
                    40%  { opacity: 0.4; }
                    100% { opacity: 0; transform: translateY(110px); }
                }
                @keyframes showcaseEnterDown {
                    0%   { opacity: 0; transform: translateY(-110px); }
                    30%  { opacity: 0.5; }
                    100% { opacity: 1; transform: translateY(0);      }
                }
                @keyframes showcaseBob {
                    0%,100% { transform:translateY(0);  }
                    50%     { transform:translateY(8px); }
                }
                @keyframes rippleWave {
                    0%   { width:0;     height:0;     opacity:0.75; border-color:rgba(201,162,39,0.65); }
                    40%  { border-color:rgba(201,162,39,0.38); }
                    100% { width:280px; height:280px; opacity:0;    border-color:rgba(201,162,39,0.08); }
                }
                @keyframes deckIn {
                    0%   { opacity:0; transform:translateY(-45%) translateX(40px) scale(0.85); }
                    55%  { opacity:1; }
                    100% { opacity:1; transform:translateY(-50%) translateX(0)    scale(1);    }
                }
                @keyframes filmstripScroll {
                    0%   { transform: translateY(0); }
                    100% { transform: translateY(-50%); }
                }
                .deck-card { will-change: transform, opacity; }
                .deck-card--active:hover {
                    transform: scale(1.04) !important;
                    box-shadow: 0 20px 55px rgba(0,0,0,0.75), 0 0 0 1px rgba(201,162,39,0.55) !important;
                    transition: transform 0.25s ease, box-shadow 0.25s ease !important;
                }
                @keyframes lightboxIn {
                    0%   { opacity:0; }
                    100% { opacity:1; }
                }
                @keyframes lightboxZoom {
                    0%   { opacity:0; transform:scale(0.82); }
                    100% { opacity:1; transform:scale(1); }
                }
            `}</style>
        </div>
    );
};

export default ProjectShowcase;
