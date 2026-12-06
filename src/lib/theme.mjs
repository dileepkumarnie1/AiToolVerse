// Runs in <head> before first paint so the chosen look never flashes.
// astro.config.mjs adds this exact text's hash to the Content-Security-Policy, so keep it self-contained.
// Order of preference: ?theme=light|dark in the address, then the visitor's saved choice. Otherwise dark.
export const THEME_KEY = 'atv_theme';
export const THEME_COLORS = { light: '#f5f5ef', dark: '#11120e' };

// Theme preview (comparison branch only): ?skin=<pair> picks a light + dark pairing (Refract + Dusk variants)
// and remembers it; ?skin=current clears it. Choosing a pairing starts on its light look (Refract is the
// default); the site's light/dark switch then moves between the pair's two looks.
export const SKIN_KEY = 'atv_skin';
export const SKINS = {
  rd: { light: 'refract', dark: 'dusk' },
  'rd-type': { light: 'refract', dark: 'dusk' },
  'rd-lit': { light: 'refract', dark: 'dusk' },
  'rd-noon': { light: 'refract', dark: 'dusk' },
};
export const SKIN_COLORS = { refract: '#f8f8f5', dusk: '#17181f' };

export const THEME_SCRIPT = `(()=>{var t,k,S=${JSON.stringify(SKINS)},C=${JSON.stringify(SKIN_COLORS)},d=document.documentElement;try{var q=new URLSearchParams(location.search);k=q.get('skin');if(k==='current')localStorage.removeItem('${SKIN_KEY}');else if(S[k]){localStorage.setItem('${SKIN_KEY}',k);localStorage.removeItem('${THEME_KEY}')}t=q.get('theme');if(t==='light'||t==='dark')localStorage.setItem('${THEME_KEY}',t);else t=localStorage.getItem('${THEME_KEY}');k=localStorage.getItem('${SKIN_KEY}')}catch(e){}var s=S[k];if(t!=='light'&&t!=='dark')t=s?'light':'dark';if(s){d.dataset.mode=k;d.dataset.scheme=s[t]}d.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=s?C[s[t]]:t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}'})()`;
