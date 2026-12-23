import{U as e,W as t,Z as n,o as r,q as i,s as a}from"../shell.js";import"./filled-button-CzNPgMZt.js";import"./filled-tonal-button-1QF-iiYc.js";import"./outlined-button-BwwJKQM8.js";import{a as o,n as s}from"./settings-ui-CiLL9P4P.js";import{n as c,t as l}from"./api-CQKtp3If.js";var u=.3,d=.45,f=.6,p=e=>`${Math.round(100*e)}%`,m=e=>e>=f?`Strong match`:e>=d?`Moderate match`:e>=u?`Weak match`:`No match`,h=e=>`Content mix ${p(e.topic)} · Role ${p(e.role)} · Tasks ${p(e.tasks)}`,g=()=>i`<details class="m3-expand"><summary>${a(`info`,`sm`)}<span>How is the match calculated?</span>${a(`arrow-drop-down`,`m3-chevron`)}</summary>
  <p class="m3-body">The match says how well a persona's description agrees with what one group of real visitors actually does on the website.
    It combines three comparisons:</p>
  <ul class="m3-bullets">
    <li><strong>Content mix (45%)</strong>: are the topics the persona should read the ones this group reads?</li>
    <li><strong>Role (40%)</strong>: what share of the group behaves like the persona's role, for example a researcher?</li>
    <li><strong>Tasks (15%)</strong>: does the group attempt the tasks the persona is expected to do?</li>
  </ul>
  <p class="m3-note">Below 30%: no match. 30 to 44%: weak, worth checking. 45 to 59%: moderate. 60% and up: strong.
    Each group is matched to at most one persona, best matches first. Behaviour alone can't prove who someone is, so even a strong match is a lead, not proof.</p>
</details>`,_=new Set([`name`,`title`,`role`,`description`,`goals`,`key_pages`,`channels`,`devices`,`age`,`gender`]);function v(e){return JSON.parse(JSON.stringify(e||[]))}function y(e){return e==null?``:String(e)}function b(e){return Array.isArray(e)?e.map(e=>String(e)):typeof e==`string`&&e.trim()?[e.trim()]:[]}function x(e){let t=e.replace(/_/g,` `).trim();return t?t[0].toUpperCase()+t.slice(1):e}function S(e){if(typeof e==`number`)return e;if(!e)return 0;let t=String(e).match(/^team_(\d+)$/);return t?Number(t[1]):0}function C(){return{name:``,title:``,role:``,description:``,goals:[],key_pages:[],channels:[],devices:[]}}function w(e){let t={};for(let[n,r]of Object.entries(e))if(n===`goals`||n===`key_pages`||n===`channels`||n===`devices`){let e=Array.isArray(r)?r.map(e=>String(e).trim()).filter(Boolean):[];e.length&&(t[n]=e)}else if(_.has(n)){let e=y(r).trim();e&&(t[n]=e)}else if(Array.isArray(r)&&r.every(e=>typeof e==`string`)){let e=r.map(e=>e.trim()).filter(Boolean);e.length&&(t[n]=e)}else if(typeof r==`string`){let e=r.trim();e&&(t[n]=e)}else r!=null&&(t[n]=r);return t}function T(e){let t={personas:e.map(w)},n=new Blob([JSON.stringify(t,null,2)],{type:`application/json`}),r=URL.createObjectURL(n),i=Object.assign(document.createElement(`a`),{href:r,download:`persona-sedcards.json`});document.body.append(i),i.click(),i.remove(),URL.revokeObjectURL(r)}var E=()=>l(`/api/persona-cards`),D=e=>c(`PUT`,`/api/persona-cards`,{personas:e}),O=class extends e{constructor(...e){super(...e),this.open=!1,this.loading=!1,this.saving=!1,this.error=``,this.original=[],this.cards=[],this.selected=0,this.editing=!1,this.filter=``}static{this.properties={open:{state:!0},loading:{state:!0},saving:{state:!0},error:{state:!0},original:{state:!0},cards:{state:!0},selected:{state:!0},editing:{state:!0},filter:{state:!0}}}createRenderRoot(){return this}get canEdit(){return n()?.can(`editor`)??!0}get dirty(){return JSON.stringify(this.cards.map(w))!==JSON.stringify(this.original.map(w))}async show(e){this.open=!0,this.loading=!0,this.error=``,this.filter=``,this.editing=!!(e?.edit&&this.canEdit),await this.updateComplete;let t=this.querySelector(`md-dialog`);t&&(t.open=!0);try{let t=await E();this.original=v(t),this.cards=v(t);let n=S(e?.cardId);this.selected=n>=0&&n<this.cards.length?n:0,!this.cards.length&&this.canEdit&&this.addCard()}catch(e){this.error=e instanceof Error?e.message:String(e)}finally{this.loading=!1}}async closeDialog(e=!1){if(!e&&this.dirty&&window.uxaUI&&!await window.uxaUI.confirm({icon:`id-card`,title:`Discard unsaved changes?`,text:`You edited your persona sedcards without saving. Close anyway?`,confirm:`Discard`}))return;let t=this.querySelector(`md-dialog`);t&&(t.open=!1),this.open=!1,this.editing=!1}onDialogClosed(){this.open=!1,this.editing=!1}matchInfo(e){let t=n()?.data()?.cards;if(!t)return{};let i=`team_${e}`,a=(t.matched||[]).find(e=>e.card_id===i);if(a)return{matched:a,persona:r().persona(a.persona)};let o=(t.unmatched||[]).find(e=>e.card_id===i);return o?{unmatched:o}:{}}patchSelected(e){this.cards=this.cards.map((t,n)=>n===this.selected?{...t,...e}:t)}addCard(){this.cards.length>=30?window.uxaUI?.snackbar(`You can store up to 30 persona sedcards.`):(this.cards=[...this.cards,C()],this.selected=this.cards.length-1,this.editing=!0)}async deleteSelected(){let e=this.cards[this.selected],t=e&&(y(e.name)||y(e.alias))||`this persona`;if(window.uxaUI&&!await window.uxaUI.confirm({icon:`delete`,title:`Remove ${t}?`,text:`The card is removed from the list. It only disappears for good when you save.`,confirm:`Remove`}))return;let n=this.cards.filter((e,t)=>t!==this.selected);this.cards=n,this.selected=Math.max(0,Math.min(this.selected,n.length-1)),n.length||(this.editing=!1)}downloadJson(){T(this.cards)}async save(){let e=this.cards.map(w);for(let t=0;t<e.length;t++)if(!y(e[t].name).trim()&&!y(e[t].title).trim()){this.selected=t,this.editing=!0,window.uxaUI?.alert(`Missing name or title`,`Persona card #${t+1} needs a name or a title before saving.`);return}this.saving=!0;try{let t=await D(e);this.original=v(t.personas??e),this.cards=v(t.personas??e),this.editing=!1,await n()?.refresh(`Updating your sedcards and comparing them with the data…`);let r=t.cards??e.length,i=t.report?.matched?.length??0;window.uxaUI?.snackbar(r?`${r} sedcard${r===1?``:`s`} saved: ${i} matched to the data`:`All sedcards removed`)}catch(e){s(`Could not save persona sedcards`,e)}finally{this.saving=!1}}renderList(){let e=this.filter.trim().toLowerCase(),n=this.cards.map((e,t)=>({c:e,idx:t})).filter(({c:t})=>!e||`${y(t.name)} ${y(t.title)} ${y(t.role)} ${y(t.segment)}`.toLowerCase().includes(e));return i`<aside class="m3-sc-list" aria-label="Uploaded persona sedcards">
      ${this.cards.length>5?i`<div class="m3-sc-search">
        <label class="m3-field bare"><span class="sr-only">Filter personas</span>
          <input type="search" placeholder="Filter personas…" .value=${this.filter} @input=${e=>{this.filter=o(e)}}>
        </label></div>`:t}
      <ul class="m3-list dense">
        ${n.map(({c:e,idx:n})=>{let r=n===this.selected,o=this.matchInfo(n),s=y(e.name)||y(e.title)||`Persona #${n+1}`,c=y(e.name)&&y(e.title)||y(e.role),l=o.matched?i`<span class="m3-sc-dot matched" title=${`Matched (${p(o.matched.fit)})`}>${a(`circle-check`,`sm`)}</span>`:o.unmatched?i`<span class="m3-sc-dot unmatched" title="Not matched to a behaviour group">${a(`circle`,`sm`)}</span>`:t;return i`<li><button type="button" class="m3-list-item interactive ${r?`selected`:``}"
              aria-current=${r?`true`:`false`}
              @click=${()=>{this.selected=n}}>
            <div class="m3-list-text">
              <div class="m3-list-headline">${s}</div>
              ${c?i`<div class="m3-list-supporting">${c}</div>`:t}
            </div>
            <span class="m3-trailing">${l}</span>
          </button></li>`})}
      </ul>
      ${this.canEdit?i`<div class="m3-sc-list-foot">
        <md-text-button @click=${()=>this.addCard()}><span slot="icon">${a(`add`)}</span>Add persona</md-text-button>
      </div>`:t}
    </aside>`}renderView(e){let r=this.matchInfo(this.selected),o=y(e.name)||y(e.title)||`Persona #${this.selected+1}`,s=y(e.name)?y(e.title):``,c=y(e.role),l=y(e.segment),u=y(e.quote),d=y(e.description),f=b(e.goals),h=b(e.key_pages),g=b(e.channels),v=b(e.devices),S=y(e.age),C=y(e.gender),w=b(e.tags),T=Object.entries(e).filter(([e,t])=>!_.has(e)&&e!==`segment`&&e!==`quote`&&e!==`tags`&&t!=null&&(Array.isArray(t)?t.length>0:String(t).trim()!==``)),E=[];return c&&E.push([`Role`,c]),l&&E.push([`Segment`,l]),S&&E.push([`Age`,S]),C&&E.push([`Gender`,C]),g.length&&E.push([`Channels`,g.join(`, `)]),v.length&&E.push([`Devices`,v.join(`, `)]),i`<div class="m3-sc-detail">
      <div class="m3-sc-head">
        <div>
          <h3 class="m3-title-large">${o}</h3>
          ${s?i`<p class="m3-supporting">${s}</p>`:t}
          ${r.matched&&r.persona?i`<p class="m3-sc-match matched">
            ${a(`circle-check`,`sm`)} Matched to <strong>${r.persona.alias}</strong> (${p(r.matched.fit)} ${m(r.matched.fit).toLowerCase()})
            <button type="button" class="m3-link-btn" @click=${()=>{this.closeDialog(),n()?.navigate(`personas`,r.persona.id)}}>Open persona</button>
          </p>`:r.unmatched?i`<p class="m3-sc-match unmatched">
            ${a(`circle-x`,`sm`)} Not matched to a behaviour group (best fit ${p(r.unmatched.best_fit)})
          </p>`:t}
        </div>
        ${this.canEdit?i`<div class="m3-sc-head-actions">
          <md-filled-tonal-button @click=${()=>{this.editing=!0}}>
            <span slot="icon">${a(`pencil`,``,!1)}</span>Edit
          </md-filled-tonal-button>
          <md-icon-button aria-label="Remove this persona" title="Remove this persona" @click=${()=>this.deleteSelected()}>
            ${a(`delete`)}
          </md-icon-button>
        </div>`:t}
      </div>

      ${u?i`<blockquote class="m3-sc-quote">“${u}”</blockquote>`:t}
      ${d?i`<p class="m3-body">${d}</p>`:t}

      ${E.length?i`<dl class="m3-facts m3-sc-facts">
        ${E.map(([e,t])=>i`<div><dt>${e}</dt><dd>${t}</dd></div>`)}
      </dl>`:t}

      ${w.length?i`<div class="m3-sc-section">
        <h4 class="m3-overline">Tags</h4>
        <div class="m3-chips-inline tight">${w.map(e=>i`<span class="m3-assist plain">${e}</span>`)}</div>
      </div>`:t}

      ${f.length?i`<div class="m3-sc-section">
        <h4 class="m3-overline">Goals</h4>
        <ul class="m3-bullets">${f.map(e=>i`<li>${e}</li>`)}</ul>
      </div>`:t}

      ${h.length?i`<div class="m3-sc-section">
        <h4 class="m3-overline">Key pages &amp; topics</h4>
        <div class="m3-chips-inline tight">${h.map(e=>i`<span class="m3-assist plain">${e}</span>`)}</div>
      </div>`:t}

      ${T.map(([e,t])=>i`<div class="m3-sc-section">
        <h4 class="m3-overline">${x(e)}</h4>
        ${Array.isArray(t)?i`<ul class="m3-bullets">${t.map(e=>i`<li>${typeof e==`string`?e:JSON.stringify(e)}</li>`)}</ul>`:i`<p class="m3-body">${typeof t==`string`?t:JSON.stringify(t)}</p>`}
      </div>`)}
    </div>`}renderEdit(e){let n=Object.keys(e).filter(e=>!_.has(e)),r=e=>o(e).split(`
`),s=e=>o(e).split(`,`).map(e=>e.trimStart());return i`<div class="m3-sc-detail m3-sc-form">
      <div class="m3-sc-head">
        <div>
          <h3 class="m3-title-large">${y(e.name)||y(e.title)||`New persona`}</h3>
          <p class="m3-supporting">Changes are applied to the analysis when you click Save.</p>
        </div>
        <div class="m3-sc-head-actions">
          <md-text-button @click=${()=>{this.editing=!1}}>Preview</md-text-button>
          <md-icon-button aria-label="Remove this persona" title="Remove this persona" @click=${()=>this.deleteSelected()}>
            ${a(`delete`)}
          </md-icon-button>
        </div>
      </div>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Name</span>
          <input .value=${y(e.name)} placeholder="Dr. Lena" @input=${e=>this.patchSelected({name:o(e)})}>
        </label>
        <label class="m3-field"><span>Title</span>
          <input .value=${y(e.title)} placeholder="Immunology postdoc" @input=${e=>this.patchSelected({title:o(e)})}>
        </label>
      </div>

      <div class="m3-sc-grid-3">
        <label class="m3-field"><span>Role</span>
          <input .value=${y(e.role)} placeholder="Postdoctoral researcher" @input=${e=>this.patchSelected({role:o(e)})}>
        </label>
        <label class="m3-field"><span>Age</span>
          <input .value=${y(e.age)} placeholder="25-34" @input=${e=>this.patchSelected({age:o(e)})}>
        </label>
        <label class="m3-field"><span>Gender</span>
          <input .value=${y(e.gender)} placeholder="female" @input=${e=>this.patchSelected({gender:o(e)})}>
        </label>
      </div>

      <label class="m3-field"><span>Description</span>
        <textarea class="m3-prose-input" rows="4" .value=${y(e.description)}
          placeholder="Short summary of who this persona is and what matters to them."
          @input=${e=>this.patchSelected({description:o(e)})}></textarea>
      </label>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Goals (one per line)</span>
          <textarea class="m3-prose-input" rows="4" .value=${b(e.goals).join(`
`)}
            placeholder="Find the right product&#10;Follow a proven protocol"
            @input=${e=>this.patchSelected({goals:r(e)})}></textarea>
        </label>
        <label class="m3-field"><span>Key pages or topics (one per line)</span>
          <textarea class="m3-prose-input" rows="4" .value=${b(e.key_pages).join(`
`)}
            placeholder="/products/...&#10;protocols and MACS Handbook"
            @input=${e=>this.patchSelected({key_pages:r(e)})}></textarea>
        </label>
      </div>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Channels (comma-separated)</span>
          <input .value=${b(e.channels).join(`, `)} placeholder="organic, referral, email"
            @input=${e=>this.patchSelected({channels:s(e)})}>
          <small>e.g. organic, referral, social, email, paid, direct, ai_assistant</small>
        </label>
        <label class="m3-field"><span>Devices (comma-separated)</span>
          <input .value=${b(e.devices).join(`, `)} placeholder="desktop, mobile"
            @input=${e=>this.patchSelected({devices:s(e)})}>
          <small>e.g. desktop, mobile, tablet</small>
        </label>
      </div>

      ${n.length?i`<fieldset class="m3-fieldset">
        <legend>Additional card fields</legend>
        ${n.map(n=>{let a=e[n];if(Array.isArray(a)&&a.every(e=>typeof e==`string`))return i`<label class="m3-field"><span>${x(n)} (one per line)</span>
              <textarea class="m3-prose-input" rows=${Math.min(6,Math.max(2,a.length))}
                .value=${a.join(`
`)}
                @input=${e=>this.patchSelected({[n]:r(e)})}></textarea>
            </label>`;if(typeof a==`string`||a==null){let e=y(a);return e.length>90?i`<label class="m3-field"><span>${x(n)}</span>
                  <textarea class="m3-prose-input" rows="3" .value=${e}
                    @input=${e=>this.patchSelected({[n]:o(e)})}></textarea></label>`:i`<label class="m3-field"><span>${x(n)}</span>
                  <input .value=${e} @input=${e=>this.patchSelected({[n]:o(e)})}></label>`}return t})}
      </fieldset>`:t}
    </div>`}render(){let e=this.cards[this.selected],n=this.dirty;return i`<md-dialog class="m3-sc-dialog" aria-label="Uploaded persona sedcards"
        @cancel=${e=>{this.dirty&&(e.preventDefault(),this.closeDialog())}}
        @closed=${()=>this.onDialogClosed()}>
      <div slot="headline" class="m3-sc-headline">
        <span>${a(`id-card`,`sm`)} Uploaded persona sedcards</span>
        <span class="m3-count">${this.cards.length}</span>
        ${n?i`<span class="m3-sc-unsaved">Unsaved changes</span>`:t}
        <md-icon-button class="m3-sc-close" aria-label="Close" @click=${()=>this.closeDialog()}>${a(`close`)}</md-icon-button>
      </div>
      <div slot="content" class="m3-sc-body">
        ${this.loading?i`<p class="m3-supporting">Loading uploaded personas…</p>`:this.error?i`<div class="m3-banner error">${a(`circle-alert`)}<p>${this.error}</p></div>`:this.cards.length?i`<div class="m3-sc-layout">
              ${this.renderList()}
              <div class="m3-sc-pane">${e?this.editing&&this.canEdit?this.renderEdit(e):this.renderView(e):t}</div>
            </div>`:i`<div class="m3-empty">
              ${a(`id-card`,`lg`)}
              <h3 class="m3-title-large">No uploaded persona sedcards</h3>
              <p class="m3-supporting">Add a persona card here, or upload a JSON/YAML file under Connectors.</p>
              ${this.canEdit?i`<div class="m3-actions">
                <md-filled-tonal-button @click=${()=>this.addCard()}><span slot="icon">${a(`add`)}</span>Add persona</md-filled-tonal-button>
              </div>`:t}
            </div>`}
      </div>
      <div slot="actions" class="m3-sc-actions">
        ${this.cards.length?i`<md-text-button @click=${()=>this.downloadJson()}>
          <span slot="icon">${a(`download`)}</span>Download JSON
        </md-text-button>`:t}
        <span class="m3-sc-spacer"></span>
        ${n&&this.canEdit?i`
          <md-text-button ?disabled=${this.saving} @click=${()=>{this.cards=v(this.original),this.selected=Math.min(this.selected,Math.max(0,this.cards.length-1)),this.editing=!1}}>Discard</md-text-button>
          <md-filled-button ?disabled=${this.saving} @click=${()=>this.save()}>${this.saving?`Saving…`:`Save changes`}</md-filled-button>
        `:i`<md-text-button @click=${()=>this.closeDialog(!0)}>Close</md-text-button>`}
      </div>
    </md-dialog>`}};customElements.define(`uxa-sedcard-manager`,O);function k(e){let t=document.querySelector(`uxa-sedcard-manager`);t||(t=document.createElement(`uxa-sedcard-manager`),document.body.append(t)),t.show(e)}window.uxaOpenSedcards=k;export{m as a,p as i,g as n,h as r,k as t};