import { useEffect, useRef, useState } from 'react'

let api
function youtubeReady() {
    if (window.YT?.Player) return Promise.resolve()
    if (!api) api = new Promise((resolve, reject) => {
        window.onYouTubeIframeAPIReady = resolve
        const script = document.createElement('script')
        script.src = 'https://www.youtube.com/iframe_api'
        script.onerror = () => { api = null; reject() }
        document.head.appendChild(script)
    })
    return api
}

function FilmControl({label, path, onClick}) {
    return <button type="button" aria-label={label} title={label} onClick={onClick}
        className="btn btn-dark rounded-circle" style={{width:44,height:44,padding:0}}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={path}/>
        </svg>
    </button>
}

export default function YouTubePlayer({src, title, autoplay = false}) {
    const frame = useRef(null)
    const [player, setPlayer] = useState(null)
    const [playing, setPlaying] = useState(false)
    const [muted, setMuted] = useState(true)
    const [fallback, setFallback] = useState(false)

    useEffect(() => {
        let active = true
        let instance
        const timer = setTimeout(() => {
            if (active) setFallback(true)
        }, 12000)
        youtubeReady().then(() => {
            if (!active) return
            instance = new window.YT.Player(frame.current, {
                events: {
                    onReady({target}) {
                        if (!active) return
                        clearTimeout(timer)
                        target.mute()
                        if (autoplay) target.playVideo()
                        setPlayer(target)
                    },
                    onStateChange({data}) {
                        if (active) setPlaying(data === 1)
                    }
                }
            })
        }).catch(() => { if (active) setFallback(true) })
        return () => {
            active = false
            clearTimeout(timer)
            instance?.destroy()
        }
    }, [autoplay, src])

    const url = src + '?fs=0&autoplay=' + Number(autoplay) + '&mute=1&playsinline=1&rel=0'
    return <>
        <iframe ref={frame} title={title}
            src={url + (fallback ? '&controls=1' : '&controls=0&enablejsapi=1&origin=' + encodeURIComponent(window.location.origin))}
            style={{display:'block',width:'100%',height:'auto',aspectRatio:'16/9',maxHeight:'calc(100svh - 156px)',border:0}}
            allow="autoplay; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin" />
        {player && !fallback && <div style={{display:'flex',justifyContent:'center',gap:12,marginTop:12}}>
            <FilmControl label={playing ? 'Pause' : 'Play'}
                path={playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 3v18l15-9z'}
                onClick={()=>playing ? player.pauseVideo() : player.playVideo()}/>
            <FilmControl label={muted ? 'Sound on' : 'Mute'}
                path={'M2 9h4l6-5v16l-6-5H2z ' + (muted
                    ? 'M15 9l1-1 3 3 3-3 1 1-3 3 3 3-1 1-3-3-3 3-1-1 3-3z'
                    : 'M15 8a5 5 0 0 1 0 8v-2a3 3 0 0 0 0-4z M17 4a9 9 0 0 1 0 16v-2a7 7 0 0 0 0-12z')}
                onClick={()=>{
                if (player.isMuted()) { player.unMute(); player.setVolume(100); setMuted(false) }
                else { player.mute(); setMuted(true) }
            }}/>
        </div>}
    </>
}
