import{A as e,B as t,C as n,D as r,E as i,I as a,L as o,O as s,T as c,U as l,j as u,k as d,t as f,w as p}from"../shell.js";import{t as m}from"./focusable-C9TUCnGt.js";import"./filled-button-DvzDL3uR.js";import"./filled-tonal-button-Cfmh9Gkh.js";import"./outlined-button-CgzykAs7.js";import{n as h,t as g}from"./api-CQKtp3If.js";import{a as _,c as v,f as y,l as b,n as x,o as S,r as C,s as w,t as T,u as E}from"./ui-Bn8Otwgi.js";import{a as D,i as O,n as k,r as A,t as j}from"./sedcard-manager-DzDHlxJR.js";var M=Symbol(`animateIndicator`),N=m(a),P=class extends N{get selected(){return this.active}set selected(e){this.active=e}constructor(){super(),this.isTab=!0,this.active=!1,this.hasIcon=!1,this.iconOnly=!1,this.fullWidthIndicator=!1,this.internals=this.attachInternals(),this.internals.role=`tab`,this.addEventListener(`keydown`,this.handleKeydown.bind(this))}render(){let e=t`<div class="indicator"></div>`;return t`<div
      class="button"
      role="presentation"
      @click=${this.handleContentClick}>
      <md-focus-ring part="focus-ring" inward .control=${this}></md-focus-ring>
      <md-elevation part="elevation"></md-elevation>
      <md-ripple .control=${this}></md-ripple>
      <div
        class="content ${p(this.getContentClasses())}"
        role="presentation">
        <slot name="icon" @slotchange=${this.handleIconSlotChange}></slot>
        <slot @slotchange=${this.handleSlotChange}></slot>
        ${this.fullWidthIndicator?o:e}
      </div>
      ${this.fullWidthIndicator?e:o}
    </div>`}getContentClasses(){return{"has-icon":this.hasIcon,"has-label":!this.iconOnly}}updated(){this.internals.ariaSelected=String(this.active)}async handleKeydown(e){await 0,e.defaultPrevented||(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this.click())}handleContentClick(e){e.stopPropagation(),this.click()}[M](e){if(!this.indicator)return;this.indicator.getAnimations().forEach(e=>{e.cancel()});let t=this.getKeyframes(e);t!==null&&this.indicator.animate(t,{duration:250,easing:n.EMPHASIZED})}getKeyframes(e){let t=F();if(!this.active)return t?[{opacity:1},{transform:`none`}]:null;let n={},r=e.indicator?.getBoundingClientRect()??{},i=r.left,a=r.width,o=this.indicator.getBoundingClientRect(),s=o.left,c=a/o.width;return!t&&i!==void 0&&s!==void 0&&!isNaN(c)?n.transform=`translateX(${(i-s).toFixed(4)}px) scaleX(${c.toFixed(4)})`:n.opacity=0,[n,{transform:`none`}]}handleSlotChange(){this.iconOnly=!1;for(let e of this.assignedDefaultNodes){let t=e.nodeType===Node.TEXT_NODE&&!!e.wholeText.match(/\S/);if(e.nodeType===Node.ELEMENT_NODE||t)return}this.iconOnly=!0}handleIconSlotChange(){this.hasIcon=this.assignedIcons.length>0}};u([d({type:Boolean,reflect:!0,attribute:`md-tab`})],P.prototype,`isTab`,void 0),u([d({type:Boolean,reflect:!0})],P.prototype,`active`,void 0),u([d({type:Boolean})],P.prototype,`selected`,null),u([d({type:Boolean,attribute:`has-icon`})],P.prototype,`hasIcon`,void 0),u([d({type:Boolean,attribute:`icon-only`})],P.prototype,`iconOnly`,void 0),u([r(`.indicator`)],P.prototype,`indicator`,void 0),u([s()],P.prototype,`fullWidthIndicator`,void 0),u([c({flatten:!0})],P.prototype,`assignedDefaultNodes`,void 0),u([i({slot:`icon`,flatten:!0})],P.prototype,`assignedIcons`,void 0);function F(){return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var I=class extends a{get activeTab(){return this.tabs.find(e=>e.active)??null}set activeTab(e){e&&this.activateTab(e)}get activeTabIndex(){return this.tabs.findIndex(e=>e.active)}set activeTabIndex(e){let t=()=>{let t=this.tabs[e];t&&this.activateTab(t)};this.slotElement?t():this.updateComplete.then(t)}get focusedTab(){return this.tabs.find(e=>e.matches(`:focus-within`))}constructor(){super(),this.autoActivate=!1,this.internals=this.attachInternals(),this.internals.role=`tablist`,this.addEventListener(`keydown`,this.handleKeydown.bind(this)),this.addEventListener(`keyup`,this.handleKeyup.bind(this)),this.addEventListener(`focusout`,this.handleFocusout.bind(this))}async scrollToTab(e){await this.updateComplete;let{tabs:t}=this;if(e??=this.activeTab,!e||!t.includes(e)||!this.tabsScrollerElement)return;for(let e of this.tabs)await e.updateComplete;let n=e.offsetLeft,r=e.offsetWidth,i=this.scrollLeft,a=this.offsetWidth,o=n-48,s=n+r-a+48,c=Math.min(o,Math.max(s,i)),l=this.focusedTab?`auto`:`instant`;this.tabsScrollerElement.scrollTo({behavior:l,top:0,left:c})}render(){return t`
      <div class="tabs">
        <slot
          @slotchange=${this.handleSlotChange}
          @click=${this.handleTabClick}></slot>
      </div>
      <md-divider part="divider"></md-divider>
    `}async handleTabClick(e){let t=e.target;await 0,e.defaultPrevented||!L(t)||t.active||this.activateTab(t)}activateTab(e){let{tabs:t}=this,n=this.activeTab;if(t.includes(e)&&n!==e){for(let n of t)n.active=n===e;if(n){if(!this.dispatchEvent(new Event(`change`,{bubbles:!0,cancelable:!0}))){for(let e of t)e.active=e===n;return}e[M](n)}this.updateFocusableTab(e),this.scrollToTab(e)}}updateFocusableTab(e){for(let t of this.tabs)t.tabIndex=t===e?0:-1}async handleKeydown(e){await 0;let t=e.key===`ArrowLeft`,n=e.key===`ArrowRight`,r=e.key===`Home`,i=e.key===`End`;if(e.defaultPrevented||!t&&!n&&!r&&!i)return;let{tabs:a}=this;if(a.length<2)return;e.preventDefault();let o;if(r||i)o=r?0:a.length-1;else{let e=getComputedStyle(this).direction===`rtl`?t:n,{focusedTab:r}=this;if(!r)o=e?0:a.length-1;else{let t=this.tabs.indexOf(r);o=e?t+1:t-1,o>=a.length?o=0:o<0&&(o=a.length-1)}}let s=a[o];s.focus(),this.autoActivate?this.activateTab(s):this.updateFocusableTab(s)}handleKeyup(){this.scrollToTab(this.focusedTab??this.activeTab)}handleFocusout(){if(this.matches(`:focus-within`))return;let{activeTab:e}=this;e&&this.updateFocusableTab(e)}handleSlotChange(){let e=this.tabs[0];!this.activeTab&&e&&this.activateTab(e),this.scrollToTab(this.activeTab)}};u([i({flatten:!0,selector:`[md-tab]`})],I.prototype,`tabs`,void 0),u([d({type:Number,attribute:`active-tab-index`})],I.prototype,`activeTabIndex`,null),u([d({type:Boolean,attribute:`auto-activate`})],I.prototype,`autoActivate`,void 0),u([r(`.tabs`)],I.prototype,`tabsScrollerElement`,void 0),u([r(`slot`)],I.prototype,`slotElement`,void 0);function L(e){return e instanceof HTMLElement&&e.hasAttribute(`md-tab`)}var R=l`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;R.styleSheet;var z=class extends I{};z.styles=[R],z=u([e(`md-tabs`)],z);var B=class extends P{constructor(){super(...arguments),this.fullWidthIndicator=!0}},V=l`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;V.styleSheet;var H=l`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;H.styleSheet;var U=class extends B{};U.styles=[H,V],U=u([e(`md-secondary-tab`)],U);var W=class extends a{constructor(...e){super(...e),this.open=!1,this.loading=!1,this.busy=!1,this.error=``,this.copied=!1,this.persona=null,this.periodCtx={},this.current=null,this.links=[]}static{this.properties={open:{state:!0},loading:{state:!0},busy:{state:!0},error:{state:!0},copied:{state:!0},persona:{state:!0},periodCtx:{state:!0},current:{state:!0},links:{state:!0}}}createRenderRoot(){return this}async show(e,t={}){this.persona=e,this.periodCtx=t,this.open=!0,this.loading=!0,this.error=``,this.copied=!1,this.current=null,this.links=[],await this.updateComplete,this.querySelector(`md-dialog`)?.show(),await this.ensureLink(!1)}close(){this.open=!1,this.querySelector(`md-dialog`)?.close()}fullUrl(e){return`${location.origin}${e.url}`}async refreshList(){if(!this.persona)return;let e=await g(`/api/personas/${encodeURIComponent(this.persona.id)}/share-links`);this.links=e.links||[]}async ensureLink(e){if(this.persona){this.busy=!0,this.error=``;try{let t=await h(`POST`,`/api/personas/${encodeURIComponent(this.persona.id)}/share-links`,{period:this.periodCtx.period||null,from:this.periodCtx.from||null,to:this.periodCtx.to||null,fresh:e});this.current=t,await this.refreshList()}catch(e){this.error=e instanceof Error?e.message:`Could not create share link.`}finally{this.loading=!1,this.busy=!1}}}async copyUrl(e){try{await navigator.clipboard.writeText(this.fullUrl(e)),this.copied=!0,setTimeout(()=>{this.copied=!1},2e3)}catch{this.error=`Could not copy to clipboard — please select and copy the link manually.`}}canRevoke(e){let t=f();if(!t||t.can(`editor`))return!0;let n=t.me().user;return!!e.created_by&&!!n&&(e.created_by===n.email||e.created_by===n.name)}async revoke(e){if(this.persona){this.busy=!0,this.error=``;try{await h(`DELETE`,`/api/personas/${encodeURIComponent(this.persona.id)}/share-links/${encodeURIComponent(e.token)}`),this.current?.token===e.token&&(this.current=null),await this.refreshList(),!this.current&&this.links.length&&(this.current=this.links[0])}catch(e){this.error=e instanceof Error?e.message:`Could not revoke link.`}finally{this.busy=!1}}}formatDate(e){if(!e)return``;try{return new Date(e).toLocaleDateString(void 0,{month:`short`,day:`numeric`,year:`numeric`})}catch{return``}}render(){let e=this.persona,n=this.current;return t`<md-dialog ?open=${this.open} @closed=${()=>{this.open=!1}} style="min-width:min(540px,92vw);max-width:600px">
      <div slot="headline" style="display:flex;align-items:center;gap:10px">
        ${S(`share-2`)}
        <span>Share ${e?`${e.alias}'s`:`persona`} manager brief</span>
      </div>
      <div slot="content" style="display:flex;flex-direction:column;gap:14px">
        <p class="m3-supporting" style="margin:0">
          Creates a single-page, manager-level summary with primary JTBD, KPIs, journey stages, tasks, needs, and obstacles.
          Anyone with the link can view or print it as PDF without signing in (cohort-level k-anonymous data only).
        </p>

        ${this.periodCtx.label?t`<div class="m3-note" style="margin:0">
          Linked period: <strong>${this.periodCtx.label}</strong>
        </div>`:o}

        ${this.error?t`<p class="m3-supporting" style="color:var(--md-sys-color-error);margin:0">${this.error}</p>`:o}

        ${this.loading?t`<p class="m3-supporting" style="margin:0">Creating public share link…</p>`:n?t`
            <div style="display:flex;gap:8px;align-items:center">
              <input type="text" readonly .value=${this.fullUrl(n)}
                aria-label="Public share link"
                @focus=${e=>e.target.select()}
                style="flex:1;min-width:0;padding:10px 12px;border-radius:8px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);font:inherit;font-size:13px" />
              <md-filled-button ?disabled=${this.busy} @click=${()=>this.copyUrl(n)}>
                ${this.copied?`Copied!`:`Copy link`}
              </md-filled-button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <md-filled-tonal-button @click=${()=>window.open(n.url,`_blank`,`noopener`)}>
                <span slot="icon">${S(`external-link`,``,!1)}</span>Open brief
              </md-filled-tonal-button>
              <md-outlined-button ?disabled=${this.busy} @click=${()=>this.ensureLink(!0)}>
                New link
              </md-outlined-button>
            </div>
          `:t`
            <div>
              <md-filled-button ?disabled=${this.busy} @click=${()=>this.ensureLink(!0)}>
                Create public link
              </md-filled-button>
            </div>
          `}

        ${this.links.length?t`
          <div style="border-top:1px solid var(--md-sys-color-outline-variant);padding-top:12px">
            <div class="m3-label-medium" style="margin-bottom:8px;color:var(--md-sys-color-on-surface-variant)">
              Active public links for ${e?.alias||`this persona`} (${this.links.length})
            </div>
            <ul class="m3-list" style="margin:0;padding:0;display:flex;flex-direction:column;gap:6px">
              ${this.links.map(e=>t`
                <li style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;background:var(--md-sys-color-surface-container-low);font-size:12.5px">
                  <div style="min-width:0;flex:1">
                    <div style="font-family:monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.url}</div>
                    <div class="m3-supporting" style="font-size:11.5px;margin:0">
                      ${e.period||(e.from&&e.to?`${e.from} – ${e.to}`:`Default period`)}
                      ${e.created_at?` · Created ${this.formatDate(e.created_at)}`:``}
                    </div>
                  </div>
                  <div style="display:flex;gap:4px;flex-shrink:0">
                    <md-text-button @click=${()=>this.copyUrl(e)}>Copy</md-text-button>
                    ${this.canRevoke(e)?t`<md-text-button ?disabled=${this.busy} @click=${()=>this.revoke(e)}>Revoke</md-text-button>`:o}
                  </div>
                </li>
              `)}
            </ul>
          </div>
        `:o}
      </div>
      <div slot="actions">
        <md-text-button @click=${()=>this.close()}>Done</md-text-button>
      </div>
    </md-dialog>`}};customElements.get(`uxa-persona-share-dialog`)||customElements.define(`uxa-persona-share-dialog`,W);var G=null;function K(e,t={}){return G&&G.isConnected||(G=document.createElement(`uxa-persona-share-dialog`),document.body.appendChild(G)),G.show(e,t)}var q=[`Profile`,`Jobs and pains`,`Journey`,`Evidence`],J=class extends T{constructor(...e){super(...e),this.tab=0,this.sortBy=`share`}static{this.properties={...T.properties,tab:{state:!0},sortBy:{state:!0}}}sortedGroups(e){let t=[...e.groups||[]];return this.sortBy===`conv`?t.sort((e,t)=>(t.metrics?.conversion_rate||0)-(e.metrics?.conversion_rate||0)):this.sortBy===`friction`?t.sort((e,t)=>(t.metrics?.friction_per_session||0)-(e.metrics?.friction_per_session||0)):t.sort((e,t)=>(t.share||0)-(e.share||0))}list(e){let n=_(),r=window.uxa,i=e.dormant_personas||[];return t`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${this.sortedGroups(e).map(i=>{let a=`group:${i.id}`,s=this.scope===a;return t`<section class="m3-pgroup" aria-labelledby=${`pg-${i.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${i.id}`} style="--gc:${n.gc(i)};--gshape:var(--md-shape-${n.gshape(i)})">
          <button type="button" class="m3-pgroup-btn ${s?`selected`:``}" aria-current=${s?`true`:`false`}
            @click=${e=>{this.tab=0,this.go(`personas`,s?`all`:a,s?null:e.currentTarget)}}>
            <span class="m3-swatch sm">${S(i.icon)}</span><span class="m3-pgroup-name">${i.label}</span>
            <span class="m3-pgroup-share">${n.pct(i.share)} of engaged visitors</span></button></h2>
        <ul class="m3-list m3-pgroup-list">${i.personas.map(i=>{let a=e.personas.find(e=>e.id===i),s=i===this.scope;return t`<li><button class="m3-list-item interactive ${s?`selected`:``}" aria-current=${s?`true`:`false`}
              style="--gc:${n.gc(a.group)}" @click=${e=>{this.tab=0,this.go(`personas`,s?`all`:a.id,s?null:e.currentTarget)}}>
            <span class="m3-lead">${E(r.avatar(a,40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${a.alias}
              ${a.continuity&&a.continuity.emerging?t`<span class="m3-badge-new">New</span>`:o}</span>
              <span class="m3-list-supporting">${a.title}</span></span>
            <span class="m3-trailing">${n.pct(a.share)}</span></button></li>`})}</ul></section>`})}
      ${i.length?t`<details class="m3-dormant-drawer" ?open=${!!e._dormant}>
        <summary class="m3-dormant-head">
          ${S(`history`,`sm`)}<span>Dormant &amp; low-volume</span>
          <span class="m3-count">${i.length}</span>
          ${S(`chevron-down`,`sm m3-dormant-chev`)}
        </summary>
        <ul class="m3-list m3-dormant-list">${i.map(e=>{let i=e.id===this.scope;return t`<li><button type="button" class="m3-list-item interactive m3-dormant-item ${i?`selected`:``}" aria-current=${i?`true`:`false`}
              @click=${t=>{this.tab=0,this.go(`personas`,i?`all`:e.id,i?null:t.currentTarget)}}>
            <span class="m3-lead">${E(r.avatar(e,36,{dormant:!0}))}</span>
            <span class="m3-list-text">
              <span class="m3-list-headline">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
              <span class="m3-list-supporting">${e.title}</span>
            </span>
            <span class="m3-trailing">${e.last_share==null?`–`:n.pct(e.last_share)}</span>
          </button></li>`})}</ul>
      </details>`:o}
    </nav>`}groupDetail(e,n){let r=_(),i=window.uxa,a=r.gc(n),s=n.personas.map(t=>e.personas.find(e=>e.id===t)).filter(Boolean);return t`<article class="m3-detail" aria-label=${`Persona group ${n.label}`} style="--gc:${a};--gshape:var(--md-shape-${r.gshape(n)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${S(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        <span class="m3-swatch lg">${S(n.icon)}</span>
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${n.label}</h2>
          <p class="m3-supporting">${r.num(n.visitors)} visitors, ${r.pct(n.share)} of engaged visitors · ${s.length} persona${s.length===1?``:`s`}</p>
          <p class="m3-body-large">Aggregated behaviour for all personas in ${n.label}. Choose any persona below to inspect their individual journeys, jobs and pains.</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`)}>Group journey map</md-filled-button>
            <md-text-button @click=${()=>this.go(`jobs`)}>Jobs to be done</md-text-button>
            <md-text-button @click=${()=>this.go(`pains`)}>Pains and needs</md-text-button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${n.metrics?y([{icon:`target`,label:`Converts`,value:r.pct(n.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:r.pct(n.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction per visit`,value:(n.metrics.friction_per_session??0).toFixed(2)},{icon:`layers`,label:`Pages per visit`,value:(n.metrics.pages_per_session??0).toFixed(1)}],`compact`):o}
      <section class="m3-card">${x(`users`,`Personas in ${n.label}`)}
        <ul class="m3-list divided">${s.map(e=>t`<li class="m3-list-item">
          <span class="m3-lead">${E(i.avatar(e,44))}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.alias}, ${e.title}</div>
            <div class="m3-list-supporting">${r.num(e.visitors)} visitors (${r.pct(e.share)}) · Converts ${r.pct(e.metrics.conversion_rate)} · Task success ${r.pct(e.metrics.task_success_rate)}</div>
            <div class="m3-actions" style="margin-top:8px">
              <md-text-button @click=${()=>this.go(`personas`,e.id)}>Open profile</md-text-button>
              <md-text-button @click=${()=>this.go(`journeys`,e.id)}>Journey</md-text-button>
              <md-text-button @click=${()=>this.go(`jobs`,e.id)}>Jobs</md-text-button>
              <md-text-button @click=${()=>this.go(`pains`,e.id)}>Pains</md-text-button>
            </div>
          </div>
          <span class="m3-trailing">${r.pct(e.share)}</span>
        </li>`)}</ul>
      </section>
    </article>`}empty(e){let n=_(),r=e.cards?.uploaded||0,i=f()?.can(`editor`);return t`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${S(`users`,`lg`)}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p>
        ${r?t`<div class="m3-actions" style="justify-content:center;margin-top:12px">
          <md-filled-tonal-button @click=${()=>j()}>
            <span slot="icon">${S(i?`pencil`:`eye`,``,!1)}</span>${i?`View & edit`:`View`} uploaded personas (${r})
          </md-filled-tonal-button>
        </div>`:o}
      </section>
      ${e.unsupported_hypotheses.length?t`<section class="m3-card outlined">${x(`circle-x`,`Hypotheses without their own behaviour group`)}
        <p class="m3-supporting">These audiences did not form a separate behaviour group in this period—either because they are too small, land on a single page, or overlap with a larger persona.</p>
        <ul class="m3-list">${e.unsupported_hypotheses.map(r=>{let i=(e.dormant_personas||[]).find(e=>e.id===`hyp:${r.id}`||e.alias===r.alias&&e.title===r.title),a=t`<span class="m3-lead tone-neutral">${S(`user`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${r.alias}, ${r.title} ${E(n.ev({basis:`assumption`,confidence:`low`,why:r.rationale,validate:r.validate}))}</div>
            <div class="m3-list-supporting">${r.summary||``} ${X(r,n)}</div></div>`;return i?t`<li><button type="button" class="m3-list-item interactive" @click=${()=>this.go(`personas`,i.id)}>${a}</button></li>`:t`<li class="m3-list-item">${a}</li>`})}</ul></section>`:o}
      ${E(n.continuityCard(e))}
      ${f()?.can(`editor`)?t`<p class="m3-supporting">${S(`id-card`,`sm`)} Upload your team's own persona sedcards, review drafted hypotheses and manage share links in the
        <a href="/admin/personas" data-tab-link="personas-setup">Persona studio</a>.</p>`:o}
    </div>`}sharePeriod(e){let t=f()?.state().period||``,n=e.period?.label||``;if(t.includes(`_`)){let[e,r]=t.split(`_`,2);return{from:e,to:r,label:n}}return t?{period:t,label:n}:{label:n}}dormantDetail(e,n){let r=_(),i=window.uxa,a=n.history||[],s=a.map(e=>e.share).filter(e=>e!=null);return t`<article class="m3-detail" aria-label=${`Dormant persona ${n.alias}`}>
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${S(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero m3-hero-dormant">
        ${E(i.avatar(n,84,{dormant:!0}))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${n.alias}, ${n.title} <span class="m3-dormant-badge status-${n.status}">${n.status_label}</span></h2>
          <p class="m3-supporting">${n.group?.icon?S(n.group.icon,`sm`):o} ${n.group?.label||`Unassigned`}${n.role?` · ${n.role}`:``}${n.last_seen?` · Last seen ${r.fmtDate(n.last_seen)}`:``}${n.last_share==null?``:` (${r.pct(n.last_share,1)})`}</p>
          ${n.status_detail?t`<p class="m3-body-medium">${n.status_detail}</p>`:o}
          ${n.summary?t`<p class="m3-body-large">${n.summary}</p>`:o}
          <div class="m3-actions">
            ${n.status===`low_in_period`&&n.can_expand_period?t`<md-filled-tonal-button @click=${()=>f()?.navigate(`personas`,n.id,``,`90d`)}>
              <span slot="icon">${S(`calendar`,``,!1)}</span>Expand period to 90 days</md-filled-tonal-button>`:o}
            ${n.overlaps_persona?t`<md-filled-tonal-button @click=${()=>this.go(`personas`,n.overlaps_persona)}>
              Open ${n.overlaps_with||`overlapping persona`}</md-filled-tonal-button>`:o}
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button>
          </div>
        </div>
      </section>
      ${n.metrics?y([{icon:`target`,label:`Last converts`,value:n.metrics.conversion_rate==null?`–`:r.pct(n.metrics.conversion_rate)},{icon:`circle-check`,label:`Last task success`,value:n.metrics.task_success_rate==null?`–`:r.pct(n.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Last friction / visit`,value:n.metrics.friction_per_session==null?`–`:n.metrics.friction_per_session.toFixed(2)},{icon:`layers`,label:`Last pages / visit`,value:n.metrics.pages_per_session==null?`–`:n.metrics.pages_per_session.toFixed(1)}],`compact`):o}
      ${a.length?t`<section class="m3-card">${x(`clock`,`Snapshot history`)}
        <p class="m3-supporting">${n.first_seen?`First seen ${r.fmtDate(n.first_seen)}`:``}${n.last_seen?` · Last seen ${r.fmtDate(n.last_seen)}`:``}</p>
        ${s.length>=2?t`<div style="margin:8px 0">${E(r.sparkline(s,`var(--md-sys-color-on-surface-variant)`,260,40))}</div>`:o}
        <div class="chain" style="margin-top:8px">${a.map(e=>t`<span class="pill plain"
          data-tip=${e.visitors==null?`Below k-anonymity threshold`:`${r.num(e.visitors)} visitors`}>${r.fmtDate(e.date)}: ${e.share==null?`–`:r.pct(e.share,1)}</span>`)}</div>
      </section>`:o}
      ${n.top_jobs?.length||n.top_pains?.length?t`<div class="m3-grid-2">
        <section class="m3-card">${x(`target`,`Last known jobs`)}${n.top_jobs?.length?t`<ol class="m3-numbered">${n.top_jobs.map(e=>t`<li>${e}</li>`)}</ol>`:t`<p class="m3-supporting">No recorded jobs.</p>`}</section>
        <section class="m3-card">${x(`triangle-alert`,`Last known pains`)}${n.top_pains?.length?t`<ul class="m3-list">${n.top_pains.map(e=>t`<li class="m3-list-item"><span class="m3-lead tone-negative">${S(`triangle-alert`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap">${e}</div></div></li>`)}</ul>`:t`<p class="m3-supporting">No recorded pains.</p>`}</section>
      </div>`:o}
      ${n.rationale||n.validate||n.observed_visitors||n.topic_visitors?t`<section class="m3-card">${x(`lightbulb`,`Hypothesis & evidence`)}
        <dl class="m3-defs">
          ${n.observed_visitors?t`<dt>Role evidence in window</dt><dd>${r.num(n.observed_visitors)} visitors (${r.pct(n.observed_share||0)})</dd>`:o}
          ${n.topic_visitors?t`<dt>Related topic readers</dt><dd>${r.num(n.topic_visitors)} visitors</dd>`:o}
          ${n.rationale?t`<dt>Why we assumed it</dt><dd>${n.rationale}</dd>`:o}
          ${n.validate?t`<dt>How to check</dt><dd>${n.validate}</dd>`:o}
        </dl>
      </section>`:o}
    </article>`}detail(e,n){let r=_(),i=window.uxa,a=r.gc(n.group),o=n.trend&&n.trend.change,s=n.identity_source===`team`?`, named from your sedcard`:n.identity_source===`unexplained`?`, not explained by any hypothesis`:``;return t`<article class="m3-detail" aria-label=${`Persona ${n.alias}`} style="--gc:${a};--gshape:var(--md-shape-${r.gshape(n.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${S(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${E(i.avatar(n,84))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${n.alias}, ${n.title} ${E(r.ev(n.claims.identity))}</h2>
          <p class="m3-supporting">${S(n.group.icon,`sm`)} ${n.group.label}, ${r.num(n.visitors)} visitors, ${r.pct(n.share)} of engaged visitors${s}</p>
          <p class="m3-body-large">${n.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`,n.id)}>Journey map</md-filled-button>
            <md-filled-tonal-button @click=${()=>K(n,this.sharePeriod(e))}>
              <span slot="icon">${S(`share-2`,``,!1)}</span>Share brief
            </md-filled-tonal-button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`jobs`,n.id)}>Jobs</button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`pains`,n.id)}>Pains</button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${y([{icon:`target`,label:`Converts`,value:r.pct(n.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:r.pct(n.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction / visit`,value:n.metrics.friction_per_session},{icon:`gauge`,label:`Intent (0–100)`,value:n.metrics.avg_intent},{icon:`trending-up`,label:`30-day change`,value:o==null?`–`:`${o>0?`+`:``}${Math.round(100*o)}%`}],`compact`)}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${e=>{this.tab=e.target.activeTabIndex}}>
        ${q.map(e=>t`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${q[this.tab]}>${this.panel(e,n)}</div>
    </article>`}panel(e,n){let r=_(),i=r.gc(n.group);switch(this.tab){case 0:return E(r.whoCards(e,n));case 1:return t`<div class="m3-grid-2">
        <section class="m3-card">${x(`target`,`Jobs to be done`,E(r.ev(n.claims.jobs)))}${n.jobs.length?t`<ol class="m3-numbered">${n.jobs.map(e=>t`<li>${e}</li>`)}</ol>`:t`<p class="m3-supporting">No task fits this role yet or reaches 10% of this persona.</p>`}
          ${Y(n.jobs_also_seen,r)}</section>
        <section class="m3-card">${x(`list-checks`,`Tasks and how well they go`,n.tasks[0]?E(r.ev(n.tasks[0].claims.success)):o)}
          ${E(r.bars(n.goals,{label:`task`,value:`success_rate`,fmt:e=>r.pct(e),max:1,color:i,tip:e=>`${e.task}: ${r.pct(e.success_rate)} success across ${r.num(e.visitors)} visitors`}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${x(`triangle-alert`,`Pains`)}
          ${n.pains.length?t`<ul class="m3-list">${n.pains.slice(0,5).map(e=>t`<li class="m3-list-item"><span class="m3-lead tone-negative">${S(r.SIGNAL_ICON[e.signal]||`triangle-alert`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${r.pct(e.share)} of this persona ${E(r.ev(e.claims.cause,{compact:!0}))}</div></div></li>`)}</ul>`:t`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${x(`book-open`,`Needs`,E(r.ev(n.claims.needs)))}${E(r.bars(n.needs.content_needs.filter(e=>e.core!==!1).slice(0,6),{value:`share`,fmt:e=>r.pct(e),max:1,color:i}))}
          ${Y(n.needs.content_needs.filter(e=>e.core===!1).slice(0,3),r)}
          ${n.needs.content_gaps.length?t`<p class="m3-note">${S(`search-x`,`sm`)} ${n.needs.content_gaps_basis===`measured`?`Searches that find nothing`:`Searches they struggle with`}: ${n.needs.content_gaps.slice(0,4).map(e=>`“${e.label||e.query}”`).join(`, `)}</p>`:o}</section>
      </div>`;case 2:return t`<section class="m3-card">${x(`route`,`Journey at a glance`)}
        <ol class="m3-stage-chain">${n.journey_map.stages.map(e=>t`<li class="m3-stage">
          <span class="m3-stage-icon">${S(r.STAGE_ICON[e.stage]||`flag`)}</span>
          <span class="m3-list-headline">${r.cap(e.stage)}</span>
          <span class="m3-list-supporting">${r.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${S(r.FEEL_ICON[e.feeling],`sm`)} ${r.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${()=>this.go(`journeys`)}>Open ${n.alias}'s journey map</md-filled-button></div></section>`;default:return t`<div class="m3-stack">
        ${n.hypothesis?t`<section class="m3-card">${x(`lightbulb`,n.identity_source===`team`?`Original hypothesis: ${n.hypothesis.alias}, ${n.hypothesis.title}`:`Our hypothesis: ${n.hypothesis.alias}, ${n.hypothesis.title}`)}
          ${n.identity_source===`team`?t`<p class="m3-supporting">Your sedcard's name is used instead.</p>`:o}
          <p>${n.hypothesis.summary||``}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${n.hypothesis.rationale||``}</dd>
            <dt>How to check</dt><dd>${n.hypothesis.validate||``}</dd>
            <dt>Match with the data</dt><dd>${O(n.hypothesis.fit.score)}, ${D(n.hypothesis.fit.score).toLowerCase()} (${A(n.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${n.hypothesis.origin||``}</dd></dl>
          <div class="m3-expanders">${k()}</div>
          ${String(n.hypothesis.id).startsWith(`draft_`)&&f()?.can(`editor`)?t`<div class="m3-actions"><md-text-button data-remove-hyp=${n.hypothesis.id}>Remove this accepted draft</md-text-button></div>`:o}
        </section>`:o}
        ${n.draft?E(r.draftPanel(n)):o}
        ${n.team_card?t`<section class="m3-card">
          ${E(r.teamCardPanel(n))}
          <div class="m3-actions" style="margin-top:16px">
            <md-outlined-button @click=${()=>j({cardId:n.team_card.card_id,edit:!1})}>
              <span slot="icon">${S(`eye`,``,!1)}</span>View sedcard
            </md-outlined-button>
            ${f()?.can(`editor`)?t`<md-filled-tonal-button @click=${()=>j({cardId:n.team_card.card_id,edit:!0})}>
              <span slot="icon">${S(`pencil`,``,!1)}</span>Edit sedcard
            </md-filled-tonal-button>`:o}
          </div>
        </section>`:o}
        <section class="m3-card">${E(r.historyPanel(n))}</section>
      </div>`}}render(){let e=this.data;if(!e)return o;let n=e.dormant_personas||[];if(!e.personas.length&&!n.length)return t`${w(`Personas`,v(e,!1),void 0,b(this,`personas`))}<p class="m3-supporting">Not enough active personas in this period.</p>`;let r=_(),i=e._persona,a=e._group,s=e._dormant,c=e.cards?.uploaded||0,l=f()?.can(`editor`),u=t`<div class="m3-filter-row" role="group" aria-label="Filters">
      <uxa-period-filter .data=${e} period=${f()?.state().period||``} tab="personas"></uxa-period-filter>
      <span class="m3-sort-group" role="group" aria-label="Sort persona groups">
        ${[[`share`,`By share`],[`conv`,`By conversion`],[`friction`,`By friction`]].map(([e,n])=>t`
          <button type="button" class="m3-sort-pill" aria-pressed=${this.sortBy===e?`true`:`false`} @click=${()=>{this.sortBy=e}}>${n}</button>`)}
      </span>
      ${c?t`<button type="button" class="m3-assist" @click=${()=>j()}>
        ${S(`id-card`,`sm`)} ${l?`Edit`:`View`} uploaded personas (${c})
      </button>`:o}
    </div>`;return t`
      ${w(`Personas`,`${v(e,!1)}. ${e.personas.length} personas in ${e.groups.length} groups, from behaviour tested against our hypotheses.`+(e.metrics?.bounced_visitors?` ${r.num(e.metrics.engaged_visitors)} engaged visitors (${r.num(e.metrics.bounced_visitors)} single-page visits excluded).`:``)+(n.length?` ${n.length} dormant or low-volume in the drawer below.`:``),C(this,`personas`,i?`Print ${i.alias}'s brief or save it as PDF`:`Print or save as PDF`),u)}
      <div class="m3-list-detail ${i||a||s?`has-detail`:``}">
        ${this.list(e)}
        <div class="m3-detail-pane">
          ${i?this.detail(e,i):a?this.groupDetail(e,a):s?this.dormantDetail(e,s):this.empty(e)}
        </div>
      </div>`}};customElements.define(`uxa-personas`,J);function Y(e,n){return e?.length?t`<p class="m3-note">Also seen, but not typical for this persona: ${e.map(e=>`${e.label} (${n.pct(e.share)})`).join(`; `)}</p>`:o}function X(e,t){let n=e.overlaps_with?`, overlapping with ${e.overlaps_with}.`:`, but they did not form a separate group.`;return e.observed_visitors?`${t.num(e.observed_visitors)} visitors (${t.pct(e.observed_share)}) showed this role's behaviour${n}`:e.topic_visitors?`${t.num(e.topic_visitors)} visitors read related pages${n}`:e.overlaps_with?`Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.`:`Too few visitors matched this behaviour in this period.`}export{J as UxaPersonas};