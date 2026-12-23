import{C as e,E as t,S as n,_ as r,g as i,h as a,lt as o,ot as s,pt as c,w as l,y as u}from"../shell.js";import"./filled-button-jMLGjFOm.js";import"./filled-tonal-button-DtF-La0l.js";import"./outlined-button-D3yGoJ2V.js";import{a as d,i as f,n as p,r as m,t as h}from"./sedcard-manager-CJjmWCmy.js";import{n as g}from"./settings-ui-DhwqQWHI.js";var _=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),v=class extends r{constructor(...e){super(...e),this.links=null,this.accepted=null,this.error=``}static{this.properties={...r.properties,links:{state:!0},accepted:{state:!0},error:{state:!0}}}connectedCallback(){super.connectedCallback(),this.load()}async load(){try{let[e,t]=await Promise.all([a(`/api/share-links`),a(`/api/hypotheses/accepted`)]);this.links=e.links,this.accepted=t.hypotheses,this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}render(){let e=this.data;if(!e)return s;let t=e.personas.filter(e=>e.draft);return o`
      ${l(`Personas & sedcards`,`Your own persona cards, the hypotheses drafted for groups nothing explains yet, and the public links to personas. Editors and admins can do all of it here.`)}
      ${this.sedcards(e)}
      ${this.inbox(t)}
      ${this.shareLinks()}`}sedcards(r){let i=n(),a=c(),l=r.cards,g=l.unmatched||[],v=(l.suggested_new||[]).map(e=>i.persona(e)).filter(Boolean),y=(e,n=``)=>o`<button class="m3-assist" data-scope=${e.id} style="--gc:${i.gc(e.group)}">${t(a.avatar(e,20))}${e.alias}${n}</button>`;return o`<section class="m3-card" id="sedcards">
      ${u(`id-card`,`Your persona sedcards`,l.uploaded?o`<span class="m3-hint">${l.uploaded} uploaded</span>`:s)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML, or write them here. Each card is matched to a behaviour group, every field is
        checked against the data, and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${_}><span slot="icon">${e(`upload`,``,!1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        <md-filled-tonal-button @click=${()=>h({edit:!l.uploaded})}>
          <span slot="icon">${e(`pencil`,``,!1)}</span>${l.uploaded?`View & edit sedcards`:`Write the first sedcard`}</md-filled-tonal-button>
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${l.uploaded?o`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>`:s}
      </div>
      ${l.uploaded?o`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${l.matched.length?o`<ul class="m3-list dense">${l.matched.map(t=>{let n=i.persona(t.persona);return n?o`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${e(`circle-check`)}</span><div class="m3-list-text"><div class="m3-fit-line">${y(n)}<span class="m3-fit" title="Match score ${t.fit.toFixed(2)} on a 0 to 1 scale"><strong>${f(t.fit)}</strong> ${d(t.fit)}</span></div>
            ${t.topic==null?s:o`<div class="m3-list-supporting">${m(t)}</div>`}</div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${n.alias}'s sedcard`} title="View or edit sedcard"
              @click=${()=>h({cardId:t.card_id})}>${e(`pencil`)}</md-icon-button></li>`:s})}</ul>`:o`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${g.length?o`<ul class="m3-list dense">${g.map(t=>o`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${e(`circle-x`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${t.name}</strong>${t.title?`, ${t.title}`:``}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${f(t.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${t.name}'s sedcard`} title="View or edit sedcard"
              @click=${()=>h({cardId:t.card_id})}>${e(`pencil`)}</md-icon-button></li>`)}</ul>`:o`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${p()}</div>
        ${v.length?o`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${v.map(e=>y(e,`, ${e.title}, ${i.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>`:s}
      </div>`:o`<p class="m3-note">No sedcards yet, so the personas are drafted from behaviour alone and named by the analysis.</p>`}
    </section>`}async act(e,t,n,r){try{await e(),await c()?.refresh(t),await this.load(),window.uxaUI?.snackbar(n)}catch(e){g(r,e)}}inbox(t){let r=n(),a=this.accepted||[];return o`<section class="m3-card" id="hypotheses">
      ${u(`list-checks`,`Hypothesis inbox`,t.length?o`<span class="m3-hint">${t.length} to review</span>`:s)}
      <p class="m3-body">Behaviour groups that none of your hypotheses explains get a drafted hypothesis. Accept it to test it against the data from now on,
        or draft it again. A draft stays low confidence until you have checked it with people.</p>
      ${t.length?o`<ul class="m3-list divided">${t.map(t=>{let n=t.draft;return o`<li class="m3-list-item" data-draft=${t.id}>
        <span class="m3-lead tone-neutral">${e(`sparkles`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline wrap">${n.alias}, ${n.title} <span class="m3-hint">drafted by ${n.drafted_by} for ${t.alias}, ${r.pct(t.share)} of visitors</span></div>
          <div class="m3-list-supporting">${n.summary||``}</div>
          ${n.rationale?o`<div class="m3-list-supporting">Why: ${n.rationale}</div>`:s}
          ${n.uncertainties?o`<div class="m3-list-supporting">What could make this wrong: ${n.uncertainties}</div>`:s}</div>
        <span class="m3-row-actions m3-row-labelled">
          <md-filled-tonal-button aria-label=${`Accept ${n.alias} as a hypothesis`} @click=${()=>this.act(()=>i(`POST`,`/api/drafts/${encodeURIComponent(t.id)}/accept`),`Adding the draft to your hypotheses and testing it against the data…`,`${n.alias} added to your hypotheses`,`Could not accept the draft`)}>Accept</md-filled-tonal-button>
          <md-text-button aria-label=${`Draft ${n.alias} again`} @click=${()=>this.act(()=>i(`POST`,`/api/drafts/${encodeURIComponent(t.id)}/redraft`),`Drafting again…`,`New draft ready`,`Could not draft again`)}>Draft again</md-text-button>
          <md-text-button aria-label=${`Open ${t.alias}`} @click=${()=>this.go(`personas`,t.id)}>Open persona</md-text-button></span></li>`})}</ul>`:o`<p class="m3-supporting">Nothing to review: every behaviour group is explained by a hypothesis.</p>`}
      ${a.length?o`<h3 class="m3-subhead">Accepted drafts</h3><ul class="m3-list dense">${a.map(t=>o`<li class="m3-list-item">
        <span class="m3-lead tone-positive">${e(`circle-check`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${t.alias}, ${t.title}</div><div class="m3-list-supporting">Accepted ${t.accepted_on||``}. ${t.origin||``}</div></div>
        <md-text-button class="m3-trailing" aria-label=${`Remove ${t.alias} from the hypotheses`} data-remove-hyp=${t.id}><span slot="icon">${e(`delete`)}</span>Remove</md-text-button></li>`)}</ul>`:s}
    </section>`}async revoke(e){if(await window.uxaUI?.confirm({icon:`delete`,title:`Revoke this link?`,text:`Anyone who has the link can no longer open it. This can't be undone.`,confirm:`Revoke`}))try{await i(`DELETE`,`/api/personas/${encodeURIComponent(e.persona_id)}/share-links/${encodeURIComponent(e.token)}`),await this.load(),window.uxaUI?.snackbar(`Link revoked`)}catch(e){g(`Could not revoke the link`,e)}}shareLinks(){let t=n(),r=this.links,i=e=>e.period||(e.from||e.to?`${e.from||`…`} to ${e.to||`…`}`:`Current period`);return o`<section class="m3-card" id="share-links">
      ${u(`link`,`Public share links`,r?o`<span class="m3-hint">${r.length} active</span>`:s)}
      <p class="m3-body">Everyone with a link can read that persona, without signing in. Viewers can make links too; editors and admins see and revoke all of them.</p>
      ${this.error?o`<p class="m3-banner error">${e(`circle-alert`)} ${this.error} <md-text-button @click=${()=>this.load()}>Try again</md-text-button></p>`:r?r.length?o`<ul class="m3-list divided">${r.map(n=>o`<li class="m3-list-item" data-token=${n.token}>
          <span class="m3-lead">${e(`link`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${n.persona_alias||n.persona_id}
            <span class="m3-hint">${n.kind===`journey`?`Journey brief`:`Persona brief`} · ${i(n)}</span></div>
            <div class="m3-list-supporting">Made by ${n.created_by||`unknown`}${n.created_at?`, ${t.fmtDate(n.created_at.slice(0,10))}`:``}.${n.expires_at?` Expires ${t.fmtDate(n.expires_at)}.`:``}
              <a class="m3-link" href=${n.url} target="_blank" rel="noopener">Open the link</a></div></div>
          <md-text-button class="m3-trailing" aria-label=${`Revoke the link to ${n.persona_alias||n.persona_id}`} @click=${()=>this.revoke(n)}><span slot="icon">${e(`delete`)}</span>Revoke</md-text-button>
        </li>`)}</ul>`:o`<p class="m3-supporting">No persona is shared by link. Use “Share brief” on a persona page to make one.</p>`:o`<p class="m3-supporting">Loading…</p>`}
    </section>`}};customElements.define(`uxa-admin-personas`,v);export{v as UxaAdminPersonas};