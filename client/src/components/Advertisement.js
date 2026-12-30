import YouTubePlayer from './YouTubePlayer'

export default function Advertisement() {
    return <main style={{background:'#141414',padding:'80px 0 24px'}}>
        <YouTubePlayer autoplay src="https://www.youtube.com/embed/GCsc9j9Rcnk"
            title="AVE Construction and Interiors — From empty land to luxury dream home" />
    </main>
}
