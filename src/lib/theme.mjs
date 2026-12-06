// Runs in <head> before first paint so the chosen look never flashes.
// astro.config.mjs adds this exact text's hash to the Content-Security-Policy, so keep it self-contained.
// Order of preference: ?theme=light|dark in the address, then the visitor's saved choice. Otherwise dark.
export const THEME_KEY = 'atv_theme';
export const THEME_COLORS = { light: '#f5f5ef', dark: '#11120e' };

// Theme preview (comparison branch only): ?skin=hum|refract|dusk|cobalt|ultraviolet picks a Hallmark theme and
// remembers it; ?skin=current clears it. Each skin has one native look, which it sets.
export const SKIN_KEY = 'atv_skin';
export const SKINS = { hum: { look: 'light', color: '#f8f5ea' }, refract: { look: 'light', color: '#f8f8f5' }, dusk: { look: 'dark', color: '#17181f' }, cobalt: { look: 'light', color: '#f8f9fc' }, ultraviolet: { look: 'light', color: '#eee9f6' } };

export const THEME_SCRIPT = `(()=>{var t,k,S=${JSON.stringify(SKINS)};try{var q=new URLSearchParams(location.search);t=q.get('theme');if(t==='light'||t==='dark')localStorage.setItem('${THEME_KEY}',t);else t=localStorage.getItem('${THEME_KEY}');k=q.get('skin');if(k==='current')localStorage.removeItem('${SKIN_KEY}');else if(S[k])localStorage.setItem('${SKIN_KEY}',k);k=localStorage.getItem('${SKIN_KEY}')}catch(e){}if(t!=='light')t='dark';var s=S[k];if(s){t=s.look;document.documentElement.dataset.scheme=k}document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=s?s.color:t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}'})()`;
