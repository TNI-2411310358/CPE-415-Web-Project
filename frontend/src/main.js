import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'

const Page = window.location.pathname === '/register' ? Register : Login;

createRoot(document.getElementById('root')).render(createElement(Page));
