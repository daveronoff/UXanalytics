import{V as e,W as t}from"../shell.js";import"./checkbox-Bd5kL3Kk.js";import{a as n,n as r,o as i,s as a}from"./ui-Dnpnz99r.js";import{a as o,i as s,n as c,t as l}from"./settings-ui-B12Dzgu8.js";var u=class extends l{constructor(...e){super(...e),this.newEvent=``,this.url=`/api/settings/goals`}static{this.properties={...l.properties,newEvent:{state:!0}}}toDraft(e){return{events:e.events.filter(e=>e.selected).map(e=>e.name).sort(),goal_pages:e.goal_pages.map(e=>({pattern:e.pattern,label:e.label}))}}render(){if(!this.loaded||!this.draft)return t`${a(`Goals`)}${this.loading()}`;let n=this.loaded,r=this.draft;return t`
      ${a(`Goals`,`What counts as a conversion. Conversion rates, “convert later” in the journey map and the trends all use these goals.`)}
      ${this.events(n,r)}
      ${this.pages(n,r)}
      ${n.customised?t`<section class="m3-card m3-banner">${i(`info`)}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:e}
      ${this.saveBar(()=>this.save())}`}events(e,i){let a=n(),s=new Set(i.events),c=[...e.events.map(e=>e.name),...i.events.filter(t=>!e.events.some(e=>e.name===t))],l=t=>e.events.find(e=>e.name===t),u=(e,t)=>this.set({events:t?[...s,e].sort():i.events.filter(t=>t!==e)}),d=()=>{let e=this.newEvent.trim();e&&!s.has(e)&&this.set({events:[...s,e].sort()}),this.newEvent=``};return t`<section class="m3-card">
      ${r(`target`,`Events that count as a goal`)}
      <p class="m3-body">Conversion events your analytics sends, such as <code>purchase</code> or <code>generate_lead</code>.
        A visitor converts when one of the checked events happens.</p>
      <ul class="m3-list dense m3-check-list">${c.map(n=>{let r=l(n),i=!r||!r.seen?`Not in your data yet`:r.visitors==null?`Fewer than ${e.k} visitors`:`${a.num(r.visitors)} visitors`;return t`<li class="m3-list-item"><label class="m3-check-row">
          <md-checkbox touch-target="wrapper" ?checked=${s.has(n)} @change=${e=>u(n,e.target.checked)}></md-checkbox>
          <code>${n}</code></label><span></span><span class="m3-trailing">${i}</span></li>`})}</ul>
      <div class="m3-inline-form">
        <label class="m3-field"><span>Add an event name</span>
          <input .value=${this.newEvent} @input=${e=>{this.newEvent=o(e)}} @keydown=${e=>{e.key===`Enter`&&d()}}
            placeholder="e.g. book_demo" spellcheck="false" autocomplete="off"></label>
        <md-text-button @click=${d} ?disabled=${!this.newEvent.trim()}>Add</md-text-button>
      </div>
      <p class="m3-note">Mark the same events as key events in Google Analytics. A new name counts for data imported from now on;
        events that were never imported as conversions can't be counted for the past.</p>
    </section>`}pages(e,a){let s=n(),c=a.goal_pages,l=(e,t)=>this.set({goal_pages:c.map((n,r)=>r===e?{...n,...t}:n)}),u=t=>e.goal_pages.find(e=>e.pattern===t.pattern&&e.label===t.label);return t`<section class="m3-card">
      ${r(`flag`,`Pages that count as a goal`)}
      <p class="m3-body">Reaching one of these pages counts as converting, for example a thank-you page after a form.
        This works with any source, including Mouseflow on its own.</p>
      ${c.length?t`<div class="m3-rule-table goals" role="table" aria-label="Page goals">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Goal name</span><span role="columnheader">Address contains or matches</span><span role="columnheader">Visitors</span><span></span></div>
        ${c.map((n,r)=>{let a=u(n);return t`<div class="m3-rule-row" role="row">
            <label class="m3-field bare" role="cell"><span class="sr-only">Goal name</span><input .value=${n.label} placeholder="Form sent" @input=${e=>l(r,{label:o(e)})}></label>
            <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${n.pattern} placeholder="thank-you" spellcheck="false" @input=${e=>l(r,{pattern:o(e)})}></label>
            <span class="m3-trailing" role="cell">${a?a.visitors==null?`<${e.k}`:s.num(a.visitors):`–`}</span>
            <md-icon-button role="cell" aria-label=${`Remove ${n.label||`page goal`}`} @click=${()=>this.set({goal_pages:c.filter((e,t)=>t!==r)})}>${i(`close`)}</md-icon-button>
          </div>`})}</div>`:t`<p class="m3-supporting">No page goals yet.</p>`}
      <div class="m3-actions"><md-text-button @click=${()=>this.set({goal_pages:[...c,{label:``,pattern:``}]})}>
        <span slot="icon">${i(`add`)}</span>Add a page goal</md-text-button></div>
      <p class="m3-note">The pattern is matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text such as
        <code>thank-you</code> matches anywhere; <code>^/shop/checkout/done</code> matches the start.</p>
    </section>`}async save(){let e=this.draft;try{this.loaded=await s(this.url,{key_conversions:e.events,goal_pages:e.goal_pages.filter(e=>e.pattern.trim())},`Saving the goals and rebuilding the analysis…`,`Goals saved`),this.draft=this.toDraft(this.loaded)}catch(e){c(`Could not save the goals`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`flag`,title:`Go back to the goals from the site file?`,text:`Your changes to the goals are removed.`,confirm:`Reset`}))try{this.loaded=await s(this.url,{key_conversions:null,goal_pages:null},`Resetting the goals and rebuilding the analysis…`,`Goals reset`),this.draft=this.toDraft(this.loaded)}catch(e){c(`Could not reset the goals`,e)}}};customElements.define(`uxa-goals`,u);export{u as UxaGoals};