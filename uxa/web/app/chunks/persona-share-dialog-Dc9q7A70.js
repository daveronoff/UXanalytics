import{$ as e,G as t,K as n,Y as r,s as i}from"../shell.js";import"./filled-button-Cg-H41UI.js";import"./filled-tonal-button-NpZGacFu.js";import"./outlined-button-DGFzx0QY.js";import{n as a,t as o}from"./api-CQKtp3If.js";function s(t){let n=e()?.state().period||``,r=t.period?.label||``;if(n.includes(`_`)){let[e,t]=n.split(`_`,2);return{from:e,to:t,label:r}}return n?{period:n,label:r}:{label:r}}function c(e){return e._persona?e._persona:e._group?{id:`group:${e._group.id}`,alias:e._group.label}:null}var l=class extends t{constructor(...e){super(...e),this.open=!1,this.loading=!1,this.busy=!1,this.error=``,this.copied=!1,this.persona=null,this.periodCtx={},this.current=null,this.links=[],this.expiry=``,this.kind=`persona`}static{this.properties={open:{state:!0},loading:{state:!0},busy:{state:!0},error:{state:!0},copied:{state:!0},persona:{state:!0},periodCtx:{state:!0},current:{state:!0},links:{state:!0},expiry:{state:!0},kind:{state:!0}}}createRenderRoot(){return this}async show(e,t={},n=`persona`){this.persona=e,this.kind=n,this.periodCtx=t,this.open=!0,this.loading=!0,this.error=``,this.copied=!1,this.current=null,this.links=[],await this.updateComplete,this.querySelector(`md-dialog`)?.show(),await this.ensureLink(!1)}close(){this.open=!1,this.querySelector(`md-dialog`)?.close()}fullUrl(e){return`${location.origin}${e.url}`}async refreshList(){if(!this.persona)return;let e=await o(`/api/personas/${encodeURIComponent(this.persona.id)}/share-links?kind=${this.kind}`);this.links=e.links||[]}async ensureLink(e){if(this.persona){this.busy=!0,this.error=``;try{let t=await a(`POST`,`/api/personas/${encodeURIComponent(this.persona.id)}/share-links`,{period:this.periodCtx.period||null,from:this.periodCtx.from||null,to:this.periodCtx.to||null,fresh:e,kind:this.kind,...this.expiry===``?{}:{expires_in_days:Number(this.expiry)}});this.current=t,await this.refreshList()}catch(e){this.error=e instanceof Error?e.message:`Could not create share link.`}finally{this.loading=!1,this.busy=!1}}}async copyUrl(e){try{await navigator.clipboard.writeText(this.fullUrl(e)),this.copied=!0,setTimeout(()=>{this.copied=!1},2e3)}catch{this.error=`Could not copy to clipboard — please select and copy the link manually.`}}canRevoke(t){let n=e();if(!n||n.can(`editor`))return!0;let r=n.me().user;return!!t.created_by&&!!r&&(t.created_by===r.email||t.created_by===r.name)}async revoke(e){if(this.persona){this.busy=!0,this.error=``;try{await a(`DELETE`,`/api/personas/${encodeURIComponent(this.persona.id)}/share-links/${encodeURIComponent(e.token)}`),this.current?.token===e.token&&(this.current=null),await this.refreshList(),!this.current&&this.links.length&&(this.current=this.links[0])}catch(e){this.error=e instanceof Error?e.message:`Could not revoke link.`}finally{this.busy=!1}}}expiryText(e){return e.expires_at?` · Expires ${this.formatDate(e.expires_at+`T12:00:00`)}`:``}formatDate(e){if(!e)return``;try{return new Date(e).toLocaleDateString(void 0,{month:`short`,day:`numeric`,year:`numeric`})}catch{return``}}render(){let e=this.persona,t=this.current;return r`<md-dialog ?open=${this.open} @closed=${()=>{this.open=!1}} style="min-width:min(540px,92vw);max-width:600px">
      <div slot="headline" style="display:flex;align-items:center;gap:10px">
        ${i(`share-2`)}
        <span>${this.kind===`journey`?`Share ${e?`${e.alias}'s`:`the`} journey brief`:`Share ${e?`${e.alias}'s`:`persona`} manager brief`}</span>
      </div>
      <div slot="content" style="display:flex;flex-direction:column;gap:14px">
        <p class="m3-supporting" style="margin:0">
          ${this.kind===`journey`?`Creates a single page with a micro persona (situation, job, needs, where they come from) and the journey stage by stage: reach, what they do, how it feels, the main problem, where they go next and who converts later.`:`Creates a single-page, manager-level summary with primary JTBD, KPIs, journey stages, tasks, needs, and obstacles.`}
          Anyone with the link can view or print it as PDF without signing in (cohort-level k-anonymous data only).
        </p>

        ${this.periodCtx.label?r`<div class="m3-note" style="margin:0">
          Linked period: <strong>${this.periodCtx.label}</strong>
        </div>`:n}

        <label class="m3-supporting" style="display:flex;align-items:center;gap:8px;margin:0">Link expires
          <select aria-label="Link expiry for the next link" .value=${this.expiry}
            @change=${e=>{this.expiry=e.target.value}}
            style="padding:6px 8px;border-radius:8px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);font:inherit">
            <option value="">Workspace default</option><option value="0">Never</option>
            <option value="30">After 30 days</option><option value="90">After 90 days</option><option value="365">After 1 year</option>
          </select>
          <span>applies to the next new link</span></label>

        ${this.error?r`<p class="m3-supporting" style="color:var(--md-sys-color-error);margin:0">${this.error}</p>`:n}

        ${this.loading?r`<p class="m3-supporting" style="margin:0">Creating public share link…</p>`:t?r`
            <div style="display:flex;gap:8px;align-items:center">
              <input type="text" readonly .value=${this.fullUrl(t)}
                aria-label="Public share link"
                @focus=${e=>e.target.select()}
                style="flex:1;min-width:0;padding:10px 12px;border-radius:8px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);font:inherit;font-size:13px" />
              <md-filled-button ?disabled=${this.busy} @click=${()=>this.copyUrl(t)}>
                ${this.copied?`Copied!`:`Copy link`}
              </md-filled-button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <md-filled-tonal-button @click=${()=>window.open(t.url,`_blank`,`noopener`)}>
                <span slot="icon">${i(`external-link`,``,!1)}</span>Open brief
              </md-filled-tonal-button>
              <md-outlined-button ?disabled=${this.busy} @click=${()=>this.ensureLink(!0)}>
                New link
              </md-outlined-button>
            </div>
            <p class="m3-supporting" style="margin:0" data-share-expiry-note>${t.expires_at?`This link stops working after ${this.formatDate(t.expires_at+`T12:00:00`)}.`:`This link does not expire. You can revoke it below at any time.`}</p>
          `:r`
            <div>
              <md-filled-button ?disabled=${this.busy} @click=${()=>this.ensureLink(!0)}>
                Create public link
              </md-filled-button>
            </div>
          `}

        ${this.links.length?r`
          <div style="border-top:1px solid var(--md-sys-color-outline-variant);padding-top:12px">
            <div class="m3-label-medium" style="margin-bottom:8px;color:var(--md-sys-color-on-surface-variant)">
              Active public links for ${e?.alias||`this persona`} (${this.links.length})
            </div>
            <ul class="m3-list" style="margin:0;padding:0;display:flex;flex-direction:column;gap:6px">
              ${this.links.map(e=>r`
                <li style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;background:var(--md-sys-color-surface-container-low);font-size:12.5px">
                  <div style="min-width:0;flex:1">
                    <div style="font-family:monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.url}</div>
                    <div class="m3-supporting" style="font-size:11.5px;margin:0">
                      ${e.period||(e.from&&e.to?`${e.from} – ${e.to}`:`Default period`)}
                      ${e.created_at?` · Created ${this.formatDate(e.created_at)}`:``}${this.expiryText(e)}
                    </div>
                  </div>
                  <div style="display:flex;gap:4px;flex-shrink:0">
                    <md-text-button @click=${()=>this.copyUrl(e)}>Copy</md-text-button>
                    ${this.canRevoke(e)?r`<md-text-button ?disabled=${this.busy} @click=${()=>this.revoke(e)}>Revoke</md-text-button>`:n}
                  </div>
                </li>
              `)}
            </ul>
          </div>
        `:n}
      </div>
      <div slot="actions">
        <md-text-button @click=${()=>this.close()}>Done</md-text-button>
      </div>
    </md-dialog>`}};customElements.get(`uxa-persona-share-dialog`)||customElements.define(`uxa-persona-share-dialog`,l);var u=null;function d(e,t={},n=`persona`){return u&&u.isConnected||(u=document.createElement(`uxa-persona-share-dialog`),document.body.appendChild(u)),u.show(e,t,n)}export{s as n,c as r,d as t};