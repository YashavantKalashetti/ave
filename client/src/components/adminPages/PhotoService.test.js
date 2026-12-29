import { fireEvent, render, screen } from '@testing-library/react';
import { usePhotoLabels } from './PhotoService';

test('labels follow files even after removal and reordering', () => {
    const files = ['a.jpg','b.jpg','c.jpg'].map(name=>new File([],name));
    let labels;
    function Picker() {
        labels = usePhotoLabels();
        return <>{files.map(file=><div key={file.name}>{labels.picker(file)}</div>)}</>;
    }
    render(<Picker/>);
    fireEvent.change(screen.getByLabelText('Category for a.jpg'),{target:{value:'Construction'}});
    fireEvent.change(screen.getByLabelText('Category for c.jpg'),{target:{value:'Interiors'}});
    expect(JSON.parse(labels.batch(files))).toEqual(['Construction','','Interiors']);
    expect(JSON.parse(labels.batch([files[2],files[0]]))).toEqual(['Interiors','Construction']);
});
