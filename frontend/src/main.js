import "./styles/nims.css";
import "./styles/workspace.css";
import { createRoot } from 'react-dom/client';
import { createElement, Fragment } from 'react';
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import RegisterThanks from './pages/RegisterThanks.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Devices from './pages/Devices.jsx';
import Topology from './pages/Topology.jsx';
import Settings from './pages/Settings.jsx';
import Account from './pages/Account.jsx';
import { LocaleProvider } from './locales/LocaleProvider.jsx';
import NavBar from './components/NavBar.jsx';

const pages = {
    '/register': Register,
    '/register/thanks' : RegisterThanks,
    '/dashboard': Dashboard,
    '/devices': Devices,
    '/topology': Topology,
    '/settings': Settings,
    '/account': Account,
};

const Page = pages[window.location.pathname] ?? Login;

const authPages = [Login, Register, RegisterThanks];
const showNavBar = !authPages.includes(Page);

createRoot(document.getElementById('root')).render(
    createElement(LocaleProvider, null,
        createElement(Fragment, null, showNavBar ? createElement(NavBar) : null, createElement(Page))));
