import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import Project from './Project';
import { galleryNotes } from './galleryData';

jest.mock('../PortfolioPreview',()=>({...jest.requireActual('../PortfolioPreview'),usePreview:()=>true}));
jest.mock('./PhotoGrid',()=>()=>null);
jest.mock('../partials/Loader',()=>()=>null);

test('switching projects replaces the description and day/night comparison', async()=>{
    const projects=['6a91aa526aa86b9e8beaa092','6a901e4432f53faaabe9729f'].map((_id,i)=>({
        _id,name:'House '+i,description:'Description '+i,images:galleryNotes[_id].pair,duration:12
    }));
    const oldFetch=global.fetch;
    const scroll=window.scrollTo;
    window.scrollTo=jest.fn();
    global.fetch=async path=>({ok:true,json:async()=>({projects,project:projects.find(p=>path.endsWith(p._id))})});
    try {
        render(<AuthContext.Provider value={{user:null}}><MemoryRouter initialEntries={['/projects/'+projects[0]._id]}>
            <Routes><Route path="/projects/:id" element={<Project/>}/></Routes>
        </MemoryRouter></AuthContext.Provider>);
        await screen.findByText('Description 0');
        expect(screen.getAllByText('Day and night')).toHaveLength(1);
        fireEvent.click(await screen.findByText('House 1'));
        await screen.findByText('Description 1');
        expect(screen.queryByText('Description 0')).toBeNull();
        expect(screen.getAllByText('Day and night')).toHaveLength(1);
        expect(screen.getAllByRole('slider')).toHaveLength(1);
    } finally { global.fetch=oldFetch; window.scrollTo=scroll; }
});
