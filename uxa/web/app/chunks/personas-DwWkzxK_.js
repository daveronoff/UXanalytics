import{$ as e,B as t,F as n,G as r,I as i,K as a,L as o,M as s,N as c,P as l,Q as u,R as d,Y as f,c as p,d as m,i as h,l as g,o as _,p as v,r as y,s as b,t as x,u as S,z as C}from"../shell.js";import{t as w}from"./focusable-BHMBKo84.js";import"./filled-button-Cg-H41UI.js";import"./filled-tonal-button-NpZGacFu.js";import"./outlined-button-DGFzx0QY.js";import{n as T,t as E}from"./persona-share-dialog-Dc9q7A70.js";import{a as D,i as O,n as k,r as A,t as j}from"./sedcard-manager-CLWxMXMG.js";var M=Symbol(`animateIndicator`),N=w(r),P=class extends N{get selected(){return this.active}set selected(e){this.active=e}constructor(){super(),this.isTab=!0,this.active=!1,this.hasIcon=!1,this.iconOnly=!1,this.fullWidthIndicator=!1,this.internals=this.attachInternals(),this.internals.role=`tab`,this.addEventListener(`keydown`,this.handleKeydown.bind(this))}render(){let e=f`<div class="indicator"></div>`;return f`<div
      class="button"
      role="presentation"
      @click=${this.handleContentClick}>
      <md-focus-ring part="focus-ring" inward .control=${this}></md-focus-ring>
      <md-elevation part="elevation"></md-elevation>
      <md-ripple .control=${this}></md-ripple>
      <div
        class="content ${c(this.getContentClasses())}"
        role="presentation">
        <slot name="icon" @slotchange=${this.handleIconSlotChange}></slot>
        <slot @slotchange=${this.handleSlotChange}></slot>
        ${this.fullWidthIndicator?a:e}
      </div>
      ${this.fullWidthIndicator?e:a}
    </div>`}getContentClasses(){return{"has-icon":this.hasIcon,"has-label":!this.iconOnly}}updated(){this.internals.ariaSelected=String(this.active)}async handleKeydown(e){await 0,e.defaultPrevented||(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this.click())}handleContentClick(e){e.stopPropagation(),this.click()}[M](e){if(!this.indicator)return;this.indicator.getAnimations().forEach(e=>{e.cancel()});let t=this.getKeyframes(e);t!==null&&this.indicator.animate(t,{duration:250,easing:s.EMPHASIZED})}getKeyframes(e){let t=F();if(!this.active)return t?[{opacity:1},{transform:`none`}]:null;let n={},r=e.indicator?.getBoundingClientRect()??{},i=r.left,a=r.width,o=this.indicator.getBoundingClientRect(),s=o.left,c=a/o.width;return!t&&i!==void 0&&s!==void 0&&!isNaN(c)?n.transform=`translateX(${(i-s).toFixed(4)}px) scaleX(${c.toFixed(4)})`:n.opacity=0,[n,{transform:`none`}]}handleSlotChange(){this.iconOnly=!1;for(let e of this.assignedDefaultNodes){let t=e.nodeType===Node.TEXT_NODE&&!!e.wholeText.match(/\S/);if(e.nodeType===Node.ELEMENT_NODE||t)return}this.iconOnly=!0}handleIconSlotChange(){this.hasIcon=this.assignedIcons.length>0}};t([d({type:Boolean,reflect:!0,attribute:`md-tab`})],P.prototype,`isTab`,void 0),t([d({type:Boolean,reflect:!0})],P.prototype,`active`,void 0),t([d({type:Boolean})],P.prototype,`selected`,null),t([d({type:Boolean,attribute:`has-icon`})],P.prototype,`hasIcon`,void 0),t([d({type:Boolean,attribute:`icon-only`})],P.prototype,`iconOnly`,void 0),t([i(`.indicator`)],P.prototype,`indicator`,void 0),t([o()],P.prototype,`fullWidthIndicator`,void 0),t([l({flatten:!0})],P.prototype,`assignedDefaultNodes`,void 0),t([n({slot:`icon`,flatten:!0})],P.prototype,`assignedIcons`,void 0);function F(){return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var I=class extends r{get activeTab(){return this.tabs.find(e=>e.active)??null}set activeTab(e){e&&this.activateTab(e)}get activeTabIndex(){return this.tabs.findIndex(e=>e.active)}set activeTabIndex(e){let t=()=>{let t=this.tabs[e];t&&this.activateTab(t)};this.slotElement?t():this.updateComplete.then(t)}get focusedTab(){return this.tabs.find(e=>e.matches(`:focus-within`))}constructor(){super(),this.autoActivate=!1,this.internals=this.attachInternals(),this.internals.role=`tablist`,this.addEventListener(`keydown`,this.handleKeydown.bind(this)),this.addEventListener(`keyup`,this.handleKeyup.bind(this)),this.addEventListener(`focusout`,this.handleFocusout.bind(this))}async scrollToTab(e){await this.updateComplete;let{tabs:t}=this;if(e??=this.activeTab,!e||!t.includes(e)||!this.tabsScrollerElement)return;for(let e of this.tabs)await e.updateComplete;let n=e.offsetLeft,r=e.offsetWidth,i=this.scrollLeft,a=this.offsetWidth,o=n-48,s=n+r-a+48,c=Math.min(o,Math.max(s,i)),l=this.focusedTab?`auto`:`instant`;this.tabsScrollerElement.scrollTo({behavior:l,top:0,left:c})}render(){return f`
      <div class="tabs">
        <slot
          @slotchange=${this.handleSlotChange}
          @click=${this.handleTabClick}></slot>
      </div>
      <md-divider part="divider"></md-divider>
    `}async handleTabClick(e){let t=e.target;await 0,e.defaultPrevented||!L(t)||t.active||this.activateTab(t)}activateTab(e){let{tabs:t}=this,n=this.activeTab;if(t.includes(e)&&n!==e){for(let n of t)n.active=n===e;if(n){if(!this.dispatchEvent(new Event(`change`,{bubbles:!0,cancelable:!0}))){for(let e of t)e.active=e===n;return}e[M](n)}this.updateFocusableTab(e),this.scrollToTab(e)}}updateFocusableTab(e){for(let t of this.tabs)t.tabIndex=t===e?0:-1}async handleKeydown(e){await 0;let t=e.key===`ArrowLeft`,n=e.key===`ArrowRight`,r=e.key===`Home`,i=e.key===`End`;if(e.defaultPrevented||!t&&!n&&!r&&!i)return;let{tabs:a}=this;if(a.length<2)return;e.preventDefault();let o;if(r||i)o=r?0:a.length-1;else{let e=getComputedStyle(this).direction===`rtl`?t:n,{focusedTab:r}=this;if(!r)o=e?0:a.length-1;else{let t=this.tabs.indexOf(r);o=e?t+1:t-1,o>=a.length?o=0:o<0&&(o=a.length-1)}}let s=a[o];s.focus(),this.autoActivate?this.activateTab(s):this.updateFocusableTab(s)}handleKeyup(){this.scrollToTab(this.focusedTab??this.activeTab)}handleFocusout(){if(this.matches(`:focus-within`))return;let{activeTab:e}=this;e&&this.updateFocusableTab(e)}handleSlotChange(){let e=this.tabs[0];!this.activeTab&&e&&this.activateTab(e),this.scrollToTab(this.activeTab)}};t([n({flatten:!0,selector:`[md-tab]`})],I.prototype,`tabs`,void 0),t([d({type:Number,attribute:`active-tab-index`})],I.prototype,`activeTabIndex`,null),t([d({type:Boolean,attribute:`auto-activate`})],I.prototype,`autoActivate`,void 0),t([i(`.tabs`)],I.prototype,`tabsScrollerElement`,void 0),t([i(`slot`)],I.prototype,`slotElement`,void 0);function L(e){return e instanceof HTMLElement&&e.hasAttribute(`md-tab`)}var R=u`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;R.styleSheet;var z=class extends I{};z.styles=[R],z=t([C(`md-tabs`)],z);var B=class extends P{constructor(){super(...arguments),this.fullWidthIndicator=!0}},V=u`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;V.styleSheet;var H=u`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;H.styleSheet;var U=class extends B{};U.styles=[H,V],U=t([C(`md-secondary-tab`)],U);var W=[`Profile`,`Jobs and pains`,`Journey`,`Evidence`],G=class extends x{constructor(...e){super(...e),this.tab=0,this.sortBy=`share`}static{this.properties={...x.properties,tab:{state:!0},sortBy:{state:!0}}}sortedGroups(e){let t=[...e.groups||[]];return this.sortBy===`conv`?t.sort((e,t)=>(t.metrics?.conversion_rate||0)-(e.metrics?.conversion_rate||0)):this.sortBy===`friction`?t.sort((e,t)=>(t.metrics?.friction_per_session||0)-(e.metrics?.friction_per_session||0)):t.sort((e,t)=>(t.share||0)-(e.share||0))}list(e){let t=_(),n=window.uxa,r=e.dormant_personas||[];return f`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${this.sortedGroups(e).map(r=>{let i=`group:${r.id}`,o=this.scope===i;return f`<section class="m3-pgroup" aria-labelledby=${`pg-${r.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${r.id}`} style="--gc:${t.gc(r)};--gshape:var(--md-shape-${t.gshape(r)})">
          <button type="button" class="m3-pgroup-btn ${o?`selected`:``}" aria-current=${o?`true`:`false`}
            @click=${e=>{this.tab=0,this.go(`personas`,o?`all`:i,o?null:e.currentTarget)}}>
            <span class="m3-swatch sm">${b(r.icon)}</span><span class="m3-pgroup-name">${r.label}</span>
            <span class="m3-pgroup-share">${t.pct(r.share)} of engaged visitors</span></button></h2>
        <ul class="m3-list m3-pgroup-list">${r.personas.map(r=>{let i=e.personas.find(e=>e.id===r),o=r===this.scope;return f`<li><button class="m3-list-item interactive ${o?`selected`:``}" aria-current=${o?`true`:`false`}
              style="--gc:${t.gc(i.group)}" @click=${e=>{this.tab=0,this.go(`personas`,o?`all`:i.id,o?null:e.currentTarget)}}>
            <span class="m3-lead">${m(n.avatar(i,40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}
              ${i.continuity&&i.continuity.emerging?f`<span class="m3-badge-new">New</span>`:a}</span>
              <span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`})}</ul></section>`})}
      ${r.length?f`<details class="m3-dormant-drawer" ?open=${!!e._dormant}>
        <summary class="m3-dormant-head">
          ${b(`history`,`sm`)}<span>Dormant &amp; low-volume</span>
          <span class="m3-count">${r.length}</span>
          ${b(`chevron-down`,`sm m3-dormant-chev`)}
        </summary>
        <ul class="m3-list m3-dormant-list">${r.map(e=>{let r=e.id===this.scope;return f`<li><button type="button" class="m3-list-item interactive m3-dormant-item ${r?`selected`:``}" aria-current=${r?`true`:`false`}
              @click=${t=>{this.tab=0,this.go(`personas`,r?`all`:e.id,r?null:t.currentTarget)}}>
            <span class="m3-lead">${m(n.avatar(e,36,{dormant:!0}))}</span>
            <span class="m3-list-text">
              <span class="m3-list-headline">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
              <span class="m3-list-supporting">${e.title}</span>
            </span>
            <span class="m3-trailing">${e.last_share==null?`–`:t.pct(e.last_share)}</span>
          </button></li>`})}</ul>
      </details>`:a}
    </nav>`}groupDetail(e,t){let n=_(),r=window.uxa,i=n.gc(t),o=t.personas.map(t=>e.personas.find(e=>e.id===t)).filter(Boolean);return f`<article class="m3-detail" aria-label=${`Persona group ${t.label}`} style="--gc:${i};--gshape:var(--md-shape-${n.gshape(t)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${b(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        <span class="m3-swatch lg">${b(t.icon)}</span>
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.label}</h2>
          <p class="m3-supporting">${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors · ${o.length} persona${o.length===1?``:`s`}</p>
          <p class="m3-body-large">Aggregated behaviour for all personas in ${t.label}. Choose any persona below to inspect their individual journeys, jobs and pains.</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`)}>Group journey map</md-filled-button>
            <md-filled-tonal-button @click=${()=>E({id:`group:${t.id}`,alias:t.label},T(e))}>
              <span slot="icon">${b(`share-2`,``,!1)}</span>Share brief
            </md-filled-tonal-button>
            <md-text-button @click=${()=>this.go(`jobs`)}>Jobs to be done</md-text-button>
            <md-text-button @click=${()=>this.go(`pains`)}>Pains and needs</md-text-button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${t.metrics?v([{icon:`target`,label:`Converts`,value:n.pct(t.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:n.pct(t.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction per visit`,value:(t.metrics.friction_per_session??0).toFixed(2)},{icon:`layers`,label:`Pages per visit`,value:(t.metrics.pages_per_session??0).toFixed(1)}],`compact`):a}
      <section class="m3-card">${y(`users`,`Personas in ${t.label}`)}
        <ul class="m3-list divided">${o.map(e=>f`<li class="m3-list-item">
          <span class="m3-lead">${m(r.avatar(e,44))}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.alias}, ${e.title}</div>
            <div class="m3-list-supporting">${n.num(e.visitors)} visitors (${n.pct(e.share)}) · Converts ${n.pct(e.metrics.conversion_rate)} · Task success ${n.pct(e.metrics.task_success_rate)}</div>
            <div class="m3-actions" style="margin-top:8px">
              <md-text-button @click=${()=>this.go(`personas`,e.id)}>Open profile</md-text-button>
              <md-text-button @click=${()=>this.go(`journeys`,e.id)}>Journey</md-text-button>
              <md-text-button @click=${()=>this.go(`jobs`,e.id)}>Jobs</md-text-button>
              <md-text-button @click=${()=>this.go(`pains`,e.id)}>Pains</md-text-button>
            </div>
          </div>
          <span class="m3-trailing">${n.pct(e.share)}</span>
        </li>`)}</ul>
      </section>
    </article>`}empty(t){let n=_(),r=t.cards?.uploaded||0,i=e()?.can(`editor`);return f`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${b(`users`,`lg`)}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p>
        ${r?f`<div class="m3-actions" style="justify-content:center;margin-top:12px">
          <md-filled-tonal-button @click=${()=>j()}>
            <span slot="icon">${b(i?`pencil`:`eye`,``,!1)}</span>${i?`View & edit`:`View`} uploaded personas (${r})
          </md-filled-tonal-button>
        </div>`:a}
      </section>
      ${t.unsupported_hypotheses.length?f`<section class="m3-card outlined">${y(`circle-x`,`Hypotheses without their own behaviour group`)}
        <p class="m3-supporting">These audiences did not form a separate behaviour group in this period—either because they are too small, land on a single page, or overlap with a larger persona.</p>
        <ul class="m3-list">${t.unsupported_hypotheses.map(e=>{let r=(t.dormant_personas||[]).find(t=>t.id===`hyp:${e.id}`||t.alias===e.alias&&t.title===e.title),i=f`<span class="m3-lead tone-neutral">${b(`user`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title} ${m(n.ev({basis:`assumption`,confidence:`low`,why:e.rationale,validate:e.validate}))}</div>
            <div class="m3-list-supporting">${e.summary||``} ${q(e,n)}</div></div>`;return r?f`<li><button type="button" class="m3-list-item interactive" @click=${()=>this.go(`personas`,r.id)}>${i}</button></li>`:f`<li class="m3-list-item">${i}</li>`})}</ul></section>`:a}
      ${m(n.continuityCard(t))}
      ${e()?.can(`editor`)?f`<p class="m3-supporting">${b(`id-card`,`sm`)} Upload your team's own persona sedcards, review drafted hypotheses and manage share links in the
        <a href="/admin/personas" data-tab-link="personas-setup">Persona studio</a>.</p>`:a}
    </div>`}dormantDetail(t,n){let r=_(),i=window.uxa,o=n.history||[],s=o.map(e=>e.share).filter(e=>e!=null);return f`<article class="m3-detail" aria-label=${`Dormant persona ${n.alias}`}>
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${b(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero m3-hero-dormant">
        ${m(i.avatar(n,84,{dormant:!0}))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${n.alias}, ${n.title} <span class="m3-dormant-badge status-${n.status}">${n.status_label}</span></h2>
          <p class="m3-supporting">${n.group?.icon?b(n.group.icon,`sm`):a} ${n.group?.label||`Unassigned`}${n.role?` · ${n.role}`:``}${n.last_seen?` · Last seen ${r.fmtDate(n.last_seen)}`:``}${n.last_share==null?``:` (${r.pct(n.last_share,1)})`}</p>
          ${n.status_detail?f`<p class="m3-body-medium">${n.status_detail}</p>`:a}
          ${n.summary?f`<p class="m3-body-large">${n.summary}</p>`:a}
          <p class="m3-note" data-no-brief>No brief to share while ${n.alias} has too few visitors in this period. Expand the period, or share the persona group instead${n.group?.label?` (${n.group.label})`:``}.</p>
          <div class="m3-actions">
            ${n.status===`low_in_period`&&n.can_expand_period?f`<md-filled-tonal-button @click=${()=>e()?.navigate(`personas`,n.id,``,`90d`)}>
              <span slot="icon">${b(`calendar`,``,!1)}</span>Expand period to 90 days</md-filled-tonal-button>`:a}
            ${n.overlaps_persona?f`<md-filled-tonal-button @click=${()=>this.go(`personas`,n.overlaps_persona)}>
              Open ${n.overlaps_with||`overlapping persona`}</md-filled-tonal-button>`:a}
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button>
          </div>
        </div>
      </section>
      ${n.metrics?v([{icon:`target`,label:`Last converts`,value:n.metrics.conversion_rate==null?`–`:r.pct(n.metrics.conversion_rate)},{icon:`circle-check`,label:`Last task success`,value:n.metrics.task_success_rate==null?`–`:r.pct(n.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Last friction / visit`,value:n.metrics.friction_per_session==null?`–`:n.metrics.friction_per_session.toFixed(2)},{icon:`layers`,label:`Last pages / visit`,value:n.metrics.pages_per_session==null?`–`:n.metrics.pages_per_session.toFixed(1)}],`compact`):a}
      ${o.length?f`<section class="m3-card">${y(`clock`,`Snapshot history`)}
        <p class="m3-supporting">${n.first_seen?`First seen ${r.fmtDate(n.first_seen)}`:``}${n.last_seen?` · Last seen ${r.fmtDate(n.last_seen)}`:``}</p>
        ${s.length>=2?f`<div style="margin:8px 0">${m(r.sparkline(s,`var(--md-sys-color-on-surface-variant)`,260,40))}</div>`:a}
        <div class="chain" style="margin-top:8px">${o.map(e=>f`<span class="pill plain"
          data-tip=${e.visitors==null?`Below k-anonymity threshold`:`${r.num(e.visitors)} visitors`}>${r.fmtDate(e.date)}: ${e.share==null?`–`:r.pct(e.share,1)}</span>`)}</div>
      </section>`:a}
      ${n.top_jobs?.length||n.top_pains?.length?f`<div class="m3-grid-2">
        <section class="m3-card">${y(`target`,`Last known jobs`)}${n.top_jobs?.length?f`<ol class="m3-numbered">${n.top_jobs.map(e=>f`<li>${e}</li>`)}</ol>`:f`<p class="m3-supporting">No recorded jobs.</p>`}</section>
        <section class="m3-card">${y(`triangle-alert`,`Last known pains`)}${n.top_pains?.length?f`<ul class="m3-list">${n.top_pains.map(e=>f`<li class="m3-list-item"><span class="m3-lead tone-negative">${b(`triangle-alert`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap">${e}</div></div></li>`)}</ul>`:f`<p class="m3-supporting">No recorded pains.</p>`}</section>
      </div>`:a}
      ${n.rationale||n.validate||n.observed_visitors||n.topic_visitors?f`<section class="m3-card">${y(`lightbulb`,`Hypothesis & evidence`)}
        <dl class="m3-defs">
          ${n.observed_visitors?f`<dt>Role evidence in window</dt><dd>${r.num(n.observed_visitors)} visitors (${r.pct(n.observed_share||0)})</dd>`:a}
          ${n.topic_visitors?f`<dt>Related topic readers</dt><dd>${r.num(n.topic_visitors)} visitors</dd>`:a}
          ${n.rationale?f`<dt>Why we assumed it</dt><dd>${n.rationale}</dd>`:a}
          ${n.validate?f`<dt>How to check</dt><dd>${n.validate}</dd>`:a}
        </dl>
      </section>`:a}
    </article>`}detail(e,t){let n=_(),r=window.uxa,i=n.gc(t.group),a=t.trend&&t.trend.change,o=t.identity_source===`team`?`, named from your sedcard`:t.identity_source===`unexplained`?`, not explained by any hypothesis`:``;return f`<article class="m3-detail" aria-label=${`Persona ${t.alias}`} style="--gc:${i};--gshape:var(--md-shape-${n.gshape(t.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${b(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${m(r.avatar(t,84))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.alias}, ${t.title} ${m(n.ev(t.claims.identity))}</h2>
          <p class="m3-supporting">${b(t.group.icon,`sm`)} ${t.group.label}, ${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors${o}</p>
          <p class="m3-body-large">${t.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`,t.id)}>Journey map</md-filled-button>
            <md-filled-tonal-button @click=${()=>E(t,T(e))}>
              <span slot="icon">${b(`share-2`,``,!1)}</span>Share brief
            </md-filled-tonal-button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`jobs`,t.id)}>Jobs</button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`pains`,t.id)}>Pains</button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${v([{icon:`target`,label:`Converts`,value:n.pct(t.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:n.pct(t.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction / visit`,value:t.metrics.friction_per_session},{icon:`gauge`,label:`Intent (0–100)`,value:t.metrics.avg_intent},{icon:`trending-up`,label:`30-day change`,value:a==null?`–`:`${a>0?`+`:``}${Math.round(100*a)}%`}],`compact`)}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${e=>{this.tab=e.target.activeTabIndex}}>
        ${W.map(e=>f`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${W[this.tab]}>${this.panel(e,t)}</div>
    </article>`}panel(t,n){let r=_(),i=r.gc(n.group);switch(this.tab){case 0:return m(r.whoCards(t,n));case 1:return f`<div class="m3-grid-2">
        <section class="m3-card">${y(`target`,`Jobs to be done`,m(r.ev(n.claims.jobs)))}${n.jobs.length?f`<ol class="m3-numbered">${n.jobs.map(e=>f`<li>${e}</li>`)}</ol>`:f`<p class="m3-supporting">No task fits this role yet or reaches 10% of this persona.</p>`}
          ${K(n.jobs_also_seen,r)}</section>
        <section class="m3-card">${y(`list-checks`,`Tasks and how well they go`,n.tasks[0]?m(r.ev(n.tasks[0].claims.success)):a)}
          ${m(r.bars(n.goals,{label:`task`,value:`success_rate`,fmt:e=>r.pct(e),max:1,color:i,tip:e=>`${e.task}: ${r.pct(e.success_rate)} success across ${r.num(e.visitors)} visitors`}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${y(`triangle-alert`,`Pains`)}
          ${n.pains.length?f`<ul class="m3-list">${n.pains.slice(0,5).map(e=>f`<li class="m3-list-item"><span class="m3-lead tone-negative">${b(r.SIGNAL_ICON[e.signal]||`triangle-alert`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${r.pct(e.share)} of this persona ${m(r.ev(e.claims.cause,{compact:!0}))}</div></div></li>`)}</ul>`:f`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${y(`book-open`,`Needs`,m(r.ev(n.claims.needs)))}${m(r.bars(n.needs.content_needs.filter(e=>e.core!==!1).slice(0,6),{value:`share`,fmt:e=>r.pct(e),max:1,color:i}))}
          ${K(n.needs.content_needs.filter(e=>e.core===!1).slice(0,3),r)}
          ${n.needs.content_gaps.length?f`<p class="m3-note">${b(`search-x`,`sm`)} ${n.needs.content_gaps_basis===`measured`?`Searches that find nothing`:`Searches they struggle with`}: ${n.needs.content_gaps.slice(0,4).map(e=>`“${e.label||e.query}”`).join(`, `)}</p>`:a}</section>
      </div>`;case 2:return f`<section class="m3-card">${y(`route`,`Journey at a glance`)}
        <ol class="m3-stage-chain">${n.journey_map.stages.map(e=>f`<li class="m3-stage">
          <span class="m3-stage-icon">${b(r.STAGE_ICON[e.stage]||`flag`)}</span>
          <span class="m3-list-headline">${r.cap(e.stage)}</span>
          <span class="m3-list-supporting">${r.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${b(r.FEEL_ICON[e.feeling],`sm`)} ${r.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${()=>this.go(`journeys`)}>Open ${n.alias}'s journey map</md-filled-button></div></section>`;default:return f`<div class="m3-stack">
        ${n.hypothesis?f`<section class="m3-card">${y(`lightbulb`,n.identity_source===`team`?`Original hypothesis: ${n.hypothesis.alias}, ${n.hypothesis.title}`:`Our hypothesis: ${n.hypothesis.alias}, ${n.hypothesis.title}`)}
          ${n.identity_source===`team`?f`<p class="m3-supporting">Your sedcard's name is used instead.</p>`:a}
          <p>${n.hypothesis.summary||``}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${n.hypothesis.rationale||``}</dd>
            <dt>How to check</dt><dd>${n.hypothesis.validate||``}</dd>
            <dt>Match with the data</dt><dd>${O(n.hypothesis.fit.score)}, ${D(n.hypothesis.fit.score).toLowerCase()} (${A(n.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${n.hypothesis.origin||``}</dd></dl>
          <div class="m3-expanders">${k()}</div>
          ${String(n.hypothesis.id).startsWith(`draft_`)&&e()?.can(`editor`)?f`<div class="m3-actions"><md-text-button data-remove-hyp=${n.hypothesis.id}>Remove this accepted draft</md-text-button></div>`:a}
        </section>`:a}
        ${n.draft?m(r.draftPanel(n)):a}
        ${n.team_card?f`<section class="m3-card">
          ${m(r.teamCardPanel(n))}
          <div class="m3-actions" style="margin-top:16px">
            <md-outlined-button @click=${()=>j({cardId:n.team_card.card_id,edit:!1})}>
              <span slot="icon">${b(`eye`,``,!1)}</span>View sedcard
            </md-outlined-button>
            ${e()?.can(`editor`)?f`<md-filled-tonal-button @click=${()=>j({cardId:n.team_card.card_id,edit:!0})}>
              <span slot="icon">${b(`pencil`,``,!1)}</span>Edit sedcard
            </md-filled-tonal-button>`:a}
          </div>
        </section>`:a}
        <section class="m3-card">${m(r.historyPanel(n))}</section>
      </div>`}}render(){let t=this.data;if(!t)return a;let n=t.dormant_personas||[];if(!t.personas.length&&!n.length)return f`${p(`Personas`,g(t,!1),void 0,S(this,`personas`))}<p class="m3-supporting">Not enough active personas in this period.</p>`;let r=_(),i=t._persona,o=t._group,s=t._dormant,c=t.cards?.uploaded||0,l=e()?.can(`editor`),u=f`<div class="m3-filter-row" role="group" aria-label="Filters">
      <uxa-period-filter .data=${t} period=${e()?.state().period||``} tab="personas"></uxa-period-filter>
      <span class="m3-sort-group" role="group" aria-label="Sort persona groups">
        ${[[`share`,`By share`],[`conv`,`By conversion`],[`friction`,`By friction`]].map(([e,t])=>f`
          <button type="button" class="m3-sort-pill" aria-pressed=${this.sortBy===e?`true`:`false`} @click=${()=>{this.sortBy=e}}>${t}</button>`)}
      </span>
      ${c?f`<button type="button" class="m3-assist" @click=${()=>j()}>
        ${b(`id-card`,`sm`)} ${l?`Edit`:`View`} uploaded personas (${c})
      </button>`:a}
    </div>`;return f`
      ${p(`Personas`,`${g(t,!1)}. ${t.personas.length} personas in ${t.groups.length} groups, from behaviour tested against our hypotheses.`+(t.metrics?.bounced_visitors?` ${r.num(t.metrics.engaged_visitors)} engaged visitors (${r.num(t.metrics.bounced_visitors)} single-page visits excluded).`:``)+(n.length?` ${n.length} dormant or low-volume in the drawer below.`:``),h(this,`personas`,i?`Print ${i.alias}'s brief or save it as PDF`:`Print or save as PDF`),u)}
      <div class="m3-list-detail ${i||o||s?`has-detail`:``}">
        ${this.list(t)}
        <div class="m3-detail-pane">
          ${i?this.detail(t,i):o?this.groupDetail(t,o):s?this.dormantDetail(t,s):this.empty(t)}
        </div>
      </div>`}};customElements.define(`uxa-personas`,G);function K(e,t){return e?.length?f`<p class="m3-note">Also seen, but not typical for this persona: ${e.map(e=>`${e.label} (${t.pct(e.share)})`).join(`; `)}</p>`:a}function q(e,t){let n=e.overlaps_with?`, overlapping with ${e.overlaps_with}.`:`, but they did not form a separate group.`;return e.observed_visitors?`${t.num(e.observed_visitors)} visitors (${t.pct(e.observed_share)}) showed this role's behaviour${n}`:e.topic_visitors?`${t.num(e.topic_visitors)} visitors read related pages${n}`:e.overlaps_with?`Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.`:`Too few visitors matched this behaviour in this period.`}export{G as UxaPersonas};