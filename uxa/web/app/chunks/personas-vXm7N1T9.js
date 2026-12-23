import{$ as e,C as t,E as n,J as r,K as i,O as a,Q as o,S as s,T as c,X as l,Y as u,Z as d,_ as f,at as p,b as m,et as h,ft as g,lt as _,ot as v,pt as y,q as b,w as x,x as S,y as C}from"../shell.js";import{t as w}from"./focusable-CZX3KLz1.js";import"./filled-button-jMLGjFOm.js";import"./filled-tonal-button-DtF-La0l.js";import"./outlined-button-D3yGoJ2V.js";import{n as T,t as E}from"./persona-share-dialog-CqbK0GcV.js";import{a as D,i as O,n as k,r as A,t as j}from"./sedcard-manager-CJjmWCmy.js";var M=Symbol(`animateIndicator`),N=w(p),P=class extends N{get selected(){return this.active}set selected(e){this.active=e}constructor(){super(),this.isTab=!0,this.active=!1,this.hasIcon=!1,this.iconOnly=!1,this.fullWidthIndicator=!1,this.internals=this.attachInternals(),this.internals.role=`tab`,this.addEventListener(`keydown`,this.handleKeydown.bind(this))}render(){let e=_`<div class="indicator"></div>`;return _`<div
      class="button"
      role="presentation"
      @click=${this.handleContentClick}>
      <md-focus-ring part="focus-ring" inward .control=${this}></md-focus-ring>
      <md-elevation part="elevation"></md-elevation>
      <md-ripple .control=${this}></md-ripple>
      <div
        class="content ${b(this.getContentClasses())}"
        role="presentation">
        <slot name="icon" @slotchange=${this.handleIconSlotChange}></slot>
        <slot @slotchange=${this.handleSlotChange}></slot>
        ${this.fullWidthIndicator?v:e}
      </div>
      ${this.fullWidthIndicator?e:v}
    </div>`}getContentClasses(){return{"has-icon":this.hasIcon,"has-label":!this.iconOnly}}updated(){this.internals.ariaSelected=String(this.active)}async handleKeydown(e){await 0,e.defaultPrevented||(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this.click())}handleContentClick(e){e.stopPropagation(),this.click()}[M](e){if(!this.indicator)return;this.indicator.getAnimations().forEach(e=>{e.cancel()});let t=this.getKeyframes(e);t!==null&&this.indicator.animate(t,{duration:250,easing:i.EMPHASIZED})}getKeyframes(e){let t=F();if(!this.active)return t?[{opacity:1},{transform:`none`}]:null;let n={},r=e.indicator?.getBoundingClientRect()??{},i=r.left,a=r.width,o=this.indicator.getBoundingClientRect(),s=o.left,c=a/o.width;return!t&&i!==void 0&&s!==void 0&&!isNaN(c)?n.transform=`translateX(${(i-s).toFixed(4)}px) scaleX(${c.toFixed(4)})`:n.opacity=0,[n,{transform:`none`}]}handleSlotChange(){this.iconOnly=!1;for(let e of this.assignedDefaultNodes){let t=e.nodeType===Node.TEXT_NODE&&!!e.wholeText.match(/\S/);if(e.nodeType===Node.ELEMENT_NODE||t)return}this.iconOnly=!0}handleIconSlotChange(){this.hasIcon=this.assignedIcons.length>0}};h([o({type:Boolean,reflect:!0,attribute:`md-tab`})],P.prototype,`isTab`,void 0),h([o({type:Boolean,reflect:!0})],P.prototype,`active`,void 0),h([o({type:Boolean})],P.prototype,`selected`,null),h([o({type:Boolean,attribute:`has-icon`})],P.prototype,`hasIcon`,void 0),h([o({type:Boolean,attribute:`icon-only`})],P.prototype,`iconOnly`,void 0),h([l(`.indicator`)],P.prototype,`indicator`,void 0),h([d()],P.prototype,`fullWidthIndicator`,void 0),h([r({flatten:!0})],P.prototype,`assignedDefaultNodes`,void 0),h([u({slot:`icon`,flatten:!0})],P.prototype,`assignedIcons`,void 0);function F(){return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var I=class extends p{get activeTab(){return this.tabs.find(e=>e.active)??null}set activeTab(e){e&&this.activateTab(e)}get activeTabIndex(){return this.tabs.findIndex(e=>e.active)}set activeTabIndex(e){let t=()=>{let t=this.tabs[e];t&&this.activateTab(t)};this.slotElement?t():this.updateComplete.then(t)}get focusedTab(){return this.tabs.find(e=>e.matches(`:focus-within`))}constructor(){super(),this.autoActivate=!1,this.internals=this.attachInternals(),this.internals.role=`tablist`,this.addEventListener(`keydown`,this.handleKeydown.bind(this)),this.addEventListener(`keyup`,this.handleKeyup.bind(this)),this.addEventListener(`focusout`,this.handleFocusout.bind(this))}async scrollToTab(e){await this.updateComplete;let{tabs:t}=this;if(e??=this.activeTab,!e||!t.includes(e)||!this.tabsScrollerElement)return;for(let e of this.tabs)await e.updateComplete;let n=e.offsetLeft,r=e.offsetWidth,i=this.scrollLeft,a=this.offsetWidth,o=n-48,s=n+r-a+48,c=Math.min(o,Math.max(s,i)),l=this.focusedTab?`auto`:`instant`;this.tabsScrollerElement.scrollTo({behavior:l,top:0,left:c})}render(){return _`
      <div class="tabs">
        <slot
          @slotchange=${this.handleSlotChange}
          @click=${this.handleTabClick}></slot>
      </div>
      <md-divider part="divider"></md-divider>
    `}async handleTabClick(e){let t=e.target;await 0,e.defaultPrevented||!L(t)||t.active||this.activateTab(t)}activateTab(e){let{tabs:t}=this,n=this.activeTab;if(t.includes(e)&&n!==e){for(let n of t)n.active=n===e;if(n){if(!this.dispatchEvent(new Event(`change`,{bubbles:!0,cancelable:!0}))){for(let e of t)e.active=e===n;return}e[M](n)}this.updateFocusableTab(e),this.scrollToTab(e)}}updateFocusableTab(e){for(let t of this.tabs)t.tabIndex=t===e?0:-1}async handleKeydown(e){await 0;let t=e.key===`ArrowLeft`,n=e.key===`ArrowRight`,r=e.key===`Home`,i=e.key===`End`;if(e.defaultPrevented||!t&&!n&&!r&&!i)return;let{tabs:a}=this;if(a.length<2)return;e.preventDefault();let o;if(r||i)o=r?0:a.length-1;else{let e=getComputedStyle(this).direction===`rtl`?t:n,{focusedTab:r}=this;if(!r)o=e?0:a.length-1;else{let t=this.tabs.indexOf(r);o=e?t+1:t-1,o>=a.length?o=0:o<0&&(o=a.length-1)}}let s=a[o];s.focus(),this.autoActivate?this.activateTab(s):this.updateFocusableTab(s)}handleKeyup(){this.scrollToTab(this.focusedTab??this.activeTab)}handleFocusout(){if(this.matches(`:focus-within`))return;let{activeTab:e}=this;e&&this.updateFocusableTab(e)}handleSlotChange(){let e=this.tabs[0];!this.activeTab&&e&&this.activateTab(e),this.scrollToTab(this.activeTab)}};h([u({flatten:!0,selector:`[md-tab]`})],I.prototype,`tabs`,void 0),h([o({type:Number,attribute:`active-tab-index`})],I.prototype,`activeTabIndex`,null),h([o({type:Boolean,attribute:`auto-activate`})],I.prototype,`autoActivate`,void 0),h([l(`.tabs`)],I.prototype,`tabsScrollerElement`,void 0),h([l(`slot`)],I.prototype,`slotElement`,void 0);function L(e){return e instanceof HTMLElement&&e.hasAttribute(`md-tab`)}var R=g`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;R.styleSheet;var z=class extends I{};z.styles=[R],z=h([e(`md-tabs`)],z);var B=class extends P{constructor(){super(...arguments),this.fullWidthIndicator=!0}},V=g`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;V.styleSheet;var H=g`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;H.styleSheet;var U=class extends B{};U.styles=[H,V],U=h([e(`md-secondary-tab`)],U);var W=[`Profile`,`Jobs and pains`,`Journey`,`Evidence`],G=class extends f{constructor(...e){super(...e),this.tab=0,this.sortBy=`share`}static{this.properties={...f.properties,tab:{state:!0},sortBy:{state:!0}}}sortedGroups(e){let t=[...e.groups||[]];return this.sortBy===`conv`?t.sort((e,t)=>(t.metrics?.conversion_rate||0)-(e.metrics?.conversion_rate||0)):this.sortBy===`friction`?t.sort((e,t)=>(t.metrics?.friction_per_session||0)-(e.metrics?.friction_per_session||0)):t.sort((e,t)=>(t.share||0)-(e.share||0))}list(e){let r=s(),i=window.uxa,a=e.dormant_personas||[];return _`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${this.sortedGroups(e).map(a=>{let o=`group:${a.id}`,s=this.scope===o;return _`<section class="m3-pgroup" aria-labelledby=${`pg-${a.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${a.id}`} style="--gc:${r.gc(a)};--gshape:var(--md-shape-${r.gshape(a)})">
          <button type="button" class="m3-pgroup-btn ${s?`selected`:``}" aria-current=${s?`true`:`false`}
            @click=${e=>{this.tab=0,this.go(`personas`,s?`all`:o,s?null:e.currentTarget)}}>
            <span class="m3-swatch sm">${t(a.icon)}</span><span class="m3-pgroup-name">${a.label}</span>
            <span class="m3-pgroup-share">${r.pct(a.share)} of engaged visitors</span></button></h2>
        <ul class="m3-list m3-pgroup-list">${a.personas.map(t=>{let a=e.personas.find(e=>e.id===t),o=t===this.scope;return _`<li><button class="m3-list-item interactive ${o?`selected`:``}" aria-current=${o?`true`:`false`}
              style="--gc:${r.gc(a.group)}" @click=${e=>{this.tab=0,this.go(`personas`,o?`all`:a.id,o?null:e.currentTarget)}}>
            <span class="m3-lead">${n(i.avatar(a,40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${a.alias}
              ${a.continuity&&a.continuity.emerging?_`<span class="m3-badge-new">New</span>`:v}</span>
              <span class="m3-list-supporting">${a.title}</span></span>
            <span class="m3-trailing">${r.pct(a.share)}</span></button></li>`})}</ul></section>`})}
      ${a.length?_`<details class="m3-dormant-drawer" ?open=${!!e._dormant}>
        <summary class="m3-dormant-head">
          ${t(`history`,`sm`)}<span>Dormant &amp; low-volume</span>
          <span class="m3-count">${a.length}</span>
          ${t(`chevron-down`,`sm m3-dormant-chev`)}
        </summary>
        <ul class="m3-list m3-dormant-list">${a.map(e=>{let t=e.id===this.scope;return _`<li><button type="button" class="m3-list-item interactive m3-dormant-item ${t?`selected`:``}" aria-current=${t?`true`:`false`}
              @click=${n=>{this.tab=0,this.go(`personas`,t?`all`:e.id,t?null:n.currentTarget)}}>
            <span class="m3-lead">${n(i.avatar(e,36,{dormant:!0}))}</span>
            <span class="m3-list-text">
              <span class="m3-list-headline">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
              <span class="m3-list-supporting">${e.title}</span>
            </span>
            <span class="m3-trailing">${e.last_share==null?`–`:r.pct(e.last_share)}</span>
          </button></li>`})}</ul>
      </details>`:v}
    </nav>`}groupDetail(e,r){let i=s(),o=window.uxa,c=i.gc(r),l=r.personas.map(t=>e.personas.find(e=>e.id===t)).filter(Boolean);return _`<article class="m3-detail" aria-label=${`Persona group ${r.label}`} style="--gc:${c};--gshape:var(--md-shape-${i.gshape(r)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${t(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        <span class="m3-swatch lg">${t(r.icon)}</span>
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${r.label}</h2>
          <p class="m3-supporting">${i.num(r.visitors)} visitors, ${i.pct(r.share)} of engaged visitors · ${l.length} persona${l.length===1?``:`s`}</p>
          <p class="m3-body-large">Aggregated behaviour for all personas in ${r.label}. Choose any persona below to inspect their individual journeys, jobs and pains.</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`)}>Group journey map</md-filled-button>
            <md-filled-tonal-button @click=${()=>E({id:`group:${r.id}`,alias:r.label},T(e))}>
              <span slot="icon">${t(`share-2`,``,!1)}</span>Share brief
            </md-filled-tonal-button>
            <md-text-button @click=${()=>this.go(`jobs`)}>Jobs to be done</md-text-button>
            <md-text-button @click=${()=>this.go(`pains`)}>Pains and needs</md-text-button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${r.metrics?a([{icon:`target`,label:`Converts`,value:i.pct(r.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:i.pct(r.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction per visit`,value:(r.metrics.friction_per_session??0).toFixed(2)},{icon:`layers`,label:`Pages per visit`,value:(r.metrics.pages_per_session??0).toFixed(1)}],`compact`):v}
      <section class="m3-card">${C(`users`,`Personas in ${r.label}`)}
        <ul class="m3-list divided">${l.map(e=>_`<li class="m3-list-item">
          <span class="m3-lead">${n(o.avatar(e,44))}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.alias}, ${e.title}</div>
            <div class="m3-list-supporting">${i.num(e.visitors)} visitors (${i.pct(e.share)}) · Converts ${i.pct(e.metrics.conversion_rate)} · Task success ${i.pct(e.metrics.task_success_rate)}</div>
            <div class="m3-actions" style="margin-top:8px">
              <md-text-button @click=${()=>this.go(`personas`,e.id)}>Open profile</md-text-button>
              <md-text-button @click=${()=>this.go(`journeys`,e.id)}>Journey</md-text-button>
              <md-text-button @click=${()=>this.go(`jobs`,e.id)}>Jobs</md-text-button>
              <md-text-button @click=${()=>this.go(`pains`,e.id)}>Pains</md-text-button>
            </div>
          </div>
          <span class="m3-trailing">${i.pct(e.share)}</span>
        </li>`)}</ul>
      </section>
    </article>`}empty(e){let r=s(),i=e.cards?.uploaded||0,a=y()?.can(`editor`);return _`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${t(`users`,`lg`)}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p>
        ${i?_`<div class="m3-actions" style="justify-content:center;margin-top:12px">
          <md-filled-tonal-button @click=${()=>j()}>
            <span slot="icon">${t(a?`pencil`:`eye`,``,!1)}</span>${a?`View & edit`:`View`} uploaded personas (${i})
          </md-filled-tonal-button>
        </div>`:v}
      </section>
      ${e.unsupported_hypotheses.length?_`<section class="m3-card outlined">${C(`circle-x`,`Hypotheses without their own behaviour group`)}
        <p class="m3-supporting">These audiences did not form a separate behaviour group in this period—either because they are too small, land on a single page, or overlap with a larger persona.</p>
        <ul class="m3-list">${e.unsupported_hypotheses.map(i=>{let a=(e.dormant_personas||[]).find(e=>e.id===`hyp:${i.id}`||e.alias===i.alias&&e.title===i.title),o=_`<span class="m3-lead tone-neutral">${t(`user`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${i.alias}, ${i.title} ${n(r.ev({basis:`assumption`,confidence:`low`,why:i.rationale,validate:i.validate}))}</div>
            <div class="m3-list-supporting">${i.summary||``} ${q(i,r)}</div></div>`;return a?_`<li><button type="button" class="m3-list-item interactive" @click=${()=>this.go(`personas`,a.id)}>${o}</button></li>`:_`<li class="m3-list-item">${o}</li>`})}</ul></section>`:v}
      ${n(r.continuityCard(e))}
      ${y()?.can(`editor`)?_`<p class="m3-supporting">${t(`id-card`,`sm`)} Upload your team's own persona sedcards, review drafted hypotheses and manage share links in the
        <a href="/admin/personas" data-tab-link="personas-setup">Persona studio</a>.</p>`:v}
    </div>`}dormantDetail(e,r){let i=s(),o=window.uxa,c=r.history||[],l=c.map(e=>e.share).filter(e=>e!=null);return _`<article class="m3-detail" aria-label=${`Dormant persona ${r.alias}`}>
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${t(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero m3-hero-dormant">
        ${n(o.avatar(r,84,{dormant:!0}))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${r.alias}, ${r.title} <span class="m3-dormant-badge status-${r.status}">${r.status_label}</span></h2>
          <p class="m3-supporting">${r.group?.icon?t(r.group.icon,`sm`):v} ${r.group?.label||`Unassigned`}${r.role?` · ${r.role}`:``}${r.last_seen?` · Last seen ${i.fmtDate(r.last_seen)}`:``}${r.last_share==null?``:` (${i.pct(r.last_share,1)})`}</p>
          ${r.status_detail?_`<p class="m3-body-medium">${r.status_detail}</p>`:v}
          ${r.summary?_`<p class="m3-body-large">${r.summary}</p>`:v}
          <p class="m3-note" data-no-brief>No brief to share while ${r.alias} has too few visitors in this period. Expand the period, or share the persona group instead${r.group?.label?` (${r.group.label})`:``}.</p>
          <div class="m3-actions">
            ${r.status===`low_in_period`&&r.can_expand_period?_`<md-filled-tonal-button @click=${()=>y()?.navigate(`personas`,r.id,``,`90d`)}>
              <span slot="icon">${t(`calendar`,``,!1)}</span>Expand period to 90 days</md-filled-tonal-button>`:v}
            ${r.overlaps_persona?_`<md-filled-tonal-button @click=${()=>this.go(`personas`,r.overlaps_persona)}>
              Open ${r.overlaps_with||`overlapping persona`}</md-filled-tonal-button>`:v}
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button>
          </div>
        </div>
      </section>
      ${r.metrics?a([{icon:`target`,label:`Last converts`,value:r.metrics.conversion_rate==null?`–`:i.pct(r.metrics.conversion_rate)},{icon:`circle-check`,label:`Last task success`,value:r.metrics.task_success_rate==null?`–`:i.pct(r.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Last friction / visit`,value:r.metrics.friction_per_session==null?`–`:r.metrics.friction_per_session.toFixed(2)},{icon:`layers`,label:`Last pages / visit`,value:r.metrics.pages_per_session==null?`–`:r.metrics.pages_per_session.toFixed(1)}],`compact`):v}
      ${c.length?_`<section class="m3-card">${C(`clock`,`Snapshot history`)}
        <p class="m3-supporting">${r.first_seen?`First seen ${i.fmtDate(r.first_seen)}`:``}${r.last_seen?` · Last seen ${i.fmtDate(r.last_seen)}`:``}</p>
        ${l.length>=2?_`<div style="margin:8px 0">${n(i.sparkline(l,`var(--md-sys-color-on-surface-variant)`,260,40))}</div>`:v}
        <div class="chain" style="margin-top:8px">${c.map(e=>_`<span class="pill plain"
          data-tip=${e.visitors==null?`Below k-anonymity threshold`:`${i.num(e.visitors)} visitors`}>${i.fmtDate(e.date)}: ${e.share==null?`–`:i.pct(e.share,1)}</span>`)}</div>
      </section>`:v}
      ${r.top_jobs?.length||r.top_pains?.length?_`<div class="m3-grid-2">
        <section class="m3-card">${C(`target`,`Last known jobs`)}${r.top_jobs?.length?_`<ol class="m3-numbered">${r.top_jobs.map(e=>_`<li>${e}</li>`)}</ol>`:_`<p class="m3-supporting">No recorded jobs.</p>`}</section>
        <section class="m3-card">${C(`triangle-alert`,`Last known pains`)}${r.top_pains?.length?_`<ul class="m3-list">${r.top_pains.map(e=>_`<li class="m3-list-item"><span class="m3-lead tone-negative">${t(`triangle-alert`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap">${e}</div></div></li>`)}</ul>`:_`<p class="m3-supporting">No recorded pains.</p>`}</section>
      </div>`:v}
      ${r.rationale||r.validate||r.observed_visitors||r.topic_visitors?_`<section class="m3-card">${C(`lightbulb`,`Hypothesis & evidence`)}
        <dl class="m3-defs">
          ${r.observed_visitors?_`<dt>Role evidence in window</dt><dd>${i.num(r.observed_visitors)} visitors (${i.pct(r.observed_share||0)})</dd>`:v}
          ${r.topic_visitors?_`<dt>Related topic readers</dt><dd>${i.num(r.topic_visitors)} visitors</dd>`:v}
          ${r.rationale?_`<dt>Why we assumed it</dt><dd>${r.rationale}</dd>`:v}
          ${r.validate?_`<dt>How to check</dt><dd>${r.validate}</dd>`:v}
        </dl>
      </section>`:v}
    </article>`}detail(e,r){let i=s(),o=window.uxa,c=i.gc(r.group),l=r.trend&&r.trend.change,u=r.identity_source===`team`?`, named from your sedcard`:r.identity_source===`unexplained`?`, not explained by any hypothesis`:``;return _`<article class="m3-detail" aria-label=${`Persona ${r.alias}`} style="--gc:${c};--gshape:var(--md-shape-${i.gshape(r.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${t(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${n(o.avatar(r,84))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${r.alias}, ${r.title} ${n(i.ev(r.claims.identity))}</h2>
          <p class="m3-supporting">${t(r.group.icon,`sm`)} ${r.group.label}, ${i.num(r.visitors)} visitors, ${i.pct(r.share)} of engaged visitors${u}</p>
          <p class="m3-body-large">${r.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`,r.id)}>Journey map</md-filled-button>
            <md-filled-tonal-button @click=${()=>E(r,T(e))}>
              <span slot="icon">${t(`share-2`,``,!1)}</span>Share brief
            </md-filled-tonal-button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`jobs`,r.id)}>Jobs</button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`pains`,r.id)}>Pains</button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${a([{icon:`target`,label:`Converts`,value:i.pct(r.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:i.pct(r.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction / visit`,value:r.metrics.friction_per_session},{icon:`gauge`,label:`Intent (0–100)`,value:r.metrics.avg_intent},{icon:`trending-up`,label:`30-day change`,value:l==null?`–`:`${l>0?`+`:``}${Math.round(100*l)}%`}],`compact`)}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${e=>{this.tab=e.target.activeTabIndex}}>
        ${W.map(e=>_`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${W[this.tab]}>${this.panel(e,r)}</div>
    </article>`}panel(e,r){let i=s(),a=i.gc(r.group);switch(this.tab){case 0:return n(i.whoCards(e,r));case 1:return _`<div class="m3-grid-2">
        <section class="m3-card">${C(`target`,`Jobs to be done`,n(i.ev(r.claims.jobs)))}${r.jobs.length?_`<ol class="m3-numbered">${r.jobs.map(e=>_`<li>${e}</li>`)}</ol>`:_`<p class="m3-supporting">No task fits this role yet or reaches 10% of this persona.</p>`}
          ${K(r.jobs_also_seen,i)}</section>
        <section class="m3-card">${C(`list-checks`,`Tasks and how well they go`,r.tasks[0]?n(i.ev(r.tasks[0].claims.success)):v)}
          ${n(i.bars(r.goals,{label:`task`,value:`success_rate`,fmt:e=>i.pct(e),max:1,color:a,tip:e=>`${e.task}: ${i.pct(e.success_rate)} success across ${i.num(e.visitors)} visitors`}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${C(`triangle-alert`,`Pains`)}
          ${r.pains.length?_`<ul class="m3-list">${r.pains.slice(0,5).map(e=>_`<li class="m3-list-item"><span class="m3-lead tone-negative">${t(i.SIGNAL_ICON[e.signal]||`triangle-alert`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${i.pct(e.share)} of this persona ${n(i.ev(e.claims.cause,{compact:!0}))}</div></div></li>`)}</ul>`:_`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${C(`book-open`,`Needs`,n(i.ev(r.claims.needs)))}${n(i.bars(r.needs.content_needs.filter(e=>e.core!==!1).slice(0,6),{value:`share`,fmt:e=>i.pct(e),max:1,color:a}))}
          ${K(r.needs.content_needs.filter(e=>e.core===!1).slice(0,3),i)}
          ${r.needs.content_gaps.length?_`<p class="m3-note">${t(`search-x`,`sm`)} ${r.needs.content_gaps_basis===`measured`?`Searches that find nothing`:`Searches they struggle with`}: ${r.needs.content_gaps.slice(0,4).map(e=>`“${e.label||e.query}”`).join(`, `)}</p>`:v}</section>
      </div>`;case 2:return _`<section class="m3-card">${C(`route`,`Journey at a glance`)}
        <ol class="m3-stage-chain">${r.journey_map.stages.map(e=>_`<li class="m3-stage">
          <span class="m3-stage-icon">${t(i.STAGE_ICON[e.stage]||`flag`)}</span>
          <span class="m3-list-headline">${i.cap(e.stage)}</span>
          <span class="m3-list-supporting">${i.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${t(i.FEEL_ICON[e.feeling],`sm`)} ${i.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${()=>this.go(`journeys`)}>Open ${r.alias}'s journey map</md-filled-button></div></section>`;default:return _`<div class="m3-stack">
        ${r.hypothesis?_`<section class="m3-card">${C(`lightbulb`,r.identity_source===`team`?`Original hypothesis: ${r.hypothesis.alias}, ${r.hypothesis.title}`:`Our hypothesis: ${r.hypothesis.alias}, ${r.hypothesis.title}`)}
          ${r.identity_source===`team`?_`<p class="m3-supporting">Your sedcard's name is used instead.</p>`:v}
          <p>${r.hypothesis.summary||``}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${r.hypothesis.rationale||``}</dd>
            <dt>How to check</dt><dd>${r.hypothesis.validate||``}</dd>
            <dt>Match with the data</dt><dd>${O(r.hypothesis.fit.score)}, ${D(r.hypothesis.fit.score).toLowerCase()} (${A(r.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${r.hypothesis.origin||``}</dd></dl>
          <div class="m3-expanders">${k()}</div>
          ${String(r.hypothesis.id).startsWith(`draft_`)&&y()?.can(`editor`)?_`<div class="m3-actions"><md-text-button data-remove-hyp=${r.hypothesis.id}>Remove this accepted draft</md-text-button></div>`:v}
        </section>`:v}
        ${r.draft?n(i.draftPanel(r)):v}
        ${r.team_card?_`<section class="m3-card">
          ${n(i.teamCardPanel(r))}
          <div class="m3-actions" style="margin-top:16px">
            <md-outlined-button @click=${()=>j({cardId:r.team_card.card_id,edit:!1})}>
              <span slot="icon">${t(`eye`,``,!1)}</span>View sedcard
            </md-outlined-button>
            ${y()?.can(`editor`)?_`<md-filled-tonal-button @click=${()=>j({cardId:r.team_card.card_id,edit:!0})}>
              <span slot="icon">${t(`pencil`,``,!1)}</span>Edit sedcard
            </md-filled-tonal-button>`:v}
          </div>
        </section>`:v}
        <section class="m3-card">${n(i.historyPanel(r))}</section>
      </div>`}}render(){let e=this.data;if(!e)return v;let n=e.dormant_personas||[];if(!e.personas.length&&!n.length)return _`${x(`Personas`,c(e,!1),void 0,S(this,`personas`,[],`none`))}<p class="m3-supporting">Not enough active personas in this period.</p>`;let r=s(),i=e._persona,a=e._group,o=e._dormant,l=e.cards?.uploaded||0,u=y()?.can(`editor`),d=S(this,`personas`,[{label:`Sort`,value:this.sortBy,sort:!0,options:[{value:`share`,label:`By share`},{value:`conv`,label:`By conversion`},{value:`friction`,label:`By friction`}],change:e=>{this.sortBy=e}}],`none`),f=l?_`<button type="button" class="m3-assist m3-no-print" @click=${()=>j()}>
        ${t(`id-card`,`sm`)} ${u?`Edit`:`View`} uploaded personas (${l})
      </button>`:v;return _`
      ${x(`Personas`,`${c(e,!1)}. ${e.personas.length} personas in ${e.groups.length} groups, from behaviour tested against our hypotheses.`+(e.metrics?.bounced_visitors?` ${r.num(e.metrics.engaged_visitors)} engaged visitors (${r.num(e.metrics.bounced_visitors)} single-page visits excluded).`:``)+(n.length?` ${n.length} dormant or low-volume in the drawer below.`:``),_`${f}${m(this,`personas`,i?`Print ${i.alias}'s brief or save it as PDF`:`Print or save as PDF`)}`,d)}
      <div class="m3-list-detail ${i||a||o?`has-detail`:``}">
        ${this.list(e)}
        <div class="m3-detail-pane">
          ${i?this.detail(e,i):a?this.groupDetail(e,a):o?this.dormantDetail(e,o):this.empty(e)}
        </div>
      </div>`}};customElements.define(`uxa-personas`,G);function K(e,t){return e?.length?_`<p class="m3-note">Also seen, but not typical for this persona: ${e.map(e=>`${e.label} (${t.pct(e.share)})`).join(`; `)}</p>`:v}function q(e,t){let n=e.overlaps_with?`, overlapping with ${e.overlaps_with}.`:`, but they did not form a separate group.`;return e.observed_visitors?`${t.num(e.observed_visitors)} visitors (${t.pct(e.observed_share)}) showed this role's behaviour${n}`:e.topic_visitors?`${t.num(e.topic_visitors)} visitors read related pages${n}`:e.overlaps_with?`Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.`:`Too few visitors matched this behaviour in this period.`}export{G as UxaPersonas};