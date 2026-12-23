import {settings, element} from './markup.js';

const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const types = new Map([['buy','BuyButton'], ['inline','InlineCheckout'], ['timer','DeadlineTimer']]);

export function render({type, ...options}, config, file) {
  if (!types.has(type)) throw Error(file + ' choose buy, inline or timer');
  for (const key of ['link','timer']) {
    if (typeof options[key] === 'string') options[key] = options[key].replaceAll('&nbsp;', ' ').trim();
  }
  const [tag, attrs, label, align] = element(types.get(type), options, config, file);
  if (type === 'inline') attrs.style = 'margin:1em 0;isolation:isolate;width:100%';
  if (type === 'buy') attrs.style = 'float:none;width:auto;background:#12645d;color:white;padding:.7em 1.3em;border:0;border-radius:4px;cursor:pointer';
  const attributes = Object.entries(attrs).filter(([,v]) => v).map(([k,v]) => ' '+k+'="'+escape(v)+'"').join('');
  const html = '<'+tag+attributes+'>'+escape(label || '')+'</'+tag+'>';
  return align ? '<div style="margin:1em 0;text-align:'+align+'">'+html+'</div>' : html;
}

// Protect interactions inside both existing and subsequently mounted forms.
export function protect(doc) {
  if (doc.__plandalfEvents) return;
  doc.__plandalfEvents = true;
  const guard = e => {
    if (e.composedPath().some(n => n.id === 'plandalf-checkout-frame' || n.hasAttribute?.('data-plandalf-mount'))) e.stopPropagation();
  };
  for (const name of ['keydown','keyup','keypress','wheel','touchstart','touchmove','touchend','pointerdown','pointermove','pointerup','scroll'])
    doc.body.addEventListener(name, guard, {passive:true});
}

export function plandalf(options = {}) {
  const config = settings(options, 'observablehq.config.js');
  return md => {
    const fence = md.renderer.rules.fence;
    const used = Symbol();
    md.renderer.rules.fence = (tokens,i,opts,env,self) => {
      const token = tokens[i];
      if (token.info.trim() !== 'plandalf') return fence(tokens,i,opts,env,self);
      const file = env.path + '.md line ' + (token.map[0]+1);
      let data;
      try { data = JSON.parse(token.content.replace(/^(?:\s|&nbsp;)+|(?:\s|&nbsp;)+$/g,'')); }
      catch { throw Error(file + ' enter a JSON object'); }
      if (!data || typeof data !== 'object') throw Error(file + ' enter an element');
      env[used] = true;
      return render(data,config,file)+'\n';
    };
    const original = md.renderer.render.bind(md.renderer);
    md.renderer.render = (tokens,opts,env) => {
      env[used] = false;
      const html = original(tokens,opts,env);
      if (!env[used] && !config.loadOnEveryPage) return html;
      return html+'<script>('+protect+')(document)</script><script async src="'+config.src+'"></script>';
    };
    return md;
  };
}

// For reactive JavaScript cells, build the complete subtree before display().
export function components(options = {}) {
  const config = settings(options, location.pathname);
  function create(type, props) {
    const t = document.createElement('template');
    t.innerHTML = render({...props,type},config,location.pathname);
    protect(document);
    if (!document.querySelector('script[src="'+config.src+'"]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = config.src;
      document.head.append(script);
    }
    return t.content.firstElementChild;
  }
  return {BuyButton:p=>create('buy',p),InlineCheckout:p=>create('inline',p),DeadlineTimer:p=>create('timer',p)};
}
