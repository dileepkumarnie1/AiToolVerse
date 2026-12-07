// Runs in <head> before first paint so the chosen look never flashes.
// astro.config.mjs adds this exact text's hash to the Content-Security-Policy, so keep it self-contained.
// Order of preference: ?theme=light|dark in the address (remembered), then the visitor's saved choice from the
// light/dark switch, then their device's setting (prefers-color-scheme). Light (Refract) when none of these say.
// Without JavaScript the page keeps the data-theme Base.astro renders: light.
export const THEME_KEY = 'atv_theme';
export const THEME_COLORS = { light: '#faf9f5', dark: '#0e1017' };

// Background preview (comparison branch only): ?bg=caustics|network|contours|prism picks a background and remembers it;
// ?bg=current clears it. Read here so the choice is on <html> before first paint.
export const BG_KEY = 'atv_bg';
export const BGS = ['caustics', 'network', 'contours', 'prism'];

export const THEME_SCRIPT = `(()=>{var t,g,G=${JSON.stringify(BGS)};try{g=new URLSearchParams(location.search).get('bg');if(g==='current')localStorage.removeItem('${BG_KEY}');else if(G.indexOf(g)>-1)localStorage.setItem('${BG_KEY}',g);g=localStorage.getItem('${BG_KEY}');if(G.indexOf(g)>-1)document.documentElement.dataset.bg=g}catch(e){}try{t=new URLSearchParams(location.search).get('theme');if(t==='light'||t==='dark')localStorage.setItem('${THEME_KEY}',t);else t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}'})()`;
