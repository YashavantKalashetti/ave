import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Tours, { embedLink, TourViewer } from './Tours';

test('Kuula URLs are normalized and restricted to known tour paths',()=>{
    expect(embedLink('https://kuula.co/post/5tD5j/collection/7ZpzL')).toBe('https://kuula.co/share/5tD5j/collection/7ZpzL');
    expect(embedLink('https://kuula.co/share/collection/7ZpzL?logo=1')).toBe('https://kuula.co/share/collection/7ZpzL');
    for(const link of ['https://kuula.co.fake/share/abc','https://kuula.co/help','http://kuula.co/share/abc','javascript:alert(1)']) expect(embedLink(link)).toBe('');
});
test('missing tour hides the section and a linked project shows a single viewer',()=>{
    const {container,rerender}=render(<TourViewer/>);
    expect(container.children.length).toBe(0);
    rerender(<TourViewer title="House" url="https://kuula.co/post/123ab"/>);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByTitle('House').getAttribute('src')).toBe('https://kuula.co/share/123ab');
});
test('standalone render is visible without a project or editing buttons',async()=>{
    const old=global.fetch;
    global.fetch=jest.fn(async()=>({ok:true,json:async()=>({projects:[],tours:[{title:'Suite',kind:'Render',url:'https://kuula.co/share/abc',_id:'1'}]})}));
    try {
        render(<MemoryRouter><Tours/></MemoryRouter>);
        fireEvent.click(await screen.findByText('Suite'));
        expect(await screen.findByTitle('Suite')).toBeTruthy();
        expect(screen.queryByText('Publish tour')).toBeNull();
    } finally {global.fetch=old;}
});

test('public walkthroughs include linked projects and independent tours',async()=>{
    const old=global.fetch;
    global.fetch=jest.fn(async path=>({ok:true,json:async()=>path==='/api/data/' ?
        {projects:[{_id:'p',name:'Home',mainPicture:'main.jpg',tourURL:'https://kuula.co/post/abc'},{name:'No tour'}]} :
        {tours:[{_id:'s',title:'Suite',kind:'Demo',url:'https://kuula.co/share/xyz'}]}}));
    try {
        render(<MemoryRouter><Tours/></MemoryRouter>);
        const home=await screen.findByText('Home');
        expect(screen.queryByTitle('Home')).toBeNull();
        expect(home.closest('a').querySelector('img').getAttribute('src')).toBe('main.jpg');
        expect(screen.queryByText('No tour')).toBeNull();
        fireEvent.click(home);
        expect(await screen.findByTitle('Home')).toBeTruthy();
        expect(screen.getByText(/View project/).getAttribute('href')).toBe('/projects/p');
        expect(screen.queryByText(/No tour/)).toBeNull();
        fireEvent.click(screen.getByText(/All walkthroughs/));
        fireEvent.click(screen.getByText('Suite'));
        expect(screen.getByTitle('Suite')).toBeTruthy();
        expect(screen.queryByText(/View project/)).toBeNull();
    } finally {global.fetch=old;}
});

test('standalone walkthroughs only require a title and a link',async()=>{
    const old=global.fetch;
    global.fetch=jest.fn(async()=>({ok:true,json:async()=>({tours:[]})}));
    try {
        render(<MemoryRouter><Tours admin/></MemoryRouter>);
        expect(screen.getAllByRole('textbox')).toHaveLength(2);
        expect(screen.queryByRole('combobox')).toBeNull();
        expect(screen.queryByText(/Demo|Render/i)).toBeNull();
        expect(await screen.findByText(/No standalone/)).toBeTruthy();
    } finally {global.fetch=old;}
});

test('search matches location or standalone title and clear restores all cards',async()=>{
    const old=global.fetch;
    global.fetch=jest.fn(async()=>({ok:true,json:async()=>({
        projects:[{_id:'p',name:'House',location:'Vijayapura',tourURL:'https://kuula.co/post/abc'}],
        tours:[{_id:'s',title:'Suite',url:'https://kuula.co/share/xyz'}]
    })}));
    try {
        render(<MemoryRouter><Tours/></MemoryRouter>);
        await screen.findByText('Suite');
        const search=value=>fireEvent.change(screen.getByRole('searchbox'),{target:{value}});
        search(' VIJAY ');
        expect(screen.getByText('House')).toBeTruthy();
        expect(screen.queryByText('Suite')).toBeNull();
        search('sui');
        expect(screen.getByText('Suite')).toBeTruthy();
        expect(screen.queryByText('House')).toBeNull();
        search('unknown');
        expect(screen.getByText(/No matching/)).toBeTruthy();
        fireEvent.click(screen.getByText('Clear'));
        expect(screen.getByText('House')).toBeTruthy();
        expect(screen.getByText('Suite')).toBeTruthy();
    } finally {global.fetch=old;}
});
