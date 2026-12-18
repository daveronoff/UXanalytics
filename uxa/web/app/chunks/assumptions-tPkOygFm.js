import{F as e,H as t,R as n}from"../shell.js";import"./filter-chip-Da3t1LjO.js";import"./select-chip-TlPYA9xQ.js";import{a as r,i,n as a,o,s,t as c,u as l}from"./ui-BQrpFxLR.js";var u={area:`all`,confidence:`all`},d=[`low`,`medium`,`high`],f=class extends c{constructor(...e){super(...e),this.area=u.area,this.confidence=u.confidence,this.allOpen=!1}static{this.properties={...c.properties,area:{state:!0},confidence:{state:!0},allOpen:{state:!0}}}set(e,t){let n=this[e]===t?`all`:t;this[e]=u[e]=n}render(){let c=this.data;if(!c)return e;let f=r(),p=t(),m=!!p.can(`admin`),h=e=>c.personas.find(t=>t.id===e),g=c.assumptions;c._persona?g=g.filter(e=>e.persona===c._persona.id):c._group&&(g=g.filter(e=>(c._group.personas||[]).includes(e.persona)));let _={low:0,medium:0,high:0};g.forEach(e=>{_[e.confidence]!=null&&(_[e.confidence]+=1)});let v=g.length||1,y=[...new Set(g.map(e=>e.area))];this.area!==`all`&&!y.includes(this.area)&&(this.area=`all`);let b=g.filter(e=>(this.area===`all`||e.area===this.area)&&(this.confidence===`all`||e.confidence===this.confidence)),x={};b.forEach(e=>{(x[e.area]=x[e.area]||[]).push(e)});let S=e=>f.AREA_LABEL[e]||f.cap(e),C=Object.entries(x),w=this.area!==`all`||this.confidence!==`all`;return n`
      ${s(`Assumptions`,`Everything interpreted rather than counted, least certain first`,void 0,i(this,`assumptions`,n`
        <uxa-select-chip label="Topic" icon="tag" .value=${this.area}
          .options=${y.map(e=>({value:e,label:S(e),count:g.filter(t=>t.area===e).length}))}
          @change=${e=>{this.area=u.area=e.detail}}></uxa-select-chip>
        <md-chip-set class="m3-filters" aria-label="Filter by confidence">
          ${d.map(e=>n`<md-filter-chip label=${`${f.cap(e)} confidence`} ?selected=${this.confidence===e} ?disabled=${!_[e]}
            @click=${()=>this.set(`confidence`,e)}></md-filter-chip>`)}
        </md-chip-set>`))}
      <section class="m3-card">
        ${a(`lightbulb`,`${g.length} assumptions`,n`<span class="m3-hint">${_.low} low, ${_.medium} medium, ${_.high} high confidence</span>
          ${C.length>1?n`<button type="button" class="m3-btn-sec sm" @click=${()=>{this.allOpen=!this.allOpen}}>${this.allOpen?`Collapse groups`:`Expand all ${C.length} groups`}</button>`:e}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${_.low} low, ${_.medium} medium, ${_.high} high confidence`}>
          ${d.map(t=>_[t]?n`<span class="c-${t}" style="flex-grow:${_[t]/v}"></span>`:e)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${C.length?C.map(([t,r],i)=>{let a=[...new Set(r.map(e=>e.validate).filter(Boolean))],s=r.length>1&&a.length===1?a[0]:``,c=r.filter(e=>e.confidence===`low`).length;return n`<details class="m3-card m3-acc" ?open=${i===0||w||this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${o(f.AREA_ICON?.[t]||`lightbulb`)}</span>
            <h2>${S(t)}</h2>
            <span class="m3-hint">${r.length} assumption${r.length>1?`s`:``}${c?`, ${c} low confidence`:``}</span>
            <span class="m3-acc-chev" aria-hidden="true">${o(`chevron-down`,`sm`)}</span>
          </summary>
          ${s?n`<div class="m3-check shared">${o(`flask-conical`,`sm`)}<span><strong>How to check this group:</strong> ${s}</span></div>`:e}
          <ul class="m3-list divided">${r.map(t=>{let r=t.persona&&h(t.persona);return n`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${t.confidence}" title=${`${f.cap(t.confidence)} confidence`}>${o(t.confidence===`high`?`circle-check`:t.confidence===`medium`?`circle-dot`:`circle-dashed`)}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${t.claim} ${l(f.ev(t,{compact:!0}))}</div>
              ${t.why?n`<div class="m3-list-supporting">${t.why}</div>`:e}
              ${t.validate&&!s?n`<div class="m3-check">${o(`flask-conical`,`sm`)}<span><strong>How to check:</strong> ${t.validate}</span></div>`:e}
              <div class="m3-chips-inline">
                ${r?n`<button class="m3-assist" data-scope=${r.id} style="--gc:${f.gc(r.group)}">${l(p.avatar(r,20))}${r.alias}</button>`:t.subject?n`<span class="m3-assist plain">${o(`tag`,`sm`)}${t.subject}</span>`:e}
                ${(t.improve_with||[]).map(e=>m?n`<a class="m3-assist" href="/admin/connectors" data-tab-link="connectors" title="More certain with this source: open Connectors">${o(`link`,`sm`)}${f.connectorName(e)}</a>`:n`<span class="m3-assist plain" title="More certain with this source">${o(`link`,`sm`)}${f.connectorName(e)}</span>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${t.confidence}">${f.cap(t.confidence)}</span>
          </li>`})}</ul></details>`}):n`<section class="m3-card m3-empty">${o(`filter-x`)}<p>No assumptions match these filters.</p>
          <md-text-button @click=${()=>{this.area=u.area=`all`,this.confidence=u.confidence=`all`}}>Show all</md-text-button></section>`}`}};customElements.define(`uxa-assumptions`,f);export{f as UxaAssumptions};