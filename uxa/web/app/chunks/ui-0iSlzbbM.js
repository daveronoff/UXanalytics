import{B as e,L as t,N as n,P as r,k as i,n as a,r as o,t as s}from"../shell.js";var c=()=>matchMedia(`(prefers-reduced-motion: reduce)`).matches;function l(e,t,n){let r=document;if(!(e instanceof HTMLElement)||!r.startViewTransition||c()){t();return}let i=document.documentElement,a=()=>document.querySelector(n);e.style.viewTransitionName=`uxa-container`,i.dataset.vt=``,r.startViewTransition(async()=>{e.style.viewTransitionName=``,t(),await document.querySelector(`#app > *`)?.updateComplete;let n=a();n&&(n.style.viewTransitionName=`uxa-container`)}).finished.finally(()=>{delete i.dataset.vt;let e=a();e&&(e.style.viewTransitionName=``)})}var u=e`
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
`,d=class extends n{constructor(...e){super(...e),this.data=null,this.scope=`all`,this.tab=`overview`}static{this.properties={data:{attribute:!1},scope:{},tab:{}}}pick(e){s()?.navigate(this.tab,e,s()?.state().item)}render(){let e=s(),n=this.data;if(!e||!n)return r;let a=n.groups||[],o={1:`cookie-9`,2:`clover-4`,3:`triangle`,4:`pentagon`},c=String(this.scope||``).startsWith(`group:`),l=c?a.find(e=>`group:${e.id}`===this.scope):null,u=c?null:n.personas.find(e=>e.id===this.scope),d=n.dormant_personas||[],f=!c&&!u?d.find(e=>e.id===this.scope):null,p=l||(u?a.find(e=>e.id===u.group?.id||e.personas?.includes(u.id)):null),m=l?l.color:u?u.group?.color:null,h=n=>t`<md-menu-item ?selected=${n.id===this.scope} @click=${()=>this.pick(n.id)}>
        <span slot="start" class="av">${i(e.avatar(n,32))}</span>
        <div slot="headline">${n.alias}</div><div slot="supporting-text">${n.title}, ${Math.round(100*n.share)}%</div>
      </md-menu-item>`;return t`<span class="anchor">
      <button id="anchor" class="chip ${u||l||f?`selected`:``}" style=${m?`--gc: var(--g${m})`:``} aria-haspopup="menu"
          aria-label=${u?`Persona: ${u.alias}, ${u.title}. Change`:l?`Persona group: ${l.label}. Change`:f?`Dormant persona: ${f.alias}, ${f.title}. Change`:`Persona: all visitors. Choose a persona`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${u?t`<span class="av">${i(e.avatar(u,24))}</span>`:f?t`<span class="av">${i(e.avatar(f,24,{dormant:!0}))}</span>`:l?t`<span class="gav" style="--gc:var(--g${l.color});--gs:var(--md-shape-${o[l.color]||`circle`})">${i(ICON(l.icon))}</span>`:i(ICON(`users`))}
        <span class="label">${u?t`${u.alias}<span class="title">, ${u.title}</span>`:f?t`${f.alias}<span class="title"> (${f.status_label})</span>`:l?t`${l.label}<span class="title"> (group)</span>`:`Persona`}</span>
        ${u||l||f?r:i(ICON(`arrow-drop-down`))}
      </button>
      ${u||l||f?t`<button class="clear" style=${m?`--gc: var(--g${m})`:``} aria-label="Show all visitors" @click=${()=>this.pick(`all`)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${i(ICON(`close`))}</button>`:r}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope===`all`} @click=${()=>this.pick(`all`)}>
          <span slot="start" class="av">${i(ICON(`users`))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${a.length?a.map(e=>t`<md-divider role="separator" tabindex="-1"></md-divider>
            <md-menu-item ?selected=${this.scope===`group:${e.id}`} @click=${()=>this.pick(`group:${e.id}`)}>
              <span slot="start" class="gav" style="--gc:var(--g${e.color});--gs:var(--md-shape-${o[e.color]||`circle`})">${i(ICON(e.icon))}</span>
              <div slot="headline">${e.label} (group)</div>
              <div slot="supporting-text">${Math.round(100*e.share)}% of engaged visitors · ${e.personas.length} persona${e.personas.length===1?``:`s`}</div>
            </md-menu-item>
            ${e.personas.map(e=>n.personas.find(t=>t.id===e)).filter(Boolean).map(h)}`):n.personas.map(h)}
        ${d.length?t`<md-divider role="separator" tabindex="-1"></md-divider>
          <div class="group">${i(ICON(`history`))}<span>Dormant &amp; low-volume</span><span class="share">${d.length}</span></div>
          ${d.map(n=>t`<md-menu-item ?selected=${n.id===this.scope} @click=${()=>e.navigate(`personas`,n.id)}>
            <span slot="start" class="av">${i(e.avatar(n,32,{dormant:!0}))}</span>
            <div slot="headline">${n.alias}</div><div slot="supporting-text">${n.title} · ${n.status_label}</div>
          </md-menu-item>`)}`:r}
      </md-menu></span>
      ${a.length?t`<span class="scope-strip" role="group" aria-label="Persona group quick filter">
        ${a.map(e=>{let n=p?.id===e.id;return t`<button type="button" class="gpill" style="--gc:var(--g${e.color})" aria-pressed=${n?`true`:`false`}
            @click=${()=>this.pick(this.scope===`group:${e.id}`?`all`:`group:${e.id}`)}>
            <span class="dot" aria-hidden="true"></span><span>${e.label}</span><span class="pct">${Math.round(100*e.share)}%</span></button>`})}
        ${p&&p.personas.length>1?t`<span class="sub-sep" aria-hidden="true"></span>
          ${p.personas.map(e=>n.personas.find(t=>t.id===e)).filter(Boolean).map(e=>t`
            <button type="button" class="gpill" style="--gc:var(--g${p.color})" aria-pressed=${this.scope===e.id?`true`:`false`}
              @click=${()=>this.pick(this.scope===e.id?`group:${p.id}`:e.id)}>
              <span>${e.alias}</span><span class="pct">${Math.round(100*e.share)}%</span></button>`)}`:r}
      </span>`:r}`}static{this.styles=[a,u]}};customElements.define(`uxa-persona-filter`,d);var f=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`;function p(e,t=new Date){let n=[],r=e?new Date(`${e}T00:00:00`):null;for(let e=1;e<=4;e++){let i=new Date(t.getFullYear(),t.getMonth()-e,1),a=new Date(i.getFullYear(),i.getMonth()+1,0);if(r&&a<r)break;n.push({token:`month:${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,`0`)}`,label:i.toLocaleDateString(`en-GB`,{month:`long`,year:`numeric`})})}return n}var m=class extends n{constructor(...e){super(...e),this.data=null,this.period=``,this.tab=`overview`,this.error=``}static{this.properties={data:{attribute:!1},period:{},tab:{},error:{state:!0}}}pick(e){let t=s()?.state();s()?.navigate(this.tab,t?.scope,t?.item,e)}openCustom(){let e=this.renderRoot.querySelector(`md-dialog`),t=this.data?.period,[n,r]=this.renderRoot.querySelectorAll(`input[type=date]`);t&&n&&r&&(n.value=t.from,r.value=t.to),this.error=``,e&&(e.open=!0)}applyCustom(e){e.preventDefault();let[t,n]=this.renderRoot.querySelectorAll(`input[type=date]`);!t.value||!n.value?this.error=`Choose both dates.`:t.value>n.value?this.error=`The first day has to come before the last day.`:(this.renderRoot.querySelector(`md-dialog`).open=!1,this.pick(`${t.value}_${n.value}`))}render(){let e=this.data?.period;if(!e)return r;let n=!!this.period&&!/^(\d+d|month(:\d{4}-\d{2})?)$/.test(this.period),a=!!this.period&&this.period!==`30d`,o=[[`7d`,`Last 7 days`],[``,`Last 30 days`],[`90d`,`Last 90 days`],[`month`,`This month`]],s=(e,n)=>t`<md-menu-item ?selected=${(this.period||``)===e}
        @click=${()=>this.pick(e)}><div slot="headline">${n}</div></md-menu-item>`,c=f(new Date);return t`<span class="anchor">
      <button id="anchor" class="chip ${a?`selected`:``}" aria-haspopup="menu"
          aria-label=${`Period: ${e.name}, ${e.label}. Change`} title=${`${e.label}, compared with ${e.previous.label}`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${i(ICON(`calendar`))}<span class="label">${e.name}</span>
        ${a?r:i(ICON(`arrow-drop-down`))}
      </button>
      ${a?t`<button class="clear" aria-label="Back to the last 30 days" @click=${()=>this.pick(``)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${i(ICON(`close`))}</button>`:r}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        ${o.map(([e,t])=>s(e,t))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${p(e.data_from).map(e=>s(e.token,e.label))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        <md-menu-item ?selected=${n} @click=${()=>this.openCustom()}><div slot="headline">Custom range…</div></md-menu-item>
      </md-menu>
      <md-dialog aria-label="Choose a period">
        <div slot="headline">Choose a period</div>
        <form slot="content" id="custom" method="dialog" @submit=${e=>this.applyCustom(e)}>
          <p>Numbers cover these days. Changes compare them with the same number of days right before.</p>
          <div class="dates">
            <label>First day<input type="date" min=${e.data_from||``} max=${c} required></label>
            <label>Last day<input type="date" min=${e.data_from||``} max=${c} required></label>
          </div>
          ${this.error?t`<p class="error" role="alert">${this.error}</p>`:r}
          ${e.data_from?t`<p class="note">Data is stored from ${e.data_from}.</p>`:r}
        </form>
        <div slot="actions">
          <md-text-button form="custom" value="cancel" @click=${e=>{e.preventDefault(),this.renderRoot.querySelector(`md-dialog`).open=!1}}>Cancel</md-text-button>
          <md-text-button form="custom" type="submit">Apply</md-text-button>
        </div>
      </md-dialog></span>`}static{this.styles=[a,u,e`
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
  `]}};customElements.define(`uxa-period-filter`,m);var h=()=>s().h,g=e=>e?i(e):r,_=(e,t=``,n=!1)=>i(ICON(e,t,n)),v=class extends n{constructor(...e){super(...e),this.data=null,this.scope=`all`,this.item=``}static{this.properties={data:{attribute:!1},scope:{},item:{}}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.classList.add(`m3-view`)}go(e,t,n,r=``){l(n,()=>{s()?.navigate(e,t,r),window.scrollTo(0,0)},`.m3-detail .m3-hero`)}},y=new Set([`overview`,`pains`,`pages`,`connectors`]);function b(e,n,i,a){let c=s(),l=c?.state?.(),u=l?.tab||``,d=c?.data?.(),f=!!d?.available?.organizations,p=l?.item?void 0:o(u,f),m=p&&p.items.length>1&&p.items.some(e=>e.id===u)&&p?t`<nav class="m3-head-switcher" aria-label=${`${p.label} views`}>${p.items.map(n=>n.id===u?t`<h1 class="m3-headline m3-head-active">${e}</h1>`:t`<a href=${n.id===`overview`?`/`:`/${n.id}`} class="m3-head-sibling"
            @click=${e=>{e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0||(e.preventDefault(),c?.navigate(n.id,c.state().scope,``),window.scrollTo(0,0))}}>${n.label}</a>`)}</nav>`:t`<h1 class="m3-headline">${e}</h1>`,g=d?.sampling?.sampled_share,v=g&&g<1?` · Based on a ${Math.round(g*100)}% sample of visitors.`:``,b=d?.available?.unlinked_mouseflow_mode===`overlay`&&y.has(u);return t`<header class="m3-page-head">
    <div class="m3-page-title">${m}${i?t`<div class="m3-page-trailing">${i}</div>`:r}</div>
    ${a??r}
    ${n?t`<p class="m3-supporting">${n}${v}</p>`:r}
  </header>${b?t`<section class="m3-card m3-banner" data-uxa-notice="mf-overlay">
    ${_(`info`)}<p><strong>Mouseflow page-level overlay active</strong> (${h().num(d.available.unlinked_mouseflow_sessions||0)} recordings). Click friction (rage clicks, dead clicks, form errors) is shown per page without mixing into GA4 visitor counts or conversion rates. Optional: link via <code>ga_client_id</code> for per-persona friction and conversion-loss estimates.</p>
    ${u!==`connectors`&&c?.can?.(`admin`)?t`<md-text-button data-tab-link="connectors" data-anchor="conn-mouseflow">Linking details</md-text-button>`:r}
  </section>`:r}`}function x(e,n,i){return t`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${e.data} .scope=${e.scope} tab=${n}></uxa-persona-filter>
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${e.data} period=${s()?.state().period||``} tab=${n}></uxa-period-filter>
      ${i??r}
    </div>
  </div>`}function S(e,n){return t`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-period-filter .data=${e.data} period=${s()?.state().period||``} tab=${n}></uxa-period-filter></div>`}function C(e,t=!0){let n=e?.period;return n?t?`${n.label}, compared with ${n.previous.label}`:n.label:``}function w(e,n,r=`Print or save as PDF`){let i=`export-${n}`;return t`<span class="m3-anchor m3-no-print">
    <md-icon-button id=${i} aria-label="Download or print" aria-haspopup="menu" title="Download or print"
      @click=${e=>{let t=e.currentTarget.parentElement.querySelector(`md-menu`);t&&(t.open=!t.open)}}>${_(`download`)}</md-icon-button>
    <md-menu anchor=${i} positioning="popover" anchor-corner="end-end" menu-corner="start-end">
      <md-menu-item @click=${()=>{let t=s(),r=new URLSearchParams(t?.periodQuery?.()||``);e.scope&&e.scope!==`all`&&r.set(`persona`,e.scope),(navigator.language||``).toLowerCase().startsWith(`de`)&&r.set(`sep`,`;`);let i=r.toString();location.assign(`/api/export/${n}.csv${i?`?${i}`:``}`)}}><span slot="start">${_(`table`)}</span><div slot="headline">Download as CSV</div>
        <div slot="supporting-text">The tables on this page, for this period</div></md-menu-item>
      <md-menu-item @click=${()=>setTimeout(()=>window.print(),50)}><span slot="start">${_(`printer`)}</span><div slot="headline">${r}</div>
        <div slot="supporting-text">This page as it looks, without the navigation</div></md-menu-item>
    </md-menu></span>`}function T(e,n,i){return t`<div class="m3-card-head"><span class="m3-icon-box">${_(e)}</span><h2>${n}</h2>${i??r}</div>`}function E(e,n=``){return t`<div class="m3-stats ${n}">${e.map(e=>{let n=t`<div class="m3-stat-label">${_(e.icon)}<span>${e.label}</span>${e.open?_(`arrow-right`,`sm m3-stat-go`):r}</div>
      <div class="m3-stat-value">${e.value}</div>${g(e.delta)}`;return e.open?t`<button class="m3-stat interactive" @click=${e.open} aria-label=${`${e.label}: ${e.value}. ${e.hint||`Show details`}`}>${n}</button>`:t`<div class="m3-stat">${n}</div>`})}</div>`}export{h as a,C as c,E as d,u as f,x as i,S as l,T as n,_ as o,w as r,b as s,v as t,g as u};