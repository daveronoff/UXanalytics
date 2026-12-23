import{W as e,Z as t,a as n,c as r,i,o as a,q as o,r as s,s as c,t as l,u}from"../shell.js";var d={area:`all`,confidence:`all`},f=[`low`,`medium`,`high`],p=class extends l{constructor(...e){super(...e),this.area=d.area,this.confidence=d.confidence,this.allOpen=!1}static{this.properties={...l.properties,area:{state:!0},confidence:{state:!0},allOpen:{state:!0}}}render(){let l=this.data;if(!l)return e;let p=a(),m=t(),h=!!m.can(`admin`),g=e=>l.personas.find(t=>t.id===e),_=l.assumptions;l._persona?_=_.filter(e=>e.persona===l._persona.id):l._group&&(_=_.filter(e=>(l._group.personas||[]).includes(e.persona)));let v={low:0,medium:0,high:0};_.forEach(e=>{v[e.confidence]!=null&&(v[e.confidence]+=1)});let y=_.length||1,b=[...new Set(_.map(e=>e.area))];this.area!==`all`&&!b.includes(this.area)&&(this.area=`all`);let x=_.filter(e=>(this.area===`all`||e.area===this.area)&&(this.confidence===`all`||e.confidence===this.confidence)),S={};x.forEach(e=>{(S[e.area]=S[e.area]||[]).push(e)});let C=e=>p.AREA_LABEL[e]||p.cap(e),w=Object.entries(S),T=this.area!==`all`||this.confidence!==`all`;return o`
      ${r(`Assumptions`,`Everything interpreted rather than counted, least certain first`,i(this,`assumptions`),n(this,`assumptions`,[{label:`Topic`,icon:`tag`,value:this.area,options:b.map(e=>({value:e,label:C(e),count:_.filter(t=>t.area===e).length})),change:e=>{this.area=d.area=e}},{label:`Confidence`,icon:`circle-check`,value:this.confidence,options:f.filter(e=>v[e]||e===this.confidence).map(e=>({value:e,label:p.cap(e),count:v[e]})),change:e=>{this.confidence=d.confidence=e}}]))}
      <section class="m3-card">
        ${s(`lightbulb`,`${_.length} assumptions`,o`<span class="m3-hint">${v.low} low, ${v.medium} medium, ${v.high} high confidence</span>
          ${w.length>1?o`<button type="button" class="m3-btn-sec sm" @click=${()=>{this.allOpen=!this.allOpen}}>${this.allOpen?`Collapse groups`:`Expand all ${w.length} groups`}</button>`:e}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${v.low} low, ${v.medium} medium, ${v.high} high confidence`}>
          ${f.map(t=>v[t]?o`<span class="c-${t}" style="flex-grow:${v[t]/y}"></span>`:e)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${w.length?w.map(([t,n],r)=>{let i=[...new Set(n.map(e=>e.validate).filter(Boolean))],a=n.length>1&&i.length===1?i[0]:``,s=n.filter(e=>e.confidence===`low`).length;return o`<details class="m3-card m3-acc" ?open=${r===0||T||this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${c(p.AREA_ICON?.[t]||`lightbulb`)}</span>
            <h2>${C(t)}</h2>
            <span class="m3-hint">${n.length} assumption${n.length>1?`s`:``}${s?`, ${s} low confidence`:``}</span>
            <span class="m3-acc-chev" aria-hidden="true">${c(`chevron-down`,`sm`)}</span>
          </summary>
          ${a?o`<div class="m3-check shared">${c(`flask-conical`,`sm`)}<span><strong>How to check this group:</strong> ${a}</span></div>`:e}
          <ul class="m3-list divided">${n.map(t=>{let n=t.persona&&g(t.persona);return o`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${t.confidence}" title=${`${p.cap(t.confidence)} confidence`}>${c(t.confidence===`high`?`circle-check`:t.confidence===`medium`?`circle-dot`:`circle-dashed`)}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${t.claim} ${u(p.ev(t,{compact:!0}))}</div>
              ${t.why?o`<div class="m3-list-supporting">${t.why}</div>`:e}
              ${t.validate&&!a?o`<div class="m3-check">${c(`flask-conical`,`sm`)}<span><strong>How to check:</strong> ${t.validate}</span></div>`:e}
              <div class="m3-chips-inline">
                ${n?o`<button class="m3-assist" data-scope=${n.id} style="--gc:${p.gc(n.group)}">${u(m.avatar(n,20))}${n.alias}</button>`:t.subject?o`<span class="m3-assist plain">${c(`tag`,`sm`)}${t.subject}</span>`:e}
                ${(t.improve_with||[]).map(e=>h?o`<a class="m3-assist" href="/admin/connectors" data-tab-link="connectors" title="More certain with this source: open Connectors">${c(`link`,`sm`)}${p.connectorName(e)}</a>`:o`<span class="m3-assist plain" title="More certain with this source">${c(`link`,`sm`)}${p.connectorName(e)}</span>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${t.confidence}">${p.cap(t.confidence)}</span>
          </li>`})}</ul></details>`}):o`<section class="m3-card m3-empty">${c(`filter-x`)}<p>No assumptions match these filters.</p>
          <md-text-button @click=${()=>{this.area=d.area=`all`,this.confidence=d.confidence=`all`}}>Show all</md-text-button></section>`}`}};customElements.define(`uxa-assumptions`,p);export{p as UxaAssumptions};