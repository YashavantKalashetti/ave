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
        expect(screen.queryAllByRole('button')).toHaveLength(0)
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
