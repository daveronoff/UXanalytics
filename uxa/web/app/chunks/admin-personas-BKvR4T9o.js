import{F as e,H as t,R as n}from"../shell.js";import"./filled-button-CYoe0gx5.js";import{n as r,t as i}from"./api-CQKtp3If.js";import"./filled-tonal-button-CHhh_o48.js";import"./outlined-button-LPBlF5NZ.js";import{a,i as o,n as s,r as c,t as l}from"./sedcard-manager-D4bEVKoF.js";import{a as u,n as d,o as f,s as p,t as m,u as h}from"./ui-BQrpFxLR.js";import{n as g}from"./settings-ui-CuhAXF54.js";var _=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),v=class extends m{constructor(...e){super(...e),this.links=null,this.accepted=null,this.error=``}static{this.properties={...m.properties,links:{state:!0},accepted:{state:!0},error:{state:!0}}}connectedCallback(){super.connectedCallback(),this.load()}async load(){try{let[e,t]=await Promise.all([i(`/api/share-links`),i(`/api/hypotheses/accepted`)]);this.links=e.links,this.accepted=t.hypotheses,this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}render(){let t=this.data;if(!t)return e;let r=t.personas.filter(e=>e.draft);return n`
      ${p(`Personas & sedcards`,`Your own persona cards, the hypotheses drafted for groups nothing explains yet, and the public links to personas. Editors and admins can do all of it here.`)}
      ${this.sedcards(t)}
      ${this.inbox(r)}
      ${this.shareLinks()}`}sedcards(r){let i=u(),p=t(),m=r.cards,g=m.unmatched||[],v=(m.suggested_new||[]).map(e=>i.persona(e)).filter(Boolean),y=(e,t=``)=>n`<button class="m3-assist" data-scope=${e.id} style="--gc:${i.gc(e.group)}">${h(p.avatar(e,20))}${e.alias}${t}</button>`;return n`<section class="m3-card" id="sedcards">
      ${d(`id-card`,`Your persona sedcards`,m.uploaded?n`<span class="m3-hint">${m.uploaded} uploaded</span>`:e)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML, or write them here. Each card is matched to a behaviour group, every field is
        checked against the data, and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${_}><span slot="icon">${f(`upload`,``,!1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        <md-filled-tonal-button @click=${()=>l({edit:!m.uploaded})}>
          <span slot="icon">${f(`pencil`,``,!1)}</span>${m.uploaded?`View & edit sedcards`:`Write the first sedcard`}</md-filled-tonal-button>
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${m.uploaded?n`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>`:e}
      </div>
      ${m.uploaded?n`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${m.matched.length?n`<ul class="m3-list dense">${m.matched.map(t=>{let r=i.persona(t.persona);return r?n`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${f(`circle-check`)}</span><div class="m3-list-text"><div class="m3-fit-line">${y(r)}<span class="m3-fit" title="Match score ${t.fit.toFixed(2)} on a 0 to 1 scale"><strong>${o(t.fit)}</strong> ${a(t.fit)}</span></div>
            ${t.topic==null?e:n`<div class="m3-list-supporting">${c(t)}</div>`}</div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${r.alias}'s sedcard`} title="View or edit sedcard"
              @click=${()=>l({cardId:t.card_id})}>${f(`pencil`)}</md-icon-button></li>`:e})}</ul>`:n`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${g.length?n`<ul class="m3-list dense">${g.map(e=>n`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${f(`circle-x`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${e.name}</strong>${e.title?`, ${e.title}`:``}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${o(e.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${e.name}'s sedcard`} title="View or edit sedcard"
              @click=${()=>l({cardId:e.card_id})}>${f(`pencil`)}</md-icon-button></li>`)}</ul>`:n`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${s()}</div>
        ${v.length?n`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${v.map(e=>y(e,`, ${e.title}, ${i.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>`:e}
      </div>`:n`<p class="m3-note">No sedcards yet, so the personas are drafted from behaviour alone and named by the analysis.</p>`}
    </section>`}async act(e,n,r,i){try{await e(),await t()?.refresh(n),await this.load(),window.uxaUI?.snackbar(r)}catch(e){g(i,e)}}inbox(t){let i=u(),a=this.accepted||[];return n`<section class="m3-card" id="hypotheses">
      ${d(`list-checks`,`Hypothesis inbox`,t.length?n`<span class="m3-hint">${t.length} to review</span>`:e)}
      <p class="m3-body">Behaviour groups that none of your hypotheses explains get a drafted hypothesis. Accept it to test it against the data from now on,
        or draft it again. A draft stays low confidence until you have checked it with people.</p>
      ${t.length?n`<ul class="m3-list divided">${t.map(t=>{let a=t.draft;return n`<li class="m3-list-item" data-draft=${t.id}>
        <span class="m3-lead tone-neutral">${f(`sparkles`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline wrap">${a.alias}, ${a.title} <span class="m3-hint">drafted by ${a.drafted_by} for ${t.alias}, ${i.pct(t.share)} of visitors</span></div>
          <div class="m3-list-supporting">${a.summary||``}</div>
          ${a.rationale?n`<div class="m3-list-supporting">Why: ${a.rationale}</div>`:e}
          ${a.uncertainties?n`<div class="m3-list-supporting">What could make this wrong: ${a.uncertainties}</div>`:e}</div>
        <span class="m3-row-actions m3-row-labelled">
          <md-filled-tonal-button aria-label=${`Accept ${a.alias} as a hypothesis`} @click=${()=>this.act(()=>r(`POST`,`/api/drafts/${encodeURIComponent(t.id)}/accept`),`Adding the draft to your hypotheses and testing it against the data…`,`${a.alias} added to your hypotheses`,`Could not accept the draft`)}>Accept</md-filled-tonal-button>
          <md-text-button aria-label=${`Draft ${a.alias} again`} @click=${()=>this.act(()=>r(`POST`,`/api/drafts/${encodeURIComponent(t.id)}/redraft`),`Drafting again…`,`New draft ready`,`Could not draft again`)}>Draft again</md-text-button>
          <md-text-button aria-label=${`Open ${t.alias}`} @click=${()=>this.go(`personas`,t.id)}>Open persona</md-text-button></span></li>`})}</ul>`:n`<p class="m3-supporting">Nothing to review: every behaviour group is explained by a hypothesis.</p>`}
      ${a.length?n`<h3 class="m3-subhead">Accepted drafts</h3><ul class="m3-list dense">${a.map(e=>n`<li class="m3-list-item">
        <span class="m3-lead tone-positive">${f(`circle-check`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title}</div><div class="m3-list-supporting">Accepted ${e.accepted_on||``}. ${e.origin||``}</div></div>
        <md-text-button class="m3-trailing" aria-label=${`Remove ${e.alias} from the hypotheses`} data-remove-hyp=${e.id}><span slot="icon">${f(`delete`)}</span>Remove</md-text-button></li>`)}</ul>`:e}
    </section>`}async revoke(e){if(await window.uxaUI?.confirm({icon:`delete`,title:`Revoke this link?`,text:`Anyone who has the link can no longer open it. This can't be undone.`,confirm:`Revoke`}))try{await r(`DELETE`,`/api/personas/${encodeURIComponent(e.persona_id)}/share-links/${encodeURIComponent(e.token)}`),await this.load(),window.uxaUI?.snackbar(`Link revoked`)}catch(e){g(`Could not revoke the link`,e)}}shareLinks(){let t=u(),r=this.links,i=e=>e.period||(e.from||e.to?`${e.from||`…`} to ${e.to||`…`}`:`Current period`);return n`<section class="m3-card" id="share-links">
      ${d(`link`,`Public share links`,r?n`<span class="m3-hint">${r.length} active</span>`:e)}
      <p class="m3-body">Everyone with a link can read that persona, without signing in. Viewers can make links too; editors and admins see and revoke all of them.</p>
      ${this.error?n`<p class="m3-banner error">${f(`circle-alert`)} ${this.error} <md-text-button @click=${()=>this.load()}>Try again</md-text-button></p>`:r?r.length?n`<ul class="m3-list divided">${r.map(e=>n`<li class="m3-list-item" data-token=${e.token}>
          <span class="m3-lead">${f(`link`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${e.persona_alias||e.persona_id}
            <span class="m3-hint">${i(e)}</span></div>
            <div class="m3-list-supporting">Made by ${e.created_by||`unknown`}${e.created_at?`, ${t.fmtDate(e.created_at.slice(0,10))}`:``}.${e.expires_at?` Expires ${t.fmtDate(e.expires_at)}.`:``}
              <a class="m3-link" href=${e.url} target="_blank" rel="noopener">Open the link</a></div></div>
          <md-text-button class="m3-trailing" aria-label=${`Revoke the link to ${e.persona_alias||e.persona_id}`} @click=${()=>this.revoke(e)}><span slot="icon">${f(`delete`)}</span>Revoke</md-text-button>
        </li>`)}</ul>`:n`<p class="m3-supporting">No persona is shared by link. Use “Share brief” on a persona page to make one.</p>`:n`<p class="m3-supporting">Loading…</p>`}
    </section>`}};customElements.define(`uxa-admin-personas`,v);export{v as UxaAdminPersonas};