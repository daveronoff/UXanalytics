import{C as e,D as t,E as n,F as r,H as i,O as a,P as o,R as s,S as c,T as l,V as u,k as d,w as f,x as p}from"../shell.js";import{t as m}from"./focusable-C6QePIIu.js";import"./filled-button-CYoe0gx5.js";import"./filled-tonal-button-CHhh_o48.js";import"./outlined-button-LPBlF5NZ.js";import{n as h,t as g}from"./api-CQKtp3If.js";import{a as _,c as v,f as y,l as b,n as x,o as S,r as C,s as w,t as T,u as E}from"./ui-CWNZ2aEw.js";import{a as D,i as O,n as k,r as A,t as j}from"./sedcard-manager-D0E0h5xi.js";var M=Symbol(`animateIndicator`),N=m(o),P=class extends N{get selected(){return this.active}set selected(e){this.active=e}constructor(){super(),this.isTab=!0,this.active=!1,this.hasIcon=!1,this.iconOnly=!1,this.fullWidthIndicator=!1,this.internals=this.attachInternals(),this.internals.role=`tab`,this.addEventListener(`keydown`,this.handleKeydown.bind(this))}render(){let e=s`<div class="indicator"></div>`;return s`<div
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
        ${this.fullWidthIndicator?r:e}
      </div>
      ${this.fullWidthIndicator?e:r}
    </div>`}getContentClasses(){return{"has-icon":this.hasIcon,"has-label":!this.iconOnly}}updated(){this.internals.ariaSelected=String(this.active)}async handleKeydown(e){await 0,e.defaultPrevented||(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this.click())}handleContentClick(e){e.stopPropagation(),this.click()}[M](e){if(!this.indicator)return;this.indicator.getAnimations().forEach(e=>{e.cancel()});let t=this.getKeyframes(e);t!==null&&this.indicator.animate(t,{duration:250,easing:p.EMPHASIZED})}getKeyframes(e){let t=F();if(!this.active)return t?[{opacity:1},{transform:`none`}]:null;let n={},r=e.indicator?.getBoundingClientRect()??{},i=r.left,a=r.width,o=this.indicator.getBoundingClientRect(),s=o.left,c=a/o.width;return!t&&i!==void 0&&s!==void 0&&!isNaN(c)?n.transform=`translateX(${(i-s).toFixed(4)}px) scaleX(${c.toFixed(4)})`:n.opacity=0,[n,{transform:`none`}]}handleSlotChange(){this.iconOnly=!1;for(let e of this.assignedDefaultNodes){let t=e.nodeType===Node.TEXT_NODE&&!!e.wholeText.match(/\S/);if(e.nodeType===Node.ELEMENT_NODE||t)return}this.iconOnly=!0}handleIconSlotChange(){this.hasIcon=this.assignedIcons.length>0}};d([t({type:Boolean,reflect:!0,attribute:`md-tab`})],P.prototype,`isTab`,void 0),d([t({type:Boolean,reflect:!0})],P.prototype,`active`,void 0),d([t({type:Boolean})],P.prototype,`selected`,null),d([t({type:Boolean,attribute:`has-icon`})],P.prototype,`hasIcon`,void 0),d([t({type:Boolean,attribute:`icon-only`})],P.prototype,`iconOnly`,void 0),d([l(`.indicator`)],P.prototype,`indicator`,void 0),d([n()],P.prototype,`fullWidthIndicator`,void 0),d([e({flatten:!0})],P.prototype,`assignedDefaultNodes`,void 0),d([f({slot:`icon`,flatten:!0})],P.prototype,`assignedIcons`,void 0);function F(){return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var I=class extends o{get activeTab(){return this.tabs.find(e=>e.active)??null}set activeTab(e){e&&this.activateTab(e)}get activeTabIndex(){return this.tabs.findIndex(e=>e.active)}set activeTabIndex(e){let t=()=>{let t=this.tabs[e];t&&this.activateTab(t)};this.slotElement?t():this.updateComplete.then(t)}get focusedTab(){return this.tabs.find(e=>e.matches(`:focus-within`))}constructor(){super(),this.autoActivate=!1,this.internals=this.attachInternals(),this.internals.role=`tablist`,this.addEventListener(`keydown`,this.handleKeydown.bind(this)),this.addEventListener(`keyup`,this.handleKeyup.bind(this)),this.addEventListener(`focusout`,this.handleFocusout.bind(this))}async scrollToTab(e){await this.updateComplete;let{tabs:t}=this;if(e??=this.activeTab,!e||!t.includes(e)||!this.tabsScrollerElement)return;for(let e of this.tabs)await e.updateComplete;let n=e.offsetLeft,r=e.offsetWidth,i=this.scrollLeft,a=this.offsetWidth,o=n-48,s=n+r-a+48,c=Math.min(o,Math.max(s,i)),l=this.focusedTab?`auto`:`instant`;this.tabsScrollerElement.scrollTo({behavior:l,top:0,left:c})}render(){return s`
      <div class="tabs">
        <slot
          @slotchange=${this.handleSlotChange}
          @click=${this.handleTabClick}></slot>
      </div>
      <md-divider part="divider"></md-divider>
    `}async handleTabClick(e){let t=e.target;await 0,e.defaultPrevented||!L(t)||t.active||this.activateTab(t)}activateTab(e){let{tabs:t}=this,n=this.activeTab;if(t.includes(e)&&n!==e){for(let n of t)n.active=n===e;if(n){if(!this.dispatchEvent(new Event(`change`,{bubbles:!0,cancelable:!0}))){for(let e of t)e.active=e===n;return}e[M](n)}this.updateFocusableTab(e),this.scrollToTab(e)}}updateFocusableTab(e){for(let t of this.tabs)t.tabIndex=t===e?0:-1}async handleKeydown(e){await 0;let t=e.key===`ArrowLeft`,n=e.key===`ArrowRight`,r=e.key===`Home`,i=e.key===`End`;if(e.defaultPrevented||!t&&!n&&!r&&!i)return;let{tabs:a}=this;if(a.length<2)return;e.preventDefault();let o;if(r||i)o=r?0:a.length-1;else{let e=getComputedStyle(this).direction===`rtl`?t:n,{focusedTab:r}=this;if(!r)o=e?0:a.length-1;else{let t=this.tabs.indexOf(r);o=e?t+1:t-1,o>=a.length?o=0:o<0&&(o=a.length-1)}}let s=a[o];s.focus(),this.autoActivate?this.activateTab(s):this.updateFocusableTab(s)}handleKeyup(){this.scrollToTab(this.focusedTab??this.activeTab)}handleFocusout(){if(this.matches(`:focus-within`))return;let{activeTab:e}=this;e&&this.updateFocusableTab(e)}handleSlotChange(){let e=this.tabs[0];!this.activeTab&&e&&this.activateTab(e),this.scrollToTab(this.activeTab)}};d([f({flatten:!0,selector:`[md-tab]`})],I.prototype,`tabs`,void 0),d([t({type:Number,attribute:`active-tab-index`})],I.prototype,`activeTabIndex`,null),d([t({type:Boolean,attribute:`auto-activate`})],I.prototype,`autoActivate`,void 0),d([l(`.tabs`)],I.prototype,`tabsScrollerElement`,void 0),d([l(`slot`)],I.prototype,`slotElement`,void 0);function L(e){return e instanceof HTMLElement&&e.hasAttribute(`md-tab`)}var R=u`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;R.styleSheet;var z=class extends I{};z.styles=[R],z=d([a(`md-tabs`)],z);var B=class extends P{constructor(){super(...arguments),this.fullWidthIndicator=!0}},V=u`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;V.styleSheet;var H=u`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;H.styleSheet;var U=class extends B{};U.styles=[H,V],U=d([a(`md-secondary-tab`)],U);var W=class extends o{constructor(...e){super(...e),this.open=!1,this.loading=!1,this.busy=!1,this.error=``,this.copied=!1,this.persona=null,this.periodCtx={},this.current=null,this.links=[],this.expiry=``}static{this.properties={open:{state:!0},loading:{state:!0},busy:{state:!0},error:{state:!0},copied:{state:!0},persona:{state:!0},periodCtx:{state:!0},current:{state:!0},links:{state:!0},expiry:{state:!0}}}createRenderRoot(){return this}async show(e,t={}){this.persona=e,this.periodCtx=t,this.open=!0,this.loading=!0,this.error=``,this.copied=!1,this.current=null,this.links=[],await this.updateComplete,this.querySelector(`md-dialog`)?.show(),await this.ensureLink(!1)}close(){this.open=!1,this.querySelector(`md-dialog`)?.close()}fullUrl(e){return`${location.origin}${e.url}`}async refreshList(){if(!this.persona)return;let e=await g(`/api/personas/${encodeURIComponent(this.persona.id)}/share-links`);this.links=e.links||[]}async ensureLink(e){if(this.persona){this.busy=!0,this.error=``;try{let t=await h(`POST`,`/api/personas/${encodeURIComponent(this.persona.id)}/share-links`,{period:this.periodCtx.period||null,from:this.periodCtx.from||null,to:this.periodCtx.to||null,fresh:e,...this.expiry===``?{}:{expires_in_days:Number(this.expiry)}});this.current=t,await this.refreshList()}catch(e){this.error=e instanceof Error?e.message:`Could not create share link.`}finally{this.loading=!1,this.busy=!1}}}async copyUrl(e){try{await navigator.clipboard.writeText(this.fullUrl(e)),this.copied=!0,setTimeout(()=>{this.copied=!1},2e3)}catch{this.error=`Could not copy to clipboard — please select and copy the link manually.`}}canRevoke(e){let t=i();if(!t||t.can(`editor`))return!0;let n=t.me().user;return!!e.created_by&&!!n&&(e.created_by===n.email||e.created_by===n.name)}async revoke(e){if(this.persona){this.busy=!0,this.error=``;try{await h(`DELETE`,`/api/personas/${encodeURIComponent(this.persona.id)}/share-links/${encodeURIComponent(e.token)}`),this.current?.token===e.token&&(this.current=null),await this.refreshList(),!this.current&&this.links.length&&(this.current=this.links[0])}catch(e){this.error=e instanceof Error?e.message:`Could not revoke link.`}finally{this.busy=!1}}}expiryText(e){return e.expires_at?` · Expires ${this.formatDate(e.expires_at+`T12:00:00`)}`:``}formatDate(e){if(!e)return``;try{return new Date(e).toLocaleDateString(void 0,{month:`short`,day:`numeric`,year:`numeric`})}catch{return``}}render(){let e=this.persona,t=this.current;return s`<md-dialog ?open=${this.open} @closed=${()=>{this.open=!1}} style="min-width:min(540px,92vw);max-width:600px">
      <div slot="headline" style="display:flex;align-items:center;gap:10px">
        ${S(`share-2`)}
        <span>Share ${e?`${e.alias}'s`:`persona`} manager brief</span>
      </div>
      <div slot="content" style="display:flex;flex-direction:column;gap:14px">
        <p class="m3-supporting" style="margin:0">
          Creates a single-page, manager-level summary with primary JTBD, KPIs, journey stages, tasks, needs, and obstacles.
          Anyone with the link can view or print it as PDF without signing in (cohort-level k-anonymous data only).
        </p>

        ${this.periodCtx.label?s`<div class="m3-note" style="margin:0">
          Linked period: <strong>${this.periodCtx.label}</strong>
        </div>`:r}

        <label class="m3-supporting" style="display:flex;align-items:center;gap:8px;margin:0">Link expires
          <select aria-label="Link expiry for the next link" .value=${this.expiry}
            @change=${e=>{this.expiry=e.target.value}}
            style="padding:6px 8px;border-radius:8px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);font:inherit">
            <option value="">Workspace default</option><option value="0">Never</option>
            <option value="30">After 30 days</option><option value="90">After 90 days</option><option value="365">After 1 year</option>
          </select>
          <span>applies to the next new link</span></label>

        ${this.error?s`<p class="m3-supporting" style="color:var(--md-sys-color-error);margin:0">${this.error}</p>`:r}

        ${this.loading?s`<p class="m3-supporting" style="margin:0">Creating public share link…</p>`:t?s`
            <div style="display:flex;gap:8px;align-items:center">
              <input type="text" readonly .value=${this.fullUrl(t)}
                aria-label="Public share link"
                @focus=${e=>e.target.select()}
                style="flex:1;min-width:0;padding:10px 12px;border-radius:8px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);font:inherit;font-size:13px" />
              <md-filled-button ?disabled=${this.busy} @click=${()=>this.copyUrl(t)}>
                ${this.copied?`Copied!`:`Copy link`}
              </md-filled-button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <md-filled-tonal-button @click=${()=>window.open(t.url,`_blank`,`noopener`)}>
                <span slot="icon">${S(`external-link`,``,!1)}</span>Open brief
              </md-filled-tonal-button>
              <md-outlined-button ?disabled=${this.busy} @click=${()=>this.ensureLink(!0)}>
                New link
              </md-outlined-button>
            </div>
            <p class="m3-supporting" style="margin:0" data-share-expiry-note>${t.expires_at?`This link stops working after ${this.formatDate(t.expires_at+`T12:00:00`)}.`:`This link does not expire. You can revoke it below at any time.`}</p>
          `:s`
            <div>
              <md-filled-button ?disabled=${this.busy} @click=${()=>this.ensureLink(!0)}>
                Create public link
              </md-filled-button>
            </div>
          `}

        ${this.links.length?s`
          <div style="border-top:1px solid var(--md-sys-color-outline-variant);padding-top:12px">
            <div class="m3-label-medium" style="margin-bottom:8px;color:var(--md-sys-color-on-surface-variant)">
              Active public links for ${e?.alias||`this persona`} (${this.links.length})
            </div>
            <ul class="m3-list" style="margin:0;padding:0;display:flex;flex-direction:column;gap:6px">
              ${this.links.map(e=>s`
                <li style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;background:var(--md-sys-color-surface-container-low);font-size:12.5px">
                  <div style="min-width:0;flex:1">
                    <div style="font-family:monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.url}</div>
                    <div class="m3-supporting" style="font-size:11.5px;margin:0">
                      ${e.period||(e.from&&e.to?`${e.from} – ${e.to}`:`Default period`)}
                      ${e.created_at?` · Created ${this.formatDate(e.created_at)}`:``}${this.expiryText(e)}
                    </div>
                  </div>
                  <div style="display:flex;gap:4px;flex-shrink:0">
                    <md-text-button @click=${()=>this.copyUrl(e)}>Copy</md-text-button>
                    ${this.canRevoke(e)?s`<md-text-button ?disabled=${this.busy} @click=${()=>this.revoke(e)}>Revoke</md-text-button>`:r}
                  </div>
                </li>
              `)}
            </ul>
          </div>
        `:r}
      </div>
      <div slot="actions">
        <md-text-button @click=${()=>this.close()}>Done</md-text-button>
      </div>
    </md-dialog>`}};customElements.get(`uxa-persona-share-dialog`)||customElements.define(`uxa-persona-share-dialog`,W);var G=null;function K(e,t={}){return G&&G.isConnected||(G=document.createElement(`uxa-persona-share-dialog`),document.body.appendChild(G)),G.show(e,t)}var q=[`Profile`,`Jobs and pains`,`Journey`,`Evidence`],J=class extends T{constructor(...e){super(...e),this.tab=0,this.sortBy=`share`}static{this.properties={...T.properties,tab:{state:!0},sortBy:{state:!0}}}sortedGroups(e){let t=[...e.groups||[]];return this.sortBy===`conv`?t.sort((e,t)=>(t.metrics?.conversion_rate||0)-(e.metrics?.conversion_rate||0)):this.sortBy===`friction`?t.sort((e,t)=>(t.metrics?.friction_per_session||0)-(e.metrics?.friction_per_session||0)):t.sort((e,t)=>(t.share||0)-(e.share||0))}list(e){let t=_(),n=window.uxa,i=e.dormant_personas||[];return s`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${this.sortedGroups(e).map(i=>{let a=`group:${i.id}`,o=this.scope===a;return s`<section class="m3-pgroup" aria-labelledby=${`pg-${i.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${i.id}`} style="--gc:${t.gc(i)};--gshape:var(--md-shape-${t.gshape(i)})">
          <button type="button" class="m3-pgroup-btn ${o?`selected`:``}" aria-current=${o?`true`:`false`}
            @click=${e=>{this.tab=0,this.go(`personas`,o?`all`:a,o?null:e.currentTarget)}}>
            <span class="m3-swatch sm">${S(i.icon)}</span><span class="m3-pgroup-name">${i.label}</span>
            <span class="m3-pgroup-share">${t.pct(i.share)} of engaged visitors</span></button></h2>
        <ul class="m3-list m3-pgroup-list">${i.personas.map(i=>{let a=e.personas.find(e=>e.id===i),o=i===this.scope;return s`<li><button class="m3-list-item interactive ${o?`selected`:``}" aria-current=${o?`true`:`false`}
              style="--gc:${t.gc(a.group)}" @click=${e=>{this.tab=0,this.go(`personas`,o?`all`:a.id,o?null:e.currentTarget)}}>
            <span class="m3-lead">${E(n.avatar(a,40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${a.alias}
              ${a.continuity&&a.continuity.emerging?s`<span class="m3-badge-new">New</span>`:r}</span>
              <span class="m3-list-supporting">${a.title}</span></span>
            <span class="m3-trailing">${t.pct(a.share)}</span></button></li>`})}</ul></section>`})}
      ${i.length?s`<details class="m3-dormant-drawer" ?open=${!!e._dormant}>
        <summary class="m3-dormant-head">
          ${S(`history`,`sm`)}<span>Dormant &amp; low-volume</span>
          <span class="m3-count">${i.length}</span>
          ${S(`chevron-down`,`sm m3-dormant-chev`)}
        </summary>
        <ul class="m3-list m3-dormant-list">${i.map(e=>{let r=e.id===this.scope;return s`<li><button type="button" class="m3-list-item interactive m3-dormant-item ${r?`selected`:``}" aria-current=${r?`true`:`false`}
              @click=${t=>{this.tab=0,this.go(`personas`,r?`all`:e.id,r?null:t.currentTarget)}}>
            <span class="m3-lead">${E(n.avatar(e,36,{dormant:!0}))}</span>
            <span class="m3-list-text">
              <span class="m3-list-headline">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
              <span class="m3-list-supporting">${e.title}</span>
            </span>
            <span class="m3-trailing">${e.last_share==null?`–`:t.pct(e.last_share)}</span>
          </button></li>`})}</ul>
      </details>`:r}
    </nav>`}groupDetail(e,t){let n=_(),i=window.uxa,a=n.gc(t),o=t.personas.map(t=>e.personas.find(e=>e.id===t)).filter(Boolean);return s`<article class="m3-detail" aria-label=${`Persona group ${t.label}`} style="--gc:${a};--gshape:var(--md-shape-${n.gshape(t)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${S(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        <span class="m3-swatch lg">${S(t.icon)}</span>
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.label}</h2>
          <p class="m3-supporting">${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors · ${o.length} persona${o.length===1?``:`s`}</p>
          <p class="m3-body-large">Aggregated behaviour for all personas in ${t.label}. Choose any persona below to inspect their individual journeys, jobs and pains.</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`)}>Group journey map</md-filled-button>
            <md-text-button @click=${()=>this.go(`jobs`)}>Jobs to be done</md-text-button>
            <md-text-button @click=${()=>this.go(`pains`)}>Pains and needs</md-text-button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${t.metrics?y([{icon:`target`,label:`Converts`,value:n.pct(t.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:n.pct(t.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction per visit`,value:(t.metrics.friction_per_session??0).toFixed(2)},{icon:`layers`,label:`Pages per visit`,value:(t.metrics.pages_per_session??0).toFixed(1)}],`compact`):r}
      <section class="m3-card">${x(`users`,`Personas in ${t.label}`)}
        <ul class="m3-list divided">${o.map(e=>s`<li class="m3-list-item">
          <span class="m3-lead">${E(i.avatar(e,44))}</span>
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
    </article>`}empty(e){let t=_(),n=e.cards?.uploaded||0,a=i()?.can(`editor`);return s`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${S(`users`,`lg`)}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p>
        ${n?s`<div class="m3-actions" style="justify-content:center;margin-top:12px">
          <md-filled-tonal-button @click=${()=>j()}>
            <span slot="icon">${S(a?`pencil`:`eye`,``,!1)}</span>${a?`View & edit`:`View`} uploaded personas (${n})
          </md-filled-tonal-button>
        </div>`:r}
      </section>
      ${e.unsupported_hypotheses.length?s`<section class="m3-card outlined">${x(`circle-x`,`Hypotheses without their own behaviour group`)}
        <p class="m3-supporting">These audiences did not form a separate behaviour group in this period—either because they are too small, land on a single page, or overlap with a larger persona.</p>
        <ul class="m3-list">${e.unsupported_hypotheses.map(n=>{let r=(e.dormant_personas||[]).find(e=>e.id===`hyp:${n.id}`||e.alias===n.alias&&e.title===n.title),i=s`<span class="m3-lead tone-neutral">${S(`user`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${n.alias}, ${n.title} ${E(t.ev({basis:`assumption`,confidence:`low`,why:n.rationale,validate:n.validate}))}</div>
            <div class="m3-list-supporting">${n.summary||``} ${X(n,t)}</div></div>`;return r?s`<li><button type="button" class="m3-list-item interactive" @click=${()=>this.go(`personas`,r.id)}>${i}</button></li>`:s`<li class="m3-list-item">${i}</li>`})}</ul></section>`:r}
      ${E(t.continuityCard(e))}
      ${i()?.can(`editor`)?s`<p class="m3-supporting">${S(`id-card`,`sm`)} Upload your team's own persona sedcards, review drafted hypotheses and manage share links in the
        <a href="/admin/personas" data-tab-link="personas-setup">Persona studio</a>.</p>`:r}
    </div>`}sharePeriod(e){let t=i()?.state().period||``,n=e.period?.label||``;if(t.includes(`_`)){let[e,r]=t.split(`_`,2);return{from:e,to:r,label:n}}return t?{period:t,label:n}:{label:n}}dormantDetail(e,t){let n=_(),a=window.uxa,o=t.history||[],c=o.map(e=>e.share).filter(e=>e!=null);return s`<article class="m3-detail" aria-label=${`Dormant persona ${t.alias}`}>
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${S(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero m3-hero-dormant">
        ${E(a.avatar(t,84,{dormant:!0}))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.alias}, ${t.title} <span class="m3-dormant-badge status-${t.status}">${t.status_label}</span></h2>
          <p class="m3-supporting">${t.group?.icon?S(t.group.icon,`sm`):r} ${t.group?.label||`Unassigned`}${t.role?` · ${t.role}`:``}${t.last_seen?` · Last seen ${n.fmtDate(t.last_seen)}`:``}${t.last_share==null?``:` (${n.pct(t.last_share,1)})`}</p>
          ${t.status_detail?s`<p class="m3-body-medium">${t.status_detail}</p>`:r}
          ${t.summary?s`<p class="m3-body-large">${t.summary}</p>`:r}
          <div class="m3-actions">
            ${t.status===`low_in_period`&&t.can_expand_period?s`<md-filled-tonal-button @click=${()=>i()?.navigate(`personas`,t.id,``,`90d`)}>
              <span slot="icon">${S(`calendar`,``,!1)}</span>Expand period to 90 days</md-filled-tonal-button>`:r}
            ${t.overlaps_persona?s`<md-filled-tonal-button @click=${()=>this.go(`personas`,t.overlaps_persona)}>
              Open ${t.overlaps_with||`overlapping persona`}</md-filled-tonal-button>`:r}
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button>
          </div>
        </div>
      </section>
      ${t.metrics?y([{icon:`target`,label:`Last converts`,value:t.metrics.conversion_rate==null?`–`:n.pct(t.metrics.conversion_rate)},{icon:`circle-check`,label:`Last task success`,value:t.metrics.task_success_rate==null?`–`:n.pct(t.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Last friction / visit`,value:t.metrics.friction_per_session==null?`–`:t.metrics.friction_per_session.toFixed(2)},{icon:`layers`,label:`Last pages / visit`,value:t.metrics.pages_per_session==null?`–`:t.metrics.pages_per_session.toFixed(1)}],`compact`):r}
      ${o.length?s`<section class="m3-card">${x(`clock`,`Snapshot history`)}
        <p class="m3-supporting">${t.first_seen?`First seen ${n.fmtDate(t.first_seen)}`:``}${t.last_seen?` · Last seen ${n.fmtDate(t.last_seen)}`:``}</p>
        ${c.length>=2?s`<div style="margin:8px 0">${E(n.sparkline(c,`var(--md-sys-color-on-surface-variant)`,260,40))}</div>`:r}
        <div class="chain" style="margin-top:8px">${o.map(e=>s`<span class="pill plain"
          data-tip=${e.visitors==null?`Below k-anonymity threshold`:`${n.num(e.visitors)} visitors`}>${n.fmtDate(e.date)}: ${e.share==null?`–`:n.pct(e.share,1)}</span>`)}</div>
      </section>`:r}
      ${t.top_jobs?.length||t.top_pains?.length?s`<div class="m3-grid-2">
        <section class="m3-card">${x(`target`,`Last known jobs`)}${t.top_jobs?.length?s`<ol class="m3-numbered">${t.top_jobs.map(e=>s`<li>${e}</li>`)}</ol>`:s`<p class="m3-supporting">No recorded jobs.</p>`}</section>
        <section class="m3-card">${x(`triangle-alert`,`Last known pains`)}${t.top_pains?.length?s`<ul class="m3-list">${t.top_pains.map(e=>s`<li class="m3-list-item"><span class="m3-lead tone-negative">${S(`triangle-alert`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap">${e}</div></div></li>`)}</ul>`:s`<p class="m3-supporting">No recorded pains.</p>`}</section>
      </div>`:r}
      ${t.rationale||t.validate||t.observed_visitors||t.topic_visitors?s`<section class="m3-card">${x(`lightbulb`,`Hypothesis & evidence`)}
        <dl class="m3-defs">
          ${t.observed_visitors?s`<dt>Role evidence in window</dt><dd>${n.num(t.observed_visitors)} visitors (${n.pct(t.observed_share||0)})</dd>`:r}
          ${t.topic_visitors?s`<dt>Related topic readers</dt><dd>${n.num(t.topic_visitors)} visitors</dd>`:r}
          ${t.rationale?s`<dt>Why we assumed it</dt><dd>${t.rationale}</dd>`:r}
          ${t.validate?s`<dt>How to check</dt><dd>${t.validate}</dd>`:r}
        </dl>
      </section>`:r}
    </article>`}detail(e,t){let n=_(),r=window.uxa,i=n.gc(t.group),a=t.trend&&t.trend.change,o=t.identity_source===`team`?`, named from your sedcard`:t.identity_source===`unexplained`?`, not explained by any hypothesis`:``;return s`<article class="m3-detail" aria-label=${`Persona ${t.alias}`} style="--gc:${i};--gshape:var(--md-shape-${n.gshape(t.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${()=>this.go(`personas`,`all`)}>${S(`arrow-back`)}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${E(r.avatar(t,84))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.alias}, ${t.title} ${E(n.ev(t.claims.identity))}</h2>
          <p class="m3-supporting">${S(t.group.icon,`sm`)} ${t.group.label}, ${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors${o}</p>
          <p class="m3-body-large">${t.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${()=>this.go(`journeys`,t.id)}>Journey map</md-filled-button>
            <md-filled-tonal-button @click=${()=>K(t,this.sharePeriod(e))}>
              <span slot="icon">${S(`share-2`,``,!1)}</span>Share brief
            </md-filled-tonal-button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`jobs`,t.id)}>Jobs</button>
            <button type="button" class="m3-btn-sec" @click=${()=>this.go(`pains`,t.id)}>Pains</button>
            <md-text-button @click=${()=>this.go(`personas`,`all`)}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${y([{icon:`target`,label:`Converts`,value:n.pct(t.metrics.conversion_rate)},{icon:`circle-check`,label:`Task success`,value:n.pct(t.metrics.task_success_rate)},{icon:`triangle-alert`,label:`Friction / visit`,value:t.metrics.friction_per_session},{icon:`gauge`,label:`Intent (0–100)`,value:t.metrics.avg_intent},{icon:`trending-up`,label:`30-day change`,value:a==null?`–`:`${a>0?`+`:``}${Math.round(100*a)}%`}],`compact`)}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${e=>{this.tab=e.target.activeTabIndex}}>
        ${q.map(e=>s`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${q[this.tab]}>${this.panel(e,t)}</div>
    </article>`}panel(e,t){let n=_(),a=n.gc(t.group);switch(this.tab){case 0:return E(n.whoCards(e,t));case 1:return s`<div class="m3-grid-2">
        <section class="m3-card">${x(`target`,`Jobs to be done`,E(n.ev(t.claims.jobs)))}${t.jobs.length?s`<ol class="m3-numbered">${t.jobs.map(e=>s`<li>${e}</li>`)}</ol>`:s`<p class="m3-supporting">No task fits this role yet or reaches 10% of this persona.</p>`}
          ${Y(t.jobs_also_seen,n)}</section>
        <section class="m3-card">${x(`list-checks`,`Tasks and how well they go`,t.tasks[0]?E(n.ev(t.tasks[0].claims.success)):r)}
          ${E(n.bars(t.goals,{label:`task`,value:`success_rate`,fmt:e=>n.pct(e),max:1,color:a,tip:e=>`${e.task}: ${n.pct(e.success_rate)} success across ${n.num(e.visitors)} visitors`}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${x(`triangle-alert`,`Pains`)}
          ${t.pains.length?s`<ul class="m3-list">${t.pains.slice(0,5).map(e=>s`<li class="m3-list-item"><span class="m3-lead tone-negative">${S(n.SIGNAL_ICON[e.signal]||`triangle-alert`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${n.pct(e.share)} of this persona ${E(n.ev(e.claims.cause,{compact:!0}))}</div></div></li>`)}</ul>`:s`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${x(`book-open`,`Needs`,E(n.ev(t.claims.needs)))}${E(n.bars(t.needs.content_needs.filter(e=>e.core!==!1).slice(0,6),{value:`share`,fmt:e=>n.pct(e),max:1,color:a}))}
          ${Y(t.needs.content_needs.filter(e=>e.core===!1).slice(0,3),n)}
          ${t.needs.content_gaps.length?s`<p class="m3-note">${S(`search-x`,`sm`)} ${t.needs.content_gaps_basis===`measured`?`Searches that find nothing`:`Searches they struggle with`}: ${t.needs.content_gaps.slice(0,4).map(e=>`“${e.label||e.query}”`).join(`, `)}</p>`:r}</section>
      </div>`;case 2:return s`<section class="m3-card">${x(`route`,`Journey at a glance`)}
        <ol class="m3-stage-chain">${t.journey_map.stages.map(e=>s`<li class="m3-stage">
          <span class="m3-stage-icon">${S(n.STAGE_ICON[e.stage]||`flag`)}</span>
          <span class="m3-list-headline">${n.cap(e.stage)}</span>
          <span class="m3-list-supporting">${n.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${S(n.FEEL_ICON[e.feeling],`sm`)} ${n.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${()=>this.go(`journeys`)}>Open ${t.alias}'s journey map</md-filled-button></div></section>`;default:return s`<div class="m3-stack">
        ${t.hypothesis?s`<section class="m3-card">${x(`lightbulb`,t.identity_source===`team`?`Original hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}`:`Our hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}`)}
          ${t.identity_source===`team`?s`<p class="m3-supporting">Your sedcard's name is used instead.</p>`:r}
          <p>${t.hypothesis.summary||``}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${t.hypothesis.rationale||``}</dd>
            <dt>How to check</dt><dd>${t.hypothesis.validate||``}</dd>
            <dt>Match with the data</dt><dd>${O(t.hypothesis.fit.score)}, ${D(t.hypothesis.fit.score).toLowerCase()} (${A(t.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${t.hypothesis.origin||``}</dd></dl>
          <div class="m3-expanders">${k()}</div>
          ${String(t.hypothesis.id).startsWith(`draft_`)&&i()?.can(`editor`)?s`<div class="m3-actions"><md-text-button data-remove-hyp=${t.hypothesis.id}>Remove this accepted draft</md-text-button></div>`:r}
        </section>`:r}
        ${t.draft?E(n.draftPanel(t)):r}
        ${t.team_card?s`<section class="m3-card">
          ${E(n.teamCardPanel(t))}
          <div class="m3-actions" style="margin-top:16px">
            <md-outlined-button @click=${()=>j({cardId:t.team_card.card_id,edit:!1})}>
              <span slot="icon">${S(`eye`,``,!1)}</span>View sedcard
            </md-outlined-button>
            ${i()?.can(`editor`)?s`<md-filled-tonal-button @click=${()=>j({cardId:t.team_card.card_id,edit:!0})}>
              <span slot="icon">${S(`pencil`,``,!1)}</span>Edit sedcard
            </md-filled-tonal-button>`:r}
          </div>
        </section>`:r}
        <section class="m3-card">${E(n.historyPanel(t))}</section>
      </div>`}}render(){let e=this.data;if(!e)return r;let t=e.dormant_personas||[];if(!e.personas.length&&!t.length)return s`${w(`Personas`,v(e,!1),void 0,b(this,`personas`))}<p class="m3-supporting">Not enough active personas in this period.</p>`;let n=_(),a=e._persona,o=e._group,c=e._dormant,l=e.cards?.uploaded||0,u=i()?.can(`editor`),d=s`<div class="m3-filter-row" role="group" aria-label="Filters">
      <uxa-period-filter .data=${e} period=${i()?.state().period||``} tab="personas"></uxa-period-filter>
      <span class="m3-sort-group" role="group" aria-label="Sort persona groups">
        ${[[`share`,`By share`],[`conv`,`By conversion`],[`friction`,`By friction`]].map(([e,t])=>s`
          <button type="button" class="m3-sort-pill" aria-pressed=${this.sortBy===e?`true`:`false`} @click=${()=>{this.sortBy=e}}>${t}</button>`)}
      </span>
      ${l?s`<button type="button" class="m3-assist" @click=${()=>j()}>
        ${S(`id-card`,`sm`)} ${u?`Edit`:`View`} uploaded personas (${l})
      </button>`:r}
    </div>`;return s`
      ${w(`Personas`,`${v(e,!1)}. ${e.personas.length} personas in ${e.groups.length} groups, from behaviour tested against our hypotheses.`+(e.metrics?.bounced_visitors?` ${n.num(e.metrics.engaged_visitors)} engaged visitors (${n.num(e.metrics.bounced_visitors)} single-page visits excluded).`:``)+(t.length?` ${t.length} dormant or low-volume in the drawer below.`:``),C(this,`personas`,a?`Print ${a.alias}'s brief or save it as PDF`:`Print or save as PDF`),d)}
      <div class="m3-list-detail ${a||o||c?`has-detail`:``}">
        ${this.list(e)}
        <div class="m3-detail-pane">
          ${a?this.detail(e,a):o?this.groupDetail(e,o):c?this.dormantDetail(e,c):this.empty(e)}
        </div>
      </div>`}};customElements.define(`uxa-personas`,J);function Y(e,t){return e?.length?s`<p class="m3-note">Also seen, but not typical for this persona: ${e.map(e=>`${e.label} (${t.pct(e.share)})`).join(`; `)}</p>`:r}function X(e,t){let n=e.overlaps_with?`, overlapping with ${e.overlaps_with}.`:`, but they did not form a separate group.`;return e.observed_visitors?`${t.num(e.observed_visitors)} visitors (${t.pct(e.observed_share)}) showed this role's behaviour${n}`:e.topic_visitors?`${t.num(e.topic_visitors)} visitors read related pages${n}`:e.overlaps_with?`Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.`:`Too few visitors matched this behaviour in this period.`}export{J as UxaPersonas};