import ReactQuill from 'react-quill';
import React, { useRef } from 'react';
import 'react-quill/dist/quill.snow.css'; // import styles

class MyQuillComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = { text: '' }; // You can also pass a Quill Delta here
    this.handleChange = this.handleChange.bind(this);
  }

  handleChange(value) {
    this.setState({ text: value });
  }

  getValue() {
    return this.state.text;
  }

  clear() {
    this.setState({ text: '' });
  }

  render() {
    return (
      <ReactQuill 
        value={this.state.text}
        onChange={this.handleChange}
        modules={MyQuillComponent.modules}
        formats={MyQuillComponent.formats}
        theme="snow"
      />
    );
  }
}

// Quill.js Toolbar module: https://quilljs.com/docs/modules/toolbar/
MyQuillComponent.modules = {
  toolbar: [
    ['bold', 'italic', 'underline', 'strike'],        // toggled buttons
    ['blockquote', 'code-block'],
    [{ 'header': 1 }, { 'header': 2 }],               // custom button values
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    [{ 'script': 'sub'}, { 'script': 'super' }],      // superscript/subscript
    [{ 'indent': '-1'}, { 'indent': '+1' }],          // outdent/indent
    [{ 'direction': 'rtl' }],                         // text direction
    [{ 'size': ['small', false, 'large', 'huge'] }],  // custom dropdown
    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
    [{ 'color': [] }, { 'background': [] }],          // dropdown with defaults from theme
    [{ 'font': [] }],
    [{ 'align': [] }],
    ['clean'],                                         // remove formatting button
    ['link', 'image', 'video']                         // link and image, video
  ]
};

// Quill.js formats: https://quilljs.com/docs/formats/
MyQuillComponent.formats = [
  'header', 'font', 'size',
  'bold', 'italic', 'underline', 'strike', 'blockquote',
  'list', 'bullet', 'indent',
  'link', 'image', 'video',
  'color', 'background', 'align', 'direction',
  'code-block', 'script'
];

export default MyQuillComponent;