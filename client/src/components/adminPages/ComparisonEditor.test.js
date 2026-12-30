import {render,fireEvent,screen,waitFor} from '@testing-library/react'
import {SavedComparison} from './ComparisonEditor'
import {CaseStudy} from '../PortfolioPreview'
import {MemoryRouter} from 'react-router-dom'

test('select precise photos, rename and publish a comparison independent of gallery order',async()=>{
    const project={_id:'example',mainPicture:'main.jpg',images:['other.jpg','night.jpg'],description:'Test'}
    const previous=global.fetch
    const onSaved=jest.fn()
    global.fetch=jest.fn(async(_,opts)=>({ok:true,json:async()=>JSON.parse(opts.body)}))
    try {
        const view=render(<SavedComparison project={project} onSaved={onSaved}/>)
        fireEvent.click(screen.getByRole('checkbox'))
        for(const [label,value] of [['Comparison title','Living room'],['Left label','Render'],['Right label','Finished']]) {
            fireEvent.change(screen.getByLabelText(label),{target:{value}})
        }
        fireEvent.click(screen.getByText('Main photo'))
        fireEvent.click(screen.getByText('Photo 2'))
        expect(screen.getByRole('slider',{name:'Living room'})).toBeTruthy()
        fireEvent.click(screen.getByText('Save comparison'))
        await waitFor(()=>expect(onSaved).toHaveBeenCalledWith({title:'Living room',leftLabel:'Render',rightLabel:'Finished',left:'main.jpg',right:'night.jpg'}))
        const comparison=onSaved.mock.calls[0][0]
        const display=images=><MemoryRouter><CaseStudy project={{...project,comparison,images}} id="example"/></MemoryRouter>
        view.rerender(display(['night.jpg','other.jpg']))
        expect(screen.getByAltText('Finished').getAttribute('src')).toBe('night.jpg')
        view.rerender(display(['other.jpg']))
        expect(screen.queryByRole('slider')).toBeNull()
    } finally {global.fetch=previous}
})
