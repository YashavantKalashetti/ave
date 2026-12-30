import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../contexts/AuthContext'
import NavBar from './partials/NavBar'
import PageScroll from './PageScroll'

test('header resets routes and repeated home clicks, contact tracks layout until user scrolls', () => {
    const original = window.scrollTo
    const resize = window.ResizeObserver
    const disconnect = jest.fn()
    let align
    window.ResizeObserver = class {
        constructor(callback) { align = callback }
        observe() {}
        disconnect() { disconnect() }
    }
    window.scrollTo = jest.fn()
    try {
        const {container} = render(<AuthContext.Provider value={{user:null}}>
            <MemoryRouter><NavBar/><PageScroll/><div><section id="enquiry"/></div></MemoryRouter>
        </AuthContext.Provider>)
        const header = container.querySelector('nav')
        expect(header.querySelector('img').closest('a').getAttribute('href')).toBe('/advertisement')
        expect(screen.getByText('Home').getAttribute('href')).toBe('/')
        Object.defineProperty(header, 'offsetHeight', {value:80})
        let top = 3500
        Object.defineProperty(container.querySelector('#enquiry'), 'offsetTop', {get:()=>top})
        for (const item of ['Projects','About Us','Home','Home',null]) {
            window.scrollTo.mockClear()
            fireEvent.click(item ? screen.getByText(item) : header.querySelector('img'))
            expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({top:0}))
        }
        for (let i=0;i<2;i++) {
            window.scrollTo.mockClear()
            fireEvent.click(screen.getByText('Contact'))
            expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({top:top-80}))
            top += 500
            align()
            expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({top:top-80}))
            disconnect.mockClear()
            fireEvent.wheel(window)
            expect(disconnect).toHaveBeenCalled()
        }
    } finally {
        window.scrollTo = original
        window.ResizeObserver = resize
    }
})
