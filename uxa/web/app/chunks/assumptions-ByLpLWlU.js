import{C as e,E as t,S as n,_ as r,b as i,lt as a,ot as o,pt as s,w as c,x as l,y as u}from"../shell.js";var d={area:`all`,confidence:`all`},f=[`low`,`medium`,`high`],p=class extends r{constructor(...e){super(...e),this.area=d.area,this.confidence=d.confidence,this.allOpen=!1}static{this.properties={...r.properties,area:{state:!0},confidence:{state:!0},allOpen:{state:!0}}}render(){let r=this.data;if(!r)return o;let p=n(),m=s(),h=!!m.can(`admin`),g=e=>r.personas.find(t=>t.id===e),_=r.assumptions;r._persona?_=_.filter(e=>e.persona===r._persona.id):r._group&&(_=_.filter(e=>(r._group.personas||[]).includes(e.persona)));let v={low:0,medium:0,high:0};_.forEach(e=>{v[e.confidence]!=null&&(v[e.confidence]+=1)});let y=_.length||1,b=[...new Set(_.map(e=>e.area))];this.area!==`all`&&!b.includes(this.area)&&(this.area=`all`);let x=_.filter(e=>(this.area===`all`||e.area===this.area)&&(this.confidence===`all`||e.confidence===this.confidence)),S={};x.forEach(e=>{(S[e.area]=S[e.area]||[]).push(e)});let C=e=>p.AREA_LABEL[e]||p.cap(e),w=Object.entries(S),T=this.area!==`all`||this.confidence!==`all`;return a`
      ${c(`Assumptions`,`Everything interpreted rather than counted, least certain first`,i(this,`assumptions`),l(this,`assumptions`,[{label:`Topic`,icon:`tag`,value:this.area,options:b.map(e=>({value:e,label:C(e),count:_.filter(t=>t.area===e).length})),change:e=>{this.area=d.area=e}},{label:`Confidence`,icon:`circle-check`,value:this.confidence,options:f.filter(e=>v[e]||e===this.confidence).map(e=>({value:e,label:p.cap(e),count:v[e]})),change:e=>{this.confidence=d.confidence=e}}]))}
      <section class="m3-card">
        ${u(`lightbulb`,`${_.length} assumptions`,a`<span class="m3-hint">${v.low} low, ${v.medium} medium, ${v.high} high confidence</span>
          ${w.length>1?a`<button type="button" class="m3-btn-sec sm" @click=${()=>{this.allOpen=!this.allOpen}}>${this.allOpen?`Collapse groups`:`Expand all ${w.length} groups`}</button>`:o}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${v.low} low, ${v.medium} medium, ${v.high} high confidence`}>
          ${f.map(e=>v[e]?a`<span class="c-${e}" style="flex-grow:${v[e]/y}"></span>`:o)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${w.length?w.map(([n,r],i)=>{let s=[...new Set(r.map(e=>e.validate).filter(Boolean))],c=r.length>1&&s.length===1?s[0]:``,l=r.filter(e=>e.confidence===`low`).length;return a`<details class="m3-card m3-acc" ?open=${i===0||T||this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${e(p.AREA_ICON?.[n]||`lightbulb`)}</span>
            <h2>${C(n)}</h2>
            <span class="m3-hint">${r.length} assumption${r.length>1?`s`:``}${l?`, ${l} low confidence`:``}</span>
            <span class="m3-acc-chev" aria-hidden="true">${e(`chevron-down`,`sm`)}</span>
          </summary>
          ${c?a`<div class="m3-check shared">${e(`flask-conical`,`sm`)}<span><strong>How to check this group:</strong> ${c}</span></div>`:o}
          <ul class="m3-list divided">${r.map(n=>{let r=n.persona&&g(n.persona);return a`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${n.confidence}" title=${`${p.cap(n.confidence)} confidence`}>${e(n.confidence===`high`?`circle-check`:n.confidence===`medium`?`circle-dot`:`circle-dashed`)}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${n.claim} ${t(p.ev(n,{compact:!0}))}</div>
              ${n.why?a`<div class="m3-list-supporting">${n.why}</div>`:o}
              ${n.validate&&!c?a`<div class="m3-check">${e(`flask-conical`,`sm`)}<span><strong>How to check:</strong> ${n.validate}</span></div>`:o}
              <div class="m3-chips-inline">
                ${r?a`<button class="m3-assist" data-scope=${r.id} style="--gc:${p.gc(r.group)}">${t(m.avatar(r,20))}${r.alias}</button>`:n.subject?a`<span class="m3-assist plain">${e(`tag`,`sm`)}${n.subject}</span>`:o}
                ${(n.improve_with||[]).map(t=>h?a`<a class="m3-assist" href="/admin/connectors" data-tab-link="connectors" title="More certain with this source: open Connectors">${e(`link`,`sm`)}${p.connectorName(t)}</a>`:a`<span class="m3-assist plain" title="More certain with this source">${e(`link`,`sm`)}${p.connectorName(t)}</span>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${n.confidence}">${p.cap(n.confidence)}</span>
          </li>`})}</ul></details>`}):a`<section class="m3-card m3-empty">${e(`filter-x`)}<p>No assumptions match these filters.</p>
          <md-text-button @click=${()=>{this.area=d.area=`all`,this.confidence=d.confidence=`all`}}>Show all</md-text-button></section>`}`}};customElements.define(`uxa-assumptions`,p);export{p as UxaAssumptions};