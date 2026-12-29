import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProjectExplorer, ProjectGallery } from './ProjectExplorer';
import { galleryNotes, imageUrl } from './galleryData';

const id = '6a91aa526aa86b9e8beaa092';
const project = { _id:id, name:'Residence', location:'Vijayapura', status:'completed', duration:18,
    dimensions:'30 × 40', mainPicture:'home.jpg', images:[...galleryNotes[id].pair,...galleryNotes[id].rooms.Kitchen] };

test('grid keeps the main photo even when a different photo is tagged Interiors',()=>{
    const tagged = {...project,photoServices:[{url:project.images[0],service:'Interiors'}]};
    render(<MemoryRouter><ProjectExplorer projects={[tagged]}/></MemoryRouter>);
    expect(screen.getByRole('img').getAttribute('src')).toBe(project.mainPicture);
    fireEvent.click(screen.getByText('Interiors'));
    expect(screen.getByRole('img').getAttribute('src')).toBe(project.mainPicture);
});

test('search and service filters combine and clear without losing the list view',()=>{
    render(<MemoryRouter><ProjectExplorer projects={[project]}/></MemoryRouter>);
    fireEvent.click(screen.getByText('List'));
    fireEvent.change(screen.getByRole('searchbox'),{target:{value:'vijay'}});
    expect(screen.getByRole('link',{name:/360°/}).getAttribute('href')).toBe('/tours');
    expect(screen.getAllByRole('link',{name:/Residence/})).toHaveLength(1);
    expect(screen.queryByText('Renovation')).toBeNull();
    fireEvent.click(screen.getByText('Interiors'));
    expect(screen.getByRole('img').getAttribute('src')).toBe(project.mainPicture);
    fireEvent.click(screen.getByText('Construction'));
    expect(screen.getByRole('img').getAttribute('src')).toBe('home.jpg');
    fireEvent.click(screen.getByText('Construction'));
    expect(screen.getByText('Construction').getAttribute('aria-pressed')).toBe('false');
    fireEvent.change(screen.getByRole('searchbox'),{target:{value:'unknown'}});
    expect(screen.queryByRole('link',{name:/Residence/})).toBeNull();
    fireEvent.click(screen.getByText('Clear filters'));
    expect(screen.getByText('List').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('link',{name:/Residence/}).getAttribute('href')).toContain(id);
});

test('room gallery supports keys, swipe, zoom and closing',()=>{
    const oldFetch=global.fetch;
    global.fetch=jest.fn(()=>new Promise(()=>{}));
    const prototype=window.HTMLDialogElement.prototype;
    const show=prototype.showModal, close=prototype.close;
    prototype.showModal=function(){this.setAttribute('open','')};
    prototype.close=function(){this.removeAttribute('open')};
    try {
        render(<MemoryRouter><ProjectGallery project={project} id={id}/></MemoryRouter>);
        fireEvent.click(screen.getByText('Kitchen'));
        fireEvent.click(screen.getByLabelText('Open photo 1'));
        const viewer=screen.getByRole('dialog');
        fireEvent.keyDown(viewer,{key:'ArrowLeft'});
        expect(screen.getByText('3 / 3')).toBeTruthy();
        const photo=viewer.querySelector('img');
        fireEvent.touchStart(photo,{touches:[{clientX:160,clientY:10}]});
        fireEvent.touchEnd(photo,{changedTouches:[{clientX:10,clientY:10}]});
        expect(screen.getByText('1 / 3')).toBeTruthy();
        fireEvent.click(screen.getByText('Zoom'));
        expect(screen.getByText('Fit')).toBeTruthy();
        fireEvent.click(screen.getByText('Close ×'));
        expect(screen.queryByRole('dialog')).toBeNull();
    } finally {
        global.fetch=oldFetch;
        prototype.showModal=show;
        prototype.close=close;
    }
});

test('only Cloudinary images receive sizing parameters',()=>{
    expect(imageUrl('http://res.cloudinary.com/ave/image/upload/v123/file.jpg',640))
        .toBe('https://res.cloudinary.com/ave/image/upload/c_limit,w_640,f_auto,q_auto/v123/file.jpg');
    expect(imageUrl('/local.jpg',640)).toBe('/local.jpg');
});
