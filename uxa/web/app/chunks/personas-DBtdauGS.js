import{$ as e,C as t,D as n,E as r,O as i,Q as a,S as o,T as s,X as c,Y as l,Z as u,b as d,ct as f,et as p,ft as m,gt as h,ht as g,j as _,k as v,lt as y,nt as b,rt as x,tt as S,w as C}from"../shell.js";import{t as w}from"./focusable-rg9eXsPS.js";import"./filled-button-CY1hxnT_.js";import"./filled-tonal-button-DoUMUOSE.js";import"./outlined-button-B4JoFRqE.js";import{n as T,t as E}from"./persona-share-dialog-CmNSKCHh.js";import{a as D,i as O,n as k,r as A,t as j}from"./sedcard-manager-bowtRy4v.js";var M=Symbol(`animateIndicator`),N=w(f),P=class extends N{get selected(){return this.active}set selected(e){this.active=e}constructor(){super(),this.isTab=!0,this.active=!1,this.hasIcon=!1,this.iconOnly=!1,this.fullWidthIndicator=!1,this.internals=this.attachInternals(),this.internals.role=`tab`,this.addEventListener(`keydown`,this.handleKeydown.bind(this))}render(){let e=m`<div class="indicator"></div>`;return m`<div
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
        ${this.fullWidthIndicator?y:e}
      </div>
      ${this.fullWidthIndicator?e:y}
    </div>`}getContentClasses(){return{"has-icon":this.hasIcon,"has-label":!this.iconOnly}}updated(){this.internals.ariaSelected=String(this.active)}async handleKeydown(e){await 0,e.defaultPrevented||(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this.click())}handleContentClick(e){e.stopPropagation(),this.click()}[M](e){if(!this.indicator)return;this.indicator.getAnimations().forEach(e=>{e.cancel()});let t=this.getKeyframes(e);t!==null&&this.indicator.animate(t,{duration:250,easing:l.EMPHASIZED})}getKeyframes(e){let t=F();if(!this.active)return t?[{opacity:1},{transform:`none`}]:null;let n={},r=e.indicator?.getBoundingClientRect()??{},i=r.left,a=r.width,o=this.indicator.getBoundingClientRect(),s=o.left,c=a/o.width;return!t&&i!==void 0&&s!==void 0&&!isNaN(c)?n.transform=`translateX(${(i-s).toFixed(4)}px) scaleX(${c.toFixed(4)})`:n.opacity=0,[n,{transform:`none`}]}handleSlotChange(){this.iconOnly=!1;for(let e of this.assignedDefaultNodes){let t=e.nodeType===Node.TEXT_NODE&&!!e.wholeText.match(/\S/);if(e.nodeType===Node.ELEMENT_NODE||t)return}this.iconOnly=!0}handleIconSlotChange(){this.hasIcon=this.assignedIcons.length>0}};x([S({type:Boolean,reflect:!0,attribute:`md-tab`})],P.prototype,`isTab`,void 0),x([S({type:Boolean,reflect:!0})],P.prototype,`active`,void 0),x([S({type:Boolean})],P.prototype,`selected`,null),x([S({type:Boolean,attribute:`has-icon`})],P.prototype,`hasIcon`,void 0),x([S({type:Boolean,attribute:`icon-only`})],P.prototype,`iconOnly`,void 0),x([e(`.indicator`)],P.prototype,`indicator`,void 0),x([p()],P.prototype,`fullWidthIndicator`,void 0),x([u({flatten:!0})],P.prototype,`assignedDefaultNodes`,void 0),x([a({slot:`icon`,flatten:!0})],P.prototype,`assignedIcons`,void 0);function F(){return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var I=class extends f{get activeTab(){return this.tabs.find(e=>e.active)??null}set activeTab(e){e&&this.activateTab(e)}get activeTabIndex(){return this.tabs.findIndex(e=>e.active)}set activeTabIndex(e){let t=()=>{let t=this.tabs[e];t&&this.activateTab(t)};this.slotElement?t():this.updateComplete.then(t)}get focusedTab(){return this.tabs.find(e=>e.matches(`:focus-within`))}constructor(){super(),this.autoActivate=!1,this.internals=this.attachInternals(),this.internals.role=`tablist`,this.addEventListener(`keydown`,this.handleKeydown.bind(this)),this.addEventListener(`keyup`,this.handleKeyup.bind(this)),this.addEventListener(`focusout`,this.handleFocusout.bind(this))}async scrollToTab(e){await this.updateComplete;let{tabs:t}=this;if(e??=this.activeTab,!e||!t.includes(e)||!this.tabsScrollerElement)return;for(let e of this.tabs)await e.updateComplete;let n=e.offsetLeft,r=e.offsetWidth,i=this.scrollLeft,a=this.offsetWidth,o=n-48,s=n+r-a+48,c=Math.min(o,Math.max(s,i)),l=this.focusedTab?`auto`:`instant`;this.tabsScrollerElement.scrollTo({behavior:l,top:0,left:c})}render(){return m`
      <div class="tabs">
        <slot
          @slotchange=${this.handleSlotChange}
          @click=${this.handleTabClick}></slot>
      </div>
      <md-divider part="divider"></md-divider>
    `}async handleTabClick(e){let t=e.target;await 0,e.defaultPrevented||!L(t)||t.active||this.activateTab(t)}activateTab(e){let{tabs:t}=this,n=this.activeTab;if(t.includes(e)&&n!==e){for(let n of t)n.active=n===e;if(n){if(!this.dispatchEvent(new Event(`change`,{bubbles:!0,cancelable:!0}))){for(let e of t)e.active=e===n;return}e[M](n)}this.updateFocusableTab(e),this.scrollToTab(e)}}updateFocusableTab(e){for(let t of this.tabs)t.tabIndex=t===e?0:-1}async handleKeydown(e){await 0;let t=e.key===`ArrowLeft`,n=e.key===`ArrowRight`,r=e.key===`Home`,i=e.key===`End`;if(e.defaultPrevented||!t&&!n&&!r&&!i)return;let{tabs:a}=this;if(a.length<2)return;e.preventDefault();let o;if(r||i)o=r?0:a.length-1;else{let e=getComputedStyle(this).direction===`rtl`?t:n,{focusedTab:r}=this;if(!r)o=e?0:a.length-1;else{let t=this.tabs.indexOf(r);o=e?t+1:t-1,o>=a.length?o=0:o<0&&(o=a.length-1)}}let s=a[o];s.focus(),this.autoActivate?this.activateTab(s):this.updateFocusableTab(s)}handleKeyup(){this.scrollToTab(this.focusedTab??this.activeTab)}handleFocusout(){if(this.matches(`:focus-within`))return;let{activeTab:e}=this;e&&this.updateFocusableTab(e)}handleSlotChange(){let e=this.tabs[0];!this.activeTab&&e&&this.activateTab(e),this.scrollToTab(this.activeTab)}};x([a({flatten:!0,selector:`[md-tab]`})],I.prototype,`tabs`,void 0),x([S({type:Number,attribute:`active-tab-index`})],I.prototype,`activeTabIndex`,null),x([S({type:Boolean,attribute:`auto-activate`})],I.prototype,`autoActivate`,void 0),x([e(`.tabs`)],I.prototype,`tabsScrollerElement`,void 0),x([e(`slot`)],I.prototype,`slotElement`,void 0);function L(e){return e instanceof HTMLElement&&e.hasAttribute(`md-tab`)}var R=g`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;R.styleSheet;var z=class extends I{};z.styles=[R],z=x([b(`md-tabs`)],z);var B=class extends P{constructor(){super(...arguments),this.fullWidthIndicator=!0}},V=g`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;V.styleSheet;var H=g`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;H.styleSheet;var U=class extends B{};U.styles=[H,V],U=x([b(`md-secondary-tab`)],U);var W=[`Profile`,`Jobs and pains`,`Journey`,`Evidence`],G=class extends d{constructor(...e){super(...e),this.tab=0,this.sortBy=`share`}static{this.properties={...d.properties,tab:{state:!0},sortBy:{state:!0}}}sortedGroups(e){let t=[...e.groups||[]];return this.sortBy===`conv`?t.sort((e,t)=>(t.metrics?.conversion_rate||0)-(e.metrics?.conversion_rate||0)):this.sortBy===`friction`?t.sort((e,t)=>(t.metrics?.friction_per_session||0)-(e.metrics?.friction_per_session||0)):t.sort((e,t)=>(t.share||0)-(e.share||0))}list(e){let t=s(),n=window.uxa,i=e.dormant_personas||[];return m`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${this.sortedGroups(e).map(i=>{let a=`group:${i.id}`,o=this.scope===a;return m`<section class="m3-pgroup" aria-labelledby=${`pg-${i.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${i.id}`} style="--gc:${t.gc(i)};--gshape:var(--md-shape-${t.gshape(i)})">
          <button type="button" class="m3-pgroup-btn ${o?`selected`:``}" aria-current=${o?`true`:`false`}
            @click=${e=>{this.tab=0,this.go(`personas`,o?`all`:a,o?null:e.currentTarget)}}>
            <span class="m3-swatch sm">${r(i.icon)}</span><span class="m3-pgroup-name">${i.label}</span>
            <span class="m3-pgroup-share">${t.pct(i.share)} of engaged visitors</span></button></h2>
        <ul class="m3-list m3-pgroup-list">${i.personas.map(r=>{let i=e.personas.find(e=>e.id===r),a=r===this.scope;return m`<li><button class="m3-list-item interactive ${a?`selected`:``}" aria-current=${a?`true`:`false`}
              style="--gc:${t.gc(i.group)}" @click=${e=>{this.tab=0,this.go(`personas`,a?`all`:i.id,a?null:e.currentTarget)}}>
            <span class="m3-lead">${v(n.avatar(i,40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}
              ${i.continuity&&i.continuity.emerging?m`<span class="m3-badge-new">New</span>`:y}</span>
              <span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`})}</ul></section>`})}
      ${i.length?m`<details class="m3-dormant-drawer" ?open=${!!e._dormant}>
        <summary class="m3-dormant-head">
          ${r(`history`,`sm`)}<span>Dormant &amp; low-volume</span>
          <span class="m3-count">${i.length}</span>
          ${r(`chevron-down`,`sm m3-dormant-chev`)}
        </summary>
        <ul class="m3-list m3-dormant-list">${i.map(e=>{let r=e.id===this.scope;return m`<li><button type="button" class="m3-list-item interactive m3-dormant-item ${r?`selected`:``}" aria-current=${r?`true`:`false`}
              @click=${t=>{this.tab=0,this.go(`personas`,r?`all`:e.id,r?null:t.currentTarget)}}>
            <span class="m3-lead">${v(n.avatar(e,36,{dormant:!0}))}</span>
            <span class="m3-list-text">
              <span class="m3-list-headline">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
              <span class="m3-list-supporting">${e.title}</span>
            </span>
            <span class="m3-trailing">${e.last_share==null?`–`:t.pct(e.last_share)}</span>
          </button></li>`})}</ul>
      </details>`:y}
    </nav>`}groupDetail(e,t){let n=s(),i=window.uxa,a=n.gc(t),c=t.personas.map(t=>e.personas.find(e=>e.id===t)).filter(Boolean);return m`<article class="m3-detail" aria-label=${`Persona group ${t.label}`} style="--gc:${a};--gshape:var(--md-shape-${n.gshape(t)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${r(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        <span class="m3-swatch lg">${r(t.icon)}</span>
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.label}</h2>
          <p class="m3-supporting">${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors · ${c.length} persona${c.length===1?``:`s`}</p>
          <p class="m3-body-large">Aggregated behaviour for all personas in ${t.label}. Choose any persona below to inspect their individual journeys, jobs and pains.</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`)}>Group journey map</md-filled-button>
            <md-filled-tonal-button @click=${()=>E({id:`group:${t.id}`,alias:t.label},T(e))}>
              <span slot="icon">${r(`share-2`,``,!1)}</span>Share brief
            </md-filled-tonal-button>
            <md-text-button @click=${()=>this.go(`jobs`)}>Jobs to be done</md-text-button>
            <md-text-button @click=${()=>this.go(`pains`)}>Pains and needs</md-text-button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${t.metrics?_([{icon:`target`,label:`Converts`,value:n.pct(t.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:n.pct(t.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction per visit`,value:(t.metrics.friction_per_session??0).toFixed(2)},{icon:`layers`,label:`Pages per visit`,value:(t.metrics.pages_per_session??0).toFixed(1)}],`compact`):y}
      <section class="m3-card">${o(`users`,`Personas in ${t.label}`)}
        <ul class="m3-list divided">${c.map(e=>m`<li class="m3-list-item">
          <span class="m3-lead">${v(i.avatar(e,44))}</span>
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
    </article>`}empty(e){let t=s(),n=e.cards?.uploaded||0,i=h()?.can(`editor`);return m`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${r(`users`,`lg`)}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p>
        ${n?m`<div class="m3-actions" style="justify-content:center;margin-top:12px">
          <md-filled-tonal-button @click=${()=>j()}>
            <span slot="icon">${r(i?`pencil`:`eye`,``,!1)}</span>${i?`View & edit`:`View`} uploaded personas (${n})
          </md-filled-tonal-button>
        </div>`:y}
      </section>
      ${e.unsupported_hypotheses.length?m`<section class="m3-card outlined">${o(`circle-x`,`Hypotheses without their own behaviour group`)}
        <p class="m3-supporting">These audiences did not form a separate behaviour group in this period—either because they are too small, land on a single page, or overlap with a larger persona.</p>
        <ul class="m3-list">${e.unsupported_hypotheses.map(n=>{let i=(e.dormant_personas||[]).find(e=>e.id===`hyp:${n.id}`||e.alias===n.alias&&e.title===n.title),a=m`<span class="m3-lead tone-neutral">${r(`user`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${n.alias}, ${n.title} ${v(t.ev({basis:`assumption`,confidence:`low`,why:n.rationale,validate:n.validate}))}</div>
            <div class="m3-list-supporting">${n.summary||``} ${q(n,t)}</div></div>`;return i?m`<li><button type="button" class="m3-list-item interactive" @click=${()=>this.go(`personas`,i.id)}>${a}</button></li>`:m`<li class="m3-list-item">${a}</li>`})}</ul></section>`:y}
      ${v(t.continuityCard(e))}
      ${h()?.can(`editor`)?m`<p class="m3-supporting">${r(`id-card`,`sm`)} Upload your team's own persona sedcards, review drafted hypotheses and manage share links in the
        <a href="/admin/personas" data-tab-link="personas-setup">Persona studio</a>.</p>`:y}
    </div>`}dormantDetail(e,t){let n=s(),i=window.uxa,a=t.history||[],c=a.map(e=>e.share).filter(e=>e!=null);return m`<article class="m3-detail" aria-label=${`Dormant persona ${t.alias}`}>
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${r(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero m3-hero-dormant">
        ${v(i.avatar(t,84,{dormant:!0}))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.alias}, ${t.title} <span class="m3-dormant-badge status-${t.status}">${t.status_label}</span></h2>
          <p class="m3-supporting">${t.group?.icon?r(t.group.icon,`sm`):y} ${t.group?.label||`Unassigned`}${t.role?` · ${t.role}`:``}${t.last_seen?` · Last seen ${n.fmtDate(t.last_seen)}`:``}${t.last_share==null?``:` (${n.pct(t.last_share,1)})`}</p>
          ${t.status_detail?m`<p class="m3-body-medium">${t.status_detail}</p>`:y}
          ${t.summary?m`<p class="m3-body-large">${t.summary}</p>`:y}
          <p class="m3-note" data-no-brief>No brief to share while ${t.alias} has too few visitors in this period. Expand the period, or share the persona group instead${t.group?.label?` (${t.group.label})`:``}.</p>
          <div class="m3-actions">
            ${t.status===`low_in_period`&&t.can_expand_period?m`<md-filled-tonal-button @click=${()=>h()?.navigate(`personas`,t.id,``,`90d`)}>
              <span slot="icon">${r(`calendar`,``,!1)}</span>Expand period to 90 days</md-filled-tonal-button>`:y}
            ${t.overlaps_persona?m`<md-filled-tonal-button @click=${()=>this.go(`personas`,t.overlaps_persona)}>
              Open ${t.overlaps_with||`overlapping persona`}</md-filled-tonal-button>`:y}
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button>
          </div>
        </div>
      </section>
      ${t.metrics?_([{icon:`target`,label:`Last converts`,value:t.metrics.conversion_rate==null?`–`:n.pct(t.metrics.conversion_rate)},{icon:`circle-check`,label:`Last task success`,value:t.metrics.task_success_rate==null?`–`:n.pct(t.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Last friction / visit`,value:t.metrics.friction_per_session==null?`–`:t.metrics.friction_per_session.toFixed(2)},{icon:`layers`,label:`Last pages / visit`,value:t.metrics.pages_per_session==null?`–`:t.metrics.pages_per_session.toFixed(1)}],`compact`):y}
      ${a.length?m`<section class="m3-card">${o(`clock`,`Snapshot history`)}
        <p class="m3-supporting">${t.first_seen?`First seen ${n.fmtDate(t.first_seen)}`:``}${t.last_seen?` · Last seen ${n.fmtDate(t.last_seen)}`:``}</p>
        ${c.length>=2?m`<div style="margin:8px 0">${v(n.sparkline(c,`var(--md-sys-color-on-surface-variant)`,260,40))}</div>`:y}
        <div class="chain" style="margin-top:8px">${a.map(e=>m`<span class="pill plain"
          data-tip=${e.visitors==null?`Below k-anonymity threshold`:`${n.num(e.visitors)} visitors`}>${n.fmtDate(e.date)}: ${e.share==null?`–`:n.pct(e.share,1)}</span>`)}</div>
      </section>`:y}
      ${t.top_jobs?.length||t.top_pains?.length?m`<div class="m3-grid-2">
        <section class="m3-card">${o(`target`,`Last known jobs`)}${t.top_jobs?.length?m`<ol class="m3-numbered">${t.top_jobs.map(e=>m`<li>${e}</li>`)}</ol>`:m`<p class="m3-supporting">No recorded jobs.</p>`}</section>
        <section class="m3-card">${o(`triangle-alert`,`Last known pains`)}${t.top_pains?.length?m`<ul class="m3-list">${t.top_pains.map(e=>m`<li class="m3-list-item"><span class="m3-lead tone-negative">${r(`triangle-alert`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap">${e}</div></div></li>`)}</ul>`:m`<p class="m3-supporting">No recorded pains.</p>`}</section>
      </div>`:y}
      ${t.rationale||t.validate||t.observed_visitors||t.topic_visitors?m`<section class="m3-card">${o(`lightbulb`,`Hypothesis & evidence`)}
        <dl class="m3-defs">
          ${t.observed_visitors?m`<dt>Role evidence in window</dt><dd>${n.num(t.observed_visitors)} visitors (${n.pct(t.observed_share||0)})</dd>`:y}
          ${t.topic_visitors?m`<dt>Related topic readers</dt><dd>${n.num(t.topic_visitors)} visitors</dd>`:y}
          ${t.rationale?m`<dt>Why we assumed it</dt><dd>${t.rationale}</dd>`:y}
          ${t.validate?m`<dt>How to check</dt><dd>${t.validate}</dd>`:y}
        </dl>
      </section>`:y}
    </article>`}detail(e,t){let n=s(),i=window.uxa,a=n.gc(t.group),o=t.trend&&t.trend.change,c=t.identity_source===`team`?`, named from your sedcard`:t.identity_source===`unexplained`?`, not explained by any hypothesis`:``;return m`<article class="m3-detail" aria-label=${`Persona ${t.alias}`} style="--gc:${a};--gshape:var(--md-shape-${n.gshape(t.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${r(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${v(i.avatar(t,84))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.alias}, ${t.title} ${v(n.ev(t.claims.identity))}</h2>
          <p class="m3-supporting">${r(t.group.icon,`sm`)} ${t.group.label}, ${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors${c}</p>
          <p class="m3-body-large">${t.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`,t.id)}>Journey map</md-filled-button>
            <md-filled-tonal-button @click=${()=>E(t,T(e))}>
              <span slot="icon">${r(`share-2`,``,!1)}</span>Share brief
            </md-filled-tonal-button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`jobs`,t.id)}>Jobs</button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`pains`,t.id)}>Pains</button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${_([{icon:`target`,label:`Converts`,value:n.pct(t.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:n.pct(t.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction / visit`,value:t.metrics.friction_per_session},{icon:`gauge`,label:`Intent (0–100)`,value:t.metrics.avg_intent},{icon:`trending-up`,label:`30-day change`,value:o==null?`–`:`${o>0?`+`:``}${Math.round(100*o)}%`}],`compact`)}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${e=>{this.tab=e.target.activeTabIndex}}>
        ${W.map(e=>m`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${W[this.tab]}>${this.panel(e,t)}</div>
    </article>`}panel(e,t){let n=s(),i=n.gc(t.group);switch(this.tab){case 0:return v(n.whoCards(e,t));case 1:return m`<div class="m3-grid-2">
        <section class="m3-card">${o(`target`,`Jobs to be done`,v(n.ev(t.claims.jobs)))}${t.jobs.length?m`<ol class="m3-numbered">${t.jobs.map(e=>m`<li>${e}</li>`)}</ol>`:m`<p class="m3-supporting">No task fits this role yet or reaches 10% of this persona.</p>`}
          ${K(t.jobs_also_seen,n)}</section>
        <section class="m3-card">${o(`list-checks`,`Tasks and how well they go`,t.tasks[0]?v(n.ev(t.tasks[0].claims.success)):y)}
          ${v(n.bars(t.goals,{label:`task`,value:`success_rate`,fmt:e=>n.pct(e),max:1,color:i,tip:e=>`${e.task}: ${n.pct(e.success_rate)} success across ${n.num(e.visitors)} visitors`}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${o(`triangle-alert`,`Pains`)}
          ${t.pains.length?m`<ul class="m3-list">${t.pains.slice(0,5).map(e=>m`<li class="m3-list-item"><span class="m3-lead tone-negative">${r(n.SIGNAL_ICON[e.signal]||`triangle-alert`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${n.pct(e.share)} of this persona ${v(n.ev(e.claims.cause,{compact:!0}))}</div></div></li>`)}</ul>`:m`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${o(`book-open`,`Needs`,v(n.ev(t.claims.needs)))}${v(n.bars(t.needs.content_needs.filter(e=>e.core!==!1).slice(0,6),{value:`share`,fmt:e=>n.pct(e),max:1,color:i}))}
          ${K(t.needs.content_needs.filter(e=>e.core===!1).slice(0,3),n)}
          ${t.needs.content_gaps.length?m`<p class="m3-note">${r(`search-x`,`sm`)} ${t.needs.content_gaps_basis===`measured`?`Searches that find nothing`:`Searches they struggle with`}: ${t.needs.content_gaps.slice(0,4).map(e=>`“${e.label||e.query}”`).join(`, `)}</p>`:y}</section>
      </div>`;case 2:return m`<section class="m3-card">${o(`route`,`Journey at a glance`)}
        <ol class="m3-stage-chain">${t.journey_map.stages.map(e=>m`<li class="m3-stage">
          <span class="m3-stage-icon">${r(n.STAGE_ICON[e.stage]||`flag`)}</span>
          <span class="m3-list-headline">${n.cap(e.stage)}</span>
          <span class="m3-list-supporting">${n.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${r(n.FEEL_ICON[e.feeling],`sm`)} ${n.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${()=>this.go(`journeys`)}>Open ${t.alias}'s journey map</md-filled-button></div></section>`;default:return m`<div class="m3-stack">
        ${t.hypothesis?m`<section class="m3-card">${o(`lightbulb`,t.identity_source===`team`?`Original hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}`:`Our hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}`)}
          ${t.identity_source===`team`?m`<p class="m3-supporting">Your sedcard's name is used instead.</p>`:y}
          <p>${t.hypothesis.summary||``}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${t.hypothesis.rationale||``}</dd>
            <dt>How to check</dt><dd>${t.hypothesis.validate||``}</dd>
            <dt>Match with the data</dt><dd>${O(t.hypothesis.fit.score)}, ${D(t.hypothesis.fit.score).toLowerCase()} (${A(t.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${t.hypothesis.origin||``}</dd></dl>
          <div class="m3-expanders">${k()}</div>
          ${String(t.hypothesis.id).startsWith(`draft_`)&&h()?.can(`editor`)?m`<div class="m3-actions"><md-text-button data-remove-hyp=${t.hypothesis.id}>Remove this accepted draft</md-text-button></div>`:y}
        </section>`:y}
        ${t.draft?v(n.draftPanel(t)):y}
        ${t.team_card?m`<section class="m3-card">
          ${v(n.teamCardPanel(t))}
          <div class="m3-actions" style="margin-top:16px">
            <md-outlined-button @click=${()=>j({cardId:t.team_card.card_id,edit:!1})}>
              <span slot="icon">${r(`eye`,``,!1)}</span>View sedcard
            </md-outlined-button>
            ${h()?.can(`editor`)?m`<md-filled-tonal-button @click=${()=>j({cardId:t.team_card.card_id,edit:!0})}>
              <span slot="icon">${r(`pencil`,``,!1)}</span>Edit sedcard
            </md-filled-tonal-button>`:y}
          </div>
        </section>`:y}
        <section class="m3-card">${v(n.historyPanel(t))}</section>
      </div>`}}render(){let e=this.data;if(!e)return y;let a=e.dormant_personas||[];if(!e.personas.length&&!a.length)return m`${n(`Personas`,i(e,!1),void 0,C(this,`personas`,[],`none`))}<p class="m3-supporting">Not enough active personas in this period.</p>`;let o=s(),c=e._persona,l=e._group,u=e._dormant,d=e.cards?.uploaded||0,f=h()?.can(`editor`),p=C(this,`personas`,[{label:`Sort`,value:this.sortBy,sort:!0,options:[{value:`share`,label:`By share`},{value:`conv`,label:`By conversion`},{value:`friction`,label:`By friction`}],change:e=>{this.sortBy=e}}],`none`),g=d?m`<button type="button" class="m3-assist m3-no-print" @click=${()=>j()}>
        ${r(`id-card`,`sm`)} ${f?`Edit`:`View`} uploaded personas (${d})
      </button>`:y;return m`
      ${n(`Personas`,`${i(e,!1)}. ${e.personas.length} personas in ${e.groups.length} groups, from behaviour tested against our hypotheses.`+(e.metrics?.bounced_visitors?` ${o.num(e.metrics.engaged_visitors)} engaged visitors (${o.num(e.metrics.bounced_visitors)} single-page visits excluded).`:``)+(a.length?` ${a.length} dormant or low-volume in the drawer below.`:``),m`${g}${t(this,`personas`,c?`Print ${c.alias}'s brief or save it as PDF`:`Print or save as PDF`)}`,p)}
      <div class="m3-list-detail ${c||l||u?`has-detail`:``}">
        ${this.list(e)}
        <div class="m3-detail-pane">
          ${c?this.detail(e,c):l?this.groupDetail(e,l):u?this.dormantDetail(e,u):this.empty(e)}
        </div>
      </div>`}};customElements.define(`uxa-personas`,G);function K(e,t){return e?.length?m`<p class="m3-note">Also seen, but not typical for this persona: ${e.map(e=>`${e.label} (${t.pct(e.share)})`).join(`; `)}</p>`:y}function q(e,t){let n=e.overlaps_with?`, overlapping with ${e.overlaps_with}.`:`, but they did not form a separate group.`;return e.observed_visitors?`${t.num(e.observed_visitors)} visitors (${t.pct(e.observed_share)}) showed this role's behaviour${n}`:e.topic_visitors?`${t.num(e.topic_visitors)} visitors read related pages${n}`:e.overlaps_with?`Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.`:`Too few visitors matched this behaviour in this period.`}export{G as UxaPersonas};