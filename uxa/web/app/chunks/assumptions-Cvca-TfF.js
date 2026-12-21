import{$ as e,K as t,Y as n,a as r,c as i,d as a,i as o,o as s,r as c,s as l,t as u}from"../shell.js";import"./filter-chip-Cc9KvW2K.js";import"./select-chip-rWtqiHPS.js";var d={area:`all`,confidence:`all`},f=[`low`,`medium`,`high`],p=class extends u{constructor(...e){super(...e),this.area=d.area,this.confidence=d.confidence,this.allOpen=!1}static{this.properties={...u.properties,area:{state:!0},confidence:{state:!0},allOpen:{state:!0}}}set(e,t){let n=this[e]===t?`all`:t;this[e]=d[e]=n}render(){let u=this.data;if(!u)return t;let p=s(),m=e(),h=!!m.can(`admin`),g=e=>u.personas.find(t=>t.id===e),_=u.assumptions;u._persona?_=_.filter(e=>e.persona===u._persona.id):u._group&&(_=_.filter(e=>(u._group.personas||[]).includes(e.persona)));let v={low:0,medium:0,high:0};_.forEach(e=>{v[e.confidence]!=null&&(v[e.confidence]+=1)});let y=_.length||1,b=[...new Set(_.map(e=>e.area))];this.area!==`all`&&!b.includes(this.area)&&(this.area=`all`);let x=_.filter(e=>(this.area===`all`||e.area===this.area)&&(this.confidence===`all`||e.confidence===this.confidence)),S={};x.forEach(e=>{(S[e.area]=S[e.area]||[]).push(e)});let C=e=>p.AREA_LABEL[e]||p.cap(e),w=Object.entries(S),T=this.area!==`all`||this.confidence!==`all`;return n`
      ${i(`Assumptions`,`Everything interpreted rather than counted, least certain first`,o(this,`assumptions`),r(this,`assumptions`,n`
        <uxa-select-chip label="Topic" icon="tag" .value=${this.area}
          .options=${b.map(e=>({value:e,label:C(e),count:_.filter(t=>t.area===e).length}))}
          @change=${e=>{this.area=d.area=e.detail}}></uxa-select-chip>
        <md-chip-set class="m3-filters" aria-label="Filter by confidence">
          ${f.map(e=>n`<md-filter-chip label=${`${p.cap(e)} confidence`} ?selected=${this.confidence===e} ?disabled=${!v[e]}
            @click=${()=>this.set(`confidence`,e)}></md-filter-chip>`)}
        </md-chip-set>`))}
      <section class="m3-card">
        ${c(`lightbulb`,`${_.length} assumptions`,n`<span class="m3-hint">${v.low} low, ${v.medium} medium, ${v.high} high confidence</span>
          ${w.length>1?n`<button type="button" class="m3-btn-sec sm" @click=${()=>{this.allOpen=!this.allOpen}}>${this.allOpen?`Collapse groups`:`Expand all ${w.length} groups`}</button>`:t}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${v.low} low, ${v.medium} medium, ${v.high} high confidence`}>
          ${f.map(e=>v[e]?n`<span class="c-${e}" style="flex-grow:${v[e]/y}"></span>`:t)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${w.length?w.map(([e,r],i)=>{let o=[...new Set(r.map(e=>e.validate).filter(Boolean))],s=r.length>1&&o.length===1?o[0]:``,c=r.filter(e=>e.confidence===`low`).length;return n`<details class="m3-card m3-acc" ?open=${i===0||T||this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${l(p.AREA_ICON?.[e]||`lightbulb`)}</span>
            <h2>${C(e)}</h2>
            <span class="m3-hint">${r.length} assumption${r.length>1?`s`:``}${c?`, ${c} low confidence`:``}</span>
            <span class="m3-acc-chev" aria-hidden="true">${l(`chevron-down`,`sm`)}</span>
          </summary>
          ${s?n`<div class="m3-check shared">${l(`flask-conical`,`sm`)}<span><strong>How to check this group:</strong> ${s}</span></div>`:t}
          <ul class="m3-list divided">${r.map(e=>{let r=e.persona&&g(e.persona);return n`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${e.confidence}" title=${`${p.cap(e.confidence)} confidence`}>${l(e.confidence===`high`?`circle-check`:e.confidence===`medium`?`circle-dot`:`circle-dashed`)}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${e.claim} ${a(p.ev(e,{compact:!0}))}</div>
              ${e.why?n`<div class="m3-list-supporting">${e.why}</div>`:t}
              ${e.validate&&!s?n`<div class="m3-check">${l(`flask-conical`,`sm`)}<span><strong>How to check:</strong> ${e.validate}</span></div>`:t}
              <div class="m3-chips-inline">
                ${r?n`<button class="m3-assist" data-scope=${r.id} style="--gc:${p.gc(r.group)}">${a(m.avatar(r,20))}${r.alias}</button>`:e.subject?n`<span class="m3-assist plain">${l(`tag`,`sm`)}${e.subject}</span>`:t}
                ${(e.improve_with||[]).map(e=>h?n`<a class="m3-assist" href="/admin/connectors" data-tab-link="connectors" title="More certain with this source: open Connectors">${l(`link`,`sm`)}${p.connectorName(e)}</a>`:n`<span class="m3-assist plain" title="More certain with this source">${l(`link`,`sm`)}${p.connectorName(e)}</span>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${e.confidence}">${p.cap(e.confidence)}</span>
          </li>`})}</ul></details>`}):n`<section class="m3-card m3-empty">${l(`filter-x`)}<p>No assumptions match these filters.</p>
          <md-text-button @click=${()=>{this.area=d.area=`all`,this.confidence=d.confidence=`all`}}>Show all</md-text-button></section>`}`}};customElements.define(`uxa-assumptions`,p);export{p as UxaAssumptions};