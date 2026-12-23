import{U as e,W as t,X as n,Z as r,p as i,q as a,z as o}from"../shell.js";import{t as s}from"./api-CQKtp3If.js";var c=/(?:^|[\s_\-/:.])/;function l(e,t,n=new Set,r=8){let i=t.trim().toLowerCase(),a=[];for(let t of e){if(n.has(t.value))continue;if(!i){a.push({opt:t,score:Math.log10((t.count||0)+1)});continue}let e=t.value.toLowerCase(),r=(t.label||``).toLowerCase(),o=(t.title||``).toLowerCase(),s=(t.keywords||``).toLowerCase(),l=0;e===i||r===i?l=120:e.startsWith(i)||r.startsWith(i)?l=100:RegExp(`${c.source}${i.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`)}`).test(e)?l=75:o.includes(i)||s.includes(i)?l=50:(e.includes(i)||r.includes(i))&&(l=25),l&&a.push({opt:t,score:l+Math.log10((t.count||0)+1)-e.length*.01})}return a.sort((e,t)=>t.score-e.score||(t.opt.count||0)-(e.opt.count||0)||e.opt.value.localeCompare(t.opt.value)),a.slice(0,r).map(e=>e.opt)}function u(e,t){let n=t.trim();if(!n)return e;let r=e.toLowerCase().indexOf(n.toLowerCase());return r<0?e:a`${e.slice(0,r)}<mark>${e.slice(r,r+n.length)}</mark>${e.slice(r+n.length)}`}var d=class extends e{constructor(...e){super(...e),this.mode=`single`,this.value=``,this.values=[],this.options=[],this.placeholder=``,this.label=``,this.helper=``,this.allowCustom=!0,this.customLabel=`Use custom`,this.inputLabel=``,this.open=!1,this.query=``,this.activeIdx=-1,this.errorMsg=``,this.statusMsg=``}static{this.properties={mode:{},value:{},values:{attribute:!1},options:{attribute:!1},placeholder:{},label:{},helper:{},allowCustom:{type:Boolean,attribute:`allow-custom`},customLabel:{attribute:`custom-label`},inputLabel:{attribute:`input-label`},validate:{attribute:!1},open:{state:!0},query:{state:!0},activeIdx:{state:!0},errorMsg:{state:!0},statusMsg:{state:!0}}}willUpdate(e){e.has(`value`)&&this.mode===`single`&&this.value!==this.query&&(this.query=this.value||``)}get excluded(){return this.mode===`multi`?new Set(this.values||[]):new Set}get filtered(){return l(this.options||[],this.query,this.excluded,8)}get showCustom(){let e=this.query.trim();return!this.allowCustom||!e||this.mode===`multi`&&this.excluded.has(e)?!1:!this.filtered.some(t=>t.value.toLowerCase()===e.toLowerCase())}get totalItems(){return this.filtered.length+ +!!this.showCustom}emit(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}commit(e){let t=e.trim();if(!t)return;let n=this.validate?this.validate(t):null;if(n)this.errorMsg=n,this.statusMsg=n;else{if(this.errorMsg=``,this.mode===`multi`){if(!this.values.includes(t)){let e=[...this.values,t];this.values=e,this.emit(`change`,e),this.statusMsg=`Added ${t}`}this.query=``}else this.value=t,this.query=t,this.emit(`change`,t),this.emit(`commit`,t),this.statusMsg=`Selected ${t}`;this.open=!1,this.activeIdx=-1}}removeChip(e){let t=this.values.filter(t=>t!==e);this.values=t,this.emit(`change`,t),this.statusMsg=`Removed ${e}`,this.renderRoot.querySelector(`input`)?.focus()}onInput(e){let t=e.target.value;this.query=t,this.errorMsg=``,this.open=!0,this.activeIdx=-1,this.mode===`single`&&(this.value=t,this.emit(`change`,t));let n=this.totalItems;this.statusMsg=n?`${n} suggestion${n===1?``:`s`} available`:`No suggestions`}onKeyDown(e){let t=this.totalItems;if(e.key===`ArrowDown`||e.key===`ArrowUp`)e.preventDefault(),this.open||=!0,t&&(this.activeIdx=(this.activeIdx+(e.key===`ArrowDown`?1:t-1))%t),this.scrollActive();else if(e.key===`Enter`){let t=this.filtered;this.open&&this.activeIdx>=0&&this.activeIdx<t.length?(e.preventDefault(),this.commit(t[this.activeIdx].value)):this.query.trim()&&(this.allowCustom||t.some(e=>e.value===this.query.trim()))?(e.preventDefault(),this.commit(this.query)):this.open&&=!1}else e.key===`Escape`?this.open&&(e.preventDefault(),e.stopPropagation(),this.open=!1,this.activeIdx=-1):e.key===`Backspace`&&this.mode===`multi`&&!this.query&&this.values.length&&this.removeChip(this.values[this.values.length-1])}scrollActive(){this.updateComplete.then(()=>{this.renderRoot.querySelector(`#opt-${this.activeIdx}`)?.scrollIntoView({block:`nearest`})})}render(){let e=this.filtered,n=this.showCustom,r=this.open&&(e.length>0||n),i=r&&this.activeIdx>=0?`opt-${this.activeIdx}`:void 0,s=[this.helper?`helper`:``,this.errorMsg?`err`:``].filter(Boolean).join(` `);return a`
      <div class="wrap">
        ${this.label?a`<label class="lbl" for="combo">${this.label}</label>`:t}
        <div class="box ${this.errorMsg?`invalid`:``}" @mousedown=${()=>clearTimeout(this.blurTimer)}>
          ${this.mode===`multi`&&this.values.length?a`<div class="chips" role="list" aria-label="Selected items">
            ${this.values.map(e=>{let t=this.options?.find(t=>t.value===e)?.label||e;return a`<span class="chip" role="listitem" title=${e}>
              <span class="chip-txt">${t}</span>
              <button type="button" class="chip-rm" aria-label=${`Remove ${t}`} @click=${()=>this.removeChip(e)}>
                ${o(ICON(`close`,`sm`))}</button></span>`})}
          </div>`:t}
          <input id="combo" type="text" role="combobox" spellcheck="false" autocomplete="off"
            .value=${this.query} placeholder=${this.placeholder}
            aria-label=${!this.label&&this.inputLabel?this.inputLabel:t} aria-autocomplete="list" aria-expanded=${r?`true`:`false`}
            aria-controls=${r?`listbox`:t} aria-activedescendant=${i||t}
            aria-invalid=${this.errorMsg?`true`:`false`} aria-describedby=${s||t}
            @focus=${()=>{clearTimeout(this.blurTimer),this.open=this.mode===`multi`||!this.query}}
            @blur=${()=>{this.blurTimer=window.setTimeout(()=>{this.open=!1,this.activeIdx=-1},140)}}
            @input=${this.onInput} @keydown=${this.onKeyDown}>
        </div>
        ${r?a`<ul id="listbox" class="menu" role="listbox" aria-label=${this.label||`Suggestions`}>
          ${e.map((e,n)=>a`<li id=${`opt-${n}`} role="option" class="opt ${n===this.activeIdx?`active`:``}"
            aria-selected=${n===this.activeIdx?`true`:`false`}
            @mousedown=${t=>{t.preventDefault(),this.commit(e.value)}}>
            <div class="opt-main"><span class="opt-val">${u(e.label||e.value,this.query)}</span>
              ${e.title&&e.title!==(e.label||e.value)?a`<span class="opt-sub">${u(e.title,this.query)}</span>`:t}</div>
            <div class="opt-end">${e.badge?a`<span class="badge">${e.badge}</span>`:t}
              ${e.count==null?t:a`<span class="cnt">${e.count.toLocaleString(`en-US`)}</span>`}</div>
          </li>`)}
          ${n?a`<li id=${`opt-${e.length}`} role="option" class="opt custom ${e.length===this.activeIdx?`active`:``}"
            aria-selected=${e.length===this.activeIdx?`true`:`false`}
            @mousedown=${e=>{e.preventDefault(),this.commit(this.query)}}>
            <span class="opt-val">+ ${this.customLabel} “${this.query.trim()}”</span>
            <span class="badge">Custom</span>
          </li>`:t}
        </ul>`:t}
        ${this.errorMsg?a`<div id="err" class="err" role="alert">${this.errorMsg}</div>`:t}
        ${this.helper?a`<div id="helper" class="helper">${this.helper}</div>`:t}
        <span class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this.statusMsg}</span>
      </div>`}static{this.styles=[i,n`
    :host { display: block; position: relative; min-width: 0; font-family: var(--md-ref-typeface-plain, sans-serif); }
    .wrap { display: grid; gap: 4px; position: relative; }
    .lbl { font-size: 12px; font-weight: 500; color: var(--md-sys-color-on-surface-variant); }
    .box { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-height: 44px; padding: 6px 10px; box-sizing: border-box;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-small, 8px);
      background: transparent; color: var(--md-sys-color-on-surface); }
    .box:focus-within { outline: 2px solid var(--md-sys-color-primary); outline-offset: -1px; border-color: transparent; }
    .box.invalid { border-color: var(--md-sys-color-error); }
    .box.invalid:focus-within { outline-color: var(--md-sys-color-error); }
    input { flex: 1 1 160px; min-width: 0; min-height: 30px; border: 0; background: transparent; color: inherit;
      font: inherit; font-size: 14px; outline: none; padding: 0; }
    input::placeholder { color: var(--md-sys-color-on-surface-variant); opacity: 1; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; max-width: 100%; }
    .chip { display: inline-flex; align-items: center; gap: 4px; min-height: 28px; padding: 2px 4px 2px 10px; box-sizing: border-box; border-radius: 8px;
      background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container);
      font-size: 13px; font-weight: 500; max-width: 100%; }
    .chip-txt { overflow-wrap: anywhere; }
    .chip-rm { position: relative; display: inline-grid; place-items: center; width: 24px; height: 24px; border: 0;
      border-radius: 50%; background: transparent; color: inherit; cursor: pointer; padding: 0; }
    .chip-rm::after { content: ""; position: absolute; inset: -10px; }
    .chip-rm .ico { width: 16px; height: 16px; }
    .chip-rm:focus-visible { outline: 2px solid var(--md-sys-color-primary); }
    .menu { position: absolute; left: 0; right: 0; top: 100%; margin: 4px 0 0; padding: 4px; list-style: none; z-index: 30;
      max-height: 288px; overflow-y: auto; border-radius: var(--md-sys-shape-corner-medium, 12px);
      background: var(--md-sys-color-surface-container, #fff); color: var(--md-sys-color-on-surface);
      border: 1px solid var(--md-sys-color-outline-variant); box-shadow: 0 4px 16px rgb(0 0 0 / 0.14); }
    .opt { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; padding: 6px 12px;
      border-radius: 8px; cursor: pointer; box-sizing: border-box; transition: background-color 120ms ease; }
    .opt:hover, .opt.active { background: var(--md-sys-color-surface-container-highest); }
    .opt-main { display: grid; gap: 2px; min-width: 0; }
    .opt-val { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .opt-sub { font-size: 12px; color: var(--md-sys-color-on-surface-variant); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .opt-end { display: inline-flex; align-items: center; gap: 6px; flex: none; }
    .badge { font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 6px; white-space: nowrap;
      background: var(--md-sys-color-surface-container-high); color: var(--md-sys-color-on-surface-variant); }
    .cnt { font-size: 12px; color: var(--md-sys-color-on-surface-variant); font-variant-numeric: tabular-nums; }
    mark { background: color-mix(in srgb, var(--md-sys-color-primary-container) 75%, transparent); color: inherit; border-radius: 2px; padding: 0 1px; }
    .err { font-size: 12px; color: var(--md-sys-color-error); }
    .helper { font-size: 12px; color: var(--md-sys-color-on-surface-variant); }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    @media (prefers-reduced-motion: reduce) { .opt { transition: none; } }
  `]}};customElements.define(`uxa-autocomplete`,d);var f=null;window.addEventListener(`uxa:data`,()=>{f=null});function p(){return r()?.can(`editor`)?(f||=s(`/api/settings/catalog`).catch(()=>(f=null,null)),f):Promise.resolve(null)}var m={goal:`Goal event`,interaction:`Interaction`,raw:`Seen in GA4`},h=e=>e.source===`sitemap`?`Sitemap`:e.mapped?`Mapped page`:`Unmapped`;function g(e,t){if(!e)return[];let n=new Set,r=[];for(let i of e.events){if(t===`goal`&&i.kind===`interaction`)continue;let e=t===`goal`?i.event_name:i.kind===`raw`?`conversion:${i.event_name}`:i.name;n.has(e)||(n.add(e),r.push({value:e,badge:m[i.kind]||`Event`,count:i.visitors??null,title:i.kind===`raw`&&t===`spec`?`Counts once it is a goal in Studio › Goals`:void 0,keywords:i.event_name}))}return r}function _(e,t=!1){let n=e?.pages||[],r=new Map;for(let e of n)e.title&&r.set(e.title,(r.get(e.title)||0)+1);let i=e=>e&&(r.get(e)||0)<=Math.max(3,n.length*.1);return n.map(e=>({value:t?x(e.path):e.path,label:t?void 0:e.path,title:i(e.title)?e.title:e.name===e.path?void 0:e.name,badge:h(e),count:e.visitors,keywords:[e.name,e.topic,e.stage].filter(Boolean).join(` `)}))}var v=()=>matchMedia(`(prefers-reduced-motion: reduce)`).matches?`auto`:`smooth`,y=(e,t=[])=>[...new Set([...e?.topics||[],...t])].filter(Boolean).map(e=>({value:e})),b=e=>e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`),x=e=>`^${b(e)}$`,S=e=>{let t=e.split(`/`).filter(Boolean);return`^/${t.length>1?t.slice(0,-1).map(b).join(`/`):b(t[0]||``)}/`};function C(e,t){let n=(Array.isArray(t)?t:[t]).map(e=>e.trim()).filter(Boolean);if(!e||!n.length)return null;let r;try{r=n.map(e=>new RegExp(e))}catch{return null}return e.pages.reduce((e,t)=>e+ +!!r.some(e=>e.test(t.path)),0)}function w(e,n){if(!e||!(Array.isArray(n)?n.some(e=>e.trim()):n.trim()))return t;let r=C(e,n),i=r==null?`Can't preview`:r===0?`No known page`:`${r.toLocaleString(`en-US`)} known page${r===1?``:`s`}`;return a`<span role="status" class="m3-match-badge ${r===0?`none`:``}" title=${r==null?`This pattern uses syntax only the server understands`:`Pages in the catalog that match`}>${i}</span>`}var T=[[`contains`,`Contains`],[`starts`,`Starts with`],[`exact`,`Exact`],[`regex`,`Regex`]];function E(e){let t=e=>e.replace(/\\(.)/g,`$1`),n=e=>!/(?<!\\)[.*+?^${}()|[\]]/.test(e);return/^\^.*\$$/.test(e)&&n(e.slice(1,-1))?{mode:`exact`,text:t(e.slice(1,-1))}:e.startsWith(`^`)&&n(e.slice(1))?{mode:`starts`,text:t(e.slice(1))}:n(e)?{mode:`contains`,text:t(e)}:{mode:`regex`,text:e}}function D(e,t){if(e===`regex`)return t;let n=b(t.trim());return e===`exact`?n?`^${n}$`:``:e===`starts`?n?`^${n}`:``:n}var O=e=>{try{return new RegExp(e),null}catch{return/\(\?[a-zA-Z]/.test(e)?null:`This isn't a valid pattern.`}};export{w as a,S as c,y as d,O as f,p as i,v as l,g as n,E as o,x as r,_ as s,T as t,D as u};