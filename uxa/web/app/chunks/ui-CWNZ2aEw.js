import{A as e,F as t,H as n,P as r,R as i,U as a,V as o,i as s,n as c,r as l,t as u}from"../shell.js";var d=()=>matchMedia(`(prefers-reduced-motion: reduce)`).matches;function f(e,t,n){let r=document;if(!(e instanceof HTMLElement)||!r.startViewTransition||d()){t();return}let i=document.documentElement,a=()=>document.querySelector(n);e.style.viewTransitionName=`uxa-container`,i.dataset.vt=``,r.startViewTransition(async()=>{e.style.viewTransitionName=``,t(),await document.querySelector(`#app > *`)?.updateComplete;let n=a();n&&(n.style.viewTransitionName=`uxa-container`)}).finished.finally(()=>{delete i.dataset.vt;let e=a();e&&(e.style.viewTransitionName=``)})}var p=o`
    :host { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .anchor { position: relative; display: inline-flex; align-items: center; }
    /* Instrument control chip: 32px high, crisp 8px radius so utility controls stay distinct from colored persona pills */
    .chip { position: relative; display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 10px; margin: 0;
      border: 1px solid var(--lumina-border, var(--md-sys-color-outline)); border-radius: 8px; background: var(--card, transparent);
      color: var(--ink, var(--md-sys-color-on-surface)); cursor: pointer; outline: none; --md-focus-ring-shape: 8px;
      font: 500 13px / 1 var(--md-ref-typeface-plain); letter-spacing: 0.005em; }
    .chip::after { content: ""; position: absolute; inset: -8px 0; }   /* 48dp touch target */
    .chip .ico { width: 17px; height: 17px; color: var(--ink-2, var(--md-sys-color-on-surface-variant)); }
    .chip.selected { background: color-mix(in srgb, var(--gc, var(--md-sys-color-secondary-container)) 18%, var(--card, #fff));
      color: var(--md-sys-color-on-surface); border-color: var(--gc, var(--md-sys-color-primary));
      padding: 0 10px 0 8px; border-radius: 8px 0 0 8px; }
    .label { max-width: 40ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (max-width: 599px) { .title { display: none; } }
    .clear { position: relative; display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 1px solid var(--gc, var(--md-sys-color-primary));
      border-left: 0; cursor: pointer; outline: none;
      background: color-mix(in srgb, var(--gc, var(--md-sys-color-secondary-container)) 18%, var(--card, #fff));
      color: var(--md-sys-color-on-surface); margin-left: 0;
      border-radius: 0 8px 8px 0; --md-focus-ring-shape: 8px; }
    .clear::after { content: ""; position: absolute; inset: -8px -4px; }
    .clear .ico { width: 18px; height: 18px; }
    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 280px; max-height: min(70vh, 640px); }
    md-menu-item .ico { width: 24px; height: 24px; }
    .group { display: flex; align-items: center; gap: 8px; padding: 12px 16px 6px; font-size: var(--md-sys-typescale-label-medium-size);
      font-weight: var(--md-sys-typescale-emphasized-label-medium-weight); letter-spacing: var(--md-sys-typescale-label-medium-tracking); color: var(--md-sys-color-on-surface); }
    .group .share { color: var(--md-sys-color-on-surface-variant); font-weight: 400; }
    .gav { width: 20px; height: 20px; flex: none; display: grid; place-items: center; color: #fff; background: var(--gc);
      -webkit-mask: var(--gs) center / contain no-repeat; mask: var(--gs) center / contain no-repeat; }
    .gav .ico { width: 12px; height: 12px; }
    .scope-strip { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .gpill { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border-radius: 999px;
      border: 1px solid color-mix(in srgb, var(--gc) 45%, var(--md-sys-color-outline-variant));
      background: var(--card, transparent); color: var(--md-sys-color-on-surface); cursor: pointer;
      font: 600 12px / 1 var(--md-ref-typeface-plain); transition: background-color 150ms ease, border-color 150ms ease; }
    .gpill:hover { background: color-mix(in srgb, var(--gc) 12%, var(--card, transparent)); }
    .gpill[aria-pressed="true"] { background: color-mix(in srgb, var(--gc) 22%, var(--card, transparent));
      border-color: var(--gc); font-weight: 700; }
    .gpill .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--gc); flex: none; }
    .gpill .pct { opacity: .72; font-variant-numeric: tabular-nums; font-weight: 500; }
    .sub-sep { width: 1px; height: 18px; background: var(--md-sys-color-outline-variant); margin: 0 2px; }
`,m=class extends r{constructor(...e){super(...e),this.data=null,this.scope=`all`,this.tab=`overview`}static{this.properties={data:{attribute:!1},scope:{},tab:{}}}pick(e){n()?.navigate(this.tab,e,n()?.state().item)}render(){let r=n(),a=this.data;if(!r||!a)return t;let o=a.groups||[],s={1:`cookie-9`,2:`clover-4`,3:`triangle`,4:`pentagon`},c=String(this.scope||``).startsWith(`group:`),l=c?o.find(e=>`group:${e.id}`===this.scope):null,u=c?null:a.personas.find(e=>e.id===this.scope),d=a.dormant_personas||[],f=!c&&!u?d.find(e=>e.id===this.scope):null,p=l||(u?o.find(e=>e.id===u.group?.id||e.personas?.includes(u.id)):null),m=l?l.color:u?u.group?.color:null,h=t=>i`<md-menu-item ?selected=${t.id===this.scope} @click=${()=>this.pick(t.id)}>
        <span slot="start" class="av">${e(r.avatar(t,32))}</span>
        <div slot="headline">${t.alias}</div><div slot="supporting-text">${t.title}, ${Math.round(100*t.share)}%</div>
      </md-menu-item>`;return i`<span class="anchor">
      <button id="anchor" class="chip ${u||l||f?`selected`:``}" style=${m?`--gc: var(--g${m})`:``} aria-haspopup="menu"
          aria-label=${u?`Persona: ${u.alias}, ${u.title}. Change`:l?`Persona group: ${l.label}. Change`:f?`Dormant persona: ${f.alias}, ${f.title}. Change`:`Persona: all visitors. Choose a persona`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${u?i`<span class="av">${e(r.avatar(u,24))}</span>`:f?i`<span class="av">${e(r.avatar(f,24,{dormant:!0}))}</span>`:l?i`<span class="gav" style="--gc:var(--g${l.color});--gs:var(--md-shape-${s[l.color]||`circle`})">${e(ICON(l.icon))}</span>`:e(ICON(`users`))}
        <span class="label">${u?i`${u.alias}<span class="title">, ${u.title}</span>`:f?i`${f.alias}<span class="title"> (${f.status_label})</span>`:l?i`${l.label}<span class="title"> (group)</span>`:`Persona`}</span>
        ${u||l||f?t:e(ICON(`arrow-drop-down`))}
      </button>
      ${u||l||f?i`<button class="clear" style=${m?`--gc: var(--g${m})`:``} aria-label="Show all visitors" @click=${()=>this.pick(`all`)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${e(ICON(`close`))}</button>`:t}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope===`all`} @click=${()=>this.pick(`all`)}>
          <span slot="start" class="av">${e(ICON(`users`))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${o.length?o.map(t=>i`<md-divider role="separator" tabindex="-1"></md-divider>
            <md-menu-item ?selected=${this.scope===`group:${t.id}`} @click=${()=>this.pick(`group:${t.id}`)}>
              <span slot="start" class="gav" style="--gc:var(--g${t.color});--gs:var(--md-shape-${s[t.color]||`circle`})">${e(ICON(t.icon))}</span>
              <div slot="headline">${t.label} (group)</div>
              <div slot="supporting-text">${Math.round(100*t.share)}% of engaged visitors · ${t.personas.length} persona${t.personas.length===1?``:`s`}</div>
            </md-menu-item>
            ${t.personas.map(e=>a.personas.find(t=>t.id===e)).filter(Boolean).map(h)}`):a.personas.map(h)}
        ${d.length?i`<md-divider role="separator" tabindex="-1"></md-divider>
          <div class="group">${e(ICON(`history`))}<span>Dormant &amp; low-volume</span><span class="share">${d.length}</span></div>
          ${d.map(t=>i`<md-menu-item ?selected=${t.id===this.scope} @click=${()=>r.navigate(`personas`,t.id)}>
            <span slot="start" class="av">${e(r.avatar(t,32,{dormant:!0}))}</span>
            <div slot="headline">${t.alias}</div><div slot="supporting-text">${t.title} · ${t.status_label}</div>
          </md-menu-item>`)}`:t}
      </md-menu></span>
      ${o.length?i`<span class="scope-strip" role="group" aria-label="Persona group quick filter">
        ${o.map(e=>{let t=p?.id===e.id;return i`<button type="button" class="gpill" style="--gc:var(--g${e.color})" aria-pressed=${t?`true`:`false`}
            @click=${()=>this.pick(this.scope===`group:${e.id}`?`all`:`group:${e.id}`)}>
            <span class="dot" aria-hidden="true"></span><span>${e.label}</span><span class="pct">${Math.round(100*e.share)}%</span></button>`})}
        ${p&&p.personas.length>1?i`<span class="sub-sep" aria-hidden="true"></span>
          ${p.personas.map(e=>a.personas.find(t=>t.id===e)).filter(Boolean).map(e=>i`
            <button type="button" class="gpill" style="--gc:var(--g${p.color})" aria-pressed=${this.scope===e.id?`true`:`false`}
              @click=${()=>this.pick(this.scope===e.id?`group:${p.id}`:e.id)}>
              <span>${e.alias}</span><span class="pct">${Math.round(100*e.share)}%</span></button>`)}`:t}
      </span>`:t}`}static{this.styles=[u,p]}};customElements.define(`uxa-persona-filter`,m);var h=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`;function g(e,t=new Date){let n=[],r=e?new Date(`${e}T00:00:00`):null;for(let e=1;e<=4;e++){let i=new Date(t.getFullYear(),t.getMonth()-e,1),a=new Date(i.getFullYear(),i.getMonth()+1,0);if(r&&a<r)break;n.push({token:`month:${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,`0`)}`,label:i.toLocaleDateString(`en-GB`,{month:`long`,year:`numeric`})})}return n}var _=class extends r{constructor(...e){super(...e),this.data=null,this.period=``,this.tab=`overview`,this.error=``}static{this.properties={data:{attribute:!1},period:{},tab:{},error:{state:!0}}}pick(e){let t=n()?.state();n()?.navigate(this.tab,t?.scope,t?.item,e)}openCustom(){let e=this.renderRoot.querySelector(`md-dialog`),t=this.data?.period,[n,r]=this.renderRoot.querySelectorAll(`input[type=date]`);t&&n&&r&&(n.value=t.from,r.value=t.to),this.error=``,e&&(e.open=!0)}applyCustom(e){e.preventDefault();let[t,n]=this.renderRoot.querySelectorAll(`input[type=date]`);!t.value||!n.value?this.error=`Choose both dates.`:t.value>n.value?this.error=`The first day has to come before the last day.`:(this.renderRoot.querySelector(`md-dialog`).open=!1,this.pick(`${t.value}_${n.value}`))}render(){let n=this.data?.period;if(!n)return t;let r=!!this.period&&!/^(\d+d|month(:\d{4}-\d{2})?)$/.test(this.period),a=!!this.period&&this.period!==`30d`,o=[[`7d`,`Last 7 days`],[``,`Last 30 days`],[`90d`,`Last 90 days`],[`month`,`This month`]],s=(e,t)=>i`<md-menu-item ?selected=${(this.period||``)===e}
        @click=${()=>this.pick(e)}><div slot="headline">${t}</div></md-menu-item>`,c=h(new Date);return i`<span class="anchor">
      <button id="anchor" class="chip ${a?`selected`:``}" aria-haspopup="menu"
          aria-label=${`Period: ${n.name}, ${n.label}. Change`} title=${`${n.label}, compared with ${n.previous.label}`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${e(ICON(`calendar`))}<span class="label">${n.name}</span>
        ${a?t:e(ICON(`arrow-drop-down`))}
      </button>
      ${a?i`<button class="clear" aria-label="Back to the last 30 days" @click=${()=>this.pick(``)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${e(ICON(`close`))}</button>`:t}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        ${o.map(([e,t])=>s(e,t))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${g(n.data_from).map(e=>s(e.token,e.label))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        <md-menu-item ?selected=${r} @click=${()=>this.openCustom()}><div slot="headline">Custom range…</div></md-menu-item>
      </md-menu>
      <md-dialog aria-label="Choose a period">
        <div slot="headline">Choose a period</div>
        <form slot="content" id="custom" method="dialog" @submit=${e=>this.applyCustom(e)}>
          <p>Numbers cover these days. Changes compare them with the same number of days right before.</p>
          <div class="dates">
            <label>First day<input type="date" min=${n.data_from||``} max=${c} required></label>
            <label>Last day<input type="date" min=${n.data_from||``} max=${c} required></label>
          </div>
          ${this.error?i`<p class="error" role="alert">${this.error}</p>`:t}
          ${n.data_from?i`<p class="note">Data is stored from ${n.data_from}.</p>`:t}
        </form>
        <div slot="actions">
          <md-text-button form="custom" value="cancel" @click=${e=>{e.preventDefault(),this.renderRoot.querySelector(`md-dialog`).open=!1}}>Cancel</md-text-button>
          <md-text-button form="custom" type="submit">Apply</md-text-button>
        </div>
      </md-dialog></span>`}static{this.styles=[u,p,o`
    md-dialog { max-width: min(480px, calc(100vw - 48px)); --md-dialog-container-color: var(--md-sys-color-surface-container-high); }
    md-dialog p { margin: 0 0 16px; color: var(--md-sys-color-on-surface-variant); }
    .dates { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 420px) { .dates { grid-template-columns: 1fr; } }
    label { display: grid; gap: 4px; font-size: var(--md-sys-typescale-body-small-size); color: var(--md-sys-color-on-surface-variant); }
    input { font: inherit; font-size: var(--md-sys-typescale-body-large-size); color: var(--md-sys-color-on-surface); background: transparent;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-extra-small); padding: 12px; min-height: 48px; box-sizing: border-box; }
    input:focus { outline: 2px solid var(--md-sys-color-primary); outline-offset: -1px; border-color: transparent; }
    .error { color: var(--md-sys-color-error); margin-top: 12px; }
    .note { margin-top: 12px; font-size: var(--md-sys-typescale-body-small-size); }
  `]}};customElements.define(`uxa-period-filter`,_);var v=()=>n().h,y=n=>n?e(n):t,b=(t,n=``,r=!1)=>e(ICON(t,n,r)),x=class extends r{constructor(...e){super(...e),this.data=null,this.scope=`all`,this.item=``}static{this.properties={data:{attribute:!1},scope:{},item:{}}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.classList.add(`m3-view`)}go(e,t,r,i=``){f(r,()=>{n()?.navigate(e,t,i),window.scrollTo(0,0)},`.m3-detail .m3-hero`)}};function S(e,t=``,r=!0){return i=>{if(i.metaKey||i.ctrlKey||i.shiftKey||i.button!==0)return;i.preventDefault();let a=n();a?.navigate(e,r?a.state().scope:`all`,t),window.scrollTo(0,0)}}function C(e){let t=n()?.data?.(),r=s(e,!!t?.available?.organizations);return r?.tabs&&r.tabs.length>1&&r.tabs.some(t=>t.id===e)?r:void 0}function w(e){let n=C(e);return n?.tabs?i`<nav class="m3-subtabs m3-no-print" aria-label=${`${n.label} views`}>${n.tabs.map(n=>i`<a
      href=${a(n.id)} class="m3-subtab" aria-current=${n.id===e?`page`:t} @click=${S(n.id)}>
      ${b(n.icon,`sm`,n.id===e)}<span>${n.label}</span></a>`)}</nav>`:t}function T(e,t){return i`<nav class="m3-breadcrumb m3-no-print" aria-label="Breadcrumb"><ol>
    ${e.map(e=>i`<li><a href=${a(e.tab,e.item)} @click=${S(e.tab,e.item||``)}>${e.label}</a><span class="m3-crumb-sep" aria-hidden="true">›</span></li>`)}
    <li aria-current="page">${t}</li></ol></nav>`}function E(e,r){let o=n();if(c.has(e)||!o?.can?.(`editor`))return t;let s=r?.studio===void 0?l[e]:r.studio;if(!s)return t;let u=s.label||`Edit in Studio`;return i`<a class="m3-studio-link m3-no-print" href=${a(s.tab,s.item)} @click=${S(s.tab,s.item||``,!1)}
    title=${`${u} (Studio & Admin)`}>${b(`pencil`,`sm`)}<span>${u}</span>${b(`open-in-new`,`sm`)}</a>`}function D(e,r,a,o,s){let c=n(),l=c?.state?.(),u=l?.tab||``,d=(c?.data?.())?.sampling?.sampled_share,f=d&&d<1?` · Based on a ${Math.round(d*100)}% sample of visitors.`:``,p=E(u,s),m=!l?.item&&!s?.crumbs?.length?C(u):void 0,h=a||p!==t?i`<div class="m3-page-trailing">${p}${a??t}</div>`:t;return i`<header class="m3-page-head">
    ${s?.crumbs?.length?T(s.crumbs,e):t}
    <div class="m3-page-title"><h1 class="m3-headline">${m?m.label:e}</h1>${h}</div>
    ${m?w(u):t}
    ${o??t}
    ${r?i`<p class="m3-supporting">${r}${f}</p>`:t}
  </header>`}function O(e,r,a){return i`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${e.data} .scope=${e.scope} tab=${r}></uxa-persona-filter>
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${e.data} period=${n()?.state().period||``} tab=${r}></uxa-period-filter>
      ${a??t}
    </div>
  </div>`}function k(e,r,a,o=!0){return i`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-scope-badge .scope=${e.scope}></uxa-scope-badge>
    <div class="m3-filter-controls">
      ${o?i`<uxa-period-filter .data=${e.data} period=${n()?.state().period||``} tab=${r}></uxa-period-filter>`:t}
      ${a??t}
    </div>
  </div>`}function A(e,t){return i`<div class="m3-filter-row" role="group" aria-label="Filters">
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${e.data} period=${n()?.state().period||``} tab=${t}></uxa-period-filter>
    </div></div>`}function j(e,t=!0){let n=e?.period;return n?t?`${n.label}, compared with ${n.previous.label}`:n.label:``}function M(e,t,r=`Print or save as PDF`,a={}){let o=`export-${t}`;return i`<span class="m3-anchor m3-no-print">
    <md-icon-button id=${o} aria-label="Download or print" aria-haspopup="menu" title="Download or print"
      @click=${e=>{let t=e.currentTarget.parentElement.querySelector(`md-menu`);t&&(t.open=!t.open)}}>${b(`download`)}</md-icon-button>
    <md-menu anchor=${o} positioning="popover" anchor-corner="end-end" menu-corner="start-end">
      <md-menu-item @click=${()=>{let r=n(),i=new URLSearchParams(r?.periodQuery?.()||``);e.scope&&e.scope!==`all`&&i.set(`persona`,e.scope),Object.entries(a).forEach(([e,t])=>{t&&t!==`all`&&i.set(e,t)}),(navigator.language||``).toLowerCase().startsWith(`de`)&&i.set(`sep`,`;`);let o=i.toString();location.assign(`/api/export/${t}.csv${o?`?${o}`:``}`)}}><span slot="start">${b(`table`)}</span><div slot="headline">Download as CSV</div>
        <div slot="supporting-text">The tables on this page, for this period</div></md-menu-item>
      <md-menu-item @click=${()=>setTimeout(()=>window.print(),50)}><span slot="start">${b(`printer`)}</span><div slot="headline">${r}</div>
        <div slot="supporting-text">This page as it looks, without the navigation</div></md-menu-item>
    </md-menu></span>`}function N(e,n,r){return i`<div class="m3-card-head"><span class="m3-icon-box">${b(e)}</span><h2>${n}</h2>${r??t}</div>`}function P(e,n=``){return i`<div class="m3-stats ${n}">${e.map(e=>{let n=i`<div class="m3-stat-label">${b(e.icon)}<span>${e.label}</span>${e.open?b(`arrow-right`,`sm m3-stat-go`):t}</div>
      <div class="m3-stat-value">${e.value}</div>${y(e.delta)}`;return e.open?i`<button class="m3-stat interactive" @click=${e.open} aria-label=${`${e.label}: ${e.value}. ${e.hint||`Show details`}`}>${n}</button>`:i`<div class="m3-stat">${n}</div>`})}</div>`}export{v as a,j as c,k as d,P as f,O as i,A as l,N as n,b as o,p,M as r,D as s,x as t,y as u};