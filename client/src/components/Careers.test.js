import {render,screen,fireEvent} from '@testing-library/react'
import Careers,{CareerApplications} from './Careers'

test('applicant submits a link without a file',async()=>{
    const prior=global.fetch
    global.fetch=jest.fn(async()=>({ok:true,json:async()=>({ok:true})}))
    try {
        const {container}=render(<Careers/>)
        expect(container.querySelector('input[type=file]')).toBeNull()
        const fields={name:'Alex',email:'alex@example.org',resumeUrl:'https://drive.google.com/file/d/example/view'}
        for(const [name,value] of Object.entries(fields)) fireEvent.change(container.querySelector('[name='+name+']'),{target:{value}})
        fireEvent.submit(container.querySelector('form'))
        await screen.findByRole('status')
        expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toEqual(fields)
    } finally {global.fetch=prior}
})

test('admin sees links for new applications and downloads for existing ones',async()=>{
    const prior=global.fetch
    const resumeUrl='https://docs.google.com/document/d/example/view'
    global.fetch=async()=>({ok:true,json:async()=>({applications:[{_id:'new',resumeUrl},{_id:'old'}]})})
    try {
        render(<CareerApplications/>)
        expect((await screen.findByText(/View résumé/)).getAttribute('href')).toBe(resumeUrl)
        expect(screen.getByText(/Download résumé/).getAttribute('href')).toBe('/api/careers/old/resume')
    } finally {global.fetch=prior}
})

test('admin searches and confirms only selected applications',async()=>{
    const prior=global.fetch
    const confirm=jest.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValue(true)
    const applications=['one','two'].map(_id=>({_id,email:_id+'@example.org'}))
    global.fetch=jest.fn(async (_,options)=>({ok:true,json:async()=>options.method==='DELETE'?{deleted:2}:{applications}}))
    try {
        render(<CareerApplications/>)
        await screen.findByText('one@example.org')
        fireEvent.change(screen.getByRole('searchbox'),{target:{value:'one+'}})
        fireEvent.click(screen.getByText('Search'))
        await screen.findByText('one@example.org')
        expect(global.fetch.mock.calls[1][0]).toContain('q=one%2B')
        fireEvent.click(screen.getAllByText('Delete')[0])
        expect(global.fetch).toHaveBeenCalledTimes(2)
        fireEvent.click(screen.getByLabelText('Select this page'))
        fireEvent.click(screen.getByText('Delete selected (2)'))
        await screen.findByText('2 applications deleted.')
        expect(JSON.parse(global.fetch.mock.calls[2][1].body)).toEqual({ids:['one','two']})
    } finally {global.fetch=prior; confirm.mockRestore()}
})
