import {createRoot} from 'react-dom/client'; import App from './App'; import './app.css';
createRoot(document.getElementById('root')!).render(<App/>);
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();(window as any).installer=e;dispatchEvent(new Event('installable'))});
