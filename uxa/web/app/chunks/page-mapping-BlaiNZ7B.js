import{D as e,E as t,S as n,T as r,_ as i,a,c as o,f as s,ft as c,h as l,i as u,j as d,lt as f,o as p,u as m,y as h}from"../shell.js";import"./outlined-button-B4JoFRqE.js";import"./uxa-autocomplete-BBkX4uq5.js";import{a as g,i as _,n as v,t as y}from"./settings-ui-_2CIABsj.js";var b=class extends y{constructor(...e){super(...e),this.cat=null,this.testUrl=``,this.tested=null,this.filter=``,this.url=`/api/settings/pages`}static{this.properties={...y.properties,testUrl:{state:!0},tested:{state:!0},filter:{state:!0},cat:{state:!0}}}async reload(){await super.reload(),a().then(e=>{this.cat=e});let e=sessionStorage.getItem(`uxa:map-path`);e&&this.draft&&(sessionStorage.removeItem(`uxa:map-path`),this.addRule(e))}rulesToSend(){return this.draft.custom.filter(e=>e.pattern.trim()).map(({from:e,...t})=>t)}toDraft(e){return{custom:e.rules.filter(e=>e.source===`custom`).map(e=>({pattern:e.pattern,topic:e.topic,stage:e.stage,roles:{...e.roles||{}},needs:[...e.needs||[]]})),feeling:{...e.feeling}}}render(){if(!this.loaded||!this.draft)return c`${e(`Page mapping`)}${this.loading()}`;let t=this.loaded,n=r(),i=t.rules.filter(e=>e.source===`site`);return c`
      ${e(`Page mapping`,`Which journey stage each page belongs to. The journey map, the emotion curve and the personas' content mix all build on this.`)}
      ${d([{icon:`map`,label:`Page views with a stage`,value:t.mapped_share==null?`–`:n.pct(t.mapped_share)},{icon:`list-checks`,label:`Rules`,value:`${t.rules.length}`},{icon:`file-x`,label:`Pages without a stage`,value:t.unmapped.length?`${t.unmapped.length}${t.unmapped.length>=25?`+`:``}`:`0`}])}
      ${this.tester()}
      ${this.custom(t)}
      ${this.unmapped(t)}
      ${this.feeling(t)}
      ${this.siteRules(i)}
      ${this.saveBar(()=>this.save())}`}tester(){let e=this.tested,i=r(),a=async()=>{if(this.testUrl.trim())try{this.tested={...await h(`POST`,`/api/settings/pages/test`,{url:this.testUrl,custom_pages:this.rulesToSend()}),draft:this.dirty}}catch(e){v(`Could not test the address`,e)}};return c`<section class="m3-card">
      ${n(`search`,`Test an address`)}
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" label="Page address" .value=${this.testUrl} .options=${o(this.cat)} custom-label="Test"
          placeholder="Paste an address or search pages, such as /products/…" @change=${e=>{this.testUrl=e.detail}}
          @commit=${()=>a()}></uxa-autocomplete>
        <md-outlined-button @click=${a} ?disabled=${!this.testUrl.trim()}>Test</md-outlined-button>
      </div>
      ${e?c`<div class="m3-test-result" aria-live="polite">
        ${e.rule?c`${t(`circle-check`,`sm`)}<span><strong>${i.cap(e.rule.stage)}</strong>, topic “${e.rule.topic}”.
            Matched by ${e.rule.source===`custom`?`your rule`:`the site file's rule`} <code>${e.rule.pattern}</code>${e.draft?`, including your unsaved changes`:``}.</span>`:c`${t(`circle-alert`,`sm`)}<span>No rule matches <code>${e.path}</code>, so these views are left out of the journey map.
            <md-text-button @click=${()=>this.addRule(e.path)}>Add a rule for it</md-text-button></span>`}
        ${e.goal?c`<span class="m3-test-goal">${t(`flag`,`sm`)}Counts as the goal “${e.goal}”.</span>`:f}
      </div>`:f}
    </section>`}custom(e){let a=this.draft.custom,s=(e,t)=>this.set({custom:a.map((n,r)=>r===e?{...n,...t}:n)}),d=(e,t)=>{if(e+t<0||e+t>=a.length)return;let n=[...a],[r]=n.splice(e,1);n.splice(e+t,0,r),this.set({custom:n})},h=o(this.cat,!0),_=l(this.cat,e.topics);return c`<section class="m3-card" id="custom-rules">
      ${n(`workflow`,`Your rules`)}
      <p class="m3-body">Your rules are checked before the site file's rules, so they win when both match. The first matching rule decides.</p>
      ${a.length?c`<div class="m3-rule-table" role="table" aria-label="Your page rules">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
        ${a.map((n,o)=>c`<div class="m3-rule-row" role="row">
          <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${n.pattern} .options=${h} .validate=${i} custom-label="Use pattern"
            input-label="Address pattern" placeholder="^/company/" @change=${e=>s(o,{pattern:e.detail})}></uxa-autocomplete>
            ${p(this.cat,n.pattern)}
            ${n.from?c`<fieldset class="m3-segmented compact" aria-label=${`What the rule for ${n.from} covers`}>
              ${[[`page`,`This page`,u(n.from)],[`section`,`Section ${m(n.from).slice(1)}*`,m(n.from)]].map(([e,r,i])=>c`<label class="m3-segment ${n.pattern===i?`on`:``}"><input type="radio" name=${`cover-${o}`} .checked=${n.pattern===i}
                  @change=${()=>s(o,{pattern:i})} data-k=${e}>${t(`check`,`sm`)}<span>${r}</span></label>`)}</fieldset>`:f}</div>
          <div class="m3-field bare" role="cell"><uxa-autocomplete .value=${n.topic} .options=${_} custom-label="New topic" input-label="Topic"
            placeholder="product page" @change=${e=>s(o,{topic:e.detail})}></uxa-autocomplete></div>
          <label class="m3-field bare" role="cell"><span class="sr-only">Stage</span><select .value=${n.stage} @change=${e=>s(o,{stage:g(e)})}>
            ${e.stages.map(e=>c`<option value=${e} ?selected=${e===n.stage}>${r().cap(e)}</option>`)}</select></label>
          <span role="cell" class="m3-row-actions">
            <md-icon-button aria-label=${`Move ${n.pattern||`this rule`} up`} aria-disabled=${o===0?`true`:`false`} @click=${()=>d(o,-1)}>${t(`chevron-up`)}</md-icon-button>
            <md-icon-button aria-label=${`Move ${n.pattern||`this rule`} down`} aria-disabled=${o===a.length-1?`true`:`false`} @click=${()=>d(o,1)}>${t(`chevron-down`)}</md-icon-button>
            <md-icon-button aria-label="Remove this rule" @click=${()=>this.set({custom:a.filter((e,t)=>t!==o)})}>${t(`close`)}</md-icon-button></span>
        </div>`)}</div>`:c`<p class="m3-supporting">No rules of your own yet. Every page is mapped by the site file.</p>`}
      <div class="m3-actions"><md-text-button @click=${()=>this.addRule(``)}><span slot="icon">${t(`add`)}</span>Add a rule</md-text-button></div>
      <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). <code>^/company/</code> matches every
        page under /company; <code>thank-you</code> matches the text anywhere.</p>
    </section>`}unmapped(e){let i=r(),a=e.unmapped;return c`<section class="m3-card">
      ${n(`file-x`,`Most visited pages without a stage`)}
      ${a.length?c`<ul class="m3-list dense">${a.map(e=>c`<li class="m3-list-item">
          <span class="m3-lead">${t(`file`,`sm`)}</span>
          <div class="m3-list-text"><code class="m3-path-code">${e.path}</code></div>
          <span class="m3-trailing m3-row-actions">${i.num(e.visitors)} visitors<md-text-button @click=${()=>this.addRule(e.path)}>Map</md-text-button></span></li>`)}</ul>
          <p class="m3-note">Pages seen by fewer than ${e.k} visitors are not listed.</p>`:c`<p class="m3-supporting">Every page with at least ${e.k} visitors has a stage.</p>`}
    </section>`}feeling(e){let t=this.draft.feeling,r=e=>Number(g(e));return c`<section class="m3-card">
      ${n(`smile`,`How it feels`,e.feeling_customised?c`<span class="m3-hint">Changed in the app</span>`:f)}
      <p class="m3-body">Each stage is compared with the site average: how many visitors struggled there, against how many struggle per stage across the site.</p>
      <div class="m3-number-fields">
        <label class="m3-field"><span>A visitor struggled at</span>
          <input type="number" min="0.1" max="10" step="0.1" .value=${String(t.struggle_at)} @input=${e=>this.set({feeling:{...t,struggle_at:r(e)}})}>
          <small>Weighted friction, 1 = one rage click (a dead click is 0.6, a quick exit 0.3)</small></label>
        <label class="m3-field"><span>Clearly different from average</span>
          <span class="m3-suffix"><input type="number" min="5" max="300" step="5" .value=${String(Math.round((t.band-1)*100))}
            @input=${e=>this.set({feeling:{...t,band:1+r(e)/100}})}>%</span>
          <small>This much more struggle is frustrated; the same factor less is positive</small></label>
        <label class="m3-field"><span>Always positive below</span>
          <span class="m3-suffix"><input type="number" min="0" max="50" step="1" .value=${String(Math.round(t.floor*100))}
            @input=${e=>this.set({feeling:{...t,floor:r(e)/100}})}>%</span>
          <small>Stages where hardly anyone struggles stay positive</small></label>
      </div>
      ${e.feeling_customised?c`<div class="m3-actions"><md-text-button @click=${()=>this.resetFeeling()}>Reset to the defaults</md-text-button></div>`:f}
    </section>`}siteRules(e){let n=r(),i=this.filter.trim().toLowerCase(),a=i?e.filter(e=>`${e.pattern} ${e.topic} ${e.stage}`.toLowerCase().includes(i)):e;return c`<section class="m3-card">
      <details class="m3-expand">
        <summary>${t(`file-text`,`sm`)}<span>Rules from the site file (${e.length})</span>${t(`arrow-drop-down`,`m3-chevron`)}</summary>
        <p class="m3-supporting">From <code>taxonomy.yaml</code>. Override copies a rule into your rules, with its roles and needs, where you can change it: yours comes first.</p>
        <label class="m3-field"><span>Filter</span><input .value=${this.filter} @input=${e=>{this.filter=g(e)}} placeholder="product, decision, /shop…"></label>
        <div class="m3-rule-table readonly" role="table" aria-label="Rules from the site file">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
          ${a.map(e=>c`<div class="m3-rule-row" role="row"><code role="cell">${e.pattern}</code><span role="cell">${e.topic}</span><span role="cell">${n.cap(e.stage)}</span>
            <span role="cell"><md-text-button @click=${()=>this.override(e)} aria-label=${`Override the rule ${e.pattern}`}>Override</md-text-button></span></div>`)}
        </div>
      </details>
    </section>`}addRule(e,t){let n=t||{pattern:e?u(e):``,topic:``,stage:`consideration`,...e?{from:e}:{}};this.set({custom:[...this.draft.custom,n]}),this.updateComplete.then(()=>{let t=this.querySelectorAll(`#custom-rules .m3-rule-row:not(.head)`),n=t[t.length-1];n?.scrollIntoView({block:`center`,behavior:s()}),((n?.querySelectorAll(`uxa-autocomplete`)?.[+!!e])?.shadowRoot?.querySelector(`input`))?.focus({preventScroll:!0})})}override(e){this.draft.custom.some(t=>t.pattern===e.pattern)?window.uxaUI?.snackbar(`This rule is already in your rules`):this.addRule(``,{pattern:e.pattern,topic:e.topic,stage:e.stage,roles:{...e.roles||{}},needs:[...e.needs||[]]})}async save(){let e=this.draft;try{let t={custom_pages:this.rulesToSend()};JSON.stringify(e.feeling)!==JSON.stringify(this.loaded.feeling)&&(t.feeling=e.feeling),this.loaded=await _(this.url,t,`Saving the page mapping and rebuilding the analysis…`,`Page mapping saved`),this.draft=this.toDraft(this.loaded)}catch(e){v(`Could not save the page mapping`,e)}}async resetFeeling(){try{this.loaded=await _(this.url,{feeling:null},`Resetting “How it feels” and rebuilding the analysis…`,`“How it feels” reset`),this.draft=this.toDraft(this.loaded)}catch(e){v(`Could not reset`,e)}}};customElements.define(`uxa-page-mapping`,b);export{b as UxaPageMapping};