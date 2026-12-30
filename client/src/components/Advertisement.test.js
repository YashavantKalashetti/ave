import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Advertisement from './Advertisement'

test('advertisement plays muted and lets visitors enable sound and pause', async () => {
    const player = {mute:jest.fn(),playVideo:jest.fn(),pauseVideo:jest.fn(),destroy:jest.fn(),
        isMuted:()=>true,unMute:jest.fn(),setVolume:jest.fn()}
    window.YT = {Player:jest.fn((frame,{events})=>{
        events.onReady({target:player})
        events.onStateChange({data:1})
        return player
    })}
    try {
        const {unmount}=render(<Advertisement/>)
        const frame=screen.getByTitle(/From empty land/)
        expect(frame.src).toContain('/embed/GCsc9j9Rcnk?')
        expect(frame.src).toContain('controls=0')
        expect(frame.src).toContain('fs=0')
        await waitFor(()=>expect(player.playVideo).toHaveBeenCalled())
        expect(player.mute).toHaveBeenCalled()
        fireEvent.click(screen.getByLabelText('Sound on'))
        expect(player.unMute).toHaveBeenCalled()
        fireEvent.click(screen.getByLabelText('Pause'))
        expect(player.pauseVideo).toHaveBeenCalled()
        unmount()
        expect(player.destroy).toHaveBeenCalled()
    } finally { delete window.YT }
})
