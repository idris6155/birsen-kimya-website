/* Restore the reading position only when the visitor explicitly switches language. */
(() => {
  'use strict';
  const STORAGE = 'bk-language-scroll-v1';
  const LOAD_LIMIT = 17000, SETTLE_LIMIT = 1500;
  const LANGS = ['tr','en','ar'];
  const LOCATOR = 'section,article,[data-bk-scroll-anchor],.card,.corp-press-card,.word-description,.copy,.pack,table,h1,h2,h3,h4,p,li,tr';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const now = () => Date.now();
  let intent = null, timer = 0;

  function maxScroll() {
    const el = document.scrollingElement || document.documentElement;
    return Math.max(0, el.scrollHeight - window.innerHeight);
  }
  function viewportLine(page, fraction = .32) {
    const sticky = page?.querySelector('.bk-sticky-header') || document.querySelector('.legal-header');
    const head = sticky?.getBoundingClientRect();
    const top = head && head.top <= 1 ? Math.max(0, head.bottom) : 0;
    return clamp(Math.max(window.innerHeight * fraction, top + 12), 0, window.innerHeight * .80);
  }
  function contents(page) {
    return page?.querySelector?.('main') || (page?.matches?.('main') ? page : null);
  }
  function visible(node) {
    const r = node?.getBoundingClientRect();
    return !!r && r.width > 0 && r.height > 1;
  }
  function normalizeKey(s) { return String(s || '').replace(/^(?:all|tr|en|ar):/, ''); }
  function signature(node) {
    // Only structurally stable classes and tags, never translated text.
    const classes = Array.from(node.classList || []).filter(c => /^(?:bk-|corp-|word-|card$|copy$|pack$|related$)/.test(c)).sort();
    return node.tagName.toLowerCase() + '.' + classes.join('.');
  }
  function pathFrom(root, node) {
    const path = [];
    while (node && node !== root) {
      const parent = node.parentElement;
      if (!parent) return null;
      const peers = Array.from(parent.children).filter(e => e.tagName === node.tagName);
      path.unshift([node.tagName.toLowerCase(), peers.indexOf(node), signature(node)]);
      node = parent;
    }
    return node === root ? path : null;
  }
  function follow(root, path) {
    let node = root;
    for (const [tag,index,sig] of path || []) {
      const child = Array.from(node.children).filter(e => e.tagName.toLowerCase() === tag)[index];
      if (!child || signature(child) !== sig) return null;
      node = child;
    }
    return node === root ? null : node;
  }
  function makeAnchor(root, node, line) {
    const rect = node.getBoundingClientRect(), sig = signature(node);
    const peers = Array.from(root.querySelectorAll(LOCATOR)).filter(x => signature(x) === sig && visible(x));
    return {
      key: normalizeKey(node.getAttribute('data-bk-scroll-anchor') || node.getAttribute('data-bk-edit-key')),
      path: pathFrom(root,node), sig, index: peers.indexOf(node), count:peers.length,
      inside: clamp((line-rect.top)/rect.height, 0, 1)
    };
  }
  function capture(page) {
    const root = contents(page), y = window.scrollY || 0, line = viewportLine(page);
    const state = { y, progress: maxScroll() ? clamp(y/maxScroll(),0,1) : 0, line: line/window.innerHeight, anchors: [] };
    if (!root || y < 3) return state;
    // Prefer the narrowest semantic block intersecting the reading line; keep its
    // enclosing landmarks as fallbacks for languages with different markup.
    const candidates = Array.from(root.querySelectorAll(LOCATOR)).filter(x => {
      const r=x.getBoundingClientRect(); return r.width>0 && r.height>1 && r.top<=line && r.bottom>line;
    }).sort((a,b) => a.getBoundingClientRect().height-b.getBoundingClientRect().height);
    if(candidates.length) {
      const best=candidates[0];
      const chain=candidates.filter(x=>x===best||x.contains(best)).slice(0,5);
      state.anchors=chain.map(node=>makeAnchor(root,node,line));
    }
    return state;
  }
  function locate(root, state) {
    if (!root) return null;
    const all = Array.from(root.querySelectorAll(LOCATOR));
    for (const a of state.anchors || []) {
      if(a.key){
        const matches=all.filter(x=>normalizeKey(x.getAttribute('data-bk-scroll-anchor')||x.getAttribute('data-bk-edit-key'))===a.key&&visible(x));
        if(matches.length===1)return [matches[0],a.inside];
      }
      // Require equal cardinality for ordinal/path matches so translated markup
      // with different paragraph/heading structure falls back to a parent/ratio.
      const peers=all.filter(x=>signature(x)===a.sig&&visible(x));
      if(peers.length!==a.count || a.index<0)continue;
      const atPath=follow(root,a.path);
      if(atPath && peers[a.index]===atPath && visible(atPath))return [atPath,a.inside];
      if(peers[a.index])return [peers[a.index],a.inside];
    }
    return null;
  }
  function readStored() {
    try { const raw=sessionStorage.getItem(STORAGE);sessionStorage.removeItem(STORAGE);return raw?JSON.parse(raw):null; }
    catch {return null;}
  }
  function clearStored(){try{sessionStorage.removeItem(STORAGE)}catch{}}
  function store(state){try{sessionStorage.setItem(STORAGE,JSON.stringify(state))}catch{}}
  function cancel(clear=true) {
    clearTimeout(timer);timer=0;intent=null;
    if(clear)clearStored();
  }
  function pageFor(state) {
    if(state.route) {
      if(location.hash.slice(1)!==state.route)return null;
      const p=document.getElementById(state.route);
      if(p?.lang!==state.lang || !p.querySelector('main') || p.classList.contains('bk-route-hold') || !visible(p))return null;
      return p;
    }
    if(location.pathname!==state.path || document.documentElement.lang!==state.lang)return null;
    const main=document.querySelector('main.legal-main');
    return visible(main)?main:null;
  }
  function apply(state,page) {
    const root=contents(page), line=viewportLine(page,state.line);let top;
    if(state.y<3)top=0;
    else {
      const found=locate(root,state);
      if(found){
        const [node,inside]=found,rect=node.getBoundingClientRect();
        top=(window.scrollY||0)+rect.top+inside*rect.height-line;
      }else top=maxScroll()*state.progress;
    }
    top=clamp(top,0,maxScroll());
    if(Math.abs((window.scrollY||0)-top)>3)window.scrollTo({top,left:0,behavior:'instant'});
  }
  // The core route handlers call this before the next paint. Do not hide
  // the destination or reset it to the top while a locale intent is active.
  function activeLocale(page) {
    const state=intent;
    return !!(state?.route && now()-state.created<=LOAD_LIMIT &&
      page?.id===state.route && page.lang===state.lang &&
      location.hash.slice(1)===state.route);
  }
  function restoreLocale(page) {
    if(!activeLocale(page))return false;
    const state=intent;
    document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';
    const ready=pageFor(state);
    if(ready){
      if(!state.started)state.started=now();
      apply(state,ready);
    }
    return true;
  }
  window.bkLanguageScrollActive=activeLocale;
  window.bkLanguageScrollRestore=restoreLocale;
  function tick() {
    timer=0;
    const state=intent;if(!state)return;
    if(now()-state.created>LOAD_LIMIT){cancel();return}
    const page=pageFor(state);
    if(!page){
      if(state.started){cancel();return}
      timer=setTimeout(tick,65);return;
    }
    if(!state.started)state.started=now();
    apply(state,page);
    if(now()-state.started>=SETTLE_LIMIT){cancel();return}
    timer=setTimeout(tick,110);
  }
  function begin(state,persist) {
    cancel();state.created=now();intent=state;
    if(persist)store(state);
    timer=setTimeout(tick,0);
  }
  function languageClick(event) {
    if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    const a=event.target.closest?.('.langs a, .legal-languages a');
    if(!a){if(intent)cancel();return}
    if(a.target && a.target!=='_self')return;
    if(document.body.classList.contains('bk-pick') || document.body.classList.contains('bk-admin-mode'))return;
    const source=a.closest('.screen'), legal=!source&&a.closest('.legal-languages');
    if(!source&&!legal)return;
    const url=new URL(a.href,location.href);
    if(url.origin!==location.origin)return;
    if(source){
      const links=Array.from(a.closest('.langs').querySelectorAll('a')),idx=links.indexOf(a);
      const lang=LANGS[idx],mapped=a.dataset.bkPublicRoute||url.hash.slice(1);
      const route=typeof bkCanonicalProduct==='function'?bkCanonicalProduct(mapped):mapped;
      if(!lang||lang===source.lang||!/^sayfa-[a-z0-9-]+$/.test(route))return;
      // The existing route loader owns destination mapping and navigation.
      begin({...capture(source),route,lang},false);
    } else {
      const page=document.querySelector('main.legal-main'),lang=a.getAttribute('hreflang')||a.lang;
      if(!page||!LANGS.includes(lang)||lang===document.documentElement.lang||url.pathname===location.pathname)return;
      begin({...capture(page),path:url.pathname,lang},true);
    }
  }
  window.addEventListener('click',languageClick,true);
  // User intent always wins over automatic restoration.
  for(const type of ['wheel','touchstart','pointerdown'])window.addEventListener(type,()=>{if(intent)cancel()}, {capture:true,passive:true});
  window.addEventListener('keydown',e=>{if(intent&&['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Escape','Tab'].includes(e.key))cancel()},true);
  window.addEventListener('hashchange',()=>{if(intent?.route&&location.hash.slice(1)!==intent.route)cancel()});
  window.addEventListener('popstate',()=>{if(intent?.route&&location.hash.slice(1)!==intent.route)cancel()});
  // A direct legal language switch performs a same-tab document navigation.
  const saved=readStored();
  if(saved && Number.isFinite(saved.created) && now()-saved.created<LOAD_LIMIT && saved.path===location.pathname && saved.lang===document.documentElement.lang){
    intent=saved;intent.started=0;tick();
  }
})();
