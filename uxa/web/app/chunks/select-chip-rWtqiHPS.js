import{G as e,K as t,V as n,Y as r,h as i,m as a}from"../shell.js";var o=class extends e{constructor(...e){super(...e),this.label=``,this.icon=``,this.value=`all`,this.options=[]}static{this.properties={label:{},icon:{},value:{},options:{attribute:!1}}}choose(e){this.value=e,this.dispatchEvent(new CustomEvent(`change`,{detail:e,bubbles:!0,composed:!0}))}render(){let e=this.options.find(e=>e.value===this.value);return r`<span class="anchor">
      <button id="anchor" class="chip ${e?`selected`:``}" aria-haspopup="menu"
          aria-label=${`${this.label}: ${e?e.label:`all`}. Change`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${e&&e.icon?n(ICON(e.icon)):this.icon?n(ICON(this.icon)):t}
        <span class="label">${e?e.label:this.label}</span>${e?t:n(ICON(`arrow-drop-down`))}
      </button>
      ${e?r`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${()=>this.choose(`all`)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${n(ICON(`close`))}</button>`:t}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!e} @click=${()=>this.choose(`all`)}><div slot="headline">All</div></md-menu-item>
        ${this.options.map(e=>r`<md-menu-item ?selected=${e.value===this.value} @click=${()=>this.choose(e.value)}>
          ${e.icon?r`<span slot="start">${n(ICON(e.icon))}</span>`:t}
          <div slot="headline">${e.label}</div>${e.count==null?t:r`<span slot="end" class="count">${e.count}</span>`}</md-menu-item>`)}
      </md-menu></span>`}static{this.styles=[i,a]}};customElements.define(`uxa-select-chip`,o);