// Runs in <head> before first paint so the chosen look never flashes.
// astro.config.mjs adds this exact text's hash to the Content-Security-Policy, so keep it self-contained.
// Order of preference: ?theme=light|dark in the address (remembered), then the visitor's saved choice from the
// light/dark switch. Otherwise dark (Dusk), the site's default; the device's light/dark setting is not used.
// Without JavaScript the page keeps the data-theme Base.astro renders: dark.
// It also sets data-js on <html>, so controls that only work with JavaScript (.js-only) appear before first paint.
export const THEME_KEY = 'atv_theme';
export const THEME_COLORS = { light: '#faf9f5', dark: '#0e1017' };

export const THEME_SCRIPT = `(()=>{var t;try{t=new URLSearchParams(location.search).get('theme');if(t==='light'||t==='dark')localStorage.setItem('${THEME_KEY}',t);else t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(t!=='light')t='dark';document.documentElement.dataset.theme=t;document.documentElement.dataset.js='';var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}'})()`;
