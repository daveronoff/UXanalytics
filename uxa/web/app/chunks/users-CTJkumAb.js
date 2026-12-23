import{W as e,Z as t,c as n,o as r,q as i,r as a,s as o,t as s}from"../shell.js";import{n as c,t as l}from"./api-CQKtp3If.js";import"./filled-tonal-button-1QF-iiYc.js";import{n as u,o as d,r as f}from"./settings-ui-B02GAM5x.js";var p={viewer:`Viewer`,editor:`Editor`,admin:`Admin`};function m(t,n,r,a){if(r===`admin`)return i`<p class="m3-note m3-site-access">Admins always have every site.</p>`;let o=n!==null,s=r===`editor`?[`viewer`,`editor`]:[`viewer`],c=(e,t)=>{let i={...n||{}};t?i[e]=r:delete i[e],a(i)};return i`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!o} @change=${()=>a(null)}> Every site, as ${p[r].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${o} @change=${()=>a(n||{})}> Only these sites</label>
    ${o?i`<ul class="m3-site-picks">${t.map(t=>i`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!n[t.id]} @change=${e=>c(t.id,e.target.checked)}> ${t.name}</label>
      ${n[t.id]&&s.length>1?i`<label class="m3-field bare"><span class="sr-only">Role on ${t.name}</span>
        <select @change=${e=>a({...n,[t.id]:d(e)})}>${s.map(e=>i`<option value=${e} ?selected=${n[t.id]===e}>${p[e]}</option>`)}</select></label>`:e}
    </li>`)}</ul>`:e}
  </fieldset>`}function h(e,t){if(e.length<2)return``;if(t.role===`admin`||!t.sites)return`every site`;let n=t=>e.find(e=>e.id===t)?.name||t;return Object.entries(t.sites).map(([e,t])=>`${n(e)} (${p[t].toLowerCase()})`).join(`, `)}var g=class extends s{constructor(...e){super(...e),this.list=null,this.error=``,this.adding=null,this.reset=null,this.access=null,this.shown=new Set}static{this.properties={...s.properties,list:{state:!0},error:{state:!0},adding:{state:!0},reset:{state:!0},access:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){let e=this.adding,t=this.querySelector(`.m3-inline-form input`)?.value;return!!(e&&(e.email||e.name||e.password))||!!t}async load(){try{this.list=await l(`/api/users`),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}async act(e,t,n){try{return await e(),await this.load(),window.uxaUI?.snackbar(t),!0}catch(e){return u(n,e),!1}}pwField(t,n,r,a,o=!1){let s=this.shown.has(a);return i`<div class="m3-field ${o?`grow`:``}"><label for=${a}>${t}</label>
      <span class="m3-pw"><input id=${a} type=${s?`text`:`password`} required minlength="10" autocomplete="new-password" spellcheck="false"
        .value=${n??``} @input=${r?e=>r(d(e)):e}>
      <md-text-button type="button" aria-pressed=${s?`true`:`false`} aria-label=${s?`Hide the password`:`Show the password`}
        @click=${()=>{s?this.shown.delete(a):this.shown.add(a),this.requestUpdate()}}>${s?`Hide`:`Show`}</md-text-button></span></div>`}addForm(){let t=this.adding,n=e=>{this.adding={...this.adding,...e}};return i`<form class="m3-user-form" @submit=${e=>{e.preventDefault(),this.act(()=>c(`POST`,`/api/users`,t),`${t.email} can sign in now`,`Could not add the account`).then(e=>{e&&(this.adding=null)})}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${t.email} @input=${e=>n({email:d(e)})}></label>
      <label class="m3-field"><span>Name</span><input .value=${t.name} autocomplete="off" @input=${e=>n({name:d(e)})}></label>
      <label class="m3-field"><span>Role</span><select .value=${t.role} @change=${e=>n({role:d(e)})}>
        ${Object.entries(p).map(([e,n])=>i`<option value=${e} ?selected=${t.role===e}>${n}</option>`)}</select></label>
      ${this.pwField(`First password, at least 10 characters`,t.password,e=>n({password:e}),`new-password-add`)}
      ${(this.list?.sites||[]).length>1?m(this.list.sites,t.sites??null,t.role,e=>n({sites:e})):e}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.adding=null}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`}user(t,n,a){let s=r(),l=n?.id===t.id,u=(e,n)=>this.act(()=>c(`PATCH`,`/api/users/${t.id}`,e),n,`Could not change the account`);return i`<li class="m3-list-item m3-user-row ${t.active?``:`off`}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(t.name||t.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${t.name}${l?` (you)`:``}${t.active?``:`, turned off`}</div>
        <div class="m3-list-supporting">${t.email}${t.email===a?`, set on the server`:``} · ${t.last_login?`last signed in ${s.fmtDateTime(t.last_login)}`:`never signed in`}${h(this.list.sites||[],t)?i`<br>Sites: ${h(this.list.sites,t)}`:e}</div>
        ${this.access?.id===t.id?i`<form class="m3-access-form" @submit=${e=>{e.preventDefault();let n=this.access.sites;u(n===null?{all_sites:!0}:{sites:n},`Sites changed for ${t.email}`).then(e=>{e&&(this.access=null)})}}>
          ${m(this.list.sites,this.access.sites,t.role,e=>{this.access={id:t.id,sites:e}})}
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.access=null}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>`:e}
        ${this.reset===t.id?i`<form class="m3-inline-form" @submit=${e=>{e.preventDefault();let n=e.target.querySelector(`input`).value;u({password:n},`New password set for ${t.email}`).then(e=>{e&&(this.reset=null)})}}>
          ${this.pwField(`New password, at least 10 characters`,void 0,void 0,`new-password-${t.id}`,!0)}
          <md-text-button type="button" @click=${()=>{this.reset=null}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>`:e}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${t.email}</span>
        <select ?disabled=${l} @change=${e=>u({role:d(e)},`${t.email} is now ${p[d(e)].toLowerCase()}`)}>
          ${Object.entries(p).map(([e,n])=>i`<option value=${e} ?selected=${t.role===e}>${n}</option>`)}</select></label>
      <span class="m3-row-actions m3-row-labelled">
        ${(this.list.sites||[]).length>1&&t.role!==`admin`?i`<md-text-button aria-label=${`Choose the sites ${t.email} can open`}
          @click=${()=>{this.access={id:t.id,sites:t.sites??null}}}><span slot="icon">${o(`web`)}</span>Sites</md-text-button>`:e}
        <md-text-button aria-label=${`Set a new password for ${t.email}`} @click=${()=>{this.reset=t.id}}><span slot="icon">${o(`key`)}</span>New password</md-text-button>
        ${l?e:i`<md-text-button aria-label=${t.active?`Turn off ${t.email}`:`Turn on ${t.email}`}
          @click=${()=>u({active:!t.active},t.active?`${t.email} can't sign in any more`:`${t.email} can sign in again`)}><span slot="icon">${o(t.active?`ban`:`check`)}</span>${t.active?`Turn off`:`Turn on`}</md-text-button>
        <md-text-button aria-label=${`Remove ${t.email}`} @click=${async()=>{await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${t.email}?`,text:`The account is deleted and signed out everywhere. What it changed stays.`,confirm:`Remove`})&&this.act(()=>c(`DELETE`,`/api/users/${t.id}`),`${t.email} removed`,`Could not remove the account`)}}><span slot="icon">${o(`delete`)}</span>Remove</md-text-button>`}
      </span>
    </li>`}keepCard(e){let t=e.env_up_to_date;return i`<section class="m3-card m3-banner">${o(t?`info`:`circle-alert`)}
      <p>${t?i`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.`:i`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${()=>this.copyEnv()}><span slot="icon">${o(`key`)}</span>Copy accounts</md-filled-tonal-button>
    </section>`}async copyEnv(){try{let{value:e}=await l(`/api/users/env`);await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(`Copied. Paste it as the value of UXA_USERS in Railway.`)}catch(e){u(`Could not copy the accounts`,e)}}render(){let r=n(`Users`,`Who can sign in, and what each role may do.`);if(this.error)return i`${r}<section class="m3-card m3-banner error">${o(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let s=this.list,c=t()?.me();return s?c?.enabled?i`${r}
      ${s.persistent?e:this.keepCard(s)}
      <section class="m3-card">${a(`user-cog`,`Accounts`,this.adding?e:i`<md-filled-tonal-button class="m3-head-action"
          @click=${()=>{this.adding={email:``,name:``,role:`viewer`,password:``,sites:null}}}><span slot="icon">${o(`user-plus`)}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding?this.addForm():e}
        <ul class="m3-list divided">${s.users.map(e=>this.user(e,c.user,s.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${a(`shield-check`,`Roles`)}
        <ul class="m3-list dense">${Object.entries(s.roles).map(([e,t])=>i`<li class="m3-list-item">
          <span class="m3-lead">${o(e===`admin`?`user-cog`:e===`editor`?`pencil`:`scan-eye`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${p[e]}</div><div class="m3-list-supporting">${t}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>`:i`${r}<section class="m3-card m3-banner">${o(`info`)}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>`:i`${r}<p class="m3-supporting">Loading…</p>`}};customElements.define(`uxa-users`,g);export{g as UxaUsers};