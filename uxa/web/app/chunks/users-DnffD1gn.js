import{V as e,W as t,t as n}from"../shell.js";import"./filled-tonal-button-0xZr_KlW.js";import{a as r,n as i,o as a,s as o,t as s}from"./ui-Dnpnz99r.js";import{a as c,n as l,r as u}from"./settings-ui-B12Dzgu8.js";var d={viewer:`Viewer`,editor:`Editor`,admin:`Admin`};function f(n,r,i,a){if(i===`admin`)return t`<p class="m3-note m3-site-access">Admins always have every site.</p>`;let o=r!==null,s=i===`editor`?[`viewer`,`editor`]:[`viewer`],l=(e,t)=>{let n={...r||{}};t?n[e]=i:delete n[e],a(n)};return t`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!o} @change=${()=>a(null)}> Every site, as ${d[i].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${o} @change=${()=>a(r||{})}> Only these sites</label>
    ${o?t`<ul class="m3-site-picks">${n.map(n=>t`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!r[n.id]} @change=${e=>l(n.id,e.target.checked)}> ${n.name}</label>
      ${r[n.id]&&s.length>1?t`<label class="m3-field bare"><span class="sr-only">Role on ${n.name}</span>
        <select @change=${e=>a({...r,[n.id]:c(e)})}>${s.map(e=>t`<option value=${e} ?selected=${r[n.id]===e}>${d[e]}</option>`)}</select></label>`:e}
    </li>`)}</ul>`:e}
  </fieldset>`}function p(e,t){if(e.length<2)return``;if(t.role===`admin`||!t.sites)return`every site`;let n=t=>e.find(e=>e.id===t)?.name||t;return Object.entries(t.sites).map(([e,t])=>`${n(e)} (${d[t].toLowerCase()})`).join(`, `)}async function m(e,t,n){let r=await fetch(t,{method:e,headers:{"Content-Type":`application/json`},body:n?JSON.stringify(n):void 0}),i=await r.json().catch(()=>({}));if(!r.ok)throw Error(i.detail||`Something went wrong on the server (${r.status}). Try again`);return i}var h=class extends s{constructor(...e){super(...e),this.list=null,this.error=``,this.adding=null,this.reset=null,this.access=null}static{this.properties={...s.properties,list:{state:!0},error:{state:!0},adding:{state:!0},reset:{state:!0},access:{state:!0}}}connectedCallback(){super.connectedCallback(),this.load()}async load(){try{this.list=await u(`/api/users`),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}async act(e,t,n){try{return await e(),await this.load(),window.uxaUI?.snackbar(t),!0}catch(e){return l(n,e),!1}}addForm(){let n=this.adding,r=e=>{this.adding={...this.adding,...e}};return t`<form class="m3-user-form" @submit=${e=>{e.preventDefault(),this.act(()=>m(`POST`,`/api/users`,n),`${n.email} can sign in now`,`Could not add the account`).then(e=>{e&&(this.adding=null)})}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${n.email} @input=${e=>r({email:c(e)})}></label>
      <label class="m3-field"><span>Name</span><input .value=${n.name} autocomplete="off" @input=${e=>r({name:c(e)})}></label>
      <label class="m3-field"><span>Role</span><select .value=${n.role} @change=${e=>r({role:c(e)})}>
        ${Object.entries(d).map(([e,r])=>t`<option value=${e} ?selected=${n.role===e}>${r}</option>`)}</select></label>
      <label class="m3-field"><span>First password, at least 10 characters</span><input type="text" required minlength="10" autocomplete="off" spellcheck="false"
        .value=${n.password} @input=${e=>r({password:c(e)})}></label>
      ${(this.list?.sites||[]).length>1?f(this.list.sites,n.sites??null,n.role,e=>r({sites:e})):e}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.adding=null}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`}user(n,i,o){let s=r(),l=i?.id===n.id,u=(e,t)=>this.act(()=>m(`PATCH`,`/api/users/${n.id}`,e),t,`Could not change the account`);return t`<li class="m3-list-item m3-user-row ${n.active?``:`off`}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(n.name||n.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${n.name}${l?` (you)`:``}${n.active?``:`, turned off`}</div>
        <div class="m3-list-supporting">${n.email}${n.email===o?`, set on the server`:``} · ${n.last_login?`last signed in ${s.fmtDateTime(n.last_login)}`:`never signed in`}${p(this.list.sites||[],n)?t`<br>Sites: ${p(this.list.sites,n)}`:e}</div>
        ${this.access?.id===n.id?t`<form class="m3-access-form" @submit=${e=>{e.preventDefault();let t=this.access.sites;u(t===null?{all_sites:!0}:{sites:t},`Sites changed for ${n.email}`).then(e=>{e&&(this.access=null)})}}>
          ${f(this.list.sites,this.access.sites,n.role,e=>{this.access={id:n.id,sites:e}})}
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.access=null}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>`:e}
        ${this.reset===n.id?t`<form class="m3-inline-form" @submit=${e=>{e.preventDefault();let t=e.target.querySelector(`input`).value;u({password:t},`New password set for ${n.email}`).then(e=>{e&&(this.reset=null)})}}>
          <label class="m3-field grow"><span>New password, at least 10 characters</span><input type="text" required minlength="10" autocomplete="off" spellcheck="false"></label>
          <md-text-button type="button" @click=${()=>{this.reset=null}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>`:e}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${n.email}</span>
        <select ?disabled=${l} @change=${e=>u({role:c(e)},`${n.email} is now ${d[c(e)].toLowerCase()}`)}>
          ${Object.entries(d).map(([e,r])=>t`<option value=${e} ?selected=${n.role===e}>${r}</option>`)}</select></label>
      <span class="m3-row-actions">
        ${(this.list.sites||[]).length>1&&n.role!==`admin`?t`<md-icon-button aria-label=${`Choose the sites ${n.email} can open`} title="Choose sites"
          @click=${()=>{this.access={id:n.id,sites:n.sites??null}}}>${a(`web`)}</md-icon-button>`:e}
        <md-icon-button aria-label=${`Set a new password for ${n.email}`} title="Set a new password" @click=${()=>{this.reset=n.id}}>${a(`key`)}</md-icon-button>
        ${l?e:t`<md-icon-button aria-label=${n.active?`Turn off ${n.email}`:`Turn on ${n.email}`} title=${n.active?`Turn off`:`Turn on`}
          @click=${()=>u({active:!n.active},n.active?`${n.email} can't sign in any more`:`${n.email} can sign in again`)}>${a(n.active?`ban`:`check`)}</md-icon-button>
        <md-icon-button aria-label=${`Remove ${n.email}`} title="Remove" @click=${async()=>{await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${n.email}?`,text:`The account is deleted and signed out everywhere. What it changed stays.`,confirm:`Remove`})&&this.act(()=>m(`DELETE`,`/api/users/${n.id}`),`${n.email} removed`,`Could not remove the account`)}}>${a(`delete`)}</md-icon-button>`}
      </span>
    </li>`}keepCard(e){let n=e.env_up_to_date;return t`<section class="m3-card m3-banner">${a(n?`info`:`circle-alert`)}
      <p>${n?t`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.`:t`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${()=>this.copyEnv()}><span slot="icon">${a(`key`)}</span>Copy accounts</md-filled-tonal-button>
    </section>`}async copyEnv(){try{let{value:e}=await u(`/api/users/env`);await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(`Copied. Paste it as the value of UXA_USERS in Railway.`)}catch(e){l(`Could not copy the accounts`,e)}}render(){let r=o(`Users`,`Who can sign in, and what each role may do.`);if(this.error)return t`${r}<section class="m3-card m3-banner error">${a(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let s=this.list,c=n()?.me();return s?c?.enabled?t`${r}
      ${s.persistent?e:this.keepCard(s)}
      <section class="m3-card">${i(`user-cog`,`Accounts`,this.adding?e:t`<md-filled-tonal-button class="m3-head-action"
          @click=${()=>{this.adding={email:``,name:``,role:`viewer`,password:``,sites:null}}}><span slot="icon">${a(`user-plus`)}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding?this.addForm():e}
        <ul class="m3-list divided">${s.users.map(e=>this.user(e,c.user,s.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${i(`shield-check`,`Roles`)}
        <ul class="m3-list dense">${Object.entries(s.roles).map(([e,n])=>t`<li class="m3-list-item">
          <span class="m3-lead">${a(e===`admin`?`user-cog`:e===`editor`?`pencil`:`scan-eye`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${d[e]}</div><div class="m3-list-supporting">${n}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>`:t`${r}<section class="m3-card m3-banner">${a(`info`)}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>`:t`${r}<p class="m3-supporting">Loading…</p>`}};customElements.define(`uxa-users`,h);export{h as UxaUsers};