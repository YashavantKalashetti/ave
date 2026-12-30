import {render,screen,fireEvent} from '@testing-library/react'
import {AuthContext} from '../../contexts/AuthContext'
import TeamMembers from './TeamMembers'

test('only admins can change About Us directly on the page',async()=>{
    const prior=global.fetch
    global.fetch=jest.fn(async(url)=>({ok:true,json:async()=>url==='/api/about'?
        {sections:[{_id:'heading',heading:'Meet us'}]}:{section:{_id:'heading',heading:'Our people'}}}))
    try {
        const page=user=><AuthContext.Provider value={{user}}><TeamMembers/></AuthContext.Provider>
        const view=render(page(null))
        await screen.findByText('Meet us')
        expect(screen.queryByText('Edit heading')).toBeNull()
        expect(screen.queryByText('Add team member')).toBeNull()
        expect(screen.getAllByText('Tap to connect')).toHaveLength(2)
        const flip=screen.getByRole('button',{name:/Show contact details for Sachin/})
        fireEvent.click(flip)
        expect(flip.getAttribute('aria-expanded')).toBe('true')
        expect(screen.getByRole('link',{name:'Email Link'}).getAttribute('href')).toBe('mailto:sachinsb7754@gmail.com')
        fireEvent.keyDown(flip,{key:'Escape'})
        expect(flip.getAttribute('aria-expanded')).toBe('false')
        view.rerender(page({isAdmin:true}))
        fireEvent.click(screen.getByText('Edit heading'))
        fireEvent.change(screen.getByLabelText('Page heading'),{target:{value:'Our people'}})
        fireEvent.click(screen.getByText('Save changes'))
        await screen.findByText('Our people')
        fireEvent.click(screen.getAllByText('Edit profile and photo')[1])
        expect(screen.getByLabelText('Full name').value).toBe('Sachin S Bilagi')
        expect(screen.getByLabelText(/Replace photo/).type).toBe('file')
    } finally {global.fetch=prior}
})

test('admins add and remove a member while deleted defaults remain hidden',async()=>{
    const prior=global.fetch
    const confirm=jest.spyOn(window,'confirm').mockReturnValue(true)
    const member={_id:'new',fullName:'New member',instagramURL:'',revision:1}
    global.fetch=jest.fn(async(_,opts)=>({ok:true,json:async()=>opts.method==='POST'?{section:member}:
        opts.method==='DELETE'?{removed:'new'}:{sections:[{_id:'sachin',removed:true}]}}))
    try {
        const view=render(<AuthContext.Provider value={{user:{isAdmin:true}}}><TeamMembers/></AuthContext.Provider>)
        fireEvent.click(await screen.findByText('Add team member'))
        expect(screen.queryByText('Sachin S Bilagi')).toBeNull()
        fireEvent.submit(view.container.querySelector('form'))
        await screen.findByText('New member')
        fireEvent.click(screen.getAllByText('Delete member')[1])
        await screen.findByText('Team member deleted.')
        expect(screen.queryByText('New member')).toBeNull()
        expect(confirm).toHaveBeenCalledTimes(1)
    } finally {global.fetch=prior;confirm.mockRestore()}
})
