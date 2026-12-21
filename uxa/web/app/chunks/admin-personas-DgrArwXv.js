import{$ as e,K as t,Y as n,c as r,d as i,o as a,r as o,s,t as c}from"../shell.js";import{n as l,t as u}from"./api-CQKtp3If.js";import"./filled-button-Cg-H41UI.js";import"./filled-tonal-button-NpZGacFu.js";import"./outlined-button-DGFzx0QY.js";import{a as d,i as f,n as p,r as m,t as h}from"./sedcard-manager-CLWxMXMG.js";import{n as g}from"./settings-ui-CXlWRQXn.js";var _=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),v=class extends c{constructor(...e){super(...e),this.links=null,this.accepted=null,this.error=``}static{this.properties={...c.properties,links:{state:!0},accepted:{state:!0},error:{state:!0}}}connectedCallback(){super.connectedCallback(),this.load()}async load(){try{let[e,t]=await Promise.all([u(`/api/share-links`),u(`/api/hypotheses/accepted`)]);this.links=e.links,this.accepted=t.hypotheses,this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}render(){let e=this.data;if(!e)return t;let i=e.personas.filter(e=>e.draft);return n`
      ${r(`Personas & sedcards`,`Your own persona cards, the hypotheses drafted for groups nothing explains yet, and the public links to personas. Editors and admins can do all of it here.`)}
      ${this.sedcards(e)}
      ${this.inbox(i)}
      ${this.shareLinks()}`}sedcards(r){let c=a(),l=e(),u=r.cards,g=u.unmatched||[],v=(u.suggested_new||[]).map(e=>c.persona(e)).filter(Boolean),y=(e,t=``)=>n`<button class="m3-assist" data-scope=${e.id} style="--gc:${c.gc(e.group)}">${i(l.avatar(e,20))}${e.alias}${t}</button>`;return n`<section class="m3-card" id="sedcards">
      ${o(`id-card`,`Your persona sedcards`,u.uploaded?n`<span class="m3-hint">${u.uploaded} uploaded</span>`:t)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML, or write them here. Each card is matched to a behaviour group, every field is
        checked against the data, and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${_}><span slot="icon">${s(`upload`,``,!1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        <md-filled-tonal-button @click=${()=>h({edit:!u.uploaded})}>
          <span slot="icon">${s(`pencil`,``,!1)}</span>${u.uploaded?`View & edit sedcards`:`Write the first sedcard`}</md-filled-tonal-button>
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${u.uploaded?n`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>`:t}
      </div>
      ${u.uploaded?n`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${u.matched.length?n`<ul class="m3-list dense">${u.matched.map(e=>{let r=c.persona(e.persona);return r?n`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${s(`circle-check`)}</span><div class="m3-list-text"><div class="m3-fit-line">${y(r)}<span class="m3-fit" title="Match score ${e.fit.toFixed(2)} on a 0 to 1 scale"><strong>${f(e.fit)}</strong> ${d(e.fit)}</span></div>
            ${e.topic==null?t:n`<div class="m3-list-supporting">${m(e)}</div>`}</div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${r.alias}'s sedcard`} title="View or edit sedcard"
              @click=${()=>h({cardId:e.card_id})}>${s(`pencil`)}</md-icon-button></li>`:t})}</ul>`:n`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${g.length?n`<ul class="m3-list dense">${g.map(e=>n`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${s(`circle-x`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${e.name}</strong>${e.title?`, ${e.title}`:``}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${f(e.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${e.name}'s sedcard`} title="View or edit sedcard"
              @click=${()=>h({cardId:e.card_id})}>${s(`pencil`)}</md-icon-button></li>`)}</ul>`:n`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${p()}</div>
        ${v.length?n`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${v.map(e=>y(e,`, ${e.title}, ${c.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>`:t}
      </div>`:n`<p class="m3-note">No sedcards yet, so the personas are drafted from behaviour alone and named by the analysis.</p>`}
    </section>`}async act(t,n,r,i){try{await t(),await e()?.refresh(n),await this.load(),window.uxaUI?.snackbar(r)}catch(e){g(i,e)}}inbox(e){let r=a(),i=this.accepted||[];return n`<section class="m3-card" id="hypotheses">
      ${o(`list-checks`,`Hypothesis inbox`,e.length?n`<span class="m3-hint">${e.length} to review</span>`:t)}
      <p class="m3-body">Behaviour groups that none of your hypotheses explains get a drafted hypothesis. Accept it to test it against the data from now on,
        or draft it again. A draft stays low confidence until you have checked it with people.</p>
      ${e.length?n`<ul class="m3-list divided">${e.map(e=>{let i=e.draft;return n`<li class="m3-list-item" data-draft=${e.id}>
        <span class="m3-lead tone-neutral">${s(`sparkles`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline wrap">${i.alias}, ${i.title} <span class="m3-hint">drafted by ${i.drafted_by} for ${e.alias}, ${r.pct(e.share)} of visitors</span></div>
          <div class="m3-list-supporting">${i.summary||``}</div>
          ${i.rationale?n`<div class="m3-list-supporting">Why: ${i.rationale}</div>`:t}
          ${i.uncertainties?n`<div class="m3-list-supporting">What could make this wrong: ${i.uncertainties}</div>`:t}</div>
        <span class="m3-row-actions m3-row-labelled">
          <md-filled-tonal-button aria-label=${`Accept ${i.alias} as a hypothesis`} @click=${()=>this.act(()=>l(`POST`,`/api/drafts/${encodeURIComponent(e.id)}/accept`),`Adding the draft to your hypotheses and testing it against the data…`,`${i.alias} added to your hypotheses`,`Could not accept the draft`)}>Accept</md-filled-tonal-button>
          <md-text-button aria-label=${`Draft ${i.alias} again`} @click=${()=>this.act(()=>l(`POST`,`/api/drafts/${encodeURIComponent(e.id)}/redraft`),`Drafting again…`,`New draft ready`,`Could not draft again`)}>Draft again</md-text-button>
          <md-text-button aria-label=${`Open ${e.alias}`} @click=${()=>this.go(`personas`,e.id)}>Open persona</md-text-button></span></li>`})}</ul>`:n`<p class="m3-supporting">Nothing to review: every behaviour group is explained by a hypothesis.</p>`}
      ${i.length?n`<h3 class="m3-subhead">Accepted drafts</h3><ul class="m3-list dense">${i.map(e=>n`<li class="m3-list-item">
        <span class="m3-lead tone-positive">${s(`circle-check`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title}</div><div class="m3-list-supporting">Accepted ${e.accepted_on||``}. ${e.origin||``}</div></div>
        <md-text-button class="m3-trailing" aria-label=${`Remove ${e.alias} from the hypotheses`} data-remove-hyp=${e.id}><span slot="icon">${s(`delete`)}</span>Remove</md-text-button></li>`)}</ul>`:t}
    </section>`}async revoke(e){if(await window.uxaUI?.confirm({icon:`delete`,title:`Revoke this link?`,text:`Anyone who has the link can no longer open it. This can't be undone.`,confirm:`Revoke`}))try{await l(`DELETE`,`/api/personas/${encodeURIComponent(e.persona_id)}/share-links/${encodeURIComponent(e.token)}`),await this.load(),window.uxaUI?.snackbar(`Link revoked`)}catch(e){g(`Could not revoke the link`,e)}}shareLinks(){let e=a(),r=this.links,i=e=>e.period||(e.from||e.to?`${e.from||`…`} to ${e.to||`…`}`:`Current period`);return n`<section class="m3-card" id="share-links">
      ${o(`link`,`Public share links`,r?n`<span class="m3-hint">${r.length} active</span>`:t)}
      <p class="m3-body">Everyone with a link can read that persona, without signing in. Viewers can make links too; editors and admins see and revoke all of them.</p>
      ${this.error?n`<p class="m3-banner error">${s(`circle-alert`)} ${this.error} <md-text-button @click=${()=>this.load()}>Try again</md-text-button></p>`:r?r.length?n`<ul class="m3-list divided">${r.map(t=>n`<li class="m3-list-item" data-token=${t.token}>
          <span class="m3-lead">${s(`link`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${t.persona_alias||t.persona_id}
            <span class="m3-hint">${t.kind===`journey`?`Journey brief`:`Persona brief`} · ${i(t)}</span></div>
            <div class="m3-list-supporting">Made by ${t.created_by||`unknown`}${t.created_at?`, ${e.fmtDate(t.created_at.slice(0,10))}`:``}.${t.expires_at?` Expires ${e.fmtDate(t.expires_at)}.`:``}
              <a class="m3-link" href=${t.url} target="_blank" rel="noopener">Open the link</a></div></div>
          <md-text-button class="m3-trailing" aria-label=${`Revoke the link to ${t.persona_alias||t.persona_id}`} @click=${()=>this.revoke(t)}><span slot="icon">${s(`delete`)}</span>Revoke</md-text-button>
        </li>`)}</ul>`:n`<p class="m3-supporting">No persona is shared by link. Use “Share brief” on a persona page to make one.</p>`:n`<p class="m3-supporting">Loading…</p>`}
    </section>`}};customElements.define(`uxa-admin-personas`,v);export{v as UxaAdminPersonas};