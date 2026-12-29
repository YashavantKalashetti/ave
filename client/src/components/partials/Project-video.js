import React, { useEffect, useRef, useState } from 'react';
const tourBase = 'https://res.cloudinary.com/dobgzdpic/video/upload/';

const SKIP_SECONDS = 10;
const CONTROLS_IDLE_MS = 3000;

const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
};

const ProjectVideo = () => {
    const [promoVideo] = useState(() => tourBase + (
        window.matchMedia('(max-width: 960px)').matches || navigator.connection?.saveData
            ? 'v1798467192/ave-website/ave-mobile-v1.mp4'
            : 'v1798467202/ave-website/ave-tour-v1.mp4'
    ));
    const videoRef = useRef(null);
    const wantsPlayback = useRef(true);
    const wrapRef = useRef(null);
    const hideControlsTimer = useRef(null);
    const isHoveringRef = useRef(false);
    const isSeekingRef = useRef(false);

    const [muted, setMuted] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isSeeking, setIsSeeking] = useState(false);
    const [controlsVisible, setControlsVisible] = useState(false);
    const [clickHint, setClickHint] = useState(null);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        let visible = false;
        let firstPlay = true;
        let attempt = 0;
        const syncPlayback = () => {
            const id = ++attempt;
            if (!visible || document.hidden || !wantsPlayback.current) {
                video.pause();
                return;
            }
            if (firstPlay) {
                firstPlay = false;
                video.muted = false;
                setMuted(false);
            }
            video.play().catch(error => {
                // A pause during loading must never restart the video offscreen.
                if (id !== attempt || !wantsPlayback.current || document.hidden ||
                    error.name !== 'NotAllowedError' || video.muted) return;
                video.muted = true;
                setMuted(true);
                video.play().catch(() => {});
            });
        };
        const observer = new IntersectionObserver(entries => {
            const entry = entries[entries.length - 1];
            visible = entry.isIntersecting && entry.intersectionRatio > 0;
            syncPlayback();
        }, { threshold: [0, 0.001] });
        observer.observe(video);
        document.addEventListener('visibilitychange', syncPlayback);
        return () => {
            ++attempt;
            observer.disconnect();
            document.removeEventListener('visibilitychange', syncPlayback);
            video.pause();
        };
    }, []);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const onTimeUpdate = () => {
            if (!isSeeking) setCurrentTime(video.currentTime);
        };
        const onLoadedMetadata = () => setDuration(video.duration || 0);
        const onPlay = () => setIsPlaying(true);
        const onPause = () => setIsPlaying(false);
        const onDurationChange = () => setDuration(video.duration || 0);

        video.addEventListener('timeupdate', onTimeUpdate);
        video.addEventListener('loadedmetadata', onLoadedMetadata);
        video.addEventListener('durationchange', onDurationChange);
        video.addEventListener('play', onPlay);
        video.addEventListener('pause', onPause);

        if (video.readyState >= 1) setDuration(video.duration || 0);

        return () => {
            video.removeEventListener('timeupdate', onTimeUpdate);
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            video.removeEventListener('durationchange', onDurationChange);
            video.removeEventListener('play', onPlay);
            video.removeEventListener('pause', onPause);
        };
    }, [isSeeking]);

    useEffect(() => () => {
        if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    }, []);

    const scheduleHideControls = () => {
        if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
        hideControlsTimer.current = setTimeout(() => {
            if (isHoveringRef.current && !isSeekingRef.current) {
                setControlsVisible(false);
            }
        }, CONTROLS_IDLE_MS);
    };

    const showControlsAndResetIdle = () => {
        setControlsVisible(true);
        scheduleHideControls();
    };

    const flashHint = (hint) => {
        setClickHint(hint);
        setTimeout(() => setClickHint(null), 650);
    };

    const togglePlayPause = () => {
        const video = videoRef.current;
        if (!video) return;
        wantsPlayback.current = video.paused;
        if (video.paused) video.play().catch(() => {});
        else video.pause();
    };

    const toggleSound = () => {
        const video = videoRef.current;
        if (!video) return;
        const nextMuted = !video.muted;
        video.muted = nextMuted;
        if (!nextMuted) {
            wantsPlayback.current = true;
            video.volume = 1;
            video.play().catch(() => {});
        }
        setMuted(nextMuted);
    };

    const skip = (delta) => {
        const video = videoRef.current;
        if (!video || !duration) return;
        const nextTime = Math.min(duration, Math.max(0, video.currentTime + delta));
        video.currentTime = nextTime;
        setCurrentTime(nextTime);
    };

    const handleSeek = (e) => {
        const video = videoRef.current;
        if (!video) return;
        const nextTime = Number(e.target.value);
        setCurrentTime(nextTime);
        video.currentTime = nextTime;
    };

    const handleZoneClick = (e) => {
        if (e.target.closest('.promo-video-controls')) return;

        const wrap = wrapRef.current;
        if (!wrap) return;

        const rect = wrap.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;

        if (ratio < 0.33) {
            skip(-SKIP_SECONDS);
            flashHint('back');
        } else if (ratio > 0.66) {
            skip(SKIP_SECONDS);
            flashHint('forward');
        } else {
            togglePlayPause();
            flashHint('pause');
        }

        showControlsAndResetIdle();
    };

    const handleMouseEnter = () => {
        isHoveringRef.current = true;
        showControlsAndResetIdle();
    };

    const handleMouseLeave = () => {
        isHoveringRef.current = false;
        if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
        setControlsVisible(false);
    };

    const handleMouseMove = () => {
        if (!isHoveringRef.current) return;
        showControlsAndResetIdle();
    };

    const handleSeekStart = () => {
        setIsSeeking(true);
        isSeekingRef.current = true;
        if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
        setControlsVisible(true);
    };

    const handleSeekEnd = () => {
        setIsSeeking(false);
        isSeekingRef.current = false;
        scheduleHideControls();
    };

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div
            ref={wrapRef}
            className={`project-video-container promo-video-wrap${controlsVisible ? ' promo-video-wrap--active' : ''}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
            onClick={handleZoneClick}
        >
            <div className="overlap--container">
                <div className="overlap--background">
                    <video
                        ref={videoRef}
                        className="video-container"
                        src={promoVideo}
                        preload="metadata"
                        loop
                        muted={muted}
                        playsInline
                    />
                </div>
            </div>

            {clickHint && (
                <div className={`promo-video-hint promo-video-hint--${clickHint}`} aria-hidden="true">
                    {clickHint === 'back' && (
                        <>
                            <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M11.99 5V1.71l-5.66 5.65 5.66 5.65V7.28c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.902 7.902 0 0020 13.28c0-4.42-3.58-8-8.01-8z"/>
                            </svg>
                            <span>-{SKIP_SECONDS}s</span>
                        </>
                    )}
                    {clickHint === 'forward' && (
                        <>
                            <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 5V1.71l5.66 5.65-5.66 5.65V7.27c-3.31 0-6 2.69-6 6 0 1.01.25 1.97.7 2.8l-1.46 1.46A7.902 7.902 0 014 13.27c0-4.42 3.58-8 8-8z"/>
                            </svg>
                            <span>+{SKIP_SECONDS}s</span>
                        </>
                    )}
                    {clickHint === 'pause' && (
                        isPlaying ? (
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                            </svg>
                        ) : (
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z"/>
                            </svg>
                        )
                    )}
                </div>
            )}

            <div
                className="promo-video-controls"
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onMouseMove={handleMouseMove}
            >
                <button
                    type="button"
                    className="promo-video-btn"
                    onClick={togglePlayPause}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                >
                    {isPlaying ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                        </svg>
                    ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                    )}
                </button>

                <span className="promo-video-time">{formatTime(currentTime)}</span>

                <div className="promo-video-slider-wrap">
                    <div className="promo-video-slider-fill" style={{ width: `${progress}%` }} />
                    <input
                        type="range"
                        className="promo-video-slider"
                        min={0}
                        max={duration || 0}
                        step={0.1}
                        value={currentTime}
                        onChange={handleSeek}
                        onMouseDown={handleSeekStart}
                        onMouseUp={handleSeekEnd}
                        onTouchStart={handleSeekStart}
                        onTouchEnd={handleSeekEnd}
                        aria-label="Video progress"
                    />
                </div>

                <span className="promo-video-time">{formatTime(duration)}</span>

                <button
                    type="button"
                    className="promo-video-btn"
                    onClick={toggleSound}
                    aria-label={muted ? 'Unmute video' : 'Mute video'}
                >
                    {muted ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                        </svg>
                    ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                        </svg>
                    )}
                </button>
            </div>
        </div>
    );
};

export default ProjectVideo;
