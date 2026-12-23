import{C as e,O as t,S as n,a as r,c as i,g as a,i as o,l as s,lt as c,m as l,o as u,ot as d,p as f,u as p,w as m,y as h}from"../shell.js";import"./outlined-button-D3yGoJ2V.js";import"./uxa-autocomplete-BYnd92sW.js";import{a as g,n as _,o as v,t as y}from"./settings-ui-DhwqQWHI.js";var b=class extends y{constructor(...e){super(...e),this.cat=null,this.testUrl=``,this.tested=null,this.filter=``,this.url=`/api/settings/pages`}static{this.properties={...y.properties,testUrl:{state:!0},tested:{state:!0},filter:{state:!0},cat:{state:!0}}}async reload(){await super.reload(),r().then(e=>{this.cat=e});let e=sessionStorage.getItem(`uxa:map-path`);e&&this.draft&&(sessionStorage.removeItem(`uxa:map-path`),this.addRule(e))}rulesToSend(){return this.draft.custom.filter(e=>e.pattern.trim()).map(({from:e,...t})=>t)}toDraft(e){return{custom:e.rules.filter(e=>e.source===`custom`).map(e=>({pattern:e.pattern,topic:e.topic,stage:e.stage,roles:{...e.roles||{}},needs:[...e.needs||[]]})),feeling:{...e.feeling}}}render(){if(!this.loaded||!this.draft)return c`${m(`Page mapping`)}${this.loading()}`;let e=this.loaded,r=n(),i=e.rules.filter(e=>e.source===`site`);return c`
      ${m(`Page mapping`,`Which journey stage each page belongs to. The journey map, the emotion curve and the personas' content mix all build on this.`)}
      ${t([{icon:`map`,label:`Page views with a stage`,value:e.mapped_share==null?`–`:r.pct(e.mapped_share)},{icon:`list-checks`,label:`Rules`,value:`${e.rules.length}`},{icon:`file-x`,label:`Pages without a stage`,value:e.unmapped.length?`${e.unmapped.length}${e.unmapped.length>=25?`+`:``}`:`0`}])}
      ${this.tester()}
      ${this.custom(e)}
      ${this.unmapped(e)}
      ${this.feeling(e)}
      ${this.siteRules(i)}
      ${this.saveBar(()=>this.save())}`}tester(){let t=this.tested,r=n(),o=async()=>{if(this.testUrl.trim())try{this.tested={...await a(`POST`,`/api/settings/pages/test`,{url:this.testUrl,custom_pages:this.rulesToSend()}),draft:this.dirty}}catch(e){_(`Could not test the address`,e)}};return c`<section class="m3-card">
      ${h(`search`,`Test an address`)}
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" label="Page address" .value=${this.testUrl} .options=${i(this.cat)} custom-label="Test"
          placeholder="Paste an address or search pages, such as /products/…" @change=${e=>{this.testUrl=e.detail}}
          @commit=${()=>o()}></uxa-autocomplete>
        <md-outlined-button @click=${o} ?disabled=${!this.testUrl.trim()}>Test</md-outlined-button>
      </div>
      ${t?c`<div class="m3-test-result" aria-live="polite">
        ${t.rule?c`${e(`circle-check`,`sm`)}<span><strong>${r.cap(t.rule.stage)}</strong>, topic “${t.rule.topic}”.
            Matched by ${t.rule.source===`custom`?`your rule`:`the site file's rule`} <code>${t.rule.pattern}</code>${t.draft?`, including your unsaved changes`:``}.</span>`:c`${e(`circle-alert`,`sm`)}<span>No rule matches <code>${t.path}</code>, so these views are left out of the journey map.
            <md-text-button @click=${()=>this.addRule(t.path)}>Add a rule for it</md-text-button></span>`}
        ${t.goal?c`<span class="m3-test-goal">${e(`flag`,`sm`)}Counts as the goal “${t.goal}”.</span>`:d}
      </div>`:d}
    </section>`}custom(t){let r=this.draft.custom,a=(e,t)=>this.set({custom:r.map((n,r)=>r===e?{...n,...t}:n)}),p=(e,t)=>{if(e+t<0||e+t>=r.length)return;let n=[...r],[i]=n.splice(e,1);n.splice(e+t,0,i),this.set({custom:n})},m=i(this.cat,!0),g=f(this.cat,t.topics);return c`<section class="m3-card" id="custom-rules">
      ${h(`workflow`,`Your rules`)}
      <p class="m3-body">Your rules are checked before the site file's rules, so they win when both match. The first matching rule decides.</p>
      ${r.length?c`<div class="m3-rule-table" role="table" aria-label="Your page rules">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
        ${r.map((i,f)=>c`<div class="m3-rule-row" role="row">
          <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${i.pattern} .options=${m} .validate=${l} custom-label="Use pattern"
            input-label="Address pattern" placeholder="^/company/" @change=${e=>a(f,{pattern:e.detail})}></uxa-autocomplete>
            ${u(this.cat,i.pattern)}
            ${i.from?c`<fieldset class="m3-segmented compact" aria-label=${`What the rule for ${i.from} covers`}>
              ${[[`page`,`This page`,o(i.from)],[`section`,`Section ${s(i.from).slice(1)}*`,s(i.from)]].map(([t,n,r])=>c`<label class="m3-segment ${i.pattern===r?`on`:``}"><input type="radio" name=${`cover-${f}`} .checked=${i.pattern===r}
                  @change=${()=>a(f,{pattern:r})} data-k=${t}>${e(`check`,`sm`)}<span>${n}</span></label>`)}</fieldset>`:d}</div>
          <div class="m3-field bare" role="cell"><uxa-autocomplete .value=${i.topic} .options=${g} custom-label="New topic" input-label="Topic"
            placeholder="product page" @change=${e=>a(f,{topic:e.detail})}></uxa-autocomplete></div>
          <label class="m3-field bare" role="cell"><span class="sr-only">Stage</span><select .value=${i.stage} @change=${e=>a(f,{stage:v(e)})}>
            ${t.stages.map(e=>c`<option value=${e} ?selected=${e===i.stage}>${n().cap(e)}</option>`)}</select></label>
          <span role="cell" class="m3-row-actions">
            <md-icon-button aria-label=${`Move ${i.pattern||`this rule`} up`} aria-disabled=${f===0?`true`:`false`} @click=${()=>p(f,-1)}>${e(`chevron-up`)}</md-icon-button>
            <md-icon-button aria-label=${`Move ${i.pattern||`this rule`} down`} aria-disabled=${f===r.length-1?`true`:`false`} @click=${()=>p(f,1)}>${e(`chevron-down`)}</md-icon-button>
            <md-icon-button aria-label="Remove this rule" @click=${()=>this.set({custom:r.filter((e,t)=>t!==f)})}>${e(`close`)}</md-icon-button></span>
        </div>`)}</div>`:c`<p class="m3-supporting">No rules of your own yet. Every page is mapped by the site file.</p>`}
      <div class="m3-actions"><md-text-button @click=${()=>this.addRule(``)}><span slot="icon">${e(`add`)}</span>Add a rule</md-text-button></div>
      <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). <code>^/company/</code> matches every
        page under /company; <code>thank-you</code> matches the text anywhere.</p>
    </section>`}unmapped(t){let r=n(),i=t.unmapped;return c`<section class="m3-card">
      ${h(`file-x`,`Most visited pages without a stage`)}
      ${i.length?c`<ul class="m3-list dense">${i.map(t=>c`<li class="m3-list-item">
          <span class="m3-lead">${e(`file`,`sm`)}</span>
          <div class="m3-list-text"><code class="m3-path-code">${t.path}</code></div>
          <span class="m3-trailing m3-row-actions">${r.num(t.visitors)} visitors<md-text-button @click=${()=>this.addRule(t.path)}>Map</md-text-button></span></li>`)}</ul>
          <p class="m3-note">Pages seen by fewer than ${t.k} visitors are not listed.</p>`:c`<p class="m3-supporting">Every page with at least ${t.k} visitors has a stage.</p>`}
    </section>`}feeling(e){let t=this.draft.feeling,n=e=>Number(v(e));return c`<section class="m3-card">
      ${h(`smile`,`How it feels`,e.feeling_customised?c`<span class="m3-hint">Changed in the app</span>`:d)}
      <p class="m3-body">Each stage is compared with the site average: how many visitors struggled there, against how many struggle per stage across the site.</p>
      <div class="m3-number-fields">
        <label class="m3-field"><span>A visitor struggled at</span>
          <input type="number" min="0.1" max="10" step="0.1" .value=${String(t.struggle_at)} @input=${e=>this.set({feeling:{...t,struggle_at:n(e)}})}>
          <small>Weighted friction, 1 = one rage click (a dead click is 0.6, a quick exit 0.3)</small></label>
        <label class="m3-field"><span>Clearly different from average</span>
          <span class="m3-suffix"><input type="number" min="5" max="300" step="5" .value=${String(Math.round((t.band-1)*100))}
            @input=${e=>this.set({feeling:{...t,band:1+n(e)/100}})}>%</span>
          <small>This much more struggle is frustrated; the same factor less is positive</small></label>
        <label class="m3-field"><span>Always positive below</span>
          <span class="m3-suffix"><input type="number" min="0" max="50" step="1" .value=${String(Math.round(t.floor*100))}
            @input=${e=>this.set({feeling:{...t,floor:n(e)/100}})}>%</span>
          <small>Stages where hardly anyone struggles stay positive</small></label>
      </div>
      ${e.feeling_customised?c`<div class="m3-actions"><md-text-button @click=${()=>this.resetFeeling()}>Reset to the defaults</md-text-button></div>`:d}
    </section>`}siteRules(t){let r=n(),i=this.filter.trim().toLowerCase(),a=i?t.filter(e=>`${e.pattern} ${e.topic} ${e.stage}`.toLowerCase().includes(i)):t;return c`<section class="m3-card">
      <details class="m3-expand">
        <summary>${e(`file-text`,`sm`)}<span>Rules from the site file (${t.length})</span>${e(`arrow-drop-down`,`m3-chevron`)}</summary>
        <p class="m3-supporting">From <code>taxonomy.yaml</code>. Override copies a rule into your rules, with its roles and needs, where you can change it: yours comes first.</p>
        <label class="m3-field"><span>Filter</span><input .value=${this.filter} @input=${e=>{this.filter=v(e)}} placeholder="product, decision, /shop…"></label>
        <div class="m3-rule-table readonly" role="table" aria-label="Rules from the site file">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
          ${a.map(e=>c`<div class="m3-rule-row" role="row"><code role="cell">${e.pattern}</code><span role="cell">${e.topic}</span><span role="cell">${r.cap(e.stage)}</span>
            <span role="cell"><md-text-button @click=${()=>this.override(e)} aria-label=${`Override the rule ${e.pattern}`}>Override</md-text-button></span></div>`)}
        </div>
      </details>
    </section>`}addRule(e,t){let n=t||{pattern:e?o(e):``,topic:``,stage:`consideration`,...e?{from:e}:{}};this.set({custom:[...this.draft.custom,n]}),this.updateComplete.then(()=>{let t=this.querySelectorAll(`#custom-rules .m3-rule-row:not(.head)`),n=t[t.length-1];n?.scrollIntoView({block:`center`,behavior:p()}),((n?.querySelectorAll(`uxa-autocomplete`)?.[+!!e])?.shadowRoot?.querySelector(`input`))?.focus({preventScroll:!0})})}override(e){this.draft.custom.some(t=>t.pattern===e.pattern)?window.uxaUI?.snackbar(`This rule is already in your rules`):this.addRule(``,{pattern:e.pattern,topic:e.topic,stage:e.stage,roles:{...e.roles||{}},needs:[...e.needs||[]]})}async save(){let e=this.draft;try{let t={custom_pages:this.rulesToSend()};JSON.stringify(e.feeling)!==JSON.stringify(this.loaded.feeling)&&(t.feeling=e.feeling),this.loaded=await g(this.url,t,`Saving the page mapping and rebuilding the analysis…`,`Page mapping saved`),this.draft=this.toDraft(this.loaded)}catch(e){_(`Could not save the page mapping`,e)}}async resetFeeling(){try{this.loaded=await g(this.url,{feeling:null},`Resetting “How it feels” and rebuilding the analysis…`,`“How it feels” reset`),this.draft=this.toDraft(this.loaded)}catch(e){_(`Could not reset`,e)}}};customElements.define(`uxa-page-mapping`,b);export{b as UxaPageMapping};