import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function PageScroll() {
    const { key, pathname, hash } = useLocation()

    useLayoutEffect(() => {
        const target = pathname === '/' && hash === '#enquiry' && document.getElementById('enquiry')
        if (!target) {
            if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
            return
        }

        // Use layout coordinates so the entrance animation cannot move the anchor.
        const section = target.parentElement
        const header = document.querySelector('nav.navbar')
        const align = () => {
            let top = -(header?.offsetHeight || 0)
            for (let node = target; node; node = node.offsetParent) top += node.offsetTop
            window.scrollTo({ top, behavior: 'instant' })
        }
        align()
        if (!window.ResizeObserver) return
        const observer = new ResizeObserver(align)
        observer.observe(section.parentElement)
        if (header) observer.observe(header)
        const events = ['wheel','touchstart','pointerdown','keydown']
        const stop = () => {
            clearTimeout(timer)
            observer.disconnect()
            events.forEach(event => window.removeEventListener(event, stop))
        }
        events.forEach(event => window.addEventListener(event, stop, { passive:true }))
        const timer = setTimeout(stop, 8000)
        return stop
    }, [key, pathname, hash])

    return null
}
