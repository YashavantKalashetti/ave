import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import './handset.css';
import { AuthContextProvider} from './contexts/AuthContext';

// Avoid rendering sign-in or enquiry forms on a plain HTTP production page.
if (process.env.NODE_ENV === 'production' && window.location.protocol === 'http:' &&
    !['localhost','127.0.0.1','[::1]'].includes(window.location.hostname)) {
  const target = new URL(window.location.href);
  target.protocol = 'https:';
  window.location.replace(target.href);
} else {
  const url = new URL(window.location.href);
  if (url.searchParams.has('design')) {
    url.searchParams.delete('design');
    window.history.replaceState(window.history.state, '', url);
  }
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(
    <React.StrictMode>
      <AuthContextProvider>
        <App />
      </AuthContextProvider>
    </React.StrictMode>
  );
}
