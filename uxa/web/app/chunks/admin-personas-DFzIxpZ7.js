import{D as e,E as t,S as n,T as r,b as i,ft as a,gt as o,k as s,lt as c,v as l,y as u}from"../shell.js";import"./filled-button-CY1hxnT_.js";import"./filled-tonal-button-DoUMUOSE.js";import"./outlined-button-B4JoFRqE.js";import{a as d,i as f,n as p,r as m,t as h}from"./sedcard-manager-bowtRy4v.js";import{n as g}from"./settings-ui-_2CIABsj.js";var _=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),v=class extends i{constructor(...e){super(...e),this.links=null,this.accepted=null,this.error=``}static{this.properties={...i.properties,links:{state:!0},accepted:{state:!0},error:{state:!0}}}connectedCallback(){super.connectedCallback(),this.load()}async load(){try{let[e,t]=await Promise.all([l(`/api/share-links`),l(`/api/hypotheses/accepted`)]);this.links=e.links,this.accepted=t.hypotheses,this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}render(){let t=this.data;if(!t)return c;let n=t.personas.filter(e=>e.draft);return a`
      ${e(`Personas & sedcards`,`Your own persona cards, the hypotheses drafted for groups nothing explains yet, and the public links to personas. Editors and admins can do all of it here.`)}
      ${this.sedcards(t)}
      ${this.inbox(n)}
      ${this.shareLinks()}`}sedcards(e){let i=r(),l=o(),u=e.cards,g=u.unmatched||[],v=(u.suggested_new||[]).map(e=>i.persona(e)).filter(Boolean),y=(e,t=``)=>a`<button class="m3-assist" data-scope=${e.id} style="--gc:${i.gc(e.group)}">${s(l.avatar(e,20))}${e.alias}${t}</button>`;return a`<section class="m3-card" id="sedcards">
      ${n(`id-card`,`Your persona sedcards`,u.uploaded?a`<span class="m3-hint">${u.uploaded} uploaded</span>`:c)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML, or write them here. Each card is matched to a behaviour group, every field is
        checked against the data, and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${_}><span slot="icon">${t(`upload`,``,!1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        <md-filled-tonal-button @click=${()=>h({edit:!u.uploaded})}>
          <span slot="icon">${t(`pencil`,``,!1)}</span>${u.uploaded?`View & edit sedcards`:`Write the first sedcard`}</md-filled-tonal-button>
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${u.uploaded?a`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>`:c}
      </div>
      ${u.uploaded?a`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${u.matched.length?a`<ul class="m3-list dense">${u.matched.map(e=>{let n=i.persona(e.persona);return n?a`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${t(`circle-check`)}</span><div class="m3-list-text"><div class="m3-fit-line">${y(n)}<span class="m3-fit" title="Match score ${e.fit.toFixed(2)} on a 0 to 1 scale"><strong>${f(e.fit)}</strong> ${d(e.fit)}</span></div>
            ${e.topic==null?c:a`<div class="m3-list-supporting">${m(e)}</div>`}</div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${n.alias}'s sedcard`} title="View or edit sedcard"
              @click=${()=>h({cardId:e.card_id})}>${t(`pencil`)}</md-icon-button></li>`:c})}</ul>`:a`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${g.length?a`<ul class="m3-list dense">${g.map(e=>a`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${t(`circle-x`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${e.name}</strong>${e.title?`, ${e.title}`:``}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${f(e.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${e.name}'s sedcard`} title="View or edit sedcard"
              @click=${()=>h({cardId:e.card_id})}>${t(`pencil`)}</md-icon-button></li>`)}</ul>`:a`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${p()}</div>
        ${v.length?a`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${v.map(e=>y(e,`, ${e.title}, ${i.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>`:c}
      </div>`:a`<p class="m3-note">No sedcards yet, so the personas are drafted from behaviour alone and named by the analysis.</p>`}
    </section>`}async act(e,t,n,r){try{await e(),await o()?.refresh(t),await this.load(),window.uxaUI?.snackbar(n)}catch(e){g(r,e)}}inbox(e){let i=r(),o=this.accepted||[];return a`<section class="m3-card" id="hypotheses">
      ${n(`list-checks`,`Hypothesis inbox`,e.length?a`<span class="m3-hint">${e.length} to review</span>`:c)}
      <p class="m3-body">Behaviour groups that none of your hypotheses explains get a drafted hypothesis. Accept it to test it against the data from now on,
        or draft it again. A draft stays low confidence until you have checked it with people.</p>
      ${e.length?a`<ul class="m3-list divided">${e.map(e=>{let n=e.draft;return a`<li class="m3-list-item" data-draft=${e.id}>
        <span class="m3-lead tone-neutral">${t(`sparkles`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline wrap">${n.alias}, ${n.title} <span class="m3-hint">drafted by ${n.drafted_by} for ${e.alias}, ${i.pct(e.share)} of visitors</span></div>
          <div class="m3-list-supporting">${n.summary||``}</div>
          ${n.rationale?a`<div class="m3-list-supporting">Why: ${n.rationale}</div>`:c}
          ${n.uncertainties?a`<div class="m3-list-supporting">What could make this wrong: ${n.uncertainties}</div>`:c}</div>
        <span class="m3-row-actions m3-row-labelled">
          <md-filled-tonal-button aria-label=${`Accept ${n.alias} as a hypothesis`} @click=${()=>this.act(()=>u(`POST`,`/api/drafts/${encodeURIComponent(e.id)}/accept`),`Adding the draft to your hypotheses and testing it against the data…`,`${n.alias} added to your hypotheses`,`Could not accept the draft`)}>Accept</md-filled-tonal-button>
          <md-text-button aria-label=${`Draft ${n.alias} again`} @click=${()=>this.act(()=>u(`POST`,`/api/drafts/${encodeURIComponent(e.id)}/redraft`),`Drafting again…`,`New draft ready`,`Could not draft again`)}>Draft again</md-text-button>
          <md-text-button aria-label=${`Open ${e.alias}`} @click=${()=>this.go(`personas`,e.id)}>Open persona</md-text-button></span></li>`})}</ul>`:a`<p class="m3-supporting">Nothing to review: every behaviour group is explained by a hypothesis.</p>`}
      ${o.length?a`<h3 class="m3-subhead">Accepted drafts</h3><ul class="m3-list dense">${o.map(e=>a`<li class="m3-list-item">
        <span class="m3-lead tone-positive">${t(`circle-check`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title}</div><div class="m3-list-supporting">Accepted ${e.accepted_on||``}. ${e.origin||``}</div></div>
        <md-text-button class="m3-trailing" aria-label=${`Remove ${e.alias} from the hypotheses`} data-remove-hyp=${e.id}><span slot="icon">${t(`delete`)}</span>Remove</md-text-button></li>`)}</ul>`:c}
    </section>`}async revoke(e){if(await window.uxaUI?.confirm({icon:`delete`,title:`Revoke this link?`,text:`Anyone who has the link can no longer open it. This can't be undone.`,confirm:`Revoke`}))try{await u(`DELETE`,`/api/personas/${encodeURIComponent(e.persona_id)}/share-links/${encodeURIComponent(e.token)}`),await this.load(),window.uxaUI?.snackbar(`Link revoked`)}catch(e){g(`Could not revoke the link`,e)}}shareLinks(){let e=r(),i=this.links,o=e=>e.period||(e.from||e.to?`${e.from||`…`} to ${e.to||`…`}`:`Current period`);return a`<section class="m3-card" id="share-links">
      ${n(`link`,`Public share links`,i?a`<span class="m3-hint">${i.length} active</span>`:c)}
      <p class="m3-body">Everyone with a link can read that persona, without signing in. Viewers can make links too; editors and admins see and revoke all of them.</p>
      ${this.error?a`<p class="m3-banner error">${t(`circle-alert`)} ${this.error} <md-text-button @click=${()=>this.load()}>Try again</md-text-button></p>`:i?i.length?a`<ul class="m3-list divided">${i.map(n=>a`<li class="m3-list-item" data-token=${n.token}>
          <span class="m3-lead">${t(`link`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${n.persona_alias||n.persona_id}
            <span class="m3-hint">${n.kind===`journey`?`Journey brief`:`Persona brief`} · ${o(n)}</span></div>
            <div class="m3-list-supporting">Made by ${n.created_by||`unknown`}${n.created_at?`, ${e.fmtDate(n.created_at.slice(0,10))}`:``}.${n.expires_at?` Expires ${e.fmtDate(n.expires_at)}.`:``}
              <a class="m3-link" href=${n.url} target="_blank" rel="noopener">Open the link</a></div></div>
          <md-text-button class="m3-trailing" aria-label=${`Revoke the link to ${n.persona_alias||n.persona_id}`} @click=${()=>this.revoke(n)}><span slot="icon">${t(`delete`)}</span>Revoke</md-text-button>
        </li>`)}</ul>`:a`<p class="m3-supporting">No persona is shared by link. Use “Share brief” on a persona page to make one.</p>`:a`<p class="m3-supporting">Loading…</p>`}
    </section>`}};customElements.define(`uxa-admin-personas`,v);export{v as UxaAdminPersonas};