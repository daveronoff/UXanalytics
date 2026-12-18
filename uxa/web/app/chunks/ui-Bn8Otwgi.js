import{B as e,I as t,L as n,M as r,U as i,a,i as o,n as s,o as c,r as l,t as u}from"../shell.js";var d=()=>matchMedia(`(prefers-reduced-motion: reduce)`).matches;function f(e,t,n){let r=document;if(!(e instanceof HTMLElement)||!r.startViewTransition||d()){t();return}let i=document.documentElement,a=()=>document.querySelector(n);e.style.viewTransitionName=`uxa-container`,i.dataset.vt=``,r.startViewTransition(async()=>{e.style.viewTransitionName=``,t(),await document.querySelector(`#app > *`)?.updateComplete;let n=a();n&&(n.style.viewTransitionName=`uxa-container`)}).finished.finally(()=>{delete i.dataset.vt;let e=a();e&&(e.style.viewTransitionName=``)})}var p=i`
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
`,m=class extends t{constructor(...e){super(...e),this.data=null,this.scope=`all`,this.tab=`overview`}static{this.properties={data:{attribute:!1},scope:{},tab:{}}}pick(e){u()?.navigate(this.tab,e,u()?.state().item)}render(){let t=u(),i=this.data;if(!t||!i)return n;let a=i.groups||[],o={1:`cookie-9`,2:`clover-4`,3:`triangle`,4:`pentagon`},s=String(this.scope||``).startsWith(`group:`),c=s?a.find(e=>`group:${e.id}`===this.scope):null,l=s?null:i.personas.find(e=>e.id===this.scope),d=i.dormant_personas||[],f=!s&&!l?d.find(e=>e.id===this.scope):null,p=c||(l?a.find(e=>e.id===l.group?.id||e.personas?.includes(l.id)):null),m=c?c.color:l?l.group?.color:null,h=n=>e`<md-menu-item ?selected=${n.id===this.scope} @click=${()=>this.pick(n.id)}>
        <span slot="start" class="av">${r(t.avatar(n,32))}</span>
        <div slot="headline">${n.alias}</div><div slot="supporting-text">${n.title}, ${Math.round(100*n.share)}%</div>
      </md-menu-item>`;return e`<span class="anchor">
      <button id="anchor" class="chip ${l||c||f?`selected`:``}" style=${m?`--gc: var(--g${m})`:``} aria-haspopup="menu"
          aria-label=${l?`Persona: ${l.alias}, ${l.title}. Change`:c?`Persona group: ${c.label}. Change`:f?`Dormant persona: ${f.alias}, ${f.title}. Change`:`Persona: all visitors. Choose a persona`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${l?e`<span class="av">${r(t.avatar(l,24))}</span>`:f?e`<span class="av">${r(t.avatar(f,24,{dormant:!0}))}</span>`:c?e`<span class="gav" style="--gc:var(--g${c.color});--gs:var(--md-shape-${o[c.color]||`circle`})">${r(ICON(c.icon))}</span>`:r(ICON(`users`))}
        <span class="label">${l?e`${l.alias}<span class="title">, ${l.title}</span>`:f?e`${f.alias}<span class="title"> (${f.status_label})</span>`:c?e`${c.label}<span class="title"> (group)</span>`:`Persona`}</span>
        ${l||c||f?n:r(ICON(`arrow-drop-down`))}
      </button>
      ${l||c||f?e`<button class="clear" style=${m?`--gc: var(--g${m})`:``} aria-label="Show all visitors" @click=${()=>this.pick(`all`)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${r(ICON(`close`))}</button>`:n}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope===`all`} @click=${()=>this.pick(`all`)}>
          <span slot="start" class="av">${r(ICON(`users`))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${a.length?a.map(t=>e`<md-divider role="separator" tabindex="-1"></md-divider>
            <md-menu-item ?selected=${this.scope===`group:${t.id}`} @click=${()=>this.pick(`group:${t.id}`)}>
              <span slot="start" class="gav" style="--gc:var(--g${t.color});--gs:var(--md-shape-${o[t.color]||`circle`})">${r(ICON(t.icon))}</span>
              <div slot="headline">${t.label} (group)</div>
              <div slot="supporting-text">${Math.round(100*t.share)}% of engaged visitors · ${t.personas.length} persona${t.personas.length===1?``:`s`}</div>
            </md-menu-item>
            ${t.personas.map(e=>i.personas.find(t=>t.id===e)).filter(Boolean).map(h)}`):i.personas.map(h)}
        ${d.length?e`<md-divider role="separator" tabindex="-1"></md-divider>
          <div class="group">${r(ICON(`history`))}<span>Dormant &amp; low-volume</span><span class="share">${d.length}</span></div>
          ${d.map(n=>e`<md-menu-item ?selected=${n.id===this.scope} @click=${()=>t.navigate(`personas`,n.id)}>
            <span slot="start" class="av">${r(t.avatar(n,32,{dormant:!0}))}</span>
            <div slot="headline">${n.alias}</div><div slot="supporting-text">${n.title} · ${n.status_label}</div>
          </md-menu-item>`)}`:n}
      </md-menu></span>
      ${a.length?e`<span class="scope-strip" role="group" aria-label="Persona group quick filter">
        ${a.map(t=>{let n=p?.id===t.id;return e`<button type="button" class="gpill" style="--gc:var(--g${t.color})" aria-pressed=${n?`true`:`false`}
            @click=${()=>this.pick(this.scope===`group:${t.id}`?`all`:`group:${t.id}`)}>
            <span class="dot" aria-hidden="true"></span><span>${t.label}</span><span class="pct">${Math.round(100*t.share)}%</span></button>`})}
        ${p&&p.personas.length>1?e`<span class="sub-sep" aria-hidden="true"></span>
          ${p.personas.map(e=>i.personas.find(t=>t.id===e)).filter(Boolean).map(t=>e`
            <button type="button" class="gpill" style="--gc:var(--g${p.color})" aria-pressed=${this.scope===t.id?`true`:`false`}
              @click=${()=>this.pick(this.scope===t.id?`group:${p.id}`:t.id)}>
              <span>${t.alias}</span><span class="pct">${Math.round(100*t.share)}%</span></button>`)}`:n}
      </span>`:n}`}static{this.styles=[s,p]}};customElements.define(`uxa-persona-filter`,m);var h=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`;function g(e,t=new Date){let n=[],r=e?new Date(`${e}T00:00:00`):null;for(let e=1;e<=4;e++){let i=new Date(t.getFullYear(),t.getMonth()-e,1),a=new Date(i.getFullYear(),i.getMonth()+1,0);if(r&&a<r)break;n.push({token:`month:${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,`0`)}`,label:i.toLocaleDateString(`en-GB`,{month:`long`,year:`numeric`})})}return n}var _=class extends t{constructor(...e){super(...e),this.data=null,this.period=``,this.tab=`overview`,this.error=``}static{this.properties={data:{attribute:!1},period:{},tab:{},error:{state:!0}}}pick(e){let t=u()?.state();u()?.navigate(this.tab,t?.scope,t?.item,e)}openCustom(){let e=this.renderRoot.querySelector(`md-dialog`),t=this.data?.period,[n,r]=this.renderRoot.querySelectorAll(`input[type=date]`);t&&n&&r&&(n.value=t.from,r.value=t.to),this.error=``,e&&(e.open=!0)}applyCustom(e){e.preventDefault();let[t,n]=this.renderRoot.querySelectorAll(`input[type=date]`);!t.value||!n.value?this.error=`Choose both dates.`:t.value>n.value?this.error=`The first day has to come before the last day.`:(this.renderRoot.querySelector(`md-dialog`).open=!1,this.pick(`${t.value}_${n.value}`))}render(){let t=this.data?.period;if(!t)return n;let i=!!this.period&&!/^(\d+d|month(:\d{4}-\d{2})?)$/.test(this.period),a=!!this.period&&this.period!==`30d`,o=[[`7d`,`Last 7 days`],[``,`Last 30 days`],[`90d`,`Last 90 days`],[`month`,`This month`]],s=(t,n)=>e`<md-menu-item ?selected=${(this.period||``)===t}
        @click=${()=>this.pick(t)}><div slot="headline">${n}</div></md-menu-item>`,c=h(new Date);return e`<span class="anchor">
      <button id="anchor" class="chip ${a?`selected`:``}" aria-haspopup="menu"
          aria-label=${`Period: ${t.name}, ${t.label}. Change`} title=${`${t.label}, compared with ${t.previous.label}`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${r(ICON(`calendar`))}<span class="label">${t.name}</span>
        ${a?n:r(ICON(`arrow-drop-down`))}
      </button>
      ${a?e`<button class="clear" aria-label="Back to the last 30 days" @click=${()=>this.pick(``)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${r(ICON(`close`))}</button>`:n}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        ${o.map(([e,t])=>s(e,t))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${g(t.data_from).map(e=>s(e.token,e.label))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        <md-menu-item ?selected=${i} @click=${()=>this.openCustom()}><div slot="headline">Custom range…</div></md-menu-item>
      </md-menu>
      <md-dialog aria-label="Choose a period">
        <div slot="headline">Choose a period</div>
        <form slot="content" id="custom" method="dialog" @submit=${e=>this.applyCustom(e)}>
          <p>Numbers cover these days. Changes compare them with the same number of days right before.</p>
          <div class="dates">
            <label>First day<input type="date" min=${t.data_from||``} max=${c} required></label>
            <label>Last day<input type="date" min=${t.data_from||``} max=${c} required></label>
          </div>
          ${this.error?e`<p class="error" role="alert">${this.error}</p>`:n}
          ${t.data_from?e`<p class="note">Data is stored from ${t.data_from}.</p>`:n}
        </form>
        <div slot="actions">
          <md-text-button form="custom" value="cancel" @click=${e=>{e.preventDefault(),this.renderRoot.querySelector(`md-dialog`).open=!1}}>Cancel</md-text-button>
          <md-text-button form="custom" type="submit">Apply</md-text-button>
        </div>
      </md-dialog></span>`}static{this.styles=[s,p,i`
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
  `]}};customElements.define(`uxa-period-filter`,_);var v=()=>u().h,y=e=>e?r(e):n,b=(e,t=``,n=!1)=>r(ICON(e,t,n)),x=class extends t{constructor(...e){super(...e),this.data=null,this.scope=`all`,this.item=``}static{this.properties={data:{attribute:!1},scope:{},item:{}}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.classList.add(`m3-view`)}go(e,t,n,r=``){f(n,()=>{u()?.navigate(e,t,r),window.scrollTo(0,0)},`.m3-detail .m3-hero`)}};function S(e,t=``,n=!0){return r=>{if(r.metaKey||r.ctrlKey||r.shiftKey||r.button!==0)return;r.preventDefault();let i=u();i?.navigate(e,n?i.state().scope:`all`,t),window.scrollTo(0,0)}}function C(e){let t=u()?.data?.(),n=c(e,!!t?.available?.organizations);return n?.tabs&&n.tabs.length>1&&n.tabs.some(t=>t.id===e)?n:void 0}function w(t){let r=C(t);return r?.tabs?e`<nav class="m3-subtabs m3-no-print" aria-label=${`${r.label} views`}>${r.tabs.map(r=>e`<a
      href=${l(r.id)} class="m3-subtab" aria-current=${r.id===t?`page`:n} @click=${S(r.id)}>
      ${b(r.icon,`sm`,r.id===t)}<span>${r.label}</span></a>`)}</nav>`:n}function T(t,n){return e`<nav class="m3-breadcrumb m3-no-print" aria-label="Breadcrumb"><ol>
    ${t.map(t=>e`<li><a href=${l(t.tab,t.item)} @click=${S(t.tab,t.item||``)}>${t.label}</a><span class="m3-crumb-sep" aria-hidden="true">›</span></li>`)}
    <li aria-current="page">${n}</li></ol></nav>`}function E(t,r){let i=u();if(o.has(t)||!i?.can?.(`editor`))return n;let s=r?.studio===void 0?a[t]:r.studio;if(!s)return n;let c=s.label||`Edit in Studio`;return e`<a class="m3-studio-link m3-no-print" href=${l(s.tab,s.item)} @click=${S(s.tab,s.item||``,!1)}
    title=${`${c} (Studio & Admin)`}>${b(`pencil`,`sm`)}<span>${c}</span>${b(`open-in-new`,`sm`)}</a>`}function D(t,r,i,a,o){let s=u(),c=s?.state?.(),l=c?.tab||``,d=(s?.data?.())?.sampling?.sampled_share,f=d&&d<1?` · Based on a ${Math.round(d*100)}% sample of visitors.`:``,p=E(l,o),m=!c?.item&&!o?.crumbs?.length?C(l):void 0,h=i||p!==n?e`<div class="m3-page-trailing">${p}${i??n}</div>`:n;return e`<header class="m3-page-head">
    ${o?.crumbs?.length?T(o.crumbs,t):n}
    <div class="m3-page-title"><h1 class="m3-headline">${m?m.label:t}</h1>${h}</div>
    ${m?w(l):n}
    ${a??n}
    ${r?e`<p class="m3-supporting">${r}${f}</p>`:n}
  </header>`}function O(t,r,i){return e`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${t.data} .scope=${t.scope} tab=${r}></uxa-persona-filter>
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${t.data} period=${u()?.state().period||``} tab=${r}></uxa-period-filter>
      ${i??n}
    </div>
  </div>`}function k(t,r,i,a=!0){return e`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-scope-badge .scope=${t.scope}></uxa-scope-badge>
    <div class="m3-filter-controls">
      ${a?e`<uxa-period-filter .data=${t.data} period=${u()?.state().period||``} tab=${r}></uxa-period-filter>`:n}
      ${i??n}
    </div>
  </div>`}function A(t,n){return e`<div class="m3-filter-row" role="group" aria-label="Filters">
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${t.data} period=${u()?.state().period||``} tab=${n}></uxa-period-filter>
    </div></div>`}function j(e,t=!0){let n=e?.period;return n?t?`${n.label}, compared with ${n.previous.label}`:n.label:``}function M(t,n,r=`Print or save as PDF`){let i=`export-${n}`;return e`<span class="m3-anchor m3-no-print">
    <md-icon-button id=${i} aria-label="Download or print" aria-haspopup="menu" title="Download or print"
      @click=${e=>{let t=e.currentTarget.parentElement.querySelector(`md-menu`);t&&(t.open=!t.open)}}>${b(`download`)}</md-icon-button>
    <md-menu anchor=${i} positioning="popover" anchor-corner="end-end" menu-corner="start-end">
      <md-menu-item @click=${()=>{let e=u(),r=new URLSearchParams(e?.periodQuery?.()||``);t.scope&&t.scope!==`all`&&r.set(`persona`,t.scope),(navigator.language||``).toLowerCase().startsWith(`de`)&&r.set(`sep`,`;`);let i=r.toString();location.assign(`/api/export/${n}.csv${i?`?${i}`:``}`)}}><span slot="start">${b(`table`)}</span><div slot="headline">Download as CSV</div>
        <div slot="supporting-text">The tables on this page, for this period</div></md-menu-item>
      <md-menu-item @click=${()=>setTimeout(()=>window.print(),50)}><span slot="start">${b(`printer`)}</span><div slot="headline">${r}</div>
        <div slot="supporting-text">This page as it looks, without the navigation</div></md-menu-item>
    </md-menu></span>`}function N(t,r,i){return e`<div class="m3-card-head"><span class="m3-icon-box">${b(t)}</span><h2>${r}</h2>${i??n}</div>`}function P(t,r=``){return e`<div class="m3-stats ${r}">${t.map(t=>{let r=e`<div class="m3-stat-label">${b(t.icon)}<span>${t.label}</span>${t.open?b(`arrow-right`,`sm m3-stat-go`):n}</div>
      <div class="m3-stat-value">${t.value}</div>${y(t.delta)}`;return t.open?e`<button class="m3-stat interactive" @click=${t.open} aria-label=${`${t.label}: ${t.value}. ${t.hint||`Show details`}`}>${r}</button>`:e`<div class="m3-stat">${r}</div>`})}</div>`}export{v as a,j as c,k as d,P as f,O as i,A as l,N as n,b as o,p,M as r,D as s,x as t,y as u};