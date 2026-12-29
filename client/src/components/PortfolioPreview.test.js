import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CaseStudy, servicesFor } from './PortfolioPreview';
import { galleryNotes } from './projectPages/galleryData';

test('public comparison has no editing controls and only shows assigned stages', () => {
    const id = '6a91aa526aa86b9e8beaa092';
    const project = {images:['a.jpg','b.jpg','c.jpg',...galleryNotes[id].pair.slice().reverse()],description:'Home',duration:18};
    const {container,rerender} = render(<MemoryRouter><CaseStudy id={id} project={project}/></MemoryRouter>);
    fireEvent.change(screen.getByRole('slider'), {target:{value:'70'}});
    expect(screen.getByAltText('Day').style.clipPath).toContain('30%');
    expect(container.querySelector('input[type=file]')).toBeNull();
    expect(screen.queryByText('Construction timeline')).toBeNull();
    rerender(<MemoryRouter><CaseStudy id={id} project={{...project,stagePhotos:['a.jpg','','','','c.jpg']}}/></MemoryRouter>);
    expect(screen.getByAltText('Before').getAttribute('src')).toBe('a.jpg');
    expect(screen.getAllByRole('slider')).toHaveLength(2);
    expect(screen.getByAltText('Night').getAttribute('src')).toBe(galleryNotes[id].pair[1]);
    expect(screen.getByAltText('After').getAttribute('src')).toBe('c.jpg');
    expect(screen.queryByText('Foundation')).toBeNull();
    expect(container.querySelector('input[type=file],button')).toBeNull();
});

test('service filters can overlap', () => {
    expect(servicesFor({description:'Construction and interior renovation'})).toEqual(['Construction','Interiors']);
});

test('description precedes comparison without a separate cover and incomplete pairs stay hidden', () => {
    const id = '6a91aa526aa86b9e8beaa092';
    const pair = galleryNotes[id].pair;
    const renderStory = images => <MemoryRouter><CaseStudy id={id} project={{mainPicture:'cover.jpg',images,description:'Home'}}/></MemoryRouter>;
    const {rerender} = render(renderStory([pair[0],'other.jpg']));
    expect(screen.queryByRole('slider')).toBeNull();
    rerender(renderStory(['other.jpg',pair[1]]));
    expect(screen.queryByRole('slider')).toBeNull();
    rerender(renderStory(pair));
    expect(containerHasCover()).toBe(false);
    expect(screen.getByText('Home').compareDocumentPosition(screen.getByText('Day and night')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.error(screen.getByAltText('Night'));
    expect(screen.queryByRole('slider')).toBeNull();
});

function containerHasCover() {
    return screen.getAllByRole('img').some(img => img.getAttribute('src')==='cover.jpg');
}

test('admin labels take precedence over previous inferred services', () => {
    expect(servicesFor({description:'Construction',photoServices:[{service:'Interiors'}]})).toEqual(['Interiors']);
});
