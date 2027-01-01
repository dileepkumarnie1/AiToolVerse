// Runs in <head> before first paint so the chosen look never flashes.
// astro.config.mjs adds this exact text's hash to the Content-Security-Policy, so keep it self-contained.
// Order of preference: ?theme=light|dark in the address (remembered), then the visitor's saved choice from the
// light/dark switch. Otherwise dark (Dusk), the site's default; the device's light/dark setting is not used.
// Without JavaScript the page keeps the data-theme Base.astro renders: dark.
// It also sets data-js on <html>, so controls that only work with JavaScript (.js-only) appear before first paint.
// And data-filtered when the address asks the Tools page for a search or a layout (SEARCH_PARAMS): the page's HTML is
// the same for every address, so only this script can tell the styles, before first paint, not to show the unfiltered
// tools that the search is about to replace (.tx-boot in src/styles/motion.css). Other pages do not use it.
// And it marks the page fade (@view-transition) as handled on both pages: when Chrome cancels the fade (a page change
// started by a script, or while a dialog is open) it rejects the fade's promises, which would show as an uncaught
// error. The page still changes, without the fade. It must be here: pagereveal fires before the page's own scripts run.
// When the new page is drawn before its fade rule is read, Chrome cancels the fade inside the new page with no event to
// reach it, so only that one rejection ("Transition was aborted", InvalidStateError) is marked handled; others still show.
export const THEME_KEY = 'atv_theme';
export const THEME_COLORS = { light: '#faf9f5', dark: '#0e1017' };
/** FILTER_PARAMS of src/lib/searchState.ts, plus the layout (`view`). `npm run test:search` keeps the two equal. */
export const SEARCH_PARAMS = ['q', 'category', 'pricing', 'skill', 'access', 'under', 'platform', 'offline', 'noaccount', 'opensource', 'sort', 'view'];

export const THEME_SCRIPT = `(()=>{var t;try{t=new URLSearchParams(location.search).get('theme');if(t==='light'||t==='dark')localStorage.setItem('${THEME_KEY}',t);else t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(t!=='light')t='dark';document.documentElement.dataset.theme=t;document.documentElement.dataset.js='';if(/[?&](?:${SEARCH_PARAMS.join('|')})=/.test(location.search))document.documentElement.dataset.filtered='';var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}';var q=function(e){var v=e.viewTransition;if(v)[v.ready,v.finished,v.updateCallbackDone].forEach(function(p){if(p)p.catch(function(){})})};addEventListener('pageswap',q);addEventListener('pagereveal',q);addEventListener('unhandledrejection',function(e){var r=e.reason;if(r&&r.name==='InvalidStateError'&&/^Transition was aborted/.test(r.message))e.preventDefault()})})()`;
