import{A as e,F as t,P as n,R as r,t as i}from"../shell.js";import{p as a}from"./ui-BQrpFxLR.js";var o=class extends n{constructor(...e){super(...e),this.label=``,this.icon=``,this.value=`all`,this.options=[]}static{this.properties={label:{},icon:{},value:{},options:{attribute:!1}}}choose(e){this.value=e,this.dispatchEvent(new CustomEvent(`change`,{detail:e,bubbles:!0,composed:!0}))}render(){let n=this.options.find(e=>e.value===this.value);return r`<span class="anchor">
      <button id="anchor" class="chip ${n?`selected`:``}" aria-haspopup="menu"
          aria-label=${`${this.label}: ${n?n.label:`all`}. Change`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${n&&n.icon?e(ICON(n.icon)):this.icon?e(ICON(this.icon)):t}
        <span class="label">${n?n.label:this.label}</span>${n?t:e(ICON(`arrow-drop-down`))}
      </button>
      ${n?r`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${()=>this.choose(`all`)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${e(ICON(`close`))}</button>`:t}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!n} @click=${()=>this.choose(`all`)}><div slot="headline">All</div></md-menu-item>
        ${this.options.map(n=>r`<md-menu-item ?selected=${n.value===this.value} @click=${()=>this.choose(n.value)}>
          ${n.icon?r`<span slot="start">${e(ICON(n.icon))}</span>`:t}
          <div slot="headline">${n.label}</div>${n.count==null?t:r`<span slot="end" class="count">${n.count}</span>`}</md-menu-item>`)}
      </md-menu></span>`}static{this.styles=[i,a]}};customElements.define(`uxa-select-chip`,o);