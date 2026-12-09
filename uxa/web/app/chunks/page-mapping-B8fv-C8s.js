import{V as e,W as t}from"../shell.js";import"./outlined-button-C7Of4RF0.js";import{a as n,d as r,n as i,o as a,s as o}from"./ui-Dnpnz99r.js";import{a as s,i as c,n as l,r as u,t as d}from"./settings-ui-B61NjIvO.js";var f=e=>e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`),p=class extends d{constructor(...e){super(...e),this.testUrl=``,this.tested=null,this.filter=``,this.url=`/api/settings/pages`}static{this.properties={...d.properties,testUrl:{state:!0},tested:{state:!0},filter:{state:!0}}}toDraft(e){return{custom:e.rules.filter(e=>e.source===`custom`).map(e=>({pattern:e.pattern,topic:e.topic,stage:e.stage})),feeling:{...e.feeling}}}render(){if(!this.loaded||!this.draft)return t`${o(`Page mapping`)}${this.loading()}`;let e=this.loaded,i=n(),a=e.rules.filter(e=>e.source===`site`);return t`
      ${o(`Page mapping`,`Which journey stage each page belongs to. The journey map, the emotion curve and the personas' content mix all build on this.`)}
      ${r([{icon:`map`,label:`Page views with a stage`,value:e.mapped_share==null?`–`:i.pct(e.mapped_share)},{icon:`list-checks`,label:`Rules`,value:`${e.rules.length}`},{icon:`file-x`,label:`Pages without a stage`,value:e.unmapped.length?`${e.unmapped.length}${e.unmapped.length>=25?`+`:``}`:`0`}])}
      ${this.tester()}
      ${this.custom(e)}
      ${this.unmapped(e)}
      ${this.feeling(e)}
      ${this.siteRules(a)}
      ${this.saveBar(()=>this.save())}`}tester(){let r=this.tested,o=n(),u=async()=>{if(this.testUrl.trim())try{this.tested=await s(`/api/settings/pages/test?url=${encodeURIComponent(this.testUrl)}`)}catch(e){l(`Could not test the address`,e)}};return t`<section class="m3-card">
      ${i(`search`,`Test an address`)}
      <div class="m3-inline-form">
        <label class="m3-field grow"><span>Page address</span>
          <input type="url" .value=${this.testUrl} @input=${e=>{this.testUrl=c(e)}} @keydown=${e=>{e.key===`Enter`&&u()}}
            placeholder="https://www.miltenyibiotec.com/DE-en/products/…" spellcheck="false" autocomplete="off"></label>
        <md-outlined-button @click=${u} ?disabled=${!this.testUrl.trim()}>Test</md-outlined-button>
      </div>
      ${r?t`<div class="m3-test-result" aria-live="polite">
        ${r.rule?t`${a(`circle-check`,`sm`)}<span><strong>${o.cap(r.rule.stage)}</strong>, topic “${r.rule.topic}”.
            Matched by ${r.rule.source===`custom`?`your rule`:`the site file's rule`} <code>${r.rule.pattern}</code>.</span>`:t`${a(`circle-alert`,`sm`)}<span>No rule matches <code>${r.path}</code>, so these views are left out of the journey map.
            <md-text-button @click=${()=>this.addRule(r.path)}>Add a rule for it</md-text-button></span>`}
        ${r.goal?t`<span class="m3-test-goal">${a(`flag`,`sm`)}Counts as the goal “${r.goal}”.</span>`:e}
      </div>`:e}
    </section>`}custom(e){let r=this.draft.custom,o=(e,t)=>this.set({custom:r.map((n,r)=>r===e?{...n,...t}:n)});return t`<section class="m3-card" id="custom-rules">
      ${i(`workflow`,`Your rules`)}
      <p class="m3-body">Your rules are checked before the site file's rules, so they win when both match. The first matching rule decides.</p>
      ${r.length?t`<div class="m3-rule-table" role="table" aria-label="Your page rules">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
        ${r.map((i,s)=>t`<div class="m3-rule-row" role="row">
          <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${i.pattern} spellcheck="false" placeholder="^/company/" @input=${e=>o(s,{pattern:c(e)})}></label>
          <label class="m3-field bare" role="cell"><span class="sr-only">Topic</span><input .value=${i.topic} list="uxa-topics" placeholder="product page" @input=${e=>o(s,{topic:c(e)})}></label>
          <label class="m3-field bare" role="cell"><span class="sr-only">Stage</span><select .value=${i.stage} @change=${e=>o(s,{stage:c(e)})}>
            ${e.stages.map(e=>t`<option value=${e} ?selected=${e===i.stage}>${n().cap(e)}</option>`)}</select></label>
          <md-icon-button role="cell" aria-label="Remove this rule" @click=${()=>this.set({custom:r.filter((e,t)=>t!==s)})}>${a(`close`)}</md-icon-button>
        </div>`)}</div>`:t`<p class="m3-supporting">No rules of your own yet. Every page is mapped by the site file.</p>`}
      <datalist id="uxa-topics">${e.topics.map(e=>t`<option value=${e}></option>`)}</datalist>
      <div class="m3-actions"><md-text-button @click=${()=>this.addRule(``)}><span slot="icon">${a(`add`)}</span>Add a rule</md-text-button></div>
      <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). <code>^/company/</code> matches every
        page under /company; <code>thank-you</code> matches the text anywhere.</p>
    </section>`}unmapped(e){let r=n(),o=e.unmapped;return t`<section class="m3-card">
      ${i(`file-x`,`Most visited pages without a stage`)}
      ${o.length?t`<ul class="m3-list dense">${o.map(e=>t`<li class="m3-list-item">
          <span class="m3-lead">${a(`file`,`sm`)}</span>
          <div class="m3-list-text"><code class="m3-path-code">${e.path}</code></div>
          <span class="m3-trailing m3-row-actions">${r.num(e.visitors)} visitors<md-text-button @click=${()=>this.addRule(e.path)}>Map</md-text-button></span></li>`)}</ul>
          <p class="m3-note">Pages seen by fewer than ${e.k} visitors are not listed.</p>`:t`<p class="m3-supporting">Every page with at least ${e.k} visitors has a stage.</p>`}
    </section>`}feeling(n){let r=this.draft.feeling,a=e=>Number(c(e));return t`<section class="m3-card">
      ${i(`smile`,`How it feels`,n.feeling_customised?t`<span class="m3-hint">Changed in the app</span>`:e)}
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
      ${n.feeling_customised?t`<div class="m3-actions"><md-text-button @click=${()=>this.resetFeeling()}>Reset to the defaults</md-text-button></div>`:e}
    </section>`}siteRules(e){let r=n(),i=this.filter.trim().toLowerCase(),o=i?e.filter(e=>`${e.pattern} ${e.topic} ${e.stage}`.toLowerCase().includes(i)):e;return t`<section class="m3-card">
      <details class="m3-expand">
        <summary>${a(`file-text`,`sm`)}<span>Rules from the site file (${e.length})</span>${a(`arrow-drop-down`,`m3-chevron`)}</summary>
        <p class="m3-supporting">From <code>taxonomy.yaml</code>. To change one, add a rule of your own with the same pattern: yours comes first.</p>
        <label class="m3-field"><span>Filter</span><input .value=${this.filter} @input=${e=>{this.filter=c(e)}} placeholder="product, decision, /shop…"></label>
        <div class="m3-rule-table readonly" role="table" aria-label="Rules from the site file">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span></div>
          ${o.map(e=>t`<div class="m3-rule-row" role="row"><code role="cell">${e.pattern}</code><span role="cell">${e.topic}</span><span role="cell">${r.cap(e.stage)}</span></div>`)}
        </div>
      </details>
    </section>`}addRule(e){let t=e?`^${f(e)}$`:``;this.set({custom:[...this.draft.custom,{pattern:t,topic:``,stage:`consideration`}]}),this.updateComplete.then(()=>{let t=this.querySelectorAll(`#custom-rules .m3-rule-row:not(.head)`),n=t[t.length-1];n?.scrollIntoView({block:`center`,behavior:`smooth`}),(n?.querySelector(e?`input[list]`:`input`))?.focus({preventScroll:!0})})}async save(){let e=this.draft;try{let t={custom_pages:e.custom.filter(e=>e.pattern.trim())};JSON.stringify(e.feeling)!==JSON.stringify(this.loaded.feeling)&&(t.feeling=e.feeling),this.loaded=await u(this.url,t,`Saving the page mapping and rebuilding the analysis…`,`Page mapping saved`),this.draft=this.toDraft(this.loaded)}catch(e){l(`Could not save the page mapping`,e)}}async resetFeeling(){try{this.loaded=await u(this.url,{feeling:null},`Resetting “How it feels” and rebuilding the analysis…`,`“How it feels” reset`),this.draft=this.toDraft(this.loaded)}catch(e){l(`Could not reset`,e)}}};customElements.define(`uxa-page-mapping`,p);export{p as UxaPageMapping};