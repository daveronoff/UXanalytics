import{L as e,P as t}from"../shell.js";import"./outlined-button-C1mAYZej.js";import{a as n,d as r,n as i,o as a,s as o}from"./ui-0iSlzbbM.js";import{a as s,c,d as l,f as u,i as d,l as f,r as p,s as m}from"./catalog-DqFgZX2E.js";import{i as h,n as g,o as _,r as v,t as y}from"./settings-ui-D5ZeVxBu.js";var b=class extends y{constructor(...e){super(...e),this.cat=null,this.testUrl=``,this.tested=null,this.filter=``,this.url=`/api/settings/pages`}static{this.properties={...y.properties,testUrl:{state:!0},tested:{state:!0},filter:{state:!0},cat:{state:!0}}}async reload(){await super.reload(),d().then(e=>{this.cat=e});let e=sessionStorage.getItem(`uxa:map-path`);e&&this.draft&&(sessionStorage.removeItem(`uxa:map-path`),this.addRule(e))}rulesToSend(){return this.draft.custom.filter(e=>e.pattern.trim()).map(({from:e,...t})=>t)}toDraft(e){return{custom:e.rules.filter(e=>e.source===`custom`).map(e=>({pattern:e.pattern,topic:e.topic,stage:e.stage,roles:{...e.roles||{}},needs:[...e.needs||[]]})),feeling:{...e.feeling}}}render(){if(!this.loaded||!this.draft)return e`${o(`Page mapping`)}${this.loading()}`;let t=this.loaded,i=n(),a=t.rules.filter(e=>e.source===`site`);return e`
      ${o(`Page mapping`,`Which journey stage each page belongs to. The journey map, the emotion curve and the personas' content mix all build on this.`)}
      ${r([{icon:`map`,label:`Page views with a stage`,value:t.mapped_share==null?`–`:i.pct(t.mapped_share)},{icon:`list-checks`,label:`Rules`,value:`${t.rules.length}`},{icon:`file-x`,label:`Pages without a stage`,value:t.unmapped.length?`${t.unmapped.length}${t.unmapped.length>=25?`+`:``}`:`0`}])}
      ${this.tester()}
      ${this.custom(t)}
      ${this.unmapped(t)}
      ${this.feeling(t)}
      ${this.siteRules(a)}
      ${this.saveBar(()=>this.save())}`}tester(){let r=this.tested,o=n(),s=async()=>{if(this.testUrl.trim())try{this.tested={...await _(`POST`,`/api/settings/pages/test`,{url:this.testUrl,custom_pages:this.rulesToSend()}),draft:this.dirty}}catch(e){g(`Could not test the address`,e)}};return e`<section class="m3-card">
      ${i(`search`,`Test an address`)}
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" label="Page address" .value=${this.testUrl} .options=${m(this.cat)} custom-label="Test"
          placeholder="Paste an address or search pages, such as /products/…" @change=${e=>{this.testUrl=e.detail}}
          @commit=${()=>s()}></uxa-autocomplete>
        <md-outlined-button @click=${s} ?disabled=${!this.testUrl.trim()}>Test</md-outlined-button>
      </div>
      ${r?e`<div class="m3-test-result" aria-live="polite">
        ${r.rule?e`${a(`circle-check`,`sm`)}<span><strong>${o.cap(r.rule.stage)}</strong>, topic “${r.rule.topic}”.
            Matched by ${r.rule.source===`custom`?`your rule`:`the site file's rule`} <code>${r.rule.pattern}</code>${r.draft?`, including your unsaved changes`:``}.</span>`:e`${a(`circle-alert`,`sm`)}<span>No rule matches <code>${r.path}</code>, so these views are left out of the journey map.
            <md-text-button @click=${()=>this.addRule(r.path)}>Add a rule for it</md-text-button></span>`}
        ${r.goal?e`<span class="m3-test-goal">${a(`flag`,`sm`)}Counts as the goal “${r.goal}”.</span>`:t}
      </div>`:t}
    </section>`}custom(r){let o=this.draft.custom,d=(e,t)=>this.set({custom:o.map((n,r)=>r===e?{...n,...t}:n)}),f=(e,t)=>{if(e+t<0||e+t>=o.length)return;let n=[...o],[r]=n.splice(e,1);n.splice(e+t,0,r),this.set({custom:n})},g=m(this.cat,!0),_=l(this.cat,r.topics);return e`<section class="m3-card" id="custom-rules">
      ${i(`workflow`,`Your rules`)}
      <p class="m3-body">Your rules are checked before the site file's rules, so they win when both match. The first matching rule decides.</p>
      ${o.length?e`<div class="m3-rule-table" role="table" aria-label="Your page rules">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
        ${o.map((i,l)=>e`<div class="m3-rule-row" role="row">
          <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${i.pattern} .options=${g} .validate=${u} custom-label="Use pattern"
            input-label="Address pattern" placeholder="^/company/" @change=${e=>d(l,{pattern:e.detail})}></uxa-autocomplete>
            ${s(this.cat,i.pattern)}
            ${i.from?e`<fieldset class="m3-segmented compact" aria-label=${`What the rule for ${i.from} covers`}>
              ${[[`page`,`This page`,p(i.from)],[`section`,`Section ${c(i.from).slice(1)}*`,c(i.from)]].map(([t,n,r])=>e`<label class="m3-segment ${i.pattern===r?`on`:``}"><input type="radio" name=${`cover-${l}`} .checked=${i.pattern===r}
                  @change=${()=>d(l,{pattern:r})} data-k=${t}>${a(`check`,`sm`)}<span>${n}</span></label>`)}</fieldset>`:t}</div>
          <div class="m3-field bare" role="cell"><uxa-autocomplete .value=${i.topic} .options=${_} custom-label="New topic" input-label="Topic"
            placeholder="product page" @change=${e=>d(l,{topic:e.detail})}></uxa-autocomplete></div>
          <label class="m3-field bare" role="cell"><span class="sr-only">Stage</span><select .value=${i.stage} @change=${e=>d(l,{stage:h(e)})}>
            ${r.stages.map(t=>e`<option value=${t} ?selected=${t===i.stage}>${n().cap(t)}</option>`)}</select></label>
          <span role="cell" class="m3-row-actions">
            <md-icon-button aria-label=${`Move ${i.pattern||`this rule`} up`} aria-disabled=${l===0?`true`:`false`} @click=${()=>f(l,-1)}>${a(`chevron-up`)}</md-icon-button>
            <md-icon-button aria-label=${`Move ${i.pattern||`this rule`} down`} aria-disabled=${l===o.length-1?`true`:`false`} @click=${()=>f(l,1)}>${a(`chevron-down`)}</md-icon-button>
            <md-icon-button aria-label="Remove this rule" @click=${()=>this.set({custom:o.filter((e,t)=>t!==l)})}>${a(`close`)}</md-icon-button></span>
        </div>`)}</div>`:e`<p class="m3-supporting">No rules of your own yet. Every page is mapped by the site file.</p>`}
      <div class="m3-actions"><md-text-button @click=${()=>this.addRule(``)}><span slot="icon">${a(`add`)}</span>Add a rule</md-text-button></div>
      <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). <code>^/company/</code> matches every
        page under /company; <code>thank-you</code> matches the text anywhere.</p>
    </section>`}unmapped(t){let r=n(),o=t.unmapped;return e`<section class="m3-card">
      ${i(`file-x`,`Most visited pages without a stage`)}
      ${o.length?e`<ul class="m3-list dense">${o.map(t=>e`<li class="m3-list-item">
          <span class="m3-lead">${a(`file`,`sm`)}</span>
          <div class="m3-list-text"><code class="m3-path-code">${t.path}</code></div>
          <span class="m3-trailing m3-row-actions">${r.num(t.visitors)} visitors<md-text-button @click=${()=>this.addRule(t.path)}>Map</md-text-button></span></li>`)}</ul>
          <p class="m3-note">Pages seen by fewer than ${t.k} visitors are not listed.</p>`:e`<p class="m3-supporting">Every page with at least ${t.k} visitors has a stage.</p>`}
    </section>`}feeling(n){let r=this.draft.feeling,a=e=>Number(h(e));return e`<section class="m3-card">
      ${i(`smile`,`How it feels`,n.feeling_customised?e`<span class="m3-hint">Changed in the app</span>`:t)}
      <p class="m3-body">Each stage is compared with the site average: how many visitors struggled there, against how many struggle per stage across the site.</p>
      <div class="m3-number-fields">
        <label class="m3-field"><span>A visitor struggled at</span>
          <input type="number" min="0.1" max="10" step="0.1" .value=${String(r.struggle_at)} @input=${e=>this.set({feeling:{...r,struggle_at:a(e)}})}>
          <small>Weighted friction, 1 = one rage click (a dead click is 0.6, a quick exit 0.3)</small></label>
        <label class="m3-field"><span>Clearly different from average</span>
          <span class="m3-suffix"><input type="number" min="5" max="300" step="5" .value=${String(Math.round((r.band-1)*100))}
            @input=${e=>this.set({feeling:{...r,band:1+a(e)/100}})}>%</span>
          <small>This much more struggle is frustrated; the same factor less is positive</small></label>
        <label class="m3-field"><span>Always positive below</span>
          <span class="m3-suffix"><input type="number" min="0" max="50" step="1" .value=${String(Math.round(r.floor*100))}
            @input=${e=>this.set({feeling:{...r,floor:a(e)/100}})}>%</span>
          <small>Stages where hardly anyone struggles stay positive</small></label>
      </div>
      ${n.feeling_customised?e`<div class="m3-actions"><md-text-button @click=${()=>this.resetFeeling()}>Reset to the defaults</md-text-button></div>`:t}
    </section>`}siteRules(t){let r=n(),i=this.filter.trim().toLowerCase(),o=i?t.filter(e=>`${e.pattern} ${e.topic} ${e.stage}`.toLowerCase().includes(i)):t;return e`<section class="m3-card">
      <details class="m3-expand">
        <summary>${a(`file-text`,`sm`)}<span>Rules from the site file (${t.length})</span>${a(`arrow-drop-down`,`m3-chevron`)}</summary>
        <p class="m3-supporting">From <code>taxonomy.yaml</code>. Override copies a rule into your rules, with its roles and needs, where you can change it: yours comes first.</p>
        <label class="m3-field"><span>Filter</span><input .value=${this.filter} @input=${e=>{this.filter=h(e)}} placeholder="product, decision, /shop…"></label>
        <div class="m3-rule-table readonly" role="table" aria-label="Rules from the site file">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
          ${o.map(t=>e`<div class="m3-rule-row" role="row"><code role="cell">${t.pattern}</code><span role="cell">${t.topic}</span><span role="cell">${r.cap(t.stage)}</span>
            <span role="cell"><md-text-button @click=${()=>this.override(t)} aria-label=${`Override the rule ${t.pattern}`}>Override</md-text-button></span></div>`)}
        </div>
      </details>
    </section>`}addRule(e,t){let n=t||{pattern:e?p(e):``,topic:``,stage:`consideration`,...e?{from:e}:{}};this.set({custom:[...this.draft.custom,n]}),this.updateComplete.then(()=>{let t=this.querySelectorAll(`#custom-rules .m3-rule-row:not(.head)`),n=t[t.length-1];n?.scrollIntoView({block:`center`,behavior:f()}),((n?.querySelectorAll(`uxa-autocomplete`)?.[+!!e])?.shadowRoot?.querySelector(`input`))?.focus({preventScroll:!0})})}override(e){this.draft.custom.some(t=>t.pattern===e.pattern)?window.uxaUI?.snackbar(`This rule is already in your rules`):this.addRule(``,{pattern:e.pattern,topic:e.topic,stage:e.stage,roles:{...e.roles||{}},needs:[...e.needs||[]]})}async save(){let e=this.draft;try{let t={custom_pages:this.rulesToSend()};JSON.stringify(e.feeling)!==JSON.stringify(this.loaded.feeling)&&(t.feeling=e.feeling),this.loaded=await v(this.url,t,`Saving the page mapping and rebuilding the analysis…`,`Page mapping saved`),this.draft=this.toDraft(this.loaded)}catch(e){g(`Could not save the page mapping`,e)}}async resetFeeling(){try{this.loaded=await v(this.url,{feeling:null},`Resetting “How it feels” and rebuilding the analysis…`,`“How it feels” reset`),this.draft=this.toDraft(this.loaded)}catch(e){g(`Could not reset`,e)}}};customElements.define(`uxa-page-mapping`,b);export{b as UxaPageMapping};