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

export default function Advertisement() {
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
                        target.playVideo()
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
    }, [])

    const url = 'https://www.youtube.com/embed/GCsc9j9Rcnk?si=avm2v2HRFrysbVCA&autoplay=1&mute=1&playsinline=1&rel=0'
    return <main style={{background:'#141414',padding:'80px 0 24px'}}>
        <iframe ref={frame} title="AVE Construction and Interiors — From empty land to luxury dream home"
            src={url + (fallback ? '&controls=1' : '&controls=0&enablejsapi=1&origin=' + encodeURIComponent(window.location.origin))}
            style={{display:'block',width:'100%',height:'auto',aspectRatio:'16/9',maxHeight:'calc(100svh - 156px)',border:0}}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        {player && !fallback && <div style={{display:'flex',justifyContent:'center',gap:12,marginTop:12}}>
            <button className="btn btn-outline-light" onClick={()=>playing ? player.pauseVideo() : player.playVideo()}>
                {playing ? 'Pause' : 'Play'}
            </button>
            <button className="btn btn-outline-light" onClick={()=>{
                if (player.isMuted()) { player.unMute(); player.setVolume(100); setMuted(false) }
                else { player.mute(); setMuted(true) }
            }}>{muted ? 'Sound on' : 'Mute'}</button>
        </div>}
    </main>
}
