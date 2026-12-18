import{G as e,J as t,Q as n,a as r,n as i,o as a,s as o,t as s,u as c}from"../shell.js";import{n as l,t as u}from"./api-CQKtp3If.js";import"./filled-button-B2UJqGzt.js";import"./filled-tonal-button-D8br7PIU.js";import"./outlined-button-DULV-1Ro.js";import{a as d,i as f,n as p,r as m,t as h}from"./sedcard-manager-Bb-hhv_v.js";import{n as g}from"./settings-ui-BOqRB7OF.js";var _=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),v=class extends s{constructor(...e){super(...e),this.links=null,this.accepted=null,this.error=``}static{this.properties={...s.properties,links:{state:!0},accepted:{state:!0},error:{state:!0}}}connectedCallback(){super.connectedCallback(),this.load()}async load(){try{let[e,t]=await Promise.all([u(`/api/share-links`),u(`/api/hypotheses/accepted`)]);this.links=e.links,this.accepted=t.hypotheses,this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}render(){let n=this.data;if(!n)return e;let r=n.personas.filter(e=>e.draft);return t`
      ${o(`Personas & sedcards`,`Your own persona cards, the hypotheses drafted for groups nothing explains yet, and the public links to personas. Editors and admins can do all of it here.`)}
      ${this.sedcards(n)}
      ${this.inbox(r)}
      ${this.shareLinks()}`}sedcards(o){let s=r(),l=n(),u=o.cards,g=u.unmatched||[],v=(u.suggested_new||[]).map(e=>s.persona(e)).filter(Boolean),y=(e,n=``)=>t`<button class="m3-assist" data-scope=${e.id} style="--gc:${s.gc(e.group)}">${c(l.avatar(e,20))}${e.alias}${n}</button>`;return t`<section class="m3-card" id="sedcards">
      ${i(`id-card`,`Your persona sedcards`,u.uploaded?t`<span class="m3-hint">${u.uploaded} uploaded</span>`:e)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML, or write them here. Each card is matched to a behaviour group, every field is
        checked against the data, and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${_}><span slot="icon">${a(`upload`,``,!1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        <md-filled-tonal-button @click=${()=>h({edit:!u.uploaded})}>
          <span slot="icon">${a(`pencil`,``,!1)}</span>${u.uploaded?`View & edit sedcards`:`Write the first sedcard`}</md-filled-tonal-button>
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${u.uploaded?t`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>`:e}
      </div>
      ${u.uploaded?t`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${u.matched.length?t`<ul class="m3-list dense">${u.matched.map(n=>{let r=s.persona(n.persona);return r?t`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${a(`circle-check`)}</span><div class="m3-list-text"><div class="m3-fit-line">${y(r)}<span class="m3-fit" title="Match score ${n.fit.toFixed(2)} on a 0 to 1 scale"><strong>${f(n.fit)}</strong> ${d(n.fit)}</span></div>
            ${n.topic==null?e:t`<div class="m3-list-supporting">${m(n)}</div>`}</div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${r.alias}'s sedcard`} title="View or edit sedcard"
              @click=${()=>h({cardId:n.card_id})}>${a(`pencil`)}</md-icon-button></li>`:e})}</ul>`:t`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${g.length?t`<ul class="m3-list dense">${g.map(e=>t`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${a(`circle-x`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${e.name}</strong>${e.title?`, ${e.title}`:``}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${f(e.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${e.name}'s sedcard`} title="View or edit sedcard"
              @click=${()=>h({cardId:e.card_id})}>${a(`pencil`)}</md-icon-button></li>`)}</ul>`:t`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${p()}</div>
        ${v.length?t`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${v.map(e=>y(e,`, ${e.title}, ${s.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>`:e}
      </div>`:t`<p class="m3-note">No sedcards yet, so the personas are drafted from behaviour alone and named by the analysis.</p>`}
    </section>`}async act(e,t,r,i){try{await e(),await n()?.refresh(t),await this.load(),window.uxaUI?.snackbar(r)}catch(e){g(i,e)}}inbox(n){let o=r(),s=this.accepted||[];return t`<section class="m3-card" id="hypotheses">
      ${i(`list-checks`,`Hypothesis inbox`,n.length?t`<span class="m3-hint">${n.length} to review</span>`:e)}
      <p class="m3-body">Behaviour groups that none of your hypotheses explains get a drafted hypothesis. Accept it to test it against the data from now on,
        or draft it again. A draft stays low confidence until you have checked it with people.</p>
      ${n.length?t`<ul class="m3-list divided">${n.map(n=>{let r=n.draft;return t`<li class="m3-list-item" data-draft=${n.id}>
        <span class="m3-lead tone-neutral">${a(`sparkles`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline wrap">${r.alias}, ${r.title} <span class="m3-hint">drafted by ${r.drafted_by} for ${n.alias}, ${o.pct(n.share)} of visitors</span></div>
          <div class="m3-list-supporting">${r.summary||``}</div>
          ${r.rationale?t`<div class="m3-list-supporting">Why: ${r.rationale}</div>`:e}
          ${r.uncertainties?t`<div class="m3-list-supporting">What could make this wrong: ${r.uncertainties}</div>`:e}</div>
        <span class="m3-row-actions m3-row-labelled">
          <md-filled-tonal-button aria-label=${`Accept ${r.alias} as a hypothesis`} @click=${()=>this.act(()=>l(`POST`,`/api/drafts/${encodeURIComponent(n.id)}/accept`),`Adding the draft to your hypotheses and testing it against the data…`,`${r.alias} added to your hypotheses`,`Could not accept the draft`)}>Accept</md-filled-tonal-button>
          <md-text-button aria-label=${`Draft ${r.alias} again`} @click=${()=>this.act(()=>l(`POST`,`/api/drafts/${encodeURIComponent(n.id)}/redraft`),`Drafting again…`,`New draft ready`,`Could not draft again`)}>Draft again</md-text-button>
          <md-text-button aria-label=${`Open ${n.alias}`} @click=${()=>this.go(`personas`,n.id)}>Open persona</md-text-button></span></li>`})}</ul>`:t`<p class="m3-supporting">Nothing to review: every behaviour group is explained by a hypothesis.</p>`}
      ${s.length?t`<h3 class="m3-subhead">Accepted drafts</h3><ul class="m3-list dense">${s.map(e=>t`<li class="m3-list-item">
        <span class="m3-lead tone-positive">${a(`circle-check`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title}</div><div class="m3-list-supporting">Accepted ${e.accepted_on||``}. ${e.origin||``}</div></div>
        <md-text-button class="m3-trailing" aria-label=${`Remove ${e.alias} from the hypotheses`} data-remove-hyp=${e.id}><span slot="icon">${a(`delete`)}</span>Remove</md-text-button></li>`)}</ul>`:e}
    </section>`}async revoke(e){if(await window.uxaUI?.confirm({icon:`delete`,title:`Revoke this link?`,text:`Anyone who has the link can no longer open it. This can't be undone.`,confirm:`Revoke`}))try{await l(`DELETE`,`/api/personas/${encodeURIComponent(e.persona_id)}/share-links/${encodeURIComponent(e.token)}`),await this.load(),window.uxaUI?.snackbar(`Link revoked`)}catch(e){g(`Could not revoke the link`,e)}}shareLinks(){let n=r(),o=this.links,s=e=>e.period||(e.from||e.to?`${e.from||`…`} to ${e.to||`…`}`:`Current period`);return t`<section class="m3-card" id="share-links">
      ${i(`link`,`Public share links`,o?t`<span class="m3-hint">${o.length} active</span>`:e)}
      <p class="m3-body">Everyone with a link can read that persona, without signing in. Viewers can make links too; editors and admins see and revoke all of them.</p>
      ${this.error?t`<p class="m3-banner error">${a(`circle-alert`)} ${this.error} <md-text-button @click=${()=>this.load()}>Try again</md-text-button></p>`:o?o.length?t`<ul class="m3-list divided">${o.map(e=>t`<li class="m3-list-item" data-token=${e.token}>
          <span class="m3-lead">${a(`link`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${e.persona_alias||e.persona_id}
            <span class="m3-hint">${e.kind===`journey`?`Journey brief`:`Persona brief`} · ${s(e)}</span></div>
            <div class="m3-list-supporting">Made by ${e.created_by||`unknown`}${e.created_at?`, ${n.fmtDate(e.created_at.slice(0,10))}`:``}.${e.expires_at?` Expires ${n.fmtDate(e.expires_at)}.`:``}
              <a class="m3-link" href=${e.url} target="_blank" rel="noopener">Open the link</a></div></div>
          <md-text-button class="m3-trailing" aria-label=${`Revoke the link to ${e.persona_alias||e.persona_id}`} @click=${()=>this.revoke(e)}><span slot="icon">${a(`delete`)}</span>Revoke</md-text-button>
        </li>`)}</ul>`:t`<p class="m3-supporting">No persona is shared by link. Use “Share brief” on a persona page to make one.</p>`:t`<p class="m3-supporting">Loading…</p>`}
    </section>`}};customElements.define(`uxa-admin-personas`,v);export{v as UxaAdminPersonas};