import{F as e,R as t}from"../shell.js";import"./outlined-button-LPBlF5NZ.js";import{n}from"./api-CQKtp3If.js";import{a as r,f as i,n as a,o,s}from"./ui-BQrpFxLR.js";import{a as c,c as l,d as u,f as d,i as f,l as p,r as m,s as h}from"./catalog-B-Bivm5W.js";import{a as g,i as _,n as v,t as y}from"./settings-ui-CuhAXF54.js";var b=class extends y{constructor(...e){super(...e),this.cat=null,this.testUrl=``,this.tested=null,this.filter=``,this.url=`/api/settings/pages`}static{this.properties={...y.properties,testUrl:{state:!0},tested:{state:!0},filter:{state:!0},cat:{state:!0}}}async reload(){await super.reload(),f().then(e=>{this.cat=e});let e=sessionStorage.getItem(`uxa:map-path`);e&&this.draft&&(sessionStorage.removeItem(`uxa:map-path`),this.addRule(e))}rulesToSend(){return this.draft.custom.filter(e=>e.pattern.trim()).map(({from:e,...t})=>t)}toDraft(e){return{custom:e.rules.filter(e=>e.source===`custom`).map(e=>({pattern:e.pattern,topic:e.topic,stage:e.stage,roles:{...e.roles||{}},needs:[...e.needs||[]]})),feeling:{...e.feeling}}}render(){if(!this.loaded||!this.draft)return t`${s(`Page mapping`)}${this.loading()}`;let e=this.loaded,n=r(),a=e.rules.filter(e=>e.source===`site`);return t`
      ${s(`Page mapping`,`Which journey stage each page belongs to. The journey map, the emotion curve and the personas' content mix all build on this.`)}
      ${i([{icon:`map`,label:`Page views with a stage`,value:e.mapped_share==null?`–`:n.pct(e.mapped_share)},{icon:`list-checks`,label:`Rules`,value:`${e.rules.length}`},{icon:`file-x`,label:`Pages without a stage`,value:e.unmapped.length?`${e.unmapped.length}${e.unmapped.length>=25?`+`:``}`:`0`}])}
      ${this.tester()}
      ${this.custom(e)}
      ${this.unmapped(e)}
      ${this.feeling(e)}
      ${this.siteRules(a)}
      ${this.saveBar(()=>this.save())}`}tester(){let i=this.tested,s=r(),c=async()=>{if(this.testUrl.trim())try{this.tested={...await n(`POST`,`/api/settings/pages/test`,{url:this.testUrl,custom_pages:this.rulesToSend()}),draft:this.dirty}}catch(e){v(`Could not test the address`,e)}};return t`<section class="m3-card">
      ${a(`search`,`Test an address`)}
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" label="Page address" .value=${this.testUrl} .options=${h(this.cat)} custom-label="Test"
          placeholder="Paste an address or search pages, such as /products/…" @change=${e=>{this.testUrl=e.detail}}
          @commit=${()=>c()}></uxa-autocomplete>
        <md-outlined-button @click=${c} ?disabled=${!this.testUrl.trim()}>Test</md-outlined-button>
      </div>
      ${i?t`<div class="m3-test-result" aria-live="polite">
        ${i.rule?t`${o(`circle-check`,`sm`)}<span><strong>${s.cap(i.rule.stage)}</strong>, topic “${i.rule.topic}”.
            Matched by ${i.rule.source===`custom`?`your rule`:`the site file's rule`} <code>${i.rule.pattern}</code>${i.draft?`, including your unsaved changes`:``}.</span>`:t`${o(`circle-alert`,`sm`)}<span>No rule matches <code>${i.path}</code>, so these views are left out of the journey map.
            <md-text-button @click=${()=>this.addRule(i.path)}>Add a rule for it</md-text-button></span>`}
        ${i.goal?t`<span class="m3-test-goal">${o(`flag`,`sm`)}Counts as the goal “${i.goal}”.</span>`:e}
      </div>`:e}
    </section>`}custom(n){let i=this.draft.custom,s=(e,t)=>this.set({custom:i.map((n,r)=>r===e?{...n,...t}:n)}),f=(e,t)=>{if(e+t<0||e+t>=i.length)return;let n=[...i],[r]=n.splice(e,1);n.splice(e+t,0,r),this.set({custom:n})},p=h(this.cat,!0),_=u(this.cat,n.topics);return t`<section class="m3-card" id="custom-rules">
      ${a(`workflow`,`Your rules`)}
      <p class="m3-body">Your rules are checked before the site file's rules, so they win when both match. The first matching rule decides.</p>
      ${i.length?t`<div class="m3-rule-table" role="table" aria-label="Your page rules">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
        ${i.map((a,u)=>t`<div class="m3-rule-row" role="row">
          <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${a.pattern} .options=${p} .validate=${d} custom-label="Use pattern"
            input-label="Address pattern" placeholder="^/company/" @change=${e=>s(u,{pattern:e.detail})}></uxa-autocomplete>
            ${c(this.cat,a.pattern)}
            ${a.from?t`<fieldset class="m3-segmented compact" aria-label=${`What the rule for ${a.from} covers`}>
              ${[[`page`,`This page`,m(a.from)],[`section`,`Section ${l(a.from).slice(1)}*`,l(a.from)]].map(([e,n,r])=>t`<label class="m3-segment ${a.pattern===r?`on`:``}"><input type="radio" name=${`cover-${u}`} .checked=${a.pattern===r}
                  @change=${()=>s(u,{pattern:r})} data-k=${e}>${o(`check`,`sm`)}<span>${n}</span></label>`)}</fieldset>`:e}</div>
          <div class="m3-field bare" role="cell"><uxa-autocomplete .value=${a.topic} .options=${_} custom-label="New topic" input-label="Topic"
            placeholder="product page" @change=${e=>s(u,{topic:e.detail})}></uxa-autocomplete></div>
          <label class="m3-field bare" role="cell"><span class="sr-only">Stage</span><select .value=${a.stage} @change=${e=>s(u,{stage:g(e)})}>
            ${n.stages.map(e=>t`<option value=${e} ?selected=${e===a.stage}>${r().cap(e)}</option>`)}</select></label>
          <span role="cell" class="m3-row-actions">
            <md-icon-button aria-label=${`Move ${a.pattern||`this rule`} up`} aria-disabled=${u===0?`true`:`false`} @click=${()=>f(u,-1)}>${o(`chevron-up`)}</md-icon-button>
            <md-icon-button aria-label=${`Move ${a.pattern||`this rule`} down`} aria-disabled=${u===i.length-1?`true`:`false`} @click=${()=>f(u,1)}>${o(`chevron-down`)}</md-icon-button>
            <md-icon-button aria-label="Remove this rule" @click=${()=>this.set({custom:i.filter((e,t)=>t!==u)})}>${o(`close`)}</md-icon-button></span>
        </div>`)}</div>`:t`<p class="m3-supporting">No rules of your own yet. Every page is mapped by the site file.</p>`}
      <div class="m3-actions"><md-text-button @click=${()=>this.addRule(``)}><span slot="icon">${o(`add`)}</span>Add a rule</md-text-button></div>
      <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). <code>^/company/</code> matches every
        page under /company; <code>thank-you</code> matches the text anywhere.</p>
    </section>`}unmapped(e){let n=r(),i=e.unmapped;return t`<section class="m3-card">
      ${a(`file-x`,`Most visited pages without a stage`)}
      ${i.length?t`<ul class="m3-list dense">${i.map(e=>t`<li class="m3-list-item">
          <span class="m3-lead">${o(`file`,`sm`)}</span>
          <div class="m3-list-text"><code class="m3-path-code">${e.path}</code></div>
          <span class="m3-trailing m3-row-actions">${n.num(e.visitors)} visitors<md-text-button @click=${()=>this.addRule(e.path)}>Map</md-text-button></span></li>`)}</ul>
          <p class="m3-note">Pages seen by fewer than ${e.k} visitors are not listed.</p>`:t`<p class="m3-supporting">Every page with at least ${e.k} visitors has a stage.</p>`}
    </section>`}feeling(n){let r=this.draft.feeling,i=e=>Number(g(e));return t`<section class="m3-card">
      ${a(`smile`,`How it feels`,n.feeling_customised?t`<span class="m3-hint">Changed in the app</span>`:e)}
      <p class="m3-body">Each stage is compared with the site average: how many visitors struggled there, against how many struggle per stage across the site.</p>
      <div class="m3-number-fields">
        <label class="m3-field"><span>A visitor struggled at</span>
          <input type="number" min="0.1" max="10" step="0.1" .value=${String(r.struggle_at)} @input=${e=>this.set({feeling:{...r,struggle_at:i(e)}})}>
          <small>Weighted friction, 1 = one rage click (a dead click is 0.6, a quick exit 0.3)</small></label>
        <label class="m3-field"><span>Clearly different from average</span>
          <span class="m3-suffix"><input type="number" min="5" max="300" step="5" .value=${String(Math.round((r.band-1)*100))}
            @input=${e=>this.set({feeling:{...r,band:1+i(e)/100}})}>%</span>
          <small>This much more struggle is frustrated; the same factor less is positive</small></label>
        <label class="m3-field"><span>Always positive below</span>
          <span class="m3-suffix"><input type="number" min="0" max="50" step="1" .value=${String(Math.round(r.floor*100))}
            @input=${e=>this.set({feeling:{...r,floor:i(e)/100}})}>%</span>
          <small>Stages where hardly anyone struggles stay positive</small></label>
      </div>
      ${n.feeling_customised?t`<div class="m3-actions"><md-text-button @click=${()=>this.resetFeeling()}>Reset to the defaults</md-text-button></div>`:e}
    </section>`}siteRules(e){let n=r(),i=this.filter.trim().toLowerCase(),a=i?e.filter(e=>`${e.pattern} ${e.topic} ${e.stage}`.toLowerCase().includes(i)):e;return t`<section class="m3-card">
      <details class="m3-expand">
        <summary>${o(`file-text`,`sm`)}<span>Rules from the site file (${e.length})</span>${o(`arrow-drop-down`,`m3-chevron`)}</summary>
        <p class="m3-supporting">From <code>taxonomy.yaml</code>. Override copies a rule into your rules, with its roles and needs, where you can change it: yours comes first.</p>
        <label class="m3-field"><span>Filter</span><input .value=${this.filter} @input=${e=>{this.filter=g(e)}} placeholder="product, decision, /shop…"></label>
        <div class="m3-rule-table readonly" role="table" aria-label="Rules from the site file">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
          ${a.map(e=>t`<div class="m3-rule-row" role="row"><code role="cell">${e.pattern}</code><span role="cell">${e.topic}</span><span role="cell">${n.cap(e.stage)}</span>
            <span role="cell"><md-text-button @click=${()=>this.override(e)} aria-label=${`Override the rule ${e.pattern}`}>Override</md-text-button></span></div>`)}
        </div>
      </details>
    </section>`}addRule(e,t){let n=t||{pattern:e?m(e):``,topic:``,stage:`consideration`,...e?{from:e}:{}};this.set({custom:[...this.draft.custom,n]}),this.updateComplete.then(()=>{let t=this.querySelectorAll(`#custom-rules .m3-rule-row:not(.head)`),n=t[t.length-1];n?.scrollIntoView({block:`center`,behavior:p()}),((n?.querySelectorAll(`uxa-autocomplete`)?.[+!!e])?.shadowRoot?.querySelector(`input`))?.focus({preventScroll:!0})})}override(e){this.draft.custom.some(t=>t.pattern===e.pattern)?window.uxaUI?.snackbar(`This rule is already in your rules`):this.addRule(``,{pattern:e.pattern,topic:e.topic,stage:e.stage,roles:{...e.roles||{}},needs:[...e.needs||[]]})}async save(){let e=this.draft;try{let t={custom_pages:this.rulesToSend()};JSON.stringify(e.feeling)!==JSON.stringify(this.loaded.feeling)&&(t.feeling=e.feeling),this.loaded=await _(this.url,t,`Saving the page mapping and rebuilding the analysis…`,`Page mapping saved`),this.draft=this.toDraft(this.loaded)}catch(e){v(`Could not save the page mapping`,e)}}async resetFeeling(){try{this.loaded=await _(this.url,{feeling:null},`Resetting “How it feels” and rebuilding the analysis…`,`“How it feels” reset`),this.draft=this.toDraft(this.loaded)}catch(e){v(`Could not reset`,e)}}};customElements.define(`uxa-page-mapping`,b);export{b as UxaPageMapping};