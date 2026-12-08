// src/themes.gen.ts
var e = [{
	id: "brand",
	label: "Lumina",
	colors: ["#3c1192", "#ff7d00"]
}, {
	id: "wireframe",
	label: "Wireframe",
	colors: ["#57606a", "#8c959f"]
}], t = (e, t) => {
	try {
		return localStorage.getItem(e) || t;
	} catch {
		return t;
	}
}, n = (e, t) => {
	try {
		localStorage.setItem(e, t);
	} catch {}
}, r = {
	mode: () => t("uxa-theme", "system"),
	contrast: () => t("uxa-contrast", "standard"),
	palette: () => {
		let n = t("uxa-palette", e[0].id);
		return e.some((e) => e.id === n) ? n : e[0].id;
	},
	setPalette(e) {
		n("uxa-palette", e), i();
	},
	setMode(e) {
		n("uxa-theme", e), i();
	},
	setContrast(e) {
		n("uxa-contrast", e), i();
	}
};
function i() {
	let t = document.documentElement, n = r.mode(), i = r.contrast(), a = r.palette();
	a === e[0].id ? t.removeAttribute("data-palette") : t.dataset.palette = a, n === "system" ? t.removeAttribute("data-theme") : t.dataset.theme = n, i === "standard" ? t.removeAttribute("data-contrast") : t.dataset.contrast = i;
}
// node_modules/@lit/reactive-element/css-tag.js
var a = globalThis, o = a.ShadowRoot && (a.ShadyCSS === void 0 || a.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, s = Symbol(), c = /* @__PURE__ */ new WeakMap(), l = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (o && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = c.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && c.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, u = (e) => new l(typeof e == "string" ? e : e + "", void 0, s), d = (e, ...t) => new l(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, s), f = (e, t) => {
	if (o) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = a.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, p = o ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return u(t);
})(e) : e, { is: m, defineProperty: h, getOwnPropertyDescriptor: g, getOwnPropertyNames: ee, getOwnPropertySymbols: te, getPrototypeOf: ne } = Object, re = globalThis, _ = re.trustedTypes, ie = _ ? _.emptyScript : "", ae = re.reactiveElementPolyfillSupport, oe = (e, t) => e, se = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ie : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, ce = (e, t) => !m(e, t), le = {
	attribute: !0,
	type: String,
	converter: se,
	reflect: !1,
	useDefault: !1,
	hasChanged: ce
};
Symbol.metadata ??= Symbol("metadata"), re.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var ue = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = le) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && h(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = g(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? le;
	}
	static _$Ei() {
		if (this.hasOwnProperty(oe("elementProperties"))) return;
		let e = ne(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(oe("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(oe("properties"))) {
			let e = this.properties, t = [...ee(e), ...te(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(p(e));
		} else e !== void 0 && t.push(p(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return f(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? se : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? se : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ce)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
ue.elementStyles = [], ue.shadowRootOptions = { mode: "open" }, ue[oe("elementProperties")] = /* @__PURE__ */ new Map(), ue[oe("finalized")] = /* @__PURE__ */ new Map(), ae?.({ ReactiveElement: ue }), (re.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var de = globalThis, fe = (e) => e, pe = de.trustedTypes, me = pe ? pe.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, he = "$lit$", ge = `lit$${Math.random().toFixed(9).slice(2)}$`, _e = "?" + ge, ve = `<${_e}>`, ye = document, be = () => ye.createComment(""), xe = (e) => e === null || typeof e != "object" && typeof e != "function", Se = Array.isArray, Ce = (e) => Se(e) || typeof e?.[Symbol.iterator] == "function", we = "[ 	\n\f\r]", Te = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ee = /-->/g, De = />/g, Oe = RegExp(`>|${we}(?:([^\\s"'>=/]+)(${we}*=${we}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ke = /'/g, Ae = /"/g, je = /^(?:script|style|textarea|title)$/i, Me = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), v = Me(1), y = Me(2), b = Symbol.for("lit-noChange"), x = Symbol.for("lit-nothing"), Ne = /* @__PURE__ */ new WeakMap(), Pe = ye.createTreeWalker(ye, 129);
function Fe(e, t) {
	if (!Se(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return me === void 0 ? t : me.createHTML(t);
}
var Ie = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = Te;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === Te ? c[1] === "!--" ? o = Ee : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = Oe) : (je.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = Oe) : o = De : o === Oe ? c[0] === ">" ? (o = i ?? Te, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? Oe : c[3] === "\"" ? Ae : ke) : o === Ae || o === ke ? o = Oe : o === Ee || o === De ? o = Te : (o = Oe, i = void 0);
		let d = o === Oe && e[t + 1].startsWith("/>") ? " " : "";
		a += o === Te ? n + ve : l >= 0 ? (r.push(s), n.slice(0, l) + he + n.slice(l) + ge + d) : n + ge + (l === -2 ? t : d);
	}
	return [Fe(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Le = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Ie(t, n);
		if (this.el = e.createElement(l, r), Pe.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = Pe.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(he)) {
					let t = u[o++], n = i.getAttribute(e).split(ge), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? He : r[1] === "?" ? Ue : r[1] === "@" ? We : Ve
					}), i.removeAttribute(e);
				} else e.startsWith(ge) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (je.test(i.tagName)) {
					let e = i.textContent.split(ge), t = e.length - 1;
					if (t > 0) {
						i.textContent = pe ? pe.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], be()), Pe.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], be());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === _e) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(ge, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += ge.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = ye.createElement("template");
		return n.innerHTML = e, n;
	}
};
function Re(e, t, n = e, r) {
	if (t === b) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = xe(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = Re(e, i._$AS(e, t.values), i, r)), t;
}
var ze = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? ye).importNode(t, !0);
		Pe.currentNode = r;
		let i = Pe.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Be(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ge(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = Pe.nextNode(), a++);
		}
		return Pe.currentNode = ye, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Be = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = x, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = Re(this, e, t), xe(e) ? e === x || e == null || e === "" ? (this._$AH !== x && this._$AR(), this._$AH = x) : e !== this._$AH && e !== b && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? Ce(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== x && xe(this._$AH) ? this._$AA.nextSibling.data = e : this.T(ye.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Le.createElement(Fe(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new ze(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Ne.get(e.strings);
		return t === void 0 && Ne.set(e.strings, t = new Le(e)), t;
	}
	k(t) {
		Se(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(be()), this.O(be()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = fe(e).nextSibling;
			fe(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, Ve = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = x, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = x;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = Re(this, e, t, 0), a = !xe(e) || e !== this._$AH && e !== b, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = Re(this, r[n + o], t, o), s === b && (s = this._$AH[o]), a ||= !xe(s) || s !== this._$AH[o], s === x ? e = x : e !== x && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === x ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, He = class extends Ve {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === x ? void 0 : e;
	}
}, Ue = class extends Ve {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== x);
	}
}, We = class extends Ve {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = Re(this, e, t, 0) ?? x) === b) return;
		let n = this._$AH, r = e === x && n !== x || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== x && (n === x || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ge = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		Re(this, e);
	}
}, Ke = {
	M: he,
	P: ge,
	A: _e,
	C: 1,
	L: Ie,
	R: ze,
	D: Ce,
	V: Re,
	I: Be,
	H: Ve,
	N: Ue,
	U: We,
	B: He,
	F: Ge
};
(0, de.litHtmlPolyfillSupport)?.(Le, Be), (de.litHtmlVersions ??= []).push("3.3.3");
var qe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Be(t.insertBefore(be(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Je = globalThis, S = class extends ue {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = qe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return b;
	}
};
S._$litElement$ = !0, S.finalized = !0, Je.litElementHydrateSupport?.({ LitElement: S }), (0, Je.litElementPolyfillSupport)?.({ LitElement: S }), (Je.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var Ye = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Xe = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ze = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, Qe = class extends Ze {
	constructor(e) {
		if (super(e), this.it = x, e.type !== Ye.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === x || e == null) return this._t = void 0, this.it = e;
		if (e === b) return e;
		if (typeof e != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
		if (e === this.it) return this._t;
		this.it = e;
		let t = [e];
		return t.raw = t, this._t = {
			_$litType$: this.constructor.resultType,
			strings: t,
			values: []
		};
	}
};
Qe.directiveName = "unsafeHTML", Qe.resultType = 1;
var C = Xe(Qe);
// node_modules/tslib/tslib.es6.mjs
function w(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// node_modules/@lit/reactive-element/decorators/custom-element.js
var T = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, $e = {
	attribute: !0,
	type: String,
	converter: se,
	reflect: !1,
	hasChanged: ce
}, et = (e = $e, t, n) => {
	let { kind: r, metadata: i } = n, a = globalThis.litPropertyMetadata.get(i);
	if (a === void 0 && globalThis.litPropertyMetadata.set(i, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(n.name, e), r === "accessor") {
		let { name: r } = n;
		return {
			set(n) {
				let i = t.get.call(this);
				t.set.call(this, n), this.requestUpdate(r, i, e, !0, n);
			},
			init(t) {
				return t !== void 0 && this.C(r, void 0, e, t), t;
			}
		};
	}
	if (r === "setter") {
		let { name: r } = n;
		return function(n) {
			let i = this[r];
			t.call(this, n), this.requestUpdate(r, i, e, !0, n);
		};
	}
	throw Error("Unsupported decorator location: " + r);
};
function E(e) {
	return (t, n) => typeof n == "object" ? et(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function D(e) {
	return E({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var tt = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function O(e, t) {
	return (n, r, i) => {
		let a = (t) => t.renderRoot?.querySelector(e) ?? null;
		if (t) {
			let { get: e, set: t } = typeof r == "object" ? n : i ?? (() => {
				let e = Symbol();
				return {
					get() {
						return this[e];
					},
					set(t) {
						this[e] = t;
					}
				};
			})();
			return tt(n, r, { get() {
				let n = e.call(this);
				return n === void 0 && (n = a(this), (n !== null || this.hasUpdated) && t.call(this, n)), n;
			} });
		}
		return tt(n, r, { get() {
			return a(this);
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-all.js
var nt;
function rt(e) {
	return (t, n) => tt(t, n, { get() {
		return (this.renderRoot ?? (nt ??= document.createDocumentFragment())).querySelectorAll(e);
	} });
}
// node_modules/@lit/reactive-element/decorators/query-assigned-elements.js
function k(e) {
	return (t, n) => {
		let { slot: r, selector: i } = e ?? {}, a = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return tt(t, n, { get() {
			let t = (this.renderRoot?.querySelector(a))?.assignedElements(e) ?? [];
			return i === void 0 ? t : t.filter((e) => e.matches(i));
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-assigned-nodes.js
function it(e) {
	return (t, n) => {
		let { slot: r } = e ?? {}, i = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return tt(t, n, { get() {
			return (this.renderRoot?.querySelector(i))?.assignedNodes(e) ?? [];
		} });
	};
}
// node_modules/@material/web/internal/controller/attachable-controller.js
var at = Symbol("attachableController"), ot = new MutationObserver((e) => {
	for (let t of e) t.target[at]?.hostConnected();
}), st = class {
	get htmlFor() {
		return this.host.getAttribute("for");
	}
	set htmlFor(e) {
		e === null ? this.host.removeAttribute("for") : this.host.setAttribute("for", e);
	}
	get control() {
		return this.host.hasAttribute("for") ? !this.htmlFor || !this.host.isConnected ? null : this.host.getRootNode().querySelector(`#${this.htmlFor}`) : this.currentControl || this.host.parentElement;
	}
	set control(e) {
		e ? this.attach(e) : this.detach();
	}
	constructor(e, t) {
		this.host = e, this.onControlChange = t, this.currentControl = null, e.addController(this), e[at] = this, ot?.observe(e, { attributeFilter: ["for"] });
	}
	attach(e) {
		e !== this.currentControl && (this.setCurrentControl(e), this.host.removeAttribute("for"));
	}
	detach() {
		this.setCurrentControl(null), this.host.setAttribute("for", "");
	}
	hostConnected() {
		this.setCurrentControl(this.control);
	}
	hostDisconnected() {
		this.setCurrentControl(null);
	}
	setCurrentControl(e) {
		this.onControlChange(this.currentControl, e), this.currentControl = e;
	}
}, ct = [
	"focusin",
	"focusout",
	"pointerdown"
], lt = class extends S {
	constructor() {
		super(...arguments), this.visible = !1, this.inward = !1, this.attachableController = new st(this, this.onControlChange.bind(this));
	}
	get htmlFor() {
		return this.attachableController.htmlFor;
	}
	set htmlFor(e) {
		this.attachableController.htmlFor = e;
	}
	get control() {
		return this.attachableController.control;
	}
	set control(e) {
		this.attachableController.control = e;
	}
	attach(e) {
		this.attachableController.attach(e);
	}
	detach() {
		this.attachableController.detach();
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	handleEvent(e) {
		if (!e[ut]) {
			switch (e.type) {
				default: return;
				case "focusin":
					this.visible = this.control?.matches(":focus-visible") ?? !1;
					break;
				case "focusout":
				case "pointerdown": this.visible = !1;
			}
			e[ut] = !0;
		}
	}
	onControlChange(e, t) {
		for (let n of ct) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
	update(e) {
		e.has("visible") && this.dispatchEvent(new Event("visibility-changed")), super.update(e);
	}
};
w([E({
	type: Boolean,
	reflect: !0
})], lt.prototype, "visible", void 0), w([E({
	type: Boolean,
	reflect: !0
})], lt.prototype, "inward", void 0);
var ut = Symbol("handledByFocusRing"), dt = d`:host{animation-delay:0s,calc(var(--md-focus-ring-duration, 600ms)*.25);animation-duration:calc(var(--md-focus-ring-duration, 600ms)*.25),calc(var(--md-focus-ring-duration, 600ms)*.75);animation-timing-function:cubic-bezier(0.2, 0, 0, 1);box-sizing:border-box;color:var(--md-focus-ring-color, var(--md-sys-color-secondary, #625b71));display:none;pointer-events:none;position:absolute}:host([visible]){display:flex}:host(:not([inward])){animation-name:outward-grow,outward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));inset:calc(-1*var(--md-focus-ring-outward-offset, 2px));outline:var(--md-focus-ring-width, 3px) solid currentColor}:host([inward]){animation-name:inward-grow,inward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border:var(--md-focus-ring-width, 3px) solid currentColor;inset:var(--md-focus-ring-inward-offset, 0px)}@keyframes outward-grow{from{outline-width:0}to{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes outward-shrink{from{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-grow{from{border-width:0}to{border-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-shrink{from{border-width:var(--md-focus-ring-active-width, 8px)}}@media(prefers-reduced-motion){:host{animation:none}}
`;
dt.styleSheet;
// node_modules/@material/web/focus/md-focus-ring.js
var ft = class extends lt {};
ft.styles = [dt], ft = w([T("md-focus-ring")], ft);
// node_modules/lit-html/directives/class-map.js
var A = Xe(class extends Ze {
	constructor(e) {
		if (super(e), e.type !== Ye.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return " " + Object.keys(e).filter((t) => e[t]).join(" ") + " ";
	}
	update(e, [t]) {
		if (this.st === void 0) {
			this.st = /* @__PURE__ */ new Set(), e.strings !== void 0 && (this.nt = new Set(e.strings.join(" ").split(/\s/).filter((e) => e !== "")));
			for (let e in t) t[e] && !this.nt?.has(e) && this.st.add(e);
			return this.render(t);
		}
		let n = e.element.classList;
		for (let e of this.st) e in t || (n.remove(e), this.st.delete(e));
		for (let e in t) {
			let r = !!t[e];
			r === this.st.has(e) || this.nt?.has(e) || (r ? (n.add(e), this.st.add(e)) : (n.remove(e), this.st.delete(e)));
		}
		return b;
	}
}), pt = {
	STANDARD: "cubic-bezier(0.2, 0, 0, 1)",
	STANDARD_ACCELERATE: "cubic-bezier(.3,0,1,1)",
	STANDARD_DECELERATE: "cubic-bezier(0,0,0,1)",
	EMPHASIZED: "cubic-bezier(.3,0,0,1)",
	EMPHASIZED_ACCELERATE: "cubic-bezier(.3,0,.8,.15)",
	EMPHASIZED_DECELERATE: "cubic-bezier(.05,.7,.1,1)"
};
function mt() {
	let e = null;
	return {
		start() {
			return e?.abort(), e = new AbortController(), e.signal;
		},
		finish() {
			e = null;
		}
	};
}
// node_modules/@material/web/ripple/internal/ripple.js
var ht = 450, gt = 225, _t = .2, vt = 10, yt = 75, bt = .35, xt = "::after", St = "forwards", j;
(function(e) {
	e[e.INACTIVE = 0] = "INACTIVE", e[e.TOUCH_DELAY = 1] = "TOUCH_DELAY", e[e.HOLDING = 2] = "HOLDING", e[e.WAITING_FOR_CLICK = 3] = "WAITING_FOR_CLICK";
})(j ||= {});
var Ct = [
	"click",
	"contextmenu",
	"pointercancel",
	"pointerdown",
	"pointerenter",
	"pointerleave",
	"pointerup"
], wt = 150, Tt = window.matchMedia("(forced-colors: active)"), Et = class extends S {
	constructor() {
		super(...arguments), this.disabled = !1, this.hovered = !1, this.pressed = !1, this.rippleSize = "", this.rippleScale = "", this.initialSize = 0, this.state = j.INACTIVE, this.attachableController = new st(this, this.onControlChange.bind(this));
	}
	get htmlFor() {
		return this.attachableController.htmlFor;
	}
	set htmlFor(e) {
		this.attachableController.htmlFor = e;
	}
	get control() {
		return this.attachableController.control;
	}
	set control(e) {
		this.attachableController.control = e;
	}
	attach(e) {
		this.attachableController.attach(e);
	}
	detach() {
		this.attachableController.detach();
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	render() {
		return v`<div class="surface ${A({
			hovered: this.hovered,
			pressed: this.pressed
		})}"></div>`;
	}
	update(e) {
		e.has("disabled") && this.disabled && (this.hovered = !1, this.pressed = !1), super.update(e);
	}
	handlePointerenter(e) {
		this.shouldReactToEvent(e) && (this.hovered = !0);
	}
	handlePointerleave(e) {
		this.shouldReactToEvent(e) && (this.hovered = !1, this.state !== j.INACTIVE && this.endPressAnimation());
	}
	handlePointerup(e) {
		this.shouldReactToEvent(e) && (this.state === j.HOLDING ? this.state = j.WAITING_FOR_CLICK : this.state === j.TOUCH_DELAY && (this.state = j.WAITING_FOR_CLICK, this.startPressAnimation(this.rippleStartEvent)));
	}
	async handlePointerdown(e) {
		this.shouldReactToEvent(e) && (this.rippleStartEvent = e, this.isTouch(e) ? (this.state = j.TOUCH_DELAY, await new Promise((e) => {
			setTimeout(e, wt);
		}), this.state === j.TOUCH_DELAY && (this.state = j.HOLDING, this.startPressAnimation(e))) : (this.state = j.WAITING_FOR_CLICK, this.startPressAnimation(e)));
	}
	handleClick() {
		this.disabled || (this.state === j.WAITING_FOR_CLICK ? this.endPressAnimation() : this.state === j.INACTIVE && (this.startPressAnimation(), this.endPressAnimation()));
	}
	handlePointercancel(e) {
		this.shouldReactToEvent(e) && this.endPressAnimation();
	}
	handleContextmenu() {
		this.disabled || this.endPressAnimation();
	}
	determineRippleSize() {
		let { height: e, width: t } = this.getBoundingClientRect(), n = Math.max(e, t), r = Math.max(bt * n, yt), i = this.currentCSSZoom ?? 1, a = Math.floor(n * _t / i), o = Math.sqrt(t ** 2 + e ** 2) + vt;
		this.initialSize = a;
		let s = (o + r) / a;
		this.rippleScale = `${s / i}`, this.rippleSize = `${a}px`;
	}
	getNormalizedPointerEventCoords(e) {
		let { scrollX: t, scrollY: n } = window, { left: r, top: i } = this.getBoundingClientRect(), a = t + r, o = n + i, { pageX: s, pageY: c } = e, l = this.currentCSSZoom ?? 1;
		return {
			x: (s - a) / l,
			y: (c - o) / l
		};
	}
	getTranslationCoordinates(e) {
		let { height: t, width: n } = this.getBoundingClientRect(), r = this.currentCSSZoom ?? 1, i = {
			x: (n / r - this.initialSize) / 2,
			y: (t / r - this.initialSize) / 2
		}, a;
		return a = e instanceof PointerEvent ? this.getNormalizedPointerEventCoords(e) : {
			x: n / r / 2,
			y: t / r / 2
		}, a = {
			x: a.x - this.initialSize / 2,
			y: a.y - this.initialSize / 2
		}, {
			startPoint: a,
			endPoint: i
		};
	}
	startPressAnimation(e) {
		if (!this.mdRoot) return;
		this.pressed = !0, this.growAnimation?.cancel(), this.determineRippleSize();
		let { startPoint: t, endPoint: n } = this.getTranslationCoordinates(e), r = `${t.x}px, ${t.y}px`, i = `${n.x}px, ${n.y}px`;
		this.growAnimation = this.mdRoot.animate({
			top: [0, 0],
			left: [0, 0],
			height: [this.rippleSize, this.rippleSize],
			width: [this.rippleSize, this.rippleSize],
			transform: [`translate(${r}) scale(1)`, `translate(${i}) scale(${this.rippleScale})`]
		}, {
			pseudoElement: xt,
			duration: ht,
			easing: pt.STANDARD,
			fill: St
		});
	}
	async endPressAnimation() {
		this.rippleStartEvent = void 0, this.state = j.INACTIVE;
		let e = this.growAnimation, t = 1e400;
		typeof e?.currentTime == "number" ? t = e.currentTime : e?.currentTime && (t = e.currentTime.to("ms").value), t >= gt ? this.pressed = !1 : (await new Promise((e) => {
			setTimeout(e, gt - t);
		}), this.growAnimation === e && (this.pressed = !1));
	}
	shouldReactToEvent(e) {
		if (this.disabled || !e.isPrimary || this.rippleStartEvent && this.rippleStartEvent.pointerId !== e.pointerId) return !1;
		if (e.type === "pointerenter" || e.type === "pointerleave") return !this.isTouch(e);
		let t = e.buttons === 1;
		return this.isTouch(e) || t;
	}
	isTouch({ pointerType: e }) {
		return e === "touch";
	}
	async handleEvent(e) {
		if (!Tt?.matches) switch (e.type) {
			case "click":
				this.handleClick();
				break;
			case "contextmenu":
				this.handleContextmenu();
				break;
			case "pointercancel":
				this.handlePointercancel(e);
				break;
			case "pointerdown":
				await this.handlePointerdown(e);
				break;
			case "pointerenter":
				this.handlePointerenter(e);
				break;
			case "pointerleave":
				this.handlePointerleave(e);
				break;
			case "pointerup": this.handlePointerup(e);
		}
	}
	onControlChange(e, t) {
		for (let n of Ct) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
};
w([E({
	type: Boolean,
	reflect: !0
})], Et.prototype, "disabled", void 0), w([D()], Et.prototype, "hovered", void 0), w([D()], Et.prototype, "pressed", void 0), w([O(".surface")], Et.prototype, "mdRoot", void 0);
// node_modules/@material/web/ripple/internal/ripple-styles.cssresult.js
var Dt = d`:host{display:flex;margin:auto;pointer-events:none}:host([disabled]){display:none}@media(forced-colors: active){:host{display:none}}:host,.surface{border-radius:inherit;position:absolute;inset:0;overflow:hidden}.surface{-webkit-tap-highlight-color:rgba(0,0,0,0)}.surface::before,.surface::after{content:"";opacity:0;position:absolute}.surface::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));inset:0;transition:opacity 15ms linear,background-color 15ms linear}.surface::after{background:radial-gradient(closest-side, var(--md-ripple-pressed-color, var(--md-sys-color-on-surface, #1d1b20)) max(100% - 70px, 65%), transparent 100%);transform-origin:center center;transition:opacity 375ms linear}.hovered::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-ripple-hover-opacity, 0.08)}.pressed::after{opacity:var(--md-ripple-pressed-opacity, 0.12);transition-duration:105ms}
`;
Dt.styleSheet;
// node_modules/@material/web/ripple/ripple.js
var Ot = class extends Et {};
Ot.styles = [Dt], Ot = w([T("md-ripple")], Ot);
// node_modules/lit-html/static.js
var kt = Symbol.for(""), At = (e) => {
	if (e?.r === kt) return e?._$litStatic$;
}, jt = (e, ...t) => ({
	_$litStatic$: t.reduce((t, n, r) => t + ((e) => {
		if (e._$litStatic$ !== void 0) return e._$litStatic$;
		throw Error(`Value passed to 'literal' function must be a 'literal' result: ${e}. Use 'unsafeStatic' to pass non-literal values, but\n            take care to ensure page security.`);
	})(n) + e[r + 1], e[0]),
	r: kt
}), Mt = /* @__PURE__ */ new Map(), Nt = ((e) => (t, ...n) => {
	let r = n.length, i, a, o = [], s = [], c, l = 0, u = !1;
	for (; l < r;) {
		for (c = t[l]; l < r && (a = n[l], (i = At(a)) !== void 0);) c += i + t[++l], u = !0;
		l !== r && s.push(a), o.push(c), l++;
	}
	if (l === r && o.push(t[r]), u) {
		let e = o.join("$$lit$$");
		(t = Mt.get(e)) === void 0 && (o.raw = o, Mt.set(e, t = o)), n = s;
	}
	return e(t, ...n);
})(v), Pt = /* @__PURE__ */ "role.ariaAtomic.ariaAutoComplete.ariaBusy.ariaChecked.ariaColCount.ariaColIndex.ariaColSpan.ariaCurrent.ariaDisabled.ariaExpanded.ariaHasPopup.ariaHidden.ariaInvalid.ariaKeyShortcuts.ariaLabel.ariaLevel.ariaLive.ariaModal.ariaMultiLine.ariaMultiSelectable.ariaOrientation.ariaPlaceholder.ariaPosInSet.ariaPressed.ariaReadOnly.ariaRequired.ariaRoleDescription.ariaRowCount.ariaRowIndex.ariaRowSpan.ariaSelected.ariaSetSize.ariaSort.ariaValueMax.ariaValueMin.ariaValueNow.ariaValueText".split("."), Ft = Pt.map(Lt);
function It(e) {
	return Ft.includes(e);
}
function Lt(e) {
	return e.replace("aria", "aria-").replace(/Elements?/g, "").toLowerCase();
}
// node_modules/@material/web/internal/aria/delegate.js
var Rt = Symbol("privateIgnoreAttributeChangesFor");
function zt(e) {
	var t;
	class n extends e {
		constructor() {
			super(...arguments), this[t] = /* @__PURE__ */ new Set();
		}
		attributeChangedCallback(e, t, n) {
			if (!It(e)) {
				super.attributeChangedCallback(e, t, n);
				return;
			}
			if (this[Rt].has(e)) return;
			this[Rt].add(e), this.removeAttribute(e), this[Rt].delete(e);
			let r = Ht(e);
			n === null ? delete this.dataset[r] : this.dataset[r] = n, this.requestUpdate(Ht(e), t);
		}
		getAttribute(e) {
			return It(e) ? super.getAttribute(Vt(e)) : super.getAttribute(e);
		}
		removeAttribute(e) {
			super.removeAttribute(e), It(e) && (super.removeAttribute(Vt(e)), this.requestUpdate());
		}
	}
	return t = Rt, Bt(n), n;
}
function Bt(e) {
	for (let t of Pt) {
		let n = Lt(t), r = Vt(n), i = Ht(n);
		e.createProperty(t, {
			attribute: n,
			noAccessor: !0
		}), e.createProperty(Symbol(r), {
			attribute: r,
			noAccessor: !0
		}), Object.defineProperty(e.prototype, t, {
			configurable: !0,
			enumerable: !0,
			get() {
				return this.dataset[i] ?? null;
			},
			set(e) {
				let n = this.dataset[i] ?? null;
				e !== n && (e === null ? delete this.dataset[i] : this.dataset[i] = e, this.requestUpdate(t, n));
			}
		});
	}
}
function Vt(e) {
	return `data-${e}`;
}
function Ht(e) {
	return e.replace(/-\w/, (e) => e[1].toUpperCase());
}
// node_modules/@material/web/internal/controller/is-rtl.js
function Ut(e, t = !0) {
	return t && getComputedStyle(e).getPropertyValue("direction").trim() === "rtl";
}
// node_modules/@material/web/internal/events/dispatch-hooks.js
var Wt = Symbol("dispatchHooks");
function Gt(e, t) {
	let n = e[Wt];
	if (!n) throw Error(`'${e.type}' event needs setupDispatchHooks().`);
	n.addEventListener("after", t, { once: !0 });
}
var Kt = /* @__PURE__ */ new WeakMap();
function qt(e, ...t) {
	let n = Kt.get(e);
	n || (n = /* @__PURE__ */ new Set(), Kt.set(e, n));
	for (let r of t) n.has(r) || (e.addEventListener(r, (e) => {
		let t = new EventTarget();
		e[Wt] = t;
		let n = new AbortController(), i = () => {
			n.abort(), t.dispatchEvent(new Event("after"));
		}, a = (e) => function() {
			e.call(this), i();
		};
		e.stopPropagation = a(e.stopPropagation), e.stopImmediatePropagation = a(e.stopImmediatePropagation);
		let o = e.composedPath(), s;
		s = e.composed && e.bubbles ? o[o.length - 1] : e.bubbles ? o[0].getRootNode() : o[0], s.addEventListener(r, () => {
			i();
		}, {
			once: !0,
			signal: n.signal
		});
	}, { capture: !0 }), n.add(r));
}
// node_modules/@material/web/labs/behaviors/element-internals.js
var M = Symbol("internals"), Jt = Symbol("privateInternals");
function Yt(e) {
	class t extends e {
		get [M]() {
			return this[Jt] || (this[Jt] = this.attachInternals()), this[Jt];
		}
	}
	return t;
}
// node_modules/@material/web/labs/behaviors/form-associated.js
var Xt = Symbol("getFormValue"), Zt = Symbol("getFormState");
function Qt(e) {
	class t extends e {
		get form() {
			return this[M].form;
		}
		get labels() {
			return this[M].labels;
		}
		get name() {
			return this.getAttribute("name") ?? "";
		}
		set name(e) {
			this.setAttribute("name", e);
		}
		get disabled() {
			return this.hasAttribute("disabled");
		}
		set disabled(e) {
			this.toggleAttribute("disabled", !!e);
		}
		attributeChangedCallback(e, t, n) {
			if (e === "name" || e === "disabled") {
				let n = e === "disabled" ? t !== null : t;
				this.requestUpdate(e, n);
			} else super.attributeChangedCallback(e, t, n);
		}
		requestUpdate(e, t, n) {
			super.requestUpdate(e, t, n), this[M].setFormValue(this[Xt](), this[Zt]());
		}
		[Xt]() {
			return this.getAttribute("value");
		}
		[Zt]() {
			return this[Xt]();
		}
		formDisabledCallback(e) {
			this.disabled = e;
		}
	}
	return t.formAssociated = !0, w([E({ noAccessor: !0 })], t.prototype, "name", null), w([E({
		type: Boolean,
		noAccessor: !0
	})], t.prototype, "disabled", null), t;
}
// node_modules/@material/web/labs/behaviors/form-submitter.js
function $t(e) {
	class t extends e {
		get name() {
			return this.getAttribute("name") ?? "";
		}
		set name(e) {
			this.setAttribute("name", e);
		}
		constructor(...e) {
			super(...e), this.type = "submit", this.value = "", qt(this, "click"), this.addEventListener("click", async (e) => {
				let t = this.type === "reset", n = this.type === "submit", r = this[M], { form: i } = r;
				i && (n || t) && Gt(e, () => {
					e.defaultPrevented || (t ? i.reset() : (i.addEventListener("submit", (e) => {
						Object.defineProperty(e, "submitter", {
							configurable: !0,
							enumerable: !0,
							get: () => this
						});
					}, {
						capture: !0,
						once: !0
					}), r.setFormValue(this.value), i.requestSubmit()));
				});
			});
		}
	}
	return w([E()], t.prototype, "type", void 0), w([E({ reflect: !0 })], t.prototype, "value", void 0), t;
}
// node_modules/@material/web/iconbutton/internal/icon-button.js
var en = zt($t(Qt(Yt(S)))), tn = class extends en {
	constructor() {
		super(), this.softDisabled = !1, this.flipIconInRtl = !1, this.href = "", this.download = "", this.target = "", this.ariaLabelSelected = "", this.toggle = !1, this.selected = !1, this.flipIcon = Ut(this, this.flipIconInRtl), qt(this, "click"), this.addEventListener("click", (e) => {
			if (this.softDisabled || this.disabled && this.href) {
				e.stopImmediatePropagation(), e.preventDefault();
				return;
			}
			let t = this.selected;
			Gt(e, () => {
				!this.toggle || this.disabled || e.defaultPrevented || (this.selected = !t, this.dispatchEvent(new InputEvent("input", {
					bubbles: !0,
					composed: !0
				})), this.dispatchEvent(new Event("change", { bubbles: !0 })));
			});
		});
	}
	willUpdate() {
		this.href && (this.disabled = !1, this.softDisabled = !1);
	}
	render() {
		let e = this.href ? jt`div` : jt`button`, { ariaLabel: t, ariaHasPopup: n, ariaExpanded: r } = this, i = t && this.ariaLabelSelected, a = this.toggle ? this.selected : x, o = x;
		return this.href || (o = i && this.selected ? this.ariaLabelSelected : t), Nt`<${e}
        class="icon-button ${A(this.getRenderClasses())}"
        id="button"
        aria-label="${o || x}"
        aria-haspopup="${!this.href && n || x}"
        aria-expanded="${!this.href && r || x}"
        aria-pressed="${a}"
        aria-disabled=${!this.href && this.softDisabled || x}
        ?disabled="${!this.href && this.disabled}">
        ${this.renderFocusRing()}
        ${this.renderRipple()}
        ${this.selected ? x : this.renderIcon()}
        ${this.selected ? this.renderSelectedIcon() : x}
        ${this.href ? this.renderLink() : this.renderTouchTarget()}
  </${e}>`;
	}
	renderLink() {
		let { ariaLabel: e } = this;
		return v`
      <a
        class="link"
        id="link"
        href="${this.href}"
        download="${this.download || x}"
        target="${this.target || x}"
        aria-label="${e || x}">
        ${this.renderTouchTarget()}
      </a>
    `;
	}
	getRenderClasses() {
		return {
			"flip-icon": this.flipIcon,
			selected: this.toggle && this.selected
		};
	}
	renderIcon() {
		return v`<span class="icon"><slot></slot></span>`;
	}
	renderSelectedIcon() {
		return v`<span class="icon icon--selected"
      ><slot name="selected"><slot></slot></slot
    ></span>`;
	}
	renderTouchTarget() {
		return v`<span class="touch"></span>`;
	}
	renderFocusRing() {
		return v`<md-focus-ring
      part="focus-ring"
      for=${this.href ? "link" : "button"}></md-focus-ring>`;
	}
	renderRipple() {
		let e = !this.href && (this.disabled || this.softDisabled);
		return v`<md-ripple
      for=${this.href ? "link" : x}
      ?disabled="${e}"></md-ripple>`;
	}
	connectedCallback() {
		this.flipIcon = Ut(this, this.flipIconInRtl), super.connectedCallback();
	}
};
tn.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, w([E({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], tn.prototype, "softDisabled", void 0), w([E({
	type: Boolean,
	attribute: "flip-icon-in-rtl"
})], tn.prototype, "flipIconInRtl", void 0), w([E()], tn.prototype, "href", void 0), w([E()], tn.prototype, "download", void 0), w([E()], tn.prototype, "target", void 0), w([E({ attribute: "aria-label-selected" })], tn.prototype, "ariaLabelSelected", void 0), w([E({ type: Boolean })], tn.prototype, "toggle", void 0), w([E({
	type: Boolean,
	reflect: !0
})], tn.prototype, "selected", void 0), w([D()], tn.prototype, "flipIcon", void 0);
// node_modules/@material/web/iconbutton/internal/shared-styles.cssresult.js
var nn = d`:host{display:inline-flex;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0);height:var(--_container-height);width:var(--_container-width);justify-content:center}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) max(0px,(48px - var(--_container-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){pointer-events:none}.icon-button{place-items:center;background:none;border:none;box-sizing:border-box;cursor:pointer;display:flex;place-content:center;outline:none;padding:0;position:relative;text-decoration:none;user-select:none;z-index:0;flex:1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.icon ::slotted(*){font-size:var(--_icon-size);height:var(--_icon-size);width:var(--_icon-size);font-weight:inherit}md-ripple{z-index:-1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.flip-icon .icon{transform:scaleX(-1)}.icon{display:inline-flex}.link{display:grid;height:100%;outline:none;place-items:center;position:absolute;width:100%}.touch{position:absolute;height:max(48px,100%);width:max(48px,100%)}:host([touch-target=none]) .touch{display:none}@media(forced-colors: active){:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1}}
`;
nn.styleSheet;
// node_modules/@material/web/iconbutton/internal/standard-styles.cssresult.js
var rn = d`:host{--_disabled-icon-color: var(--md-icon-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-icon-button-disabled-icon-opacity, 0.38);--_icon-size: var(--md-icon-button-icon-size, 24px);--_selected-focus-icon-color: var(--md-icon-button-selected-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-icon-color: var(--md-icon-button-selected-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-color: var(--md-icon-button-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-opacity: var(--md-icon-button-selected-hover-state-layer-opacity, 0.08);--_selected-icon-color: var(--md-icon-button-selected-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-icon-color: var(--md-icon-button-selected-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-color: var(--md-icon-button-selected-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-opacity: var(--md-icon-button-selected-pressed-state-layer-opacity, 0.12);--_state-layer-height: var(--md-icon-button-state-layer-height, 40px);--_state-layer-shape: var(--md-icon-button-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));--_state-layer-width: var(--md-icon-button-state-layer-width, 40px);--_focus-icon-color: var(--md-icon-button-focus-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-icon-color: var(--md-icon-button-hover-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-color: var(--md-icon-button-hover-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-opacity: var(--md-icon-button-hover-state-layer-opacity, 0.08);--_icon-color: var(--md-icon-button-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-icon-button-pressed-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-color: var(--md-icon-button-pressed-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-opacity: var(--md-icon-button-pressed-state-layer-opacity, 0.12);--_container-shape-start-start: 0;--_container-shape-start-end: 0;--_container-shape-end-end: 0;--_container-shape-end-start: 0;--_container-height: 0;--_container-width: 0;height:var(--_state-layer-height);width:var(--_state-layer-width)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_state-layer-height))/2) max(0px,(48px - var(--_state-layer-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_state-layer-shape);--md-focus-ring-shape-start-end: var(--_state-layer-shape);--md-focus-ring-shape-end-end: var(--_state-layer-shape);--md-focus-ring-shape-end-start: var(--_state-layer-shape)}.standard{background-color:rgba(0,0,0,0);color:var(--_icon-color);--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}.standard:hover{color:var(--_hover-icon-color)}.standard:focus{color:var(--_focus-icon-color)}.standard:active{color:var(--_pressed-icon-color)}.standard:is(:disabled,[aria-disabled=true]){color:var(--_disabled-icon-color)}md-ripple{border-radius:var(--_state-layer-shape)}.standard:is(:disabled,[aria-disabled=true]){opacity:var(--_disabled-icon-opacity)}.selected:not(:disabled,[aria-disabled=true]){color:var(--_selected-icon-color)}.selected:not(:disabled,[aria-disabled=true]):hover{color:var(--_selected-hover-icon-color)}.selected:not(:disabled,[aria-disabled=true]):focus{color:var(--_selected-focus-icon-color)}.selected:not(:disabled,[aria-disabled=true]):active{color:var(--_selected-pressed-icon-color)}.selected{--md-ripple-hover-color: var(--_selected-hover-state-layer-color);--md-ripple-hover-opacity: var(--_selected-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_selected-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_selected-pressed-state-layer-opacity)}
`;
rn.styleSheet;
// node_modules/@material/web/iconbutton/icon-button.js
var an = class extends tn {
	getRenderClasses() {
		return {
			...super.getRenderClasses(),
			standard: !0
		};
	}
};
an.styles = [nn, rn], an = w([T("md-icon-button")], an);
// node_modules/@material/web/elevation/internal/elevation.js
var on = class extends S {
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	render() {
		return v`<span class="shadow"></span>`;
	}
}, sn = d`:host,.shadow,.shadow::before,.shadow::after{border-radius:inherit;inset:0;position:absolute;transition-duration:inherit;transition-property:inherit;transition-timing-function:inherit}:host{display:flex;pointer-events:none;transition-property:box-shadow,opacity}.shadow::before,.shadow::after{content:"";transition-property:box-shadow,opacity;--_level: var(--md-elevation-level, 0);--_shadow-color: var(--md-elevation-shadow-color, var(--md-sys-color-shadow, #000))}.shadow::before{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 3,1) + 2*clamp(0,var(--_level) - 4,1))) calc(1px*(2*clamp(0,var(--_level),1) + clamp(0,var(--_level) - 2,1) + clamp(0,var(--_level) - 4,1))) 0px var(--_shadow-color);opacity:.3}.shadow::after{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 1,1) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(3*clamp(0,var(--_level),2) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(clamp(0,var(--_level),4) + 2*clamp(0,var(--_level) - 4,1))) var(--_shadow-color);opacity:.15}
`;
sn.styleSheet;
// node_modules/@material/web/elevation/elevation.js
var cn = class extends on {};
cn.styles = [sn], cn = w([T("md-elevation")], cn);
// node_modules/lit-html/directives/style-map.js
var ln = "important", un = " !" + ln, dn = Xe(class extends Ze {
	constructor(e) {
		if (super(e), e.type !== Ye.ATTRIBUTE || e.name !== "style" || e.strings?.length > 2) throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return Object.keys(e).reduce((t, n) => {
			let r = e[n];
			return r == null ? t : t + `${n = n.includes("-") ? n : n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${r};`;
		}, "");
	}
	update(e, [t]) {
		let { style: n } = e.element;
		if (this.ft === void 0) return this.ft = new Set(Object.keys(t)), this.render(t);
		for (let e of this.ft) t[e] ?? (this.ft.delete(e), e.includes("-") ? n.removeProperty(e) : n[e] = null);
		for (let e in t) {
			let r = t[e];
			if (r != null) {
				this.ft.add(e);
				let t = typeof r == "string" && r.endsWith(un);
				e.includes("-") || t ? n.setProperty(e, t ? r.slice(0, -11) : r, t ? ln : "") : n[e] = r;
			}
		}
		return b;
	}
});
// node_modules/@material/web/list/internal/list-navigation-helpers.js
function fn(e, t = xn) {
	let n = hn(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function pn(e, t = xn) {
	let n = gn(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function mn(e, t = xn) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (r.tabIndex === 0 && t(r)) return {
			item: r,
			index: n
		};
	}
	return null;
}
function hn(e, t = xn) {
	for (let n of e) if (t(n)) return n;
	return null;
}
function gn(e, t = xn) {
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		if (t(r)) return r;
	}
	return null;
}
function _n(e, t, n = xn, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (i + t) % e.length;
		if (a < t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function vn(e, t, n = xn, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (t - i + e.length) % e.length;
		if (a > t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function yn(e, t, n = xn, r = !0) {
	if (t) {
		let i = _n(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return fn(e, n);
}
function bn(e, t, n = xn, r = !0) {
	if (t) {
		let i = vn(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return pn(e, n);
}
function xn(e) {
	return !e.disabled;
}
// node_modules/@material/web/list/internal/list-controller.js
var N = {
	ArrowDown: "ArrowDown",
	ArrowLeft: "ArrowLeft",
	ArrowUp: "ArrowUp",
	ArrowRight: "ArrowRight",
	Home: "Home",
	End: "End"
}, Sn = class {
	constructor(e) {
		this.handleKeydown = (e) => {
			let t = e.key;
			if (e.defaultPrevented || !this.isNavigableKey(t)) return;
			let n = this.items;
			if (!n.length) return;
			let r = mn(n, this.isActivatable);
			e.preventDefault();
			let i = this.isRtl(), a = i ? N.ArrowRight : N.ArrowLeft, o = i ? N.ArrowLeft : N.ArrowRight, s = null;
			switch (t) {
				case N.ArrowDown:
				case o:
					s = yn(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case N.ArrowUp:
				case a:
					s = bn(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case N.Home:
					s = fn(n, this.isActivatable);
					break;
				case N.End: s = pn(n, this.isActivatable);
			}
			s && r && r.item !== s && (r.item.tabIndex = -1);
		}, this.onDeactivateItems = () => {
			let e = this.items;
			for (let t of e) this.deactivateItem(t);
		}, this.onRequestActivation = (e) => {
			this.onDeactivateItems();
			let t = e.target;
			this.activateItem(t), t.focus();
		}, this.onSlotchange = () => {
			let e = this.items, t = !1;
			for (let n of e) !n.disabled && n.tabIndex > -1 && !t ? (t = !0, n.tabIndex = 0) : n.tabIndex = -1;
			if (t) return;
			let n = hn(e, this.isActivatable);
			n && (n.tabIndex = 0);
		};
		let { isItem: t, getPossibleItems: n, isRtl: r, deactivateItem: i, activateItem: a, isNavigableKey: o, isActivatable: s, wrapNavigation: c } = e;
		this.isItem = t, this.getPossibleItems = n, this.isRtl = r, this.deactivateItem = i, this.activateItem = a, this.isNavigableKey = o, this.isActivatable = s, this.wrapNavigation = c ?? (() => !0);
	}
	get items() {
		let e = this.getPossibleItems(), t = [];
		for (let n of e) {
			if (this.isItem(n)) {
				t.push(n);
				continue;
			}
			let e = n.item;
			e && this.isItem(e) && t.push(e);
		}
		return t;
	}
	activateNextItem() {
		let e = this.items, t = mn(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), yn(e, t, this.isActivatable, this.wrapNavigation());
	}
	activatePreviousItem() {
		let e = this.items, t = mn(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), bn(e, t, this.isActivatable, this.wrapNavigation());
	}
};
// node_modules/@material/web/menu/internal/controllers/shared.js
function Cn(e, t) {
	return new CustomEvent("close-menu", {
		bubbles: !0,
		composed: !0,
		detail: {
			initiator: e,
			reason: t,
			itemPath: [e]
		}
	});
}
var wn = Cn, Tn = {
	SPACE: "Space",
	ENTER: "Enter"
}, En = {
	CLICK_SELECTION: "click-selection",
	KEYDOWN: "keydown"
}, Dn = {
	ESCAPE: "Escape",
	SPACE: Tn.SPACE,
	ENTER: Tn.ENTER
};
function On(e) {
	return Object.values(Dn).some((t) => t === e);
}
function kn(e) {
	return Object.values(Tn).some((t) => t === e);
}
function An(e, t) {
	let n = new Event("md-contains", {
		bubbles: !0,
		composed: !0
	}), r = [], i = (e) => {
		r = e.composedPath();
	};
	return t.addEventListener("md-contains", i), e.dispatchEvent(n), t.removeEventListener("md-contains", i), r.length > 0;
}
var jn = {
	NONE: "none",
	LIST_ROOT: "list-root",
	FIRST_ITEM: "first-item",
	LAST_ITEM: "last-item"
}, Mn = {
	END_START: "end-start",
	END_END: "end-end",
	START_START: "start-start",
	START_END: "start-end"
}, Nn = class {
	constructor(e, t) {
		this.host = e, this.getProperties = t, this.surfaceStylesInternal = { display: "none" }, this.lastValues = { isOpen: !1 }, this.host.addController(this);
	}
	get surfaceStyles() {
		return this.surfaceStylesInternal;
	}
	async position() {
		let { surfaceEl: e, anchorEl: t, anchorCorner: n, surfaceCorner: r, positioning: i, xOffset: a, yOffset: o, disableBlockFlip: s, disableInlineFlip: c, repositionStrategy: l } = this.getProperties(), u = n.toLowerCase().trim(), d = r.toLowerCase().trim();
		if (!e || !t) return;
		let f = window.innerWidth, p = window.innerHeight, m = document.createElement("div");
		m.style.opacity = "0", m.style.position = "fixed", m.style.display = "block", m.style.inset = "0", document.body.appendChild(m);
		let h = m.getBoundingClientRect();
		m.remove();
		let g = window.innerHeight - h.bottom, ee = window.innerWidth - h.right;
		this.surfaceStylesInternal = {
			display: "block",
			opacity: "0"
		}, this.host.requestUpdate(), await this.host.updateComplete, e.popover && e.isConnected && e.showPopover();
		let te = e.getSurfacePositionClientRect ? e.getSurfacePositionClientRect() : e.getBoundingClientRect(), ne = t.getSurfacePositionClientRect ? t.getSurfacePositionClientRect() : t.getBoundingClientRect(), [re, _] = d.split("-"), [ie, ae] = u.split("-"), oe = getComputedStyle(e).direction === "ltr", { blockInset: se, blockOutOfBoundsCorrection: ce, surfaceBlockProperty: le } = this.calculateBlock({
			surfaceRect: te,
			anchorRect: ne,
			anchorBlock: ie,
			surfaceBlock: re,
			yOffset: o,
			positioning: i,
			windowInnerHeight: p,
			blockScrollbarHeight: g
		});
		if (ce && !s) {
			let e = re === "start" ? "end" : "start", t = ie === "start" ? "end" : "start", n = this.calculateBlock({
				surfaceRect: te,
				anchorRect: ne,
				anchorBlock: t,
				surfaceBlock: e,
				yOffset: o,
				positioning: i,
				windowInnerHeight: p,
				blockScrollbarHeight: g
			});
			ce > n.blockOutOfBoundsCorrection && (se = n.blockInset, ce = n.blockOutOfBoundsCorrection, le = n.surfaceBlockProperty);
		}
		let { inlineInset: ue, inlineOutOfBoundsCorrection: de, surfaceInlineProperty: fe } = this.calculateInline({
			surfaceRect: te,
			anchorRect: ne,
			anchorInline: ae,
			surfaceInline: _,
			xOffset: a,
			positioning: i,
			isLTR: oe,
			windowInnerWidth: f,
			inlineScrollbarWidth: ee
		});
		if (de && !c) {
			let e = _ === "start" ? "end" : "start", t = ae === "start" ? "end" : "start", n = this.calculateInline({
				surfaceRect: te,
				anchorRect: ne,
				anchorInline: t,
				surfaceInline: e,
				xOffset: a,
				positioning: i,
				isLTR: oe,
				windowInnerWidth: f,
				inlineScrollbarWidth: ee
			});
			Math.abs(de) > Math.abs(n.inlineOutOfBoundsCorrection) && (ue = n.inlineInset, de = n.inlineOutOfBoundsCorrection, fe = n.surfaceInlineProperty);
		}
		l === "move" && (se -= ce, ue -= de), this.surfaceStylesInternal = {
			display: "block",
			opacity: "1",
			[le]: `${se}px`,
			[fe]: `${ue}px`
		}, l === "resize" && (ce && (this.surfaceStylesInternal.height = `${te.height - ce}px`), de && (this.surfaceStylesInternal.width = `${te.width - de}px`)), this.host.requestUpdate();
	}
	calculateBlock(e) {
		let { surfaceRect: t, anchorRect: n, anchorBlock: r, surfaceBlock: i, yOffset: a, positioning: o, windowInnerHeight: s, blockScrollbarHeight: c } = e, l = +(o === "fixed" || o === "document"), u = +(o === "document"), d = +(i === "start"), f = +(i === "end"), p = (r === i ? 0 : 1) * n.height + a, m = d * n.top + f * (s - n.bottom - c), h = d * window.scrollY - f * window.scrollY, g = Math.abs(Math.min(0, s - m - p - t.height));
		return {
			blockInset: l * m + u * h + p,
			blockOutOfBoundsCorrection: g,
			surfaceBlockProperty: i === "start" ? "inset-block-start" : "inset-block-end"
		};
	}
	calculateInline(e) {
		let { isLTR: t, surfaceInline: n, anchorInline: r, anchorRect: i, surfaceRect: a, xOffset: o, positioning: s, windowInnerWidth: c, inlineScrollbarWidth: l } = e, u = +(s === "fixed" || s === "document"), d = +(s === "document"), f = +!!t, p = +!t, m = +(n === "start"), h = +(n === "end"), g = (r === n ? 0 : 1) * i.width + o, ee = m * i.left + h * (c - i.right - l), te = m * (c - i.right - l) + h * i.left, ne = f * ee + p * te, re = m * window.scrollX - h * window.scrollX, _ = h * window.scrollX - m * window.scrollX, ie = f * re + p * _, ae = Math.abs(Math.min(0, c - ne - g - a.width)), oe = u * ne + g + d * ie, se = n === "start" ? "inset-inline-start" : "inset-inline-end";
		return (s === "document" || s === "fixed") && (se = n === "start" && t || n === "end" && !t ? "left" : "right"), {
			inlineInset: oe,
			inlineOutOfBoundsCorrection: ae,
			surfaceInlineProperty: se
		};
	}
	hostUpdate() {
		this.onUpdate();
	}
	hostUpdated() {
		this.onUpdate();
	}
	async onUpdate() {
		let e = this.getProperties(), t = !1;
		for (let [n, r] of Object.entries(e)) if (t ||= r !== this.lastValues[n], t) break;
		let n = this.lastValues.isOpen !== e.isOpen, r = !!e.anchorEl, i = !!e.surfaceEl;
		t && r && i && (this.lastValues.isOpen = e.isOpen, e.isOpen ? (this.lastValues = e, await this.position(), e.onOpen()) : n && (await e.beforeClose(), this.close(), e.onClose()));
	}
	close() {
		this.surfaceStylesInternal = { display: "none" }, this.host.requestUpdate();
		let e = this.getProperties().surfaceEl;
		e?.popover && e?.isConnected && e.hidePopover();
	}
}, P = {
	INDEX: 0,
	ITEM: 1,
	TEXT: 2
}, Pn = class {
	constructor(e) {
		this.getProperties = e, this.typeaheadRecords = [], this.typaheadBuffer = "", this.cancelTypeaheadTimeout = 0, this.isTypingAhead = !1, this.lastActiveRecord = null, this.onKeydown = (e) => {
			this.isTypingAhead ? this.typeahead(e) : this.beginTypeahead(e);
		}, this.endTypeahead = () => {
			this.isTypingAhead = !1, this.typaheadBuffer = "", this.typeaheadRecords = [];
		};
	}
	get items() {
		return this.getProperties().getItems();
	}
	get active() {
		return this.getProperties().active;
	}
	beginTypeahead(e) {
		this.active && (e.code === "Space" || e.code === "Enter" || e.code.startsWith("Arrow") || e.code === "Escape" || (this.isTypingAhead = !0, this.typeaheadRecords = this.items.map((e, t) => [
			t,
			e,
			e.typeaheadText.trim().toLowerCase()
		]), this.lastActiveRecord = this.typeaheadRecords.find((e) => e[P.ITEM].tabIndex === 0) ?? null, this.lastActiveRecord && (this.lastActiveRecord[P.ITEM].tabIndex = -1), this.typeahead(e)));
	}
	typeahead(e) {
		if (e.defaultPrevented) return;
		if (clearTimeout(this.cancelTypeaheadTimeout), e.code === "Enter" || e.code.startsWith("Arrow") || e.code === "Escape") {
			this.endTypeahead(), this.lastActiveRecord && (this.lastActiveRecord[P.ITEM].tabIndex = -1);
			return;
		}
		e.code === "Space" && e.preventDefault(), this.cancelTypeaheadTimeout = setTimeout(this.endTypeahead, this.getProperties().typeaheadBufferTime), this.typaheadBuffer += e.key.toLowerCase();
		let t = this.lastActiveRecord ? this.lastActiveRecord[P.INDEX] : -1, n = this.typeaheadRecords.length, r = (e) => (e[P.INDEX] + n - t) % n, i = this.typeaheadRecords.filter((e) => !e[P.ITEM].disabled && e[P.TEXT].startsWith(this.typaheadBuffer)).sort((e, t) => r(e) - r(t));
		if (i.length === 0) {
			clearTimeout(this.cancelTypeaheadTimeout), this.lastActiveRecord && (this.lastActiveRecord[P.ITEM].tabIndex = -1), this.endTypeahead();
			return;
		}
		let a = this.typaheadBuffer.length === 1, o;
		o = this.lastActiveRecord === i[0] && a ? i[1] ?? i[0] : i[0], this.lastActiveRecord && (this.lastActiveRecord[P.ITEM].tabIndex = -1), this.lastActiveRecord = o, o[P.ITEM].tabIndex = 0, o[P.ITEM].focus();
	}
}, Fn = /* @__PURE__ */ new Set([
	N.ArrowDown,
	N.ArrowUp,
	N.Home,
	N.End
]), In = /* @__PURE__ */ new Set([
	N.ArrowLeft,
	N.ArrowRight,
	...Fn
]);
function Ln(e = document) {
	let t = e.activeElement;
	for (; t && t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
var F = class extends S {
	get openDirection() {
		return this.menuCorner.split("-")[0] === "start" ? "DOWN" : "UP";
	}
	get anchorElement() {
		return this.anchor ? this.getRootNode().querySelector(`#${this.anchor}`) : this.currentAnchorElement;
	}
	set anchorElement(e) {
		this.currentAnchorElement = e, this.requestUpdate("anchorElement");
	}
	constructor() {
		super(), this.anchor = "", this.positioning = "absolute", this.quick = !1, this.hasOverflow = !1, this.open = !1, this.xOffset = 0, this.yOffset = 0, this.noHorizontalFlip = !1, this.noVerticalFlip = !1, this.typeaheadDelay = 200, this.anchorCorner = Mn.END_START, this.menuCorner = Mn.START_START, this.stayOpenOnOutsideClick = !1, this.stayOpenOnFocusout = !1, this.skipRestoreFocus = !1, this.defaultFocus = jn.FIRST_ITEM, this.noNavigationWrap = !1, this.typeaheadActive = !0, this.isSubmenu = !1, this.pointerPath = [], this.isRepositioning = !1, this.openCloseAnimationSignal = mt(), this.listController = new Sn({
			isItem: (e) => e.hasAttribute("md-menu-item"),
			getPossibleItems: () => this.slotItems,
			isRtl: () => getComputedStyle(this).direction === "rtl",
			deactivateItem: (e) => {
				e.selected = !1, e.tabIndex = -1;
			},
			activateItem: (e) => {
				e.selected = !0, e.tabIndex = 0;
			},
			isNavigableKey: (e) => this.isSubmenu ? e === (getComputedStyle(this).direction === "rtl" ? N.ArrowLeft : N.ArrowRight) || Fn.has(e) : In.has(e),
			wrapNavigation: () => !this.noNavigationWrap
		}), this.lastFocusedElement = null, this.typeaheadController = new Pn(() => ({
			getItems: () => this.items,
			typeaheadBufferTime: this.typeaheadDelay,
			active: this.typeaheadActive
		})), this.currentAnchorElement = null, this.internals = this.attachInternals(), this.menuPositionController = new Nn(this, () => ({
			anchorCorner: this.anchorCorner,
			surfaceCorner: this.menuCorner,
			surfaceEl: this.surfaceEl,
			anchorEl: this.anchorElement,
			positioning: this.positioning === "popover" ? "document" : this.positioning,
			isOpen: this.open,
			xOffset: this.xOffset,
			yOffset: this.yOffset,
			disableBlockFlip: this.noVerticalFlip,
			disableInlineFlip: this.noHorizontalFlip,
			onOpen: this.onOpened,
			beforeClose: this.beforeClose,
			onClose: this.onClosed,
			repositionStrategy: this.hasOverflow && this.positioning !== "popover" ? "move" : "resize"
		})), this.onWindowResize = () => {
			this.isRepositioning || this.positioning !== "document" && this.positioning !== "fixed" && this.positioning !== "popover" || (this.isRepositioning = !0, this.reposition(), this.isRepositioning = !1);
		}, this.handleFocusout = async (e) => {
			let t = this.anchorElement;
			if (this.stayOpenOnFocusout || !this.open || this.pointerPath.includes(t)) return;
			if (e.relatedTarget) {
				if (An(e.relatedTarget, this) || this.pointerPath.length !== 0 && An(e.relatedTarget, t)) return;
			} else if (this.pointerPath.includes(this)) return;
			let n = this.skipRestoreFocus;
			this.skipRestoreFocus = !0, this.close(), await this.updateComplete, this.skipRestoreFocus = n;
		}, this.onOpened = async () => {
			this.lastFocusedElement = Ln();
			let e = this.items, t = mn(e);
			t && this.defaultFocus !== jn.NONE && (t.item.tabIndex = -1);
			let n = !this.quick;
			switch (this.quick ? this.dispatchEvent(new Event("opening")) : n = !!await this.animateOpen(), this.defaultFocus) {
				case jn.FIRST_ITEM:
					let t = hn(e);
					t && (t.tabIndex = 0, t.focus(), await t.updateComplete);
					break;
				case jn.LAST_ITEM:
					let n = gn(e);
					n && (n.tabIndex = 0, n.focus(), await n.updateComplete);
					break;
				case jn.LIST_ROOT:
					this.focus();
					break;
				default:
				case jn.NONE:
			}
			n || this.dispatchEvent(new Event("opened"));
		}, this.beforeClose = async () => {
			this.open = !1, this.skipRestoreFocus || this.lastFocusedElement?.focus?.(), this.quick || await this.animateClose();
		}, this.onClosed = () => {
			this.quick && (this.dispatchEvent(new Event("closing")), this.dispatchEvent(new Event("closed")));
		}, this.onWindowPointerdown = (e) => {
			this.pointerPath = e.composedPath();
		}, this.onDocumentClick = (e) => {
			if (!this.open) return;
			let t = e.composedPath();
			this.stayOpenOnOutsideClick || t.includes(this) || t.includes(this.anchorElement) || (this.open = !1);
		}, this.internals.role = "menu", this.addEventListener("keydown", this.handleKeydown), this.addEventListener("keydown", this.captureKeydown, { capture: !0 }), this.addEventListener("focusout", this.handleFocusout);
	}
	get items() {
		return this.listController.items;
	}
	willUpdate(e) {
		e.has("open") && (this.open ? this.removeAttribute("aria-hidden") : this.setAttribute("aria-hidden", "true"));
	}
	update(e) {
		e.has("open") && (this.open ? this.setUpGlobalEventListeners() : this.cleanUpGlobalEventListeners()), e.has("positioning") && this.positioning === "popover" && !this.showPopover && (this.positioning = "fixed"), super.update(e);
	}
	connectedCallback() {
		super.connectedCallback(), this.open && this.setUpGlobalEventListeners();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cleanUpGlobalEventListeners();
	}
	getBoundingClientRect() {
		return this.surfaceEl ? this.surfaceEl.getBoundingClientRect() : super.getBoundingClientRect();
	}
	getClientRects() {
		return this.surfaceEl ? this.surfaceEl.getClientRects() : super.getClientRects();
	}
	render() {
		return this.renderSurface();
	}
	renderSurface() {
		return v`
      <div
        class="menu ${A(this.getSurfaceClasses())}"
        style=${dn(this.menuPositionController.surfaceStyles)}
        popover=${this.positioning === "popover" ? "manual" : x}>
        ${this.renderElevation()}
        <div class="items">
          <div class="item-padding"> ${this.renderMenuItems()} </div>
        </div>
      </div>
    `;
	}
	renderMenuItems() {
		return v`<slot
      @close-menu=${this.onCloseMenu}
      @deactivate-items=${this.onDeactivateItems}
      @request-activation=${this.onRequestActivation}
      @deactivate-typeahead=${this.handleDeactivateTypeahead}
      @activate-typeahead=${this.handleActivateTypeahead}
      @stay-open-on-focusout=${this.handleStayOpenOnFocusout}
      @close-on-focusout=${this.handleCloseOnFocusout}
      @slotchange=${this.listController.onSlotchange}></slot>`;
	}
	renderElevation() {
		return v`<md-elevation part="elevation"></md-elevation>`;
	}
	getSurfaceClasses() {
		return {
			open: this.open,
			fixed: this.positioning === "fixed",
			"has-overflow": this.hasOverflow
		};
	}
	captureKeydown(e) {
		e.target === this && !e.defaultPrevented && On(e.code) && (e.preventDefault(), this.close()), this.typeaheadController.onKeydown(e);
	}
	async animateOpen() {
		let e = this.surfaceEl, t = this.slotEl;
		if (!e || !t) return !0;
		let n = this.openDirection;
		this.dispatchEvent(new Event("opening")), e.classList.toggle("animating", !0);
		let r = this.openCloseAnimationSignal.start(), i = e.offsetHeight, a = n === "UP", o = this.items, s = 250 / o.length, c = e.animate([{ height: "0px" }, { height: `${i}px` }], {
			duration: 500,
			easing: pt.EMPHASIZED
		}), l = t.animate([{ transform: a ? `translateY(-${i}px)` : "" }, { transform: "" }], {
			duration: 500,
			easing: pt.EMPHASIZED
		}), u = e.animate([{ opacity: 0 }, { opacity: 1 }], 50), d = [];
		for (let e = 0; e < o.length; e++) {
			let t = o[a ? o.length - 1 - e : e], n = t.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: 250,
				delay: s * e
			});
			t.classList.toggle("md-menu-hidden", !0), n.addEventListener("finish", () => {
				t.classList.toggle("md-menu-hidden", !1);
			}), d.push([t, n]);
		}
		let f = (e) => {}, p = new Promise((e) => {
			f = e;
		});
		return r.addEventListener("abort", () => {
			c.cancel(), l.cancel(), u.cancel(), d.forEach(([e, t]) => {
				e.classList.toggle("md-menu-hidden", !1), t.cancel();
			}), f(!0);
		}), c.addEventListener("finish", () => {
			e.classList.toggle("animating", !1), this.openCloseAnimationSignal.finish(), f(!1);
		}), await p;
	}
	animateClose() {
		let e, t = new Promise((t) => {
			e = t;
		}), n = this.surfaceEl, r = this.slotEl;
		if (!n || !r) return e(!1), t;
		let i = this.openDirection === "UP";
		this.dispatchEvent(new Event("closing")), n.classList.toggle("animating", !0);
		let a = this.openCloseAnimationSignal.start(), o = n.offsetHeight, s = this.items, c = 50 / s.length, l = n.animate([{ height: `${o}px` }, { height: `${o * .35}px` }], {
			duration: 150,
			easing: pt.EMPHASIZED_ACCELERATE
		}), u = r.animate([{ transform: "" }, { transform: i ? `translateY(-${o * .65}px)` : "" }], {
			duration: 150,
			easing: pt.EMPHASIZED_ACCELERATE
		}), d = n.animate([{ opacity: 1 }, { opacity: 0 }], {
			duration: 50,
			delay: 100
		}), f = [];
		for (let e = 0; e < s.length; e++) {
			let t = s[i ? e : s.length - 1 - e], n = t.animate([{ opacity: 1 }, { opacity: 0 }], {
				duration: 50,
				delay: 50 + c * e
			});
			n.addEventListener("finish", () => {
				t.classList.toggle("md-menu-hidden", !0);
			}), f.push([t, n]);
		}
		return a.addEventListener("abort", () => {
			l.cancel(), u.cancel(), d.cancel(), f.forEach(([e, t]) => {
				t.cancel(), e.classList.toggle("md-menu-hidden", !1);
			}), e(!1);
		}), l.addEventListener("finish", () => {
			n.classList.toggle("animating", !1), f.forEach(([e]) => {
				e.classList.toggle("md-menu-hidden", !1);
			}), this.openCloseAnimationSignal.finish(), this.dispatchEvent(new Event("closed")), e(!0);
		}), t;
	}
	handleKeydown(e) {
		this.pointerPath = [], this.listController.handleKeydown(e);
	}
	setUpGlobalEventListeners() {
		document.addEventListener("click", this.onDocumentClick, { capture: !0 }), window.addEventListener("pointerdown", this.onWindowPointerdown), document.addEventListener("resize", this.onWindowResize, { passive: !0 }), window.addEventListener("resize", this.onWindowResize, { passive: !0 });
	}
	cleanUpGlobalEventListeners() {
		document.removeEventListener("click", this.onDocumentClick, { capture: !0 }), window.removeEventListener("pointerdown", this.onWindowPointerdown), document.removeEventListener("resize", this.onWindowResize), window.removeEventListener("resize", this.onWindowResize);
	}
	onCloseMenu() {
		this.close();
	}
	onDeactivateItems(e) {
		e.stopPropagation(), this.listController.onDeactivateItems();
	}
	onRequestActivation(e) {
		e.stopPropagation(), this.listController.onRequestActivation(e);
	}
	handleDeactivateTypeahead(e) {
		e.stopPropagation(), this.typeaheadActive = !1;
	}
	handleActivateTypeahead(e) {
		e.stopPropagation(), this.typeaheadActive = !0;
	}
	handleStayOpenOnFocusout(e) {
		e.stopPropagation(), this.stayOpenOnFocusout = !0;
	}
	handleCloseOnFocusout(e) {
		e.stopPropagation(), this.stayOpenOnFocusout = !1;
	}
	close() {
		this.open = !1, this.slotItems.forEach((e) => {
			e.close?.();
		});
	}
	show() {
		this.open = !0;
	}
	activateNextItem() {
		return this.listController.activateNextItem() ?? null;
	}
	activatePreviousItem() {
		return this.listController.activatePreviousItem() ?? null;
	}
	reposition() {
		this.open && this.menuPositionController.position();
	}
};
w([O(".menu")], F.prototype, "surfaceEl", void 0), w([O("slot")], F.prototype, "slotEl", void 0), w([E()], F.prototype, "anchor", void 0), w([E()], F.prototype, "positioning", void 0), w([E({ type: Boolean })], F.prototype, "quick", void 0), w([E({
	type: Boolean,
	attribute: "has-overflow"
})], F.prototype, "hasOverflow", void 0), w([E({
	type: Boolean,
	reflect: !0
})], F.prototype, "open", void 0), w([E({
	type: Number,
	attribute: "x-offset"
})], F.prototype, "xOffset", void 0), w([E({
	type: Number,
	attribute: "y-offset"
})], F.prototype, "yOffset", void 0), w([E({
	type: Boolean,
	attribute: "no-horizontal-flip"
})], F.prototype, "noHorizontalFlip", void 0), w([E({
	type: Boolean,
	attribute: "no-vertical-flip"
})], F.prototype, "noVerticalFlip", void 0), w([E({
	type: Number,
	attribute: "typeahead-delay"
})], F.prototype, "typeaheadDelay", void 0), w([E({ attribute: "anchor-corner" })], F.prototype, "anchorCorner", void 0), w([E({ attribute: "menu-corner" })], F.prototype, "menuCorner", void 0), w([E({
	type: Boolean,
	attribute: "stay-open-on-outside-click"
})], F.prototype, "stayOpenOnOutsideClick", void 0), w([E({
	type: Boolean,
	attribute: "stay-open-on-focusout"
})], F.prototype, "stayOpenOnFocusout", void 0), w([E({
	type: Boolean,
	attribute: "skip-restore-focus"
})], F.prototype, "skipRestoreFocus", void 0), w([E({ attribute: "default-focus" })], F.prototype, "defaultFocus", void 0), w([E({
	type: Boolean,
	attribute: "no-navigation-wrap"
})], F.prototype, "noNavigationWrap", void 0), w([k({ flatten: !0 })], F.prototype, "slotItems", void 0), w([D()], F.prototype, "typeaheadActive", void 0);
// node_modules/@material/web/menu/internal/menu-styles.cssresult.js
var Rn = d`:host{--md-elevation-level: var(--md-menu-container-elevation, 2);--md-elevation-shadow-color: var(--md-menu-container-shadow-color, var(--md-sys-color-shadow, #000));min-width:112px;color:unset;display:contents}md-focus-ring{--md-focus-ring-shape: var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px))}.menu{border-radius:var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px));display:none;inset:auto;border:none;padding:0px;overflow:visible;background-color:rgba(0,0,0,0);color:inherit;opacity:0;z-index:20;position:absolute;user-select:none;max-height:inherit;height:inherit;min-width:inherit;max-width:inherit;scrollbar-width:inherit}.menu::backdrop{display:none}.fixed{position:fixed}.items{display:block;list-style-type:none;margin:0;outline:none;box-sizing:border-box;background-color:var(--md-menu-container-color, var(--md-sys-color-surface-container, #f3edf7));height:inherit;max-height:inherit;overflow:auto;min-width:inherit;max-width:inherit;border-radius:inherit;scrollbar-width:inherit}.item-padding{padding-block:var(--md-menu-top-space, 8px) var(--md-menu-bottom-space, 8px)}.has-overflow:not([popover]) .items{overflow:visible}.has-overflow.animating .items,.animating .items{overflow:hidden}.has-overflow.animating .items{pointer-events:none}.animating ::slotted(.md-menu-hidden){opacity:0}slot{display:block;height:inherit;max-height:inherit}::slotted(:is(md-divider,[role=separator])){margin:8px 0}@media(forced-colors: active){.menu{border-style:solid;border-color:CanvasText;border-width:1px}}
`;
Rn.styleSheet;
// node_modules/@material/web/menu/menu.js
var zn = class extends F {};
zn.styles = [Rn], zn = w([T("md-menu")], zn);
// node_modules/@material/web/labs/item/internal/item.js
var Bn = class extends S {
	constructor() {
		super(...arguments), this.multiline = !1;
	}
	render() {
		return v`
      <slot name="container"></slot>
      <slot class="non-text" name="start"></slot>
      <div class="text">
        <slot name="overline" @slotchange=${this.handleTextSlotChange}></slot>
        <slot
          class="default-slot"
          @slotchange=${this.handleTextSlotChange}></slot>
        <slot name="headline" @slotchange=${this.handleTextSlotChange}></slot>
        <slot
          name="supporting-text"
          @slotchange=${this.handleTextSlotChange}></slot>
      </div>
      <slot class="non-text" name="trailing-supporting-text"></slot>
      <slot class="non-text" name="end"></slot>
    `;
	}
	handleTextSlotChange() {
		let e = !1, t = 0;
		for (let n of this.textSlots) if (Vn(n) && (t += 1), t > 1) {
			e = !0;
			break;
		}
		this.multiline = e;
	}
};
w([E({
	type: Boolean,
	reflect: !0
})], Bn.prototype, "multiline", void 0), w([rt(".text slot")], Bn.prototype, "textSlots", void 0);
function Vn(e) {
	for (let t of e.assignedNodes({ flatten: !0 })) {
		let e = t.nodeType === Node.ELEMENT_NODE, n = t.nodeType === Node.TEXT_NODE && t.textContent?.match(/\S/);
		if (e || n) return !0;
	}
	return !1;
}
// node_modules/@material/web/labs/item/internal/item-styles.cssresult.js
var Hn = d`:host{color:var(--md-sys-color-on-surface, #1d1b20);font-family:var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-large-size, 1rem);font-weight:var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-large-line-height, 1.5rem);align-items:center;box-sizing:border-box;display:flex;gap:16px;min-height:56px;overflow:hidden;padding:12px 16px;position:relative;text-overflow:ellipsis}:host([multiline]){min-height:72px}[name=overline]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-medium-size, 0.875rem);font-weight:var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-medium-line-height, 1.25rem)}[name=trailing-supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=container]::slotted(*){inset:0;position:absolute}.default-slot{display:inline}.default-slot,.text ::slotted(*){overflow:hidden;text-overflow:ellipsis}.text{display:flex;flex:1;flex-direction:column;overflow:hidden}
`;
Hn.styleSheet;
// node_modules/@material/web/labs/item/item.js
var Un = class extends Bn {};
Un.styles = [Hn], Un = w([T("md-item")], Un);
// node_modules/@material/web/menu/internal/controllers/menuItemController.js
var Wn = class {
	constructor(e, t) {
		this.host = e, this.internalTypeaheadText = null, this.onClick = () => {
			this.host.keepOpen || this.host.dispatchEvent(wn(this.host, { kind: En.CLICK_SELECTION }));
		}, this.onKeydown = (e) => {
			if (this.host.href && e.code === "Enter") {
				let e = this.getInteractiveElement();
				e instanceof HTMLAnchorElement && e.click();
			}
			if (e.defaultPrevented) return;
			let t = e.code;
			this.host.keepOpen && t !== "Escape" || On(t) && (e.preventDefault(), this.host.dispatchEvent(wn(this.host, {
				kind: En.KEYDOWN,
				key: t
			})));
		}, this.getHeadlineElements = t.getHeadlineElements, this.getSupportingTextElements = t.getSupportingTextElements, this.getDefaultElements = t.getDefaultElements, this.getInteractiveElement = t.getInteractiveElement, this.host.addController(this);
	}
	get typeaheadText() {
		if (this.internalTypeaheadText !== null) return this.internalTypeaheadText;
		let e = this.getHeadlineElements(), t = [];
		return e.forEach((e) => {
			e.textContent && e.textContent.trim() && t.push(e.textContent.trim());
		}), t.length === 0 && this.getDefaultElements().forEach((e) => {
			e.textContent && e.textContent.trim() && t.push(e.textContent.trim());
		}), t.length === 0 && this.getSupportingTextElements().forEach((e) => {
			e.textContent && e.textContent.trim() && t.push(e.textContent.trim());
		}), t.join(" ");
	}
	get tagName() {
		switch (this.host.type) {
			case "link": return "a";
			case "button": return "button";
			default:
			case "menuitem":
			case "option": return "li";
		}
	}
	get role() {
		return this.host.type === "option" ? "option" : "menuitem";
	}
	hostConnected() {
		this.host.toggleAttribute("md-menu-item", !0);
	}
	hostUpdate() {
		this.host.href && (this.host.type = "link");
	}
	setTypeaheadText(e) {
		this.internalTypeaheadText = e;
	}
}, Gn = zt(S), I = class extends Gn {
	constructor() {
		super(...arguments), this.disabled = !1, this.type = "menuitem", this.href = "", this.target = "", this.keepOpen = !1, this.selected = !1, this.menuItemController = new Wn(this, {
			getHeadlineElements: () => this.headlineElements,
			getSupportingTextElements: () => this.supportingTextElements,
			getDefaultElements: () => this.defaultElements,
			getInteractiveElement: () => this.listItemRoot
		});
	}
	get typeaheadText() {
		return this.menuItemController.typeaheadText;
	}
	set typeaheadText(e) {
		this.menuItemController.setTypeaheadText(e);
	}
	render() {
		return this.renderListItem(v`
      <md-item>
        <div slot="container">
          ${this.renderRipple()} ${this.renderFocusRing()}
        </div>
        <slot name="start" slot="start"></slot>
        <slot name="end" slot="end"></slot>
        ${this.renderBody()}
      </md-item>
    `);
	}
	renderListItem(e) {
		let t = this.type === "link", n;
		switch (this.menuItemController.tagName) {
			case "a":
				n = jt`a`;
				break;
			case "button":
				n = jt`button`;
				break;
			default:
			case "li": n = jt`li`;
		}
		let r = t && this.target ? this.target : x;
		return Nt`
      <${n}
        id="item"
        tabindex=${this.disabled && !t ? -1 : 0}
        role=${this.menuItemController.role}
        aria-label=${this.ariaLabel || x}
        aria-selected=${this.ariaSelected || x}
        aria-checked=${this.ariaChecked || x}
        aria-expanded=${this.ariaExpanded || x}
        aria-haspopup=${this.ariaHasPopup || x}
        class="list-item ${A(this.getRenderClasses())}"
        href=${this.href || x}
        target=${r}
        @click=${this.menuItemController.onClick}
        @keydown=${this.menuItemController.onKeydown}
      >${e}</${n}>
    `;
	}
	renderRipple() {
		return v` <md-ripple
      part="ripple"
      for="item"
      ?disabled=${this.disabled}></md-ripple>`;
	}
	renderFocusRing() {
		return v` <md-focus-ring
      part="focus-ring"
      for="item"
      inward></md-focus-ring>`;
	}
	getRenderClasses() {
		return {
			disabled: this.disabled,
			selected: this.selected
		};
	}
	renderBody() {
		return v`
      <slot></slot>
      <slot name="overline" slot="overline"></slot>
      <slot name="headline" slot="headline"></slot>
      <slot name="supporting-text" slot="supporting-text"></slot>
      <slot
        name="trailing-supporting-text"
        slot="trailing-supporting-text"></slot>
    `;
	}
	focus() {
		this.listItemRoot?.focus();
	}
};
I.shadowRootOptions = {
	...S.shadowRootOptions,
	delegatesFocus: !0
}, w([E({
	type: Boolean,
	reflect: !0
})], I.prototype, "disabled", void 0), w([E()], I.prototype, "type", void 0), w([E()], I.prototype, "href", void 0), w([E()], I.prototype, "target", void 0), w([E({
	type: Boolean,
	attribute: "keep-open"
})], I.prototype, "keepOpen", void 0), w([E({ type: Boolean })], I.prototype, "selected", void 0), w([O(".list-item")], I.prototype, "listItemRoot", void 0), w([k({ slot: "headline" })], I.prototype, "headlineElements", void 0), w([k({ slot: "supporting-text" })], I.prototype, "supportingTextElements", void 0), w([it({ slot: "" })], I.prototype, "defaultElements", void 0), w([E({ attribute: "typeahead-text" })], I.prototype, "typeaheadText", null);
// node_modules/@material/web/menu/internal/menuitem/menu-item-styles.cssresult.js
var Kn = d`:host{display:flex;gap:16px;--md-ripple-hover-color: var(--md-menu-item-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-menu-item-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-menu-item-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-opacity: var(--md-menu-item-pressed-state-layer-opacity, 0.12)}:host([disabled]){opacity:var(--md-menu-item-disabled-opacity, 0.3);pointer-events:none}md-focus-ring{z-index:1;--md-focus-ring-shape: 8px}a,button,li{background:none;border:none;padding:0;margin:0;text-align:unset;text-decoration:none}.list-item{border-radius:inherit;display:flex;flex:1;gap:inherit;max-width:inherit;min-width:inherit;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0)}.list-item:not(.disabled){cursor:pointer}[slot=container]{pointer-events:none}md-ripple{border-radius:inherit}md-item{border-radius:inherit;flex:1;color:var(--md-menu-item-label-text-color, var(--md-sys-color-on-surface, #1d1b20));font-family:var(--md-menu-item-label-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-label-text-size, var(--md-sys-typescale-body-large-size, 1rem));line-height:var(--md-menu-item-label-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));font-weight:var(--md-menu-item-label-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));min-height:var(--md-menu-item-one-line-container-height, 56px);padding-top:var(--md-menu-item-top-space, 12px);padding-bottom:var(--md-menu-item-bottom-space, 12px);padding-inline-start:var(--md-menu-item-leading-space, 16px);padding-inline-end:var(--md-menu-item-trailing-space, 16px);gap:inherit}md-item[multiline]{min-height:var(--md-menu-item-two-line-container-height, 72px)}[slot=supporting-text]{color:var(--md-menu-item-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-supporting-text-font, var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-supporting-text-size, var(--md-sys-typescale-body-medium-size, 0.875rem));line-height:var(--md-menu-item-supporting-text-line-height, var(--md-sys-typescale-body-medium-line-height, 1.25rem));font-weight:var(--md-menu-item-supporting-text-weight, var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400)))}[slot=trailing-supporting-text]{color:var(--md-menu-item-trailing-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-trailing-supporting-text-font, var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-trailing-supporting-text-size, var(--md-sys-typescale-label-small-size, 0.6875rem));line-height:var(--md-menu-item-trailing-supporting-text-line-height, var(--md-sys-typescale-label-small-line-height, 1rem));font-weight:var(--md-menu-item-trailing-supporting-text-weight, var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500)))}:is([slot=start],[slot=end])::slotted(*){fill:currentColor}[slot=start]{color:var(--md-menu-item-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}[slot=end]{color:var(--md-menu-item-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}.list-item{background-color:var(--md-menu-item-container-color, transparent)}.list-item.selected{background-color:var(--md-menu-item-selected-container-color, var(--md-sys-color-secondary-container, #e8def8))}.selected:not(.disabled) ::slotted(*){color:var(--md-menu-item-selected-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b))}@media(forced-colors: active){:host([disabled]),:host([disabled]) slot{color:GrayText;opacity:1}.list-item{position:relative}.list-item.selected::before{content:"";position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;pointer-events:none;border:3px double CanvasText}}
`;
Kn.styleSheet;
// node_modules/@material/web/menu/menu-item.js
var qn = class extends I {};
qn.styles = [Kn], qn = w([T("md-menu-item")], qn);
// node_modules/@material/web/divider/internal/divider.js
var Jn = class extends S {
	constructor() {
		super(...arguments), this.inset = !1, this.insetStart = !1, this.insetEnd = !1;
	}
};
w([E({
	type: Boolean,
	reflect: !0
})], Jn.prototype, "inset", void 0), w([E({
	type: Boolean,
	reflect: !0,
	attribute: "inset-start"
})], Jn.prototype, "insetStart", void 0), w([E({
	type: Boolean,
	reflect: !0,
	attribute: "inset-end"
})], Jn.prototype, "insetEnd", void 0);
// node_modules/@material/web/divider/internal/divider-styles.cssresult.js
var Yn = d`:host{box-sizing:border-box;color:var(--md-divider-color, var(--md-sys-color-outline-variant, #cac4d0));display:flex;height:var(--md-divider-thickness, 1px);width:100%}:host([inset]),:host([inset-start]){padding-inline-start:16px}:host([inset]),:host([inset-end]){padding-inline-end:16px}:host::before{background:currentColor;content:"";height:100%;width:100%}@media(forced-colors: active){:host::before{background:CanvasText}}
`;
Yn.styleSheet;
// node_modules/@material/web/divider/divider.js
var Xn = class extends Jn {};
Xn.styles = [Yn], Xn = w([T("md-divider")], Xn);
// node_modules/@material/web/internal/events/redispatch-event.js
function Zn(e, t) {
	t.bubbles && (!e.shadowRoot || t.composed) && t.stopPropagation();
	let n = Reflect.construct(t.constructor, [t.type, t]), r = e.dispatchEvent(n);
	return r || t.preventDefault(), r;
}
// node_modules/@material/web/dialog/internal/animations.js
var Qn = {
	dialog: [[[{ transform: "translateY(-50px)" }, { transform: "translateY(0)" }], {
		duration: 500,
		easing: pt.EMPHASIZED
	}]],
	scrim: [[[{ opacity: 0 }, { opacity: .32 }], {
		duration: 500,
		easing: "linear"
	}]],
	container: [[[{ opacity: 0 }, { opacity: 1 }], {
		duration: 50,
		easing: "linear",
		pseudoElement: "::before"
	}], [[{ height: "35%" }, { height: "100%" }], {
		duration: 500,
		easing: pt.EMPHASIZED,
		pseudoElement: "::before"
	}]],
	headline: [[[
		{ opacity: 0 },
		{
			opacity: 0,
			offset: .2
		},
		{ opacity: 1 }
	], {
		duration: 250,
		easing: "linear",
		fill: "forwards"
	}]],
	content: [[[
		{ opacity: 0 },
		{
			opacity: 0,
			offset: .2
		},
		{ opacity: 1 }
	], {
		duration: 250,
		easing: "linear",
		fill: "forwards"
	}]],
	actions: [[[
		{ opacity: 0 },
		{
			opacity: 0,
			offset: .5
		},
		{ opacity: 1 }
	], {
		duration: 300,
		easing: "linear",
		fill: "forwards"
	}]]
}, $n = {
	dialog: [[[{ transform: "translateY(0)" }, { transform: "translateY(-50px)" }], {
		duration: 150,
		easing: pt.EMPHASIZED_ACCELERATE
	}]],
	scrim: [[[{ opacity: .32 }, { opacity: 0 }], {
		duration: 150,
		easing: "linear"
	}]],
	container: [[[{ height: "100%" }, { height: "35%" }], {
		duration: 150,
		easing: pt.EMPHASIZED_ACCELERATE,
		pseudoElement: "::before"
	}], [[{ opacity: "1" }, { opacity: "0" }], {
		delay: 100,
		duration: 50,
		easing: "linear",
		pseudoElement: "::before"
	}]],
	headline: [[[{ opacity: 1 }, { opacity: 0 }], {
		duration: 100,
		easing: "linear",
		fill: "forwards"
	}]],
	content: [[[{ opacity: 1 }, { opacity: 0 }], {
		duration: 100,
		easing: "linear",
		fill: "forwards"
	}]],
	actions: [[[{ opacity: 1 }, { opacity: 0 }], {
		duration: 100,
		easing: "linear",
		fill: "forwards"
	}]]
}, er = zt(S), L = class extends er {
	get open() {
		return this.isOpen;
	}
	set open(e) {
		e !== this.isOpen && (this.isOpen = e, e ? (this.setAttribute("open", ""), this.show()) : (this.removeAttribute("open"), this.close()));
	}
	constructor() {
		super(), this.quick = !1, this.returnValue = "", this.noFocusTrap = !1, this.getOpenAnimation = () => Qn, this.getCloseAnimation = () => $n, this.isOpen = !1, this.isOpening = !1, this.isConnectedPromise = this.getIsConnectedPromise(), this.isAtScrollTop = !1, this.isAtScrollBottom = !1, this.nextClickIsFromContent = !1, this.hasHeadline = !1, this.hasActions = !1, this.hasIcon = !1, this.escapePressedWithoutCancel = !1, this.treewalker = document.createTreeWalker(this, NodeFilter.SHOW_ELEMENT), this.addEventListener("submit", this.handleSubmit);
	}
	async show() {
		this.isOpening = !0, await this.isConnectedPromise, await this.updateComplete;
		let e = this.dialog;
		e.open || !this.isOpening ? this.isOpening = !1 : this.dispatchEvent(new Event("open", { cancelable: !0 })) ? (e.showModal(), this.open = !0, this.scroller && (this.scroller.scrollTop = 0), this.querySelector("[autofocus]")?.focus(), await this.animateDialog(this.getOpenAnimation()), this.dispatchEvent(new Event("opened")), this.isOpening = !1) : (this.open = !1, this.isOpening = !1);
	}
	async close(e = this.returnValue) {
		if (this.isOpening = !1, !this.isConnected) {
			this.open = !1;
			return;
		}
		await this.updateComplete;
		let t = this.dialog;
		if (!t.open || this.isOpening) {
			this.open = !1;
			return;
		}
		let n = this.returnValue;
		this.returnValue = e, this.dispatchEvent(new Event("close", { cancelable: !0 })) ? (await this.animateDialog(this.getCloseAnimation()), t.close(e), this.open = !1, this.dispatchEvent(new Event("closed"))) : this.returnValue = n;
	}
	connectedCallback() {
		super.connectedCallback(), this.isConnectedPromiseResolve();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.isConnectedPromise = this.getIsConnectedPromise();
	}
	render() {
		let e = this.open && !(this.isAtScrollTop && this.isAtScrollBottom), t = {
			"has-headline": this.hasHeadline,
			"has-actions": this.hasActions,
			"has-icon": this.hasIcon,
			scrollable: e,
			"show-top-divider": e && !this.isAtScrollTop,
			"show-bottom-divider": e && !this.isAtScrollBottom
		}, n = this.open && !this.noFocusTrap, r = v`
      <div
        class="focus-trap"
        tabindex="0"
        aria-hidden="true"
        @focus=${this.handleFocusTrapFocus}></div>
    `, { ariaLabel: i } = this;
		return v`
      <div class="scrim"></div>
      <dialog
        class=${A(t)}
        aria-label=${i || x}
        aria-labelledby=${this.hasHeadline ? "headline" : x}
        role=${this.type === "alert" ? "alertdialog" : x}
        @cancel=${this.handleCancel}
        @click=${this.handleDialogClick}
        @close=${this.handleClose}
        @keydown=${this.handleKeydown}
        .returnValue=${this.returnValue || x}>
        ${n ? r : x}
        <div class="container" @click=${this.handleContentClick}>
          <div class="headline">
            <div class="icon" aria-hidden="true">
              <slot name="icon" @slotchange=${this.handleIconChange}></slot>
            </div>
            <h2 id="headline" aria-hidden=${!this.hasHeadline || x}>
              <slot
                name="headline"
                @slotchange=${this.handleHeadlineChange}></slot>
            </h2>
            <md-divider></md-divider>
          </div>
          <div class="scroller">
            <div class="content">
              <div class="top anchor"></div>
              <slot name="content"></slot>
              <div class="bottom anchor"></div>
            </div>
          </div>
          <div class="actions">
            <md-divider></md-divider>
            <slot name="actions" @slotchange=${this.handleActionsChange}></slot>
          </div>
        </div>
        ${n ? r : x}
      </dialog>
    `;
	}
	firstUpdated() {
		this.intersectionObserver = new IntersectionObserver((e) => {
			for (let t of e) this.handleAnchorIntersection(t);
		}, { root: this.scroller }), this.intersectionObserver.observe(this.topAnchor), this.intersectionObserver.observe(this.bottomAnchor);
	}
	handleDialogClick() {
		this.nextClickIsFromContent ? this.nextClickIsFromContent = !1 : this.dispatchEvent(new Event("cancel", { cancelable: !0 })) && this.close();
	}
	handleContentClick() {
		this.nextClickIsFromContent = !0;
	}
	handleSubmit(e) {
		let t = e.target, { submitter: n } = e;
		t.getAttribute("method") === "dialog" && n && this.close(n.getAttribute("value") ?? this.returnValue);
	}
	handleCancel(e) {
		if (e.target !== this.dialog) return;
		this.escapePressedWithoutCancel = !1;
		let t = !Zn(this, e);
		e.preventDefault(), t || this.close();
	}
	handleClose() {
		this.escapePressedWithoutCancel && (this.escapePressedWithoutCancel = !1, this.dialog?.dispatchEvent(new Event("cancel", { cancelable: !0 })));
	}
	handleKeydown(e) {
		e.key === "Escape" && (this.escapePressedWithoutCancel = !0, setTimeout(() => {
			this.escapePressedWithoutCancel = !1;
		}));
	}
	async animateDialog(e) {
		if (this.cancelAnimations?.abort(), this.cancelAnimations = new AbortController(), this.quick) return;
		let { dialog: t, scrim: n, container: r, headline: i, content: a, actions: o } = this;
		if (!t || !n || !r || !i || !a || !o) return;
		let { container: s, dialog: c, scrim: l, headline: u, content: d, actions: f } = e, p = [
			[t, c ?? []],
			[n, l ?? []],
			[r, s ?? []],
			[i, u ?? []],
			[a, d ?? []],
			[o, f ?? []]
		], m = [];
		for (let [e, t] of p) for (let n of t) {
			let t = e.animate(...n);
			this.cancelAnimations.signal.addEventListener("abort", () => {
				t.cancel();
			}), m.push(t);
		}
		await Promise.all(m.map((e) => e.finished.catch(() => {})));
	}
	handleHeadlineChange(e) {
		let t = e.target;
		this.hasHeadline = t.assignedElements().length > 0;
	}
	handleActionsChange(e) {
		let t = e.target;
		this.hasActions = t.assignedElements().length > 0;
	}
	handleIconChange(e) {
		let t = e.target;
		this.hasIcon = t.assignedElements().length > 0;
	}
	handleAnchorIntersection(e) {
		let { target: t, isIntersecting: n } = e;
		t === this.topAnchor && (this.isAtScrollTop = n), t === this.bottomAnchor && (this.isAtScrollBottom = n);
	}
	getIsConnectedPromise() {
		return new Promise((e) => {
			this.isConnectedPromiseResolve = e;
		});
	}
	handleFocusTrapFocus(e) {
		let [t, n] = this.getFirstAndLastFocusableChildren();
		if (!t || !n) {
			this.dialog?.focus();
			return;
		}
		let r = e.target === this.firstFocusTrap, i = !r, a = e.relatedTarget === t, o = e.relatedTarget === n, s = !a && !o;
		i && o || r && s ? t.focus() : (r && a || i && s) && n.focus();
	}
	getFirstAndLastFocusableChildren() {
		if (!this.treewalker) return [null, null];
		let e = null, t = null;
		for (this.treewalker.currentNode = this.treewalker.root; this.treewalker.nextNode();) {
			let n = this.treewalker.currentNode;
			tr(n) && (e ||= n, t = n);
		}
		return [e, t];
	}
};
w([E({ type: Boolean })], L.prototype, "open", null), w([E({ type: Boolean })], L.prototype, "quick", void 0), w([E({ attribute: !1 })], L.prototype, "returnValue", void 0), w([E()], L.prototype, "type", void 0), w([E({
	type: Boolean,
	attribute: "no-focus-trap"
})], L.prototype, "noFocusTrap", void 0), w([O("dialog")], L.prototype, "dialog", void 0), w([O(".scrim")], L.prototype, "scrim", void 0), w([O(".container")], L.prototype, "container", void 0), w([O(".headline")], L.prototype, "headline", void 0), w([O(".content")], L.prototype, "content", void 0), w([O(".actions")], L.prototype, "actions", void 0), w([D()], L.prototype, "isAtScrollTop", void 0), w([D()], L.prototype, "isAtScrollBottom", void 0), w([O(".scroller")], L.prototype, "scroller", void 0), w([O(".top.anchor")], L.prototype, "topAnchor", void 0), w([O(".bottom.anchor")], L.prototype, "bottomAnchor", void 0), w([O(".focus-trap")], L.prototype, "firstFocusTrap", void 0), w([D()], L.prototype, "hasHeadline", void 0), w([D()], L.prototype, "hasActions", void 0), w([D()], L.prototype, "hasIcon", void 0);
function tr(e) {
	let t = ":not(:disabled,[disabled])";
	return e.matches(":is(button,input,select,textarea,object,:is(a,area)[href],[tabindex],[contenteditable=true])" + t + ":not([tabindex^=\"-\"])") ? !0 : !e.localName.includes("-") || !e.matches(t) ? !1 : e.shadowRoot?.delegatesFocus ?? !1;
}
// node_modules/@material/web/dialog/internal/dialog-styles.cssresult.js
var nr = d`:host{border-start-start-radius:var(--md-dialog-container-shape-start-start, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-start-end-radius:var(--md-dialog-container-shape-start-end, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-end-end-radius:var(--md-dialog-container-shape-end-end, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-end-start-radius:var(--md-dialog-container-shape-end-start, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));display:contents;margin:auto;max-height:min(560px,100% - 48px);max-width:min(560px,100% - 48px);min-height:140px;min-width:280px;position:fixed;height:fit-content;width:fit-content}dialog{background:rgba(0,0,0,0);border:none;border-radius:inherit;flex-direction:column;height:inherit;margin:inherit;max-height:inherit;max-width:inherit;min-height:inherit;min-width:inherit;outline:none;overflow:visible;padding:0;width:inherit}dialog[open]{display:flex}::backdrop{background:none}.scrim{background:var(--md-sys-color-scrim, #000);display:none;inset:0;opacity:32%;pointer-events:none;position:fixed;z-index:1}:host([open]) .scrim{display:flex}h2{all:unset;align-self:stretch}.headline{align-items:center;color:var(--md-dialog-headline-color, var(--md-sys-color-on-surface, #1d1b20));display:flex;flex-direction:column;font-family:var(--md-dialog-headline-font, var(--md-sys-typescale-headline-small-font, var(--md-ref-typeface-brand, Roboto)));font-size:var(--md-dialog-headline-size, var(--md-sys-typescale-headline-small-size, 1.5rem));line-height:var(--md-dialog-headline-line-height, var(--md-sys-typescale-headline-small-line-height, 2rem));font-weight:var(--md-dialog-headline-weight, var(--md-sys-typescale-headline-small-weight, var(--md-ref-typeface-weight-regular, 400)));position:relative}slot[name=headline]::slotted(*){align-items:center;align-self:stretch;box-sizing:border-box;display:flex;gap:8px;padding:24px 24px 0}.icon{display:flex}slot[name=icon]::slotted(*){color:var(--md-dialog-icon-color, var(--md-sys-color-secondary, #625b71));fill:currentColor;font-size:var(--md-dialog-icon-size, 24px);margin-top:24px;height:var(--md-dialog-icon-size, 24px);width:var(--md-dialog-icon-size, 24px)}.has-icon slot[name=headline]::slotted(*){justify-content:center;padding-top:16px}.scrollable slot[name=headline]::slotted(*){padding-bottom:16px}.scrollable.has-headline slot[name=content]::slotted(*){padding-top:8px}.container{border-radius:inherit;display:flex;flex-direction:column;flex-grow:1;overflow:hidden;position:relative;transform-origin:top}.container::before{background:var(--md-dialog-container-color, var(--md-sys-color-surface-container-high, #ece6f0));border-radius:inherit;content:"";inset:0;position:absolute}.scroller{display:flex;flex:1;flex-direction:column;overflow:hidden;z-index:1}.scrollable .scroller{overflow-y:scroll}.content{color:var(--md-dialog-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-dialog-supporting-text-font, var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-dialog-supporting-text-size, var(--md-sys-typescale-body-medium-size, 0.875rem));line-height:var(--md-dialog-supporting-text-line-height, var(--md-sys-typescale-body-medium-line-height, 1.25rem));flex:1;font-weight:var(--md-dialog-supporting-text-weight, var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400)));height:min-content;position:relative}slot[name=content]::slotted(*){box-sizing:border-box;padding:24px}.anchor{position:absolute}.top.anchor{top:0}.bottom.anchor{bottom:0}.actions{position:relative}slot[name=actions]::slotted(*){box-sizing:border-box;display:flex;gap:8px;justify-content:flex-end;padding:16px 24px 24px}.has-actions slot[name=content]::slotted(*){padding-bottom:8px}md-divider{display:none;position:absolute}.has-headline.show-top-divider .headline md-divider,.has-actions.show-bottom-divider .actions md-divider{display:flex}.headline md-divider{bottom:0}.actions md-divider{top:0}@media(forced-colors: active){dialog{outline:2px solid WindowText}}
`;
nr.styleSheet;
// node_modules/@material/web/dialog/dialog.js
var rr = class extends L {};
rr.styles = [nr], rr = w([T("md-dialog")], rr);
// node_modules/@material/web/button/internal/shared-styles.cssresult.js
var ir = d`:host{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end);box-sizing:border-box;cursor:pointer;display:inline-flex;gap:8px;min-height:var(--_container-height);outline:none;padding-block:calc((var(--_container-height) - max(var(--_label-text-line-height),var(--_icon-size)))/2);padding-inline-start:var(--_leading-space);padding-inline-end:var(--_trailing-space);place-content:center;place-items:center;position:relative;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);text-overflow:ellipsis;text-wrap:nowrap;user-select:none;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:top;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){cursor:default;pointer-events:none}.button{border-radius:inherit;cursor:inherit;display:inline-flex;align-items:center;justify-content:center;border:none;outline:none;-webkit-appearance:none;vertical-align:middle;background:rgba(0,0,0,0);text-decoration:none;min-width:calc(64px - var(--_leading-space) - var(--_trailing-space));width:100%;z-index:0;height:100%;font:inherit;color:var(--_label-text-color);padding:0;gap:inherit;text-transform:inherit}.button::-moz-focus-inner{padding:0;border:0}:host(:hover) .button{color:var(--_hover-label-text-color)}:host(:focus-within) .button{color:var(--_focus-label-text-color)}:host(:active) .button{color:var(--_pressed-label-text-color)}.background{background:var(--_container-color);border-radius:inherit;inset:0;position:absolute}.label{overflow:hidden}:is(.button,.label,.label slot),.label ::slotted(*){text-overflow:inherit}:host(:is([disabled],[soft-disabled])) .label{color:var(--_disabled-label-text-color);opacity:var(--_disabled-label-text-opacity)}:host(:is([disabled],[soft-disabled])) .background{background:var(--_disabled-container-color);opacity:var(--_disabled-container-opacity)}@media(forced-colors: active){.background{border:1px solid CanvasText}:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1;--_disabled-container-opacity: 1;--_disabled-label-text-color: GrayText;--_disabled-label-text-opacity: 1}}:host([has-icon]:not([trailing-icon])){padding-inline-start:var(--_with-leading-icon-leading-space);padding-inline-end:var(--_with-leading-icon-trailing-space)}:host([has-icon][trailing-icon]){padding-inline-start:var(--_with-trailing-icon-leading-space);padding-inline-end:var(--_with-trailing-icon-trailing-space)}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;flex-shrink:0;color:var(--_icon-color);font-size:var(--_icon-size);inline-size:var(--_icon-size);block-size:var(--_icon-size)}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus-within) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host(:is([disabled],[soft-disabled])) ::slotted([slot=icon]){color:var(--_disabled-icon-color);opacity:var(--_disabled-icon-opacity)}.touch{position:absolute;top:50%;height:max(48px,100%);left:0;right:0;transform:translateY(-50%)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) 0}:host([touch-target=none]) .touch{display:none}
`;
ir.styleSheet;
// node_modules/@material/web/internal/events/form-label-activation.js
function ar(e) {
	let t = new MouseEvent("click", { bubbles: !0 });
	return e.dispatchEvent(t), t;
}
function or(e) {
	return e.currentTarget !== e.target || e.composedPath()[0] !== e.target || e.target.disabled ? !1 : !sr(e);
}
function sr(e) {
	let t = cr;
	return t && (e.preventDefault(), e.stopImmediatePropagation()), lr(), t;
}
var cr = !1;
async function lr() {
	cr = !0, await null, cr = !1;
}
// node_modules/@material/web/button/internal/button.js
var ur = zt($t(Qt(Yt(S)))), R = class extends ur {
	constructor() {
		super(), this.softDisabled = !1, this.href = "", this.download = "", this.target = "", this.trailingIcon = !1, this.hasIcon = !1, this.addEventListener("click", this.handleClick.bind(this));
	}
	focus() {
		this.buttonElement?.focus();
	}
	blur() {
		this.buttonElement?.blur();
	}
	render() {
		let e = this.disabled || this.softDisabled, t = this.href ? this.renderLink() : this.renderButton(), n = this.href ? "link" : "button";
		return v`
      ${this.renderElevationOrOutline?.()}
      <div class="background"></div>
      <md-focus-ring part="focus-ring" for=${n}></md-focus-ring>
      <md-ripple
        part="ripple"
        for=${n}
        ?disabled="${e}"></md-ripple>
      ${t}
    `;
	}
	renderButton() {
		let { ariaLabel: e, ariaHasPopup: t, ariaExpanded: n } = this;
		return v`<button
      id="button"
      class="button"
      ?disabled=${this.disabled}
      aria-disabled=${this.softDisabled || x}
      aria-label="${e || x}"
      aria-haspopup="${t || x}"
      aria-expanded="${n || x}">
      ${this.renderContent()}
    </button>`;
	}
	renderLink() {
		let { ariaLabel: e, ariaHasPopup: t, ariaExpanded: n } = this;
		return v`<a
      id="link"
      class="button"
      aria-label="${e || x}"
      aria-haspopup="${t || x}"
      aria-expanded="${n || x}"
      aria-disabled=${this.disabled || this.softDisabled || x}
      tabindex="${this.disabled && !this.softDisabled ? -1 : x}"
      href=${this.href}
      download=${this.download || x}
      target=${this.target || x}
      >${this.renderContent()}
    </a>`;
	}
	renderContent() {
		let e = v`<slot
      name="icon"
      @slotchange="${this.handleSlotChange}"></slot>`;
		return v`
      <span class="touch"></span>
      ${this.trailingIcon ? x : e}
      <span class="label"><slot></slot></span>
      ${this.trailingIcon ? e : x}
    `;
	}
	handleClick(e) {
		this.softDisabled || this.disabled && this.href ? (e.stopImmediatePropagation(), e.preventDefault()) : or(e) && this.buttonElement && (this.focus(), ar(this.buttonElement));
	}
	handleSlotChange() {
		this.hasIcon = this.assignedIcons.length > 0;
	}
};
R.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, w([E({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], R.prototype, "softDisabled", void 0), w([E()], R.prototype, "href", void 0), w([E()], R.prototype, "download", void 0), w([E()], R.prototype, "target", void 0), w([E({
	type: Boolean,
	attribute: "trailing-icon",
	reflect: !0
})], R.prototype, "trailingIcon", void 0), w([E({
	type: Boolean,
	attribute: "has-icon",
	reflect: !0
})], R.prototype, "hasIcon", void 0), w([O(".button")], R.prototype, "buttonElement", void 0), w([k({
	slot: "icon",
	flatten: !0
})], R.prototype, "assignedIcons", void 0);
// node_modules/@material/web/button/internal/text-button.js
var dr = class extends R {}, fr = d`:host{--_container-height: var(--md-text-button-container-height, 40px);--_disabled-label-text-color: var(--md-text-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-text-button-disabled-label-text-opacity, 0.38);--_focus-label-text-color: var(--md-text-button-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-label-text-color: var(--md-text-button-hover-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-color: var(--md-text-button-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-opacity: var(--md-text-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-text-button-label-text-color, var(--md-sys-color-primary, #6750a4));--_label-text-font: var(--md-text-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-text-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-text-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-text-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-text-button-pressed-label-text-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-color: var(--md-text-button-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-opacity: var(--md-text-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-text-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-text-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-text-button-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-icon-color: var(--md-text-button-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-color: var(--md-text-button-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-size: var(--md-text-button-icon-size, 18px);--_pressed-icon-color: var(--md-text-button-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_container-shape-start-start: var(--md-text-button-container-shape-start-start, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-text-button-container-shape-start-end, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-text-button-container-shape-end-end, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-text-button-container-shape-end-start, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-text-button-leading-space, 12px);--_trailing-space: var(--md-text-button-trailing-space, 12px);--_with-leading-icon-leading-space: var(--md-text-button-with-leading-icon-leading-space, 12px);--_with-leading-icon-trailing-space: var(--md-text-button-with-leading-icon-trailing-space, 16px);--_with-trailing-icon-leading-space: var(--md-text-button-with-trailing-icon-leading-space, 16px);--_with-trailing-icon-trailing-space: var(--md-text-button-with-trailing-icon-trailing-space, 12px);--_container-color: none;--_disabled-container-color: none;--_disabled-container-opacity: 0}
`;
fr.styleSheet;
// node_modules/@material/web/button/text-button.js
var pr = class extends dr {};
pr.styles = [ir, fr], pr = w([T("md-text-button")], pr);
// src/nav.ts
function mr(e) {
	return [
		{
			id: "overview",
			label: "Overview",
			icon: "gauge",
			items: [{
				id: "overview",
				label: "Overview",
				icon: "gauge"
			}, {
				id: "trends",
				label: "Trends",
				icon: "trending-up"
			}]
		},
		{
			id: "personas",
			label: "People",
			icon: "users",
			items: [
				{
					id: "personas",
					label: "Personas",
					icon: "users"
				},
				...e ? [{
					id: "orgs",
					label: "Organisations",
					icon: "building-2"
				}] : [],
				{
					id: "assumptions",
					label: "Assumptions",
					icon: "lightbulb"
				}
			]
		},
		{
			id: "journeys",
			label: "Experience",
			icon: "route",
			items: [
				{
					id: "journeys",
					label: "Journeys",
					icon: "route"
				},
				{
					id: "jobs",
					label: "Jobs to be done",
					icon: "target"
				},
				{
					id: "pains",
					label: "Pains and needs",
					icon: "triangle-alert"
				}
			]
		},
		{
			id: "pages",
			label: "Traffic",
			icon: "web",
			items: [{
				id: "pages",
				label: "Pages",
				icon: "web"
			}, {
				id: "marketing",
				label: "Marketing",
				icon: "megaphone"
			}]
		},
		{
			id: "backlog",
			label: "Action",
			icon: "list-checks",
			items: [{
				id: "backlog",
				label: "Backlog",
				icon: "list-checks"
			}, {
				id: "releases",
				label: "Releases",
				icon: "rocket"
			}]
		}
	];
}
function hr(e, t) {
	let n = e === "conversions" ? "overview" : e;
	return mr(t).find((e) => e.items.some((e) => e.id === n));
}
function gr(e) {
	return mr(e).flatMap((e) => e.items);
}
function _r(e) {
	return [{
		label: "Insights",
		items: mr(e).map(({ id: e, label: t, icon: n }) => ({
			id: e,
			label: t,
			icon: n
		}))
	}];
}
function vr(e = "admin") {
	let t = e === "admin", n = t || e === "editor";
	return [
		...t ? [{
			label: "Data",
			items: [
				{
					id: "connectors",
					label: "Connectors",
					icon: "link"
				},
				{
					id: "privacy",
					label: "Privacy",
					icon: "shield-check"
				},
				{
					id: "alerts",
					label: "Alerts",
					icon: "bell"
				},
				{
					id: "tracker",
					label: "Issue tracker",
					icon: "bug"
				}
			]
		}] : [],
		...n ? [{
			label: "Measurement",
			items: [
				{
					id: "goals",
					label: "Goals",
					icon: "flag"
				},
				{
					id: "page-mapping",
					label: "Page mapping",
					icon: "map"
				},
				{
					id: "tasks-setup",
					label: "Tasks",
					icon: "list-checks"
				}
			]
		}] : [],
		...t ? [{
			label: "Access",
			items: [{
				id: "sites",
				label: "Sites",
				icon: "web"
			}, {
				id: "users",
				label: "Users",
				icon: "user-cog"
			}]
		}] : []
	];
}
var yr = new Set(vr().flatMap((e) => e.items.map((e) => e.id))), br = {
	overview: "Overview",
	personas: "People",
	journeys: "Experience",
	pages: "Traffic",
	backlog: "Action",
	jobs: "Jobs",
	pains: "Pains",
	orgs: "Orgs",
	"page-mapping": "Mapping",
	"tasks-setup": "Tasks",
	marketing: "Marketing",
	releases: "Releases",
	tracker: "Tracker"
}, xr = d`
  .ico { width: 24px; height: 24px; flex: none; display: block; fill: currentColor; }
  md-icon-button svg { width: 24px; height: 24px; fill: currentColor; }
`, Sr = class extends S {
	constructor(...e) {
		super(...e), this.sections = [], this.active = "", this.mode = "expanded", this.open = !1, this.canExpand = !1, this.brand = "Lumina", this.back = "";
	}
	static {
		this.properties = {
			sections: { attribute: !1 },
			active: {},
			mode: { reflect: !0 },
			open: {
				type: Boolean,
				reflect: !0
			},
			canExpand: {
				type: Boolean,
				attribute: "can-expand"
			},
			brand: {},
			back: {}
		};
	}
	go(e, t) {
		e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || (e.preventDefault(), this.dispatchEvent(new CustomEvent("navigate", {
			detail: t,
			bubbles: !0,
			composed: !0
		})));
	}
	leave(e) {
		e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || (e.preventDefault(), this.dispatchEvent(new CustomEvent("back", {
			bubbles: !0,
			composed: !0
		})));
	}
	toggle() {
		this.dispatchEvent(new CustomEvent("toggle", {
			bubbles: !0,
			composed: !0
		}));
	}
	close() {
		this.dispatchEvent(new CustomEvent("close", {
			bubbles: !0,
			composed: !0
		}));
	}
	updated(e) {
		e.has("open") && this.open && this.mode === "modal" && this.renderRoot.querySelector("[aria-current='page'], a")?.focus();
	}
	render() {
		let e = this.mode !== "collapsed", t = v`<span class="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 36 36" fill="none">
        <rect width="36" height="36" rx="10" fill="var(--rail-logo-bg, #2A0B6A)" stroke="var(--rail-logo-stroke, rgba(255,255,255,0.22))" stroke-width="1.2"/>
        <circle cx="14.5" cy="14.5" r="6.8" fill="var(--g1, #4A96D2)"/>
        <circle cx="22" cy="14.5" r="6.8" fill="var(--g2, #DB5197)"/>
        <circle cx="18.2" cy="21.5" r="6.8" fill="var(--g3, #4BBECF)"/>
        <circle cx="18.2" cy="16.8" r="2.6" fill="var(--rail-logo-core, #FFFBF6)"/>
      </svg>
    </span>`, n = v`<span class="setup-mark" aria-hidden="true">${C(ICON("settings"))}</span>`, r = v`<div class="header">
      ${!e && !this.back ? v`<a href="/" class="brand-home" title="Lumina — Overview" aria-label="Lumina — Overview"
        @click=${(e) => this.go(e, "overview")}>${t}</a>` : !e && this.back ? n : x}
      ${this.mode === "modal" || this.canExpand ? v`<md-icon-button class="rail-btn" @click=${this.mode === "modal" ? this.close : this.toggle}
          aria-label=${this.mode === "collapsed" ? "Expand navigation" : this.mode === "modal" ? "Close navigation" : "Collapse navigation"}>
          ${C(ICON(this.mode === "collapsed" ? "menu" : "menu-open"))}</md-icon-button>` : x}
      ${e ? v`<span class="brand-wrap">${this.back ? n : t}<span class="brand-text"><span class="brand">${this.brand}</span><span class="brand-sub">${this.back ? "Site settings" : "UX Insights"}</span></span></span>` : x}
    </div>`, i = this.sections.map((t, n) => v`
      ${e && this.sections.length > 1 ? v`<h2 class="section">${t.label}</h2>` : n ? v`<div class="gap"></div>` : x}
      ${t.items.map((t) => {
			let n = t.id === this.active;
			return v`<a href=${t.id === "overview" ? "/" : `/${t.id}`} class="item" aria-current=${n ? "page" : x}
            @click=${(e) => this.go(e, t.id)}>
          <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
            ${C(ICON(t.icon, "", n))}${e ? v`<span class="label">${t.label}</span>` : x}</span>
          ${e ? x : v`<span class="label">${br[t.id] || t.label}</span>`}
        </a>`;
		})}`), a = this.back ? v`<a href="/" class="item back" @click=${(e) => this.leave(e)}>
        <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
          ${C(ICON("arrow-back"))}${e ? v`<span class="label">${this.back}</span>` : x}</span>
        ${e ? x : v`<span class="label">Back</span>`}</a>` : x, o = v`<nav class="rail ${this.back ? "is-setup" : ""}" aria-label=${this.back ? "Setup sections" : "Sections"}>${r}<div class="items">${a}${i}</div></nav>`;
		return this.mode === "modal" ? v`<div class="scrim" @click=${this.close}></div>
          <div class="modal" role="dialog" aria-modal="true" aria-label="Navigation" @keydown=${(e) => e.key === "Escape" && this.close()}>${o}</div>` : o;
	}
	static {
		this.styles = [xr, d`
    :host { display: block; }
    .rail { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; padding: 14px 0 24px; overflow-y: auto; scrollbar-width: thin;
      background: var(--lumina-rail-bg, var(--page)); color: var(--lumina-rail-ink, var(--md-sys-color-on-surface));
      border-right: var(--lumina-rail-border, none); }
    .header { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 0 18px 12px; margin-bottom: 8px;
      border-bottom: 1px solid var(--lumina-rail-divider, transparent); }
    :host([mode="collapsed"]) .header { flex-direction: column; justify-content: center; gap: 6px; padding: 2px 0 12px; }
    .brand-home { display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; line-height: 0;
      transition: transform 150ms ease; }
    .brand-home .brand-mark, .brand-home .brand-mark svg { width: 38px; height: 38px; }
    .brand-home:hover { transform: scale(1.06); }
    .brand-home:focus-visible { outline: 2px solid var(--lumina-rail-ink, #fff); outline-offset: 3px; }
    .rail-btn { --md-icon-button-icon-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface-variant));
      --md-icon-button-hover-icon-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface));
      --md-icon-button-focus-icon-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface));
      --md-icon-button-pressed-icon-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface));
      --md-icon-button-hover-state-layer-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface)); }
    .brand-wrap { display: inline-flex; align-items: center; gap: 10px; min-width: 0; }
    .brand-mark { width: 32px; height: 32px; flex: none; display: inline-flex; line-height: 0; }
    .brand-mark svg { width: 32px; height: 32px; }
    .setup-mark { width: 32px; height: 32px; flex: none; display: inline-grid; place-items: center; border-radius: 8px;
      background: var(--lumina-rail-active-bg, var(--card)); border: 1px solid var(--lumina-rail-divider, var(--md-sys-color-outline-variant));
      color: var(--lumina-rail-ink, var(--md-sys-color-on-surface)); }
    .setup-mark .ico { width: 18px; height: 18px; }
    .brand-text { display: grid; gap: 1px; min-width: 0; }
    .brand { font-family: var(--font-display, var(--md-ref-typeface-brand)); font-size: 20px; line-height: 1.15;
      font-weight: 700; color: var(--lumina-rail-ink, var(--md-sys-color-on-surface)); white-space: nowrap; letter-spacing: -0.01em; }
    .brand-sub { font-size: 11px; line-height: 1.2; font-weight: 500; color: var(--lumina-rail-sub, var(--lumina-rail-muted, var(--md-sys-color-on-surface-variant)));
      letter-spacing: 0.02em; white-space: nowrap; }
    .items { display: flex; flex-direction: column; }
    .section { margin: 16px 0 6px; padding: 0 28px; color: var(--lumina-rail-muted, var(--md-sys-color-on-surface-variant));
      font: 600 12px / 16px var(--md-ref-typeface-plain); letter-spacing: 0.01em; }
    .section:first-of-type { margin-top: 4px; }
    .gap { height: 12px; }
    .back { margin-bottom: 8px; }
    a { text-decoration: none; color: var(--lumina-rail-link, var(--md-sys-color-on-surface-variant)); outline: none; -webkit-tap-highlight-color: transparent; }
    .indicator { position: relative; display: flex; align-items: center; justify-content: center; border-radius: var(--md-sys-shape-corner-full);
      --md-focus-ring-shape: var(--md-sys-shape-corner-full);
      --md-ripple-hover-color: var(--lumina-rail-ink, currentColor);
      --md-ripple-pressed-color: var(--lumina-rail-ink, currentColor);
      transition: background-color var(--md-sys-motion-spring-effects-fast-duration) var(--md-sys-motion-spring-effects-fast); }
    .ico { width: 22px; height: 22px; }
    .label { font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); }
    [aria-current="page"] { color: var(--lumina-rail-ink, var(--md-sys-color-on-surface)); }
    [aria-current="page"] .indicator { background: var(--lumina-rail-active-bg, var(--md-sys-color-secondary-container));
      color: var(--lumina-rail-active-ink, var(--md-sys-color-on-secondary-container));
      box-shadow: var(--lumina-rail-active-shadow, none); }
    [aria-current="page"] .label { font-weight: 700; }

    /* Option B Setup rail: recessed light/graphite shell with crisp left accent bar on active row */
    .rail.is-setup .back { padding-bottom: 10px; margin-bottom: 10px; border-bottom: 1px solid var(--lumina-rail-divider, var(--md-sys-color-outline-variant)); }
    .rail.is-setup .back .indicator { height: 38px; border: 1px solid var(--lumina-rail-divider, var(--md-sys-color-outline-variant));
      background: color-mix(in srgb, var(--lumina-rail-active-bg, #fff) 65%, transparent); color: var(--lumina-rail-ink); }
    .rail.is-setup .back:hover .indicator { background: var(--lumina-rail-active-bg, #fff); }
    .rail.is-setup [aria-current="page"] .indicator { border: 1px solid var(--lumina-rail-divider, transparent); }
    :host(:not([mode="collapsed"])) .rail.is-setup .indicator { height: 40px; padding: 0 12px 0 14px; }
    :host(:not([mode="collapsed"])) .rail.is-setup [aria-current="page"] .indicator::before { content: ""; position: absolute; left: 0; top: 7px; bottom: 7px;
      width: 3px; border-radius: 0 3px 3px 0; background: var(--md-sys-color-primary); }

    /* collapsed: slim 80px rail with 48x32 active indicator, concise label underneath */
    :host([mode="collapsed"]) .item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 5px 0; }
    :host([mode="collapsed"]) .indicator { width: 48px; height: 32px; }
    :host([mode="collapsed"]) .label { font-size: 11px; line-height: 14px;
      letter-spacing: 0.01em; text-align: center; max-width: 74px; }
    :host([mode="collapsed"]) [aria-current="page"] .indicator { animation: grow var(--md-sys-motion-spring-spatial-fast-duration) var(--md-sys-motion-spring-spatial-fast); }
    @keyframes grow { from { transform: scaleX(.5); } }

    /* expanded: full-width 48dp indicator holding icon and label */
    :host(:not([mode="collapsed"])) .item { display: block; padding: 2px 16px; }
    :host(:not([mode="collapsed"])) .indicator { justify-content: flex-start; gap: 12px; height: 48px; padding: 0 16px; border-radius: var(--lumina-rail-item-radius, 14px); --md-focus-ring-shape: var(--lumina-rail-item-radius, 14px); }

    /* modal: expanded rail over a scrim */
    :host([mode="modal"]) { position: fixed; inset: 0; z-index: 40; pointer-events: none; }
    :host([mode="modal"][open]) { pointer-events: auto; }
    .scrim { position: absolute; inset: 0; background: var(--md-sys-color-scrim); opacity: 0;
      transition: opacity var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    :host([open]) .scrim { opacity: .32; }
    .modal { position: absolute; inset: 0 auto 0 0; width: min(320px, 85vw); background: var(--lumina-rail-bg, var(--md-sys-color-surface-container));
      border-radius: 0 var(--md-sys-shape-corner-large) var(--md-sys-shape-corner-large) 0; box-shadow: var(--md-sys-elevation-level1); overflow: hidden;
      transform: translateX(-105%); transition: transform var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    :host([open]) .modal { transform: none; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  `];
	}
};
customElements.define("uxa-nav-rail", Sr);
// src/legacy.ts
var z = () => window.uxa;
function Cr(e = location) {
	let [, t = "", n = ""] = e.pathname.match(/^\/([a-z-]*)\/?([\w:-]*)/) || [], r = new URLSearchParams(e.search), i = r.get("persona");
	return {
		tab: t || "overview",
		scope: t === "personas" && n || i || "all",
		item: t === "personas" ? "" : n,
		period: r.get("period") || ""
	};
}
function wr({ tab: e, scope: t, item: n, period: r }) {
	let i = new URLSearchParams(), a;
	e === "personas" && t && t !== "all" ? a = `/personas/${encodeURIComponent(t)}` : (a = e === "overview" && !n ? "/" : n ? `/${e}/${encodeURIComponent(n)}` : `/${e}`, t && t !== "all" && i.set("persona", t)), r && i.set("period", r);
	let o = i.toString();
	return o ? `${a}?${o}` : a;
}
// src/components/app-shell.ts
var Tr = [
	["large", "(min-width: 1200px)"],
	["expanded", "(min-width: 840px)"],
	["medium", "(min-width: 600px)"]
], Er = {
	get: (e, t) => {
		try {
			return localStorage.getItem(e) ?? t;
		} catch {
			return t;
		}
	},
	set: (e, t) => {
		try {
			localStorage.setItem(e, t);
		} catch {}
	}
}, Dr = class extends S {
	constructor(...e) {
		super(...e), this.pwError = "", this.size = "large", this.view = Cr(), this.data = null, this.navOpen = !1, this.railExpanded = Er.get("uxa-rail", "expanded") === "expanded", this.scrolled = !1, this.themeMode = r.mode(), this.contrast = r.contrast(), this.palette = r.palette(), this.firstRender = !0, this.lastInsight = "overview", this.lastScope = "all", this.lastSetup = "connectors", this.lastItem = "", this.popping = !1;
	}
	static {
		this.properties = {
			size: { state: !0 },
			view: { state: !0 },
			data: { state: !0 },
			navOpen: { state: !0 },
			railExpanded: { state: !0 },
			scrolled: { state: !0 },
			themeMode: { state: !0 },
			contrast: { state: !0 },
			palette: { state: !0 },
			pwError: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = () => {
			this.size = Tr.find(([, e]) => matchMedia(e).matches)?.[0] ?? "compact", this.size !== "compact" && (this.navOpen = !1);
		};
		Tr.forEach(([, t]) => matchMedia(t).addEventListener("change", e)), e(), document.documentElement.dataset.area = yr.has(this.view.tab) ? "setup" : "insights", window.addEventListener("uxa:data", (e) => {
			this.data = e.detail;
		}), window.addEventListener("uxa:render", (e) => this.onRender(e.detail)), window.addEventListener("popstate", () => {
			let e = Cr();
			this.popping = !0, z()?.navigate(e.tab, e.scope, e.item, e.period || ""), this.popping = !1;
		}), window.addEventListener("scroll", () => {
			this.scrolled = window.scrollY > 4;
		}, { passive: !0 });
		let t = z();
		t?.data() && (this.data = t.data(), this.onRender(t.state()));
	}
	onRender(e) {
		this.view = e, document.documentElement.dataset.area = yr.has(e.tab) ? "setup" : "insights", yr.has(e.tab) ? this.lastSetup = e.tab : (this.lastInsight = e.tab, this.lastScope = e.scope, this.lastItem = e.item || "");
		let t = z(), n = wr({
			tab: e.tab,
			item: e.item,
			period: yr.has(e.tab) ? "" : e.period,
			scope: e.scope === "all" || !t ? e.scope : t.slug(e.scope)
		});
		n !== location.pathname + location.search && (this.firstRender || this.popping ? history.replaceState(null, "", n) : history.pushState(null, "", n)), this.firstRender = !1;
		let r = [...gr(!!this.data?.available.organizations), ...vr().flatMap((e) => e.items)].find((t) => t.id === e.tab), i = e.tab === "conversions" ? "Key conversions" : r ? r.label : "Lumina";
		document.title = `${i} · Lumina`;
	}
	firstSetup() {
		let e = vr(this.accountRole).flatMap((e) => e.items.map((e) => e.id));
		return e.includes(this.lastSetup) ? this.lastSetup : e[0];
	}
	get railMode() {
		return this.size === "compact" ? "modal" : this.size === "large" && this.railExpanded ? "expanded" : "collapsed";
	}
	navigate(e, t = this.view.scope, n = "") {
		this.navOpen = !1, z()?.navigate(e, t, n), window.scrollTo(0, 0);
	}
	toggleRail() {
		this.size === "large" && (this.railExpanded = !this.railExpanded, Er.set("uxa-rail", this.railExpanded ? "expanded" : "collapsed"));
	}
	openMenu(e) {
		let t = this.renderRoot.querySelector(`#${e}`);
		t && (t.open = !t.open);
	}
	get accountRole() {
		return this.data?.me?.user?.role || "admin";
	}
	siteSwitcher(e) {
		let t = this.data?.me, n = t?.sites || [], r = (n.find((e) => e.current) || n[0])?.name || e, i = this.accountRole === "admin";
		return !t || n.length < 2 && !i ? v`<div class="title">${r}</div>` : v`<span class="anchor title-anchor">
      <button id="site-anchor" class="site-btn" aria-haspopup="menu" aria-label=${`Site: ${r}. Switch site`} @click=${() => this.openMenu("site-menu")}>
        <md-ripple></md-ripple><md-focus-ring></md-focus-ring>
        ${C(ICON("web"))}<span class="site-name">${r}</span>${C(ICON("arrow-drop-down"))}</button>
      <md-menu id="site-menu" anchor="site-anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <div class="menu-label" role="presentation">Sites</div>
        ${n.map((e) => v`<md-menu-item aria-label=${e.name} ?selected=${e.current} ?disabled=${e.status !== "active"} @click=${() => this.switchSite(e)}>
          <div slot="headline">${e.name}</div><div slot="supporting-text">${e.status === "active" ? e.domain || e.id : "Setup not finished"}</div>
          ${e.current ? v`<span slot="end" class="check">${C(ICON("check"))}</span>` : x}</md-menu-item>`)}
        ${i ? v`<md-divider role="separator" tabindex="-1"></md-divider>
          <md-menu-item @click=${() => this.navigate("sites", "all")}><span slot="start">${C(ICON("settings"))}</span>
            <div slot="headline">Manage sites</div></md-menu-item>` : x}
      </md-menu></span>`;
	}
	switchSite(e) {
		if (e.current || e.status !== "active") return;
		document.cookie = `uxa_site=${encodeURIComponent(e.id)}; path=/; max-age=34560000; samesite=lax`;
		let t = this.view.tab;
		location.assign(`/${t === "overview" ? "" : t}`);
	}
	accountMenu() {
		let e = this.data?.me;
		if (!e?.enabled || !e.user) return x;
		let t = e.user, n = {
			viewer: "Viewer",
			editor: "Editor",
			admin: "Admin"
		}[t.role] || t.role, r = (t.name || t.email || "?").trim()[0]?.toUpperCase() || "?";
		return v`<span class="anchor">
      <md-icon-button id="acct-anchor" aria-label=${`Account: ${t.name}, ${n}`} aria-haspopup="menu" @click=${() => this.openMenu("acct-menu")}>
        <span class="initial" aria-hidden="true">${r}</span></md-icon-button>
      <md-menu id="acct-menu" anchor="acct-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        <div class="acct" role="presentation"><span class="initial big" aria-hidden="true">${r}</span>
          <span class="who"><strong>${t.name}</strong><span>${t.email}</span><span class="role">${n}</span></span></div>
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${t.id === "api-token" ? x : v`<md-menu-item @click=${() => this.openPassword()}><span slot="start">${C(ICON("key"))}</span>
          <div slot="headline">Change password</div></md-menu-item>`}
        <md-menu-item @click=${() => this.signOut()}><span slot="start">${C(ICON("log-out"))}</span><div slot="headline">Sign out</div></md-menu-item>
      </md-menu>
      <md-dialog id="pw-dialog" aria-label="Change your password">
        <div slot="headline">Change your password</div>
        <form slot="content" id="pw-form" method="dialog" @submit=${(e) => this.savePassword(e)}>
          <label>Current password<input name="current" type="password" autocomplete="current-password" required></label>
          <label>New password, at least 10 characters<input name="new" type="password" autocomplete="new-password" minlength="10" required></label>
          <label>New password again<input name="again" type="password" autocomplete="new-password" required></label>
          ${this.pwError ? v`<p class="error" role="alert">${this.pwError}</p>` : x}
        </form>
        <div slot="actions">
          <md-text-button @click=${() => {
			this.renderRoot.querySelector("#pw-dialog").open = !1;
		}}>Cancel</md-text-button>
          <md-text-button form="pw-form" type="submit">Change password</md-text-button>
        </div>
      </md-dialog></span>`;
	}
	openPassword() {
		this.pwError = "", this.renderRoot.querySelector("#pw-form")?.reset(), this.renderRoot.querySelector("#pw-dialog").open = !0;
	}
	async savePassword(e) {
		e.preventDefault();
		let t = new FormData(e.target);
		if (t.get("new") !== t.get("again")) {
			this.pwError = "The two new passwords are not the same.";
			return;
		}
		let n = await fetch("/api/auth/password", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				current: t.get("current"),
				new: t.get("new")
			})
		}), r = await n.json().catch(() => ({}));
		n.ok ? (this.renderRoot.querySelector("#pw-dialog").open = !1, location.assign("/login")) : this.pwError = r.detail || `Something went wrong on the server (${n.status}). Try again`;
	}
	async signOut() {
		await fetch("/api/auth/logout", { method: "POST" }).catch(() => null), location.assign("/login");
	}
	themeMenu() {
		let t = [
			[
				"system",
				"System default",
				"theme-auto"
			],
			[
				"light",
				"Light",
				"light-mode"
			],
			[
				"dark",
				"Dark",
				"dark-mode"
			]
		], n = [
			["standard", "Standard contrast"],
			["medium", "Medium contrast"],
			["high", "High contrast"]
		], i = (e) => e ? v`<span slot="end" class="check">${C(ICON("check"))}</span>` : x, a = t.find(([e]) => e === this.themeMode)[2];
		return v`<span class="anchor">
      <md-icon-button id="theme-anchor" aria-label="Theme and contrast" aria-haspopup="menu" @click=${() => this.openMenu("theme-menu")}>${C(ICON(a))}</md-icon-button>
      <md-menu id="theme-menu" anchor="theme-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        ${e.length > 1 ? v`<div class="menu-label" role="presentation">Design theme</div>
        ${e.map((e) => v`<md-menu-item aria-label=${e.label} ?selected=${e.id === this.palette} @click=${() => {
			r.setPalette(e.id), this.palette = e.id;
		}}>
          <span slot="start" class="swatch" style=${`--a:${e.colors[0]};--b:${e.colors[1] || e.colors[0]};--c:${e.colors[1] || e.colors[0]}`}></span>
          <div slot="headline">${e.label}</div>
          <div slot="supporting-text">${e.id === "wireframe" ? "Neutral grey for feature reviews" : "Brand colors around personas"}</div>
          ${e.id === this.palette ? v`<span slot="end" class="check">${C(ICON("check"))}</span>` : x}</md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>` : x}
        <div class="menu-label" role="presentation">Appearance</div>
        ${t.map(([e, t]) => v`<md-menu-item aria-label=${t} ?selected=${e === this.themeMode} @click=${() => {
			r.setMode(e), this.themeMode = e;
		}}>
          ${i(e === this.themeMode)}<div slot="headline">${t}</div></md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${n.map(([e, t]) => v`<md-menu-item aria-label=${t} ?selected=${e === this.contrast} @click=${() => {
			r.setContrast(e), this.contrast = e;
		}}>
          ${i(e === this.contrast)}<div slot="headline">${t}</div></md-menu-item>`)}
      </md-menu></span>`;
	}
	render() {
		let e = this.railMode, t = this.data?.site.name, n = yr.has(this.view.tab), i = !!this.data?.available.organizations, a = n ? void 0 : hr(this.view.tab, i), o = this.view.tab === "conversions" ? "overview" : this.view.tab;
		return v`
      <uxa-nav-rail class="nav" .sections=${n ? vr(this.accountRole) : _r(i)}
        .active=${n ? this.view.tab : a?.id || o} .mode=${e}
        .brand=${n ? "Setup" : "Lumina"} .back=${n ? "Back to insights" : ""}
        ?open=${this.navOpen} ?can-expand=${this.size === "large"}
        @navigate=${(e) => this.navigate(e.detail)} @back=${() => this.navigate(this.lastInsight, this.lastScope, this.lastItem)}
        @toggle=${this.toggleRail} @close=${() => {
			this.navOpen = !1;
		}}></uxa-nav-rail>
      <div class="body" data-rail=${e}>
        <header class="bar ${this.scrolled ? "scrolled" : ""}">
          ${e === "modal" ? v`<md-icon-button aria-label="Open navigation" @click=${() => {
			this.navOpen = !0;
		}}>${C(ICON("menu"))}</md-icon-button>` : x}
          ${e === "modal" && n ? v`<div class="title">Setup</div>` : this.siteSwitcher(t || "Lumina")}
          <slot name="legend" class=${this.size === "large" && !n ? "" : "hide"}></slot>
          ${n ? v`<span class="setup-pill">${C(ICON("settings", "sm"))}<span>Setup &amp; Admin</span></span>` : x}
          ${this.palette === "wireframe" ? v`<button class="wf-pill" title="Wireframe mode is active — click to switch back to Lumina"
            @click=${() => {
			r.setPalette("brand"), this.palette = "brand";
		}}>Wireframe</button>` : x}
          ${vr(this.accountRole).length ? v`<md-icon-button toggle ?selected=${n} aria-label=${n ? "Close setup" : "Setup: data sources, measurement and access"}
            title=${n ? "Close setup" : "Setup"} @click=${() => n ? this.navigate(this.lastInsight, this.lastScope, this.lastItem) : this.navigate(this.firstSetup(), "all")}>
            ${C(ICON("settings"))}<span slot="selected">${C(ICON("close"))}</span></md-icon-button>` : x}
          ${this.themeMenu()}
          ${this.accountMenu()}
        </header>
        <slot name="content"></slot>
      </div>`;
	}
	static {
		this.styles = [xr, d`
    :host { display: block; min-height: 100vh; }
    .nav { position: fixed; inset: 0 auto 0 0; z-index: 7; width: 248px;
      transition: width var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .nav[mode="collapsed"] { width: 80px; }
    .nav[mode="modal"] { right: 0; width: auto; z-index: 40; }
    .body { margin-left: 248px; transition: margin-left var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .body[data-rail="collapsed"] { margin-left: 80px; }
    .body[data-rail="modal"] { margin-left: 0; }

    /* small top app bar: 64dp utility bar */
    .bar { position: sticky; top: 0; z-index: 6; display: flex; align-items: center; gap: 8px; height: 64px; padding: 0 16px 0 24px;
      background: var(--page, var(--md-sys-color-surface)); color: var(--md-sys-color-on-surface);
      border-bottom: 1px solid var(--lumina-bar-border, transparent);
      transition: background-color var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    .body[data-rail="modal"] .bar { padding: 0 8px 0 4px; }
    .bar.scrolled { background: var(--lumina-bar-scrolled, var(--md-sys-color-surface-container-high)); }
    .wf-pill { height: 28px; padding: 0 10px; border-radius: 999px; border: 1px dashed var(--md-sys-color-outline);
      background: var(--card); color: var(--md-sys-color-on-surface); font: 600 12px / 1 var(--md-ref-typeface-plain);
      cursor: pointer; white-space: nowrap; }
    .wf-pill:hover { background: var(--md-sys-color-surface-container-high); }
    .setup-pill { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 6px;
      background: var(--inset, var(--md-sys-color-surface-container-high)); border: 1px solid var(--lumina-border, var(--md-sys-color-outline-variant));
      color: var(--ink-2, var(--md-sys-color-on-surface-variant)); font: 600 12px / 1 var(--md-ref-typeface-plain); white-space: nowrap; }
    .setup-pill .ico { width: 14px; height: 14px; }
    @media print { .nav, .bar { display: none !important; } .body { margin-left: 0 !important; } }
    .title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font: var(--md-sys-typescale-title-large-weight) var(--md-sys-typescale-title-large-size) / var(--md-sys-typescale-title-large-line-height) var(--md-ref-typeface-brand); }
    .body:not([data-rail="modal"]) .title { font-size: var(--md-sys-typescale-title-medium-size); line-height: var(--md-sys-typescale-title-medium-line-height);
      font-weight: var(--md-sys-typescale-title-medium-weight); letter-spacing: var(--md-sys-typescale-title-medium-tracking); color: var(--md-sys-color-on-surface-variant); }
    /* the site switcher: the site's name as a text button (clickable, so in the primary color) */
    .title-anchor { flex: 1; min-width: 0; }
    .site-btn { position: relative; display: inline-flex; align-items: center; gap: 8px; max-width: 100%; height: 40px; padding: 0 8px 0 12px;
      margin-left: -12px; border: 0; border-radius: var(--md-sys-shape-corner-full); background: none; cursor: pointer; outline: none;
      color: var(--md-sys-color-primary); font: var(--md-sys-typescale-title-medium-weight) var(--md-sys-typescale-title-medium-size) / var(--md-sys-typescale-title-medium-line-height) var(--md-ref-typeface-brand);
      letter-spacing: var(--md-sys-typescale-title-medium-tracking); --md-focus-ring-shape: var(--md-sys-shape-corner-full); }
    .site-btn .ico { width: 20px; height: 20px; flex: none; }
    .site-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .body[data-rail="modal"] .site-btn { margin-left: 0; }
    slot.hide { display: none !important; }
    slot[name="legend"] { display: contents; }
    .anchor { position: relative; display: inline-flex; }

    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: 12px; --md-menu-container-color: var(--card, var(--md-sys-color-surface-container));
      --md-menu-item-one-line-container-height: 40px; --md-menu-item-two-line-container-height: 54px;
      --md-menu-item-top-space: 6px; --md-menu-item-bottom-space: 6px; min-width: 260px; max-height: 85vh; }
    md-menu-item .ico { width: 24px; height: 24px; }
    .check { width: 24px; display: inline-flex; }
    .menu-label { padding: 12px 16px 4px; color: var(--md-sys-color-on-surface-variant); font-size: var(--md-sys-typescale-label-medium-size);
      font-weight: var(--md-sys-typescale-emphasized-label-medium-weight); letter-spacing: var(--md-sys-typescale-label-medium-tracking); }
    /* the theme in one round swatch: the violet for what you click, the accent color for decoration */
    .swatch { width: 24px; height: 24px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .12);
      background: conic-gradient(from -90deg, var(--a) 0 50%, var(--b) 0 75%, var(--c) 0); }
    /* account: the initial in a round tonal container, as Google apps show the signed-in account */
    .initial { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; font-weight: 500;
      background: var(--md-sys-color-surface-container-highest); color: var(--md-sys-color-on-surface); font-size: 14px; }
    .initial.big { width: 40px; height: 40px; font-size: 18px; flex: none; }
    .acct { display: flex; gap: 12px; align-items: center; padding: 12px 16px; }
    .who { display: grid; gap: 2px; min-width: 0; font-size: var(--md-sys-typescale-body-medium-size); color: var(--md-sys-color-on-surface-variant); }
    .who strong { color: var(--md-sys-color-on-surface); font-weight: 500; }
    .who span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .role { font-size: var(--md-sys-typescale-label-medium-size); }
    md-dialog { max-width: min(440px, calc(100vw - 48px)); --md-dialog-container-color: var(--md-sys-color-surface-container-high); }
    md-dialog label { display: grid; gap: 4px; margin-bottom: 16px; font-size: var(--md-sys-typescale-body-small-size); color: var(--md-sys-color-on-surface-variant); }
    md-dialog input { font: inherit; font-size: var(--md-sys-typescale-body-large-size); color: var(--md-sys-color-on-surface); background: transparent;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-extra-small); padding: 12px; min-height: 48px; box-sizing: border-box; }
    md-dialog input:focus { outline: 2px solid var(--md-sys-color-primary); outline-offset: -1px; border-color: transparent; }
    md-dialog .error { color: var(--md-sys-color-error); margin: 0; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  `];
	}
};
customElements.define("uxa-app-shell", Dr);
// src/components/feedback.ts
var Or = class extends S {
	constructor(...e) {
		super(...e), this.dlg = null, this.snack = null, this.timer = 0, this.queue = [], this.n = 0;
	}
	static {
		this.properties = {
			dlg: { state: !0 },
			snack: { state: !0 }
		};
	}
	static {
		this.styles = [xr, d`
    /* its own stacking context above the app bar and the navigation, so the scrim covers them */
    :host { position: fixed; z-index: 100; }
    md-dialog { max-width: min(560px, calc(100vw - 48px)); --md-dialog-container-color: var(--md-sys-color-surface-container-high); }
    md-dialog [slot="headline"] { font-family: inherit; }
    md-dialog [slot="icon"] { color: var(--md-sys-color-secondary); }
    md-dialog [slot="icon"] .ico { width: 24px; height: 24px; }
    md-dialog p { margin: 0; white-space: pre-line; color: var(--md-sys-color-on-surface-variant); }
    .snackbar { position: fixed; z-index: 50; left: 50%; bottom: 24px; transform: translateX(-50%); box-sizing: border-box;
      min-width: min(344px, calc(100vw - 32px)); max-width: min(672px, calc(100vw - 32px)); min-height: 48px; padding: 4px 4px 4px 16px;
      display: flex; gap: 4px; align-items: center; border-radius: var(--md-sys-shape-corner-extra-small);
      background: var(--md-sys-color-inverse-surface); color: var(--md-sys-color-inverse-on-surface); box-shadow: var(--md-sys-elevation-level3);
      font-size: var(--md-sys-typescale-body-medium-size); line-height: var(--md-sys-typescale-body-medium-line-height);
      animation: in var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default) both; }
    .snackbar .text { flex: 1; padding: 10px 0; }
    .snackbar md-text-button { --md-text-button-label-text-color: var(--md-sys-color-inverse-primary);
      --md-text-button-hover-label-text-color: var(--md-sys-color-inverse-primary); --md-text-button-focus-label-text-color: var(--md-sys-color-inverse-primary);
      --md-text-button-pressed-label-text-color: var(--md-sys-color-inverse-primary); }
    .snackbar md-icon-button { --md-icon-button-icon-color: var(--md-sys-color-inverse-on-surface);
      --md-icon-button-hover-icon-color: var(--md-sys-color-inverse-on-surface); color: var(--md-sys-color-inverse-on-surface); }
    @keyframes in { from { transform: translate(-50%, 24px); opacity: 0; } }
    /* above the bottom of a compact window, clear of the thumb */
    @media (max-width: 599px) { .snackbar { bottom: 16px; } }
    @media (prefers-reduced-motion: reduce) { .snackbar { animation: none; } }
  `];
	}
	connectedCallback() {
		super.connectedCallback(), window.uxaUI = {
			confirm: (e) => new Promise((t) => {
				this.dlg = {
					...e,
					resolve: t
				};
			}),
			alert: (e, t) => new Promise((n) => {
				this.dlg = {
					title: e,
					text: t,
					alert: !0,
					confirm: "OK",
					icon: "circle-alert",
					resolve: () => n()
				};
			}),
			snackbar: (e, t = {}) => this.enqueue({
				text: e,
				...t,
				id: ++this.n
			})
		};
	}
	enqueue(e) {
		this.snack ? this.queue.push(e) : (this.snack = e, this.timer = window.setTimeout(() => this.dismiss(), e.duration ?? (e.action ? 8e3 : 5e3)));
	}
	dismiss() {
		clearTimeout(this.timer), this.snack = null;
		let e = this.queue.shift();
		e && setTimeout(() => this.enqueue(e), 150);
	}
	updated() {
		let e = this.renderRoot.querySelector("md-dialog");
		e && this.dlg && !e.open && e.show();
	}
	closed(e) {
		let t = e.target.returnValue === "ok", n = this.dlg?.resolve;
		this.dlg = null, n?.(t);
	}
	render() {
		let e = this.dlg, t = this.snack;
		return v`
      ${e ? v`<md-dialog type=${e.alert ? "alert" : x} @closed=${this.closed}>
        ${e.icon ? v`<span slot="icon">${C(ICON(e.icon))}</span>` : x}
        <div slot="headline">${e.title}</div>
        <form slot="content" id="f" method="dialog"><p>${e.text}</p></form>
        <div slot="actions">
          ${e.alert ? x : v`<md-text-button form="f" value="cancel" autofocus>${e.cancel || "Cancel"}</md-text-button>`}
          <md-text-button form="f" value="ok" ?autofocus=${!!e.alert}>${e.confirm || "OK"}</md-text-button>
        </div>
      </md-dialog>` : x}
      <div role="status" aria-live="polite">${t ? v`<div class="snackbar" @mouseenter=${() => clearTimeout(this.timer)}
          @mouseleave=${() => {
			this.timer = window.setTimeout(() => this.dismiss(), 3e3);
		}}>
        <span class="text">${t.text}</span>
        ${t.action ? v`<md-text-button @click=${() => {
			this.dismiss(), t.onAction?.();
		}}>${t.action}</md-text-button>` : x}
        <md-icon-button aria-label="Close" @click=${() => this.dismiss()}>${C(ICON("close"))}</md-icon-button>
      </div>` : x}</div>`;
	}
};
customElements.define("uxa-feedback", Or), document.body.append(document.createElement("uxa-feedback"));
// node_modules/@material/web/button/internal/filled-button.js
var kr = class extends R {
	renderElevationOrOutline() {
		return v`<md-elevation part="elevation"></md-elevation>`;
	}
}, Ar = d`:host{--_container-color: var(--md-filled-button-container-color, var(--md-sys-color-primary, #6750a4));--_container-elevation: var(--md-filled-button-container-elevation, 0);--_container-height: var(--md-filled-button-container-height, 40px);--_container-shadow-color: var(--md-filled-button-container-shadow-color, var(--md-sys-color-shadow, #000));--_disabled-container-color: var(--md-filled-button-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-container-elevation: var(--md-filled-button-disabled-container-elevation, 0);--_disabled-container-opacity: var(--md-filled-button-disabled-container-opacity, 0.12);--_disabled-label-text-color: var(--md-filled-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filled-button-disabled-label-text-opacity, 0.38);--_focus-container-elevation: var(--md-filled-button-focus-container-elevation, 0);--_focus-label-text-color: var(--md-filled-button-focus-label-text-color, var(--md-sys-color-on-primary, #fff));--_hover-container-elevation: var(--md-filled-button-hover-container-elevation, 1);--_hover-label-text-color: var(--md-filled-button-hover-label-text-color, var(--md-sys-color-on-primary, #fff));--_hover-state-layer-color: var(--md-filled-button-hover-state-layer-color, var(--md-sys-color-on-primary, #fff));--_hover-state-layer-opacity: var(--md-filled-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filled-button-label-text-color, var(--md-sys-color-on-primary, #fff));--_label-text-font: var(--md-filled-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filled-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filled-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filled-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-container-elevation: var(--md-filled-button-pressed-container-elevation, 0);--_pressed-label-text-color: var(--md-filled-button-pressed-label-text-color, var(--md-sys-color-on-primary, #fff));--_pressed-state-layer-color: var(--md-filled-button-pressed-state-layer-color, var(--md-sys-color-on-primary, #fff));--_pressed-state-layer-opacity: var(--md-filled-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-filled-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-filled-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-filled-button-focus-icon-color, var(--md-sys-color-on-primary, #fff));--_hover-icon-color: var(--md-filled-button-hover-icon-color, var(--md-sys-color-on-primary, #fff));--_icon-color: var(--md-filled-button-icon-color, var(--md-sys-color-on-primary, #fff));--_icon-size: var(--md-filled-button-icon-size, 18px);--_pressed-icon-color: var(--md-filled-button-pressed-icon-color, var(--md-sys-color-on-primary, #fff));--_container-shape-start-start: var(--md-filled-button-container-shape-start-start, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-filled-button-container-shape-start-end, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-filled-button-container-shape-end-end, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-filled-button-container-shape-end-start, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-filled-button-leading-space, 24px);--_trailing-space: var(--md-filled-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-filled-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-filled-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-filled-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-filled-button-with-trailing-icon-trailing-space, 16px)}
`;
Ar.styleSheet;
// node_modules/@material/web/button/internal/shared-elevation-styles.cssresult.js
var jr = d`md-elevation{transition-duration:280ms}:host(:is([disabled],[soft-disabled])) md-elevation{transition:none}md-elevation{--md-elevation-level: var(--_container-elevation);--md-elevation-shadow-color: var(--_container-shadow-color)}:host(:focus-within) md-elevation{--md-elevation-level: var(--_focus-container-elevation)}:host(:hover) md-elevation{--md-elevation-level: var(--_hover-container-elevation)}:host(:active) md-elevation{--md-elevation-level: var(--_pressed-container-elevation)}:host(:is([disabled],[soft-disabled])) md-elevation{--md-elevation-level: var(--_disabled-container-elevation)}
`;
jr.styleSheet;
// node_modules/@material/web/button/filled-button.js
var Mr = class extends kr {};
Mr.styles = [
	ir,
	jr,
	Ar
], Mr = w([T("md-filled-button")], Mr);
// src/motion.ts
var Nr = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function Pr(e, t, n) {
	let r = document;
	if (!(e instanceof HTMLElement) || !r.startViewTransition || Nr()) {
		t();
		return;
	}
	let i = document.documentElement, a = () => document.querySelector(n);
	e.style.viewTransitionName = "uxa-container", i.dataset.vt = "", r.startViewTransition(async () => {
		e.style.viewTransitionName = "", t(), await document.querySelector("#app > *")?.updateComplete;
		let n = a();
		n && (n.style.viewTransitionName = "uxa-container");
	}).finished.finally(() => {
		delete i.dataset.vt;
		let e = a();
		e && (e.style.viewTransitionName = "");
	});
}
// src/components/persona-filter.ts
var Fr = d`
    :host { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .anchor { position: relative; display: inline-flex; align-items: center; }
    /* Instrument control chip: 32px high, crisp 8px radius so utility controls stay distinct from colored persona pills */
    .chip { position: relative; display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 10px; margin: 0;
      border: 1px solid var(--lumina-border, var(--md-sys-color-outline)); border-radius: 8px; background: var(--card, transparent);
      color: var(--ink, var(--md-sys-color-on-surface)); cursor: pointer; outline: none; --md-focus-ring-shape: 8px;
      font: 500 13px / 1 var(--md-ref-typeface-plain); letter-spacing: 0.005em; }
    .chip::after { content: ""; position: absolute; inset: -8px 0; }   /* 48dp touch target */
    .chip .ico { width: 17px; height: 17px; color: var(--ink-2, var(--md-sys-color-on-surface-variant)); }
    .chip.selected { background: color-mix(in srgb, var(--gc, var(--md-sys-color-secondary-container)) 18%, var(--card, #fff));
      color: var(--md-sys-color-on-surface); border-color: var(--gc, var(--md-sys-color-primary));
      padding: 0 10px 0 8px; border-radius: 8px 0 0 8px; }
    .label { max-width: 40ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (max-width: 599px) { .title { display: none; } }
    .clear { position: relative; display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 1px solid var(--gc, var(--md-sys-color-primary));
      border-left: 0; cursor: pointer; outline: none;
      background: color-mix(in srgb, var(--gc, var(--md-sys-color-secondary-container)) 18%, var(--card, #fff));
      color: var(--md-sys-color-on-surface); margin-left: 0;
      border-radius: 0 8px 8px 0; --md-focus-ring-shape: 8px; }
    .clear::after { content: ""; position: absolute; inset: -8px -4px; }
    .clear .ico { width: 18px; height: 18px; }
    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 280px; max-height: min(70vh, 640px); }
    md-menu-item .ico { width: 24px; height: 24px; }
    .group { display: flex; align-items: center; gap: 8px; padding: 12px 16px 6px; font-size: var(--md-sys-typescale-label-medium-size);
      font-weight: var(--md-sys-typescale-emphasized-label-medium-weight); letter-spacing: var(--md-sys-typescale-label-medium-tracking); color: var(--md-sys-color-on-surface); }
    .group .share { color: var(--md-sys-color-on-surface-variant); font-weight: 400; }
    .gav { width: 20px; height: 20px; flex: none; display: grid; place-items: center; color: #fff; background: var(--gc);
      -webkit-mask: var(--gs) center / contain no-repeat; mask: var(--gs) center / contain no-repeat; }
    .gav .ico { width: 12px; height: 12px; }
    .scope-strip { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .gpill { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border-radius: 999px;
      border: 1px solid color-mix(in srgb, var(--gc) 45%, var(--md-sys-color-outline-variant));
      background: var(--card, transparent); color: var(--md-sys-color-on-surface); cursor: pointer;
      font: 600 12px / 1 var(--md-ref-typeface-plain); transition: background-color 150ms ease, border-color 150ms ease; }
    .gpill:hover { background: color-mix(in srgb, var(--gc) 12%, var(--card, transparent)); }
    .gpill[aria-pressed="true"] { background: color-mix(in srgb, var(--gc) 22%, var(--card, transparent));
      border-color: var(--gc); font-weight: 700; }
    .gpill .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--gc); flex: none; }
    .gpill .pct { opacity: .72; font-variant-numeric: tabular-nums; font-weight: 500; }
    .sub-sep { width: 1px; height: 18px; background: var(--md-sys-color-outline-variant); margin: 0 2px; }
`, Ir = class extends S {
	constructor(...e) {
		super(...e), this.data = null, this.scope = "all", this.tab = "overview";
	}
	static {
		this.properties = {
			data: { attribute: !1 },
			scope: {},
			tab: {}
		};
	}
	pick(e) {
		z()?.navigate(this.tab, e, z()?.state().item);
	}
	render() {
		let e = z(), t = this.data;
		if (!e || !t) return x;
		let n = t.groups || [], r = {
			1: "cookie-9",
			2: "clover-4",
			3: "triangle",
			4: "pentagon"
		}, i = String(this.scope || "").startsWith("group:"), a = i ? n.find((e) => `group:${e.id}` === this.scope) : null, o = i ? null : t.personas.find((e) => e.id === this.scope), s = a || (o ? n.find((e) => e.id === o.group?.id || e.personas?.includes(o.id)) : null), c = a ? a.color : o ? o.group?.color : null, l = (t) => v`<md-menu-item ?selected=${t.id === this.scope} @click=${() => this.pick(t.id)}>
        <span slot="start" class="av">${C(e.avatar(t, 32))}</span>
        <div slot="headline">${t.alias}</div><div slot="supporting-text">${t.title}, ${Math.round(100 * t.share)}%</div>
      </md-menu-item>`;
		return v`<span class="anchor">
      <button id="anchor" class="chip ${o || a ? "selected" : ""}" style=${c ? `--gc: var(--g${c})` : ""} aria-haspopup="menu"
          aria-label=${o ? `Persona: ${o.alias}, ${o.title}. Change` : a ? `Persona group: ${a.label}. Change` : "Persona: all visitors. Choose a persona"}
          @click=${() => {
			let e = this.renderRoot.querySelector("md-menu");
			e && (e.open = !e.open);
		}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${o ? v`<span class="av">${C(e.avatar(o, 24))}</span>` : a ? v`<span class="gav" style="--gc:var(--g${a.color});--gs:var(--md-shape-${r[a.color] || "circle"})">${C(ICON(a.icon))}</span>` : C(ICON("users"))}
        <span class="label">${o ? v`${o.alias}<span class="title">, ${o.title}</span>` : a ? v`${a.label}<span class="title"> (group)</span>` : "Persona"}</span>
        ${o || a ? x : C(ICON("arrow-drop-down"))}
      </button>
      ${o || a ? v`<button class="clear" style=${c ? `--gc: var(--g${c})` : ""} aria-label="Show all visitors" @click=${() => this.pick("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${C(ICON("close"))}</button>` : x}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope === "all"} @click=${() => this.pick("all")}>
          <span slot="start" class="av">${C(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${n.length ? n.map((e) => v`<md-divider role="separator" tabindex="-1"></md-divider>
            <md-menu-item ?selected=${this.scope === `group:${e.id}`} @click=${() => this.pick(`group:${e.id}`)}>
              <span slot="start" class="gav" style="--gc:var(--g${e.color});--gs:var(--md-shape-${r[e.color] || "circle"})">${C(ICON(e.icon))}</span>
              <div slot="headline">${e.label} (group)</div>
              <div slot="supporting-text">${Math.round(100 * e.share)}% of engaged visitors · ${e.personas.length} persona${e.personas.length === 1 ? "" : "s"}</div>
            </md-menu-item>
            ${e.personas.map((e) => t.personas.find((t) => t.id === e)).filter(Boolean).map(l)}`) : t.personas.map(l)}
      </md-menu></span>
      ${n.length ? v`<span class="scope-strip" role="group" aria-label="Persona group quick filter">
        ${n.map((e) => {
			let t = s?.id === e.id;
			return v`<button type="button" class="gpill" style="--gc:var(--g${e.color})" aria-pressed=${t ? "true" : "false"}
            @click=${() => this.pick(this.scope === `group:${e.id}` ? "all" : `group:${e.id}`)}>
            <span class="dot" aria-hidden="true"></span><span>${e.label}</span><span class="pct">${Math.round(100 * e.share)}%</span></button>`;
		})}
        ${s && s.personas.length > 1 ? v`<span class="sub-sep" aria-hidden="true"></span>
          ${s.personas.map((e) => t.personas.find((t) => t.id === e)).filter(Boolean).map((e) => v`
            <button type="button" class="gpill" style="--gc:var(--g${s.color})" aria-pressed=${this.scope === e.id ? "true" : "false"}
              @click=${() => this.pick(this.scope === e.id ? `group:${s.id}` : e.id)}>
              <span>${e.alias}</span><span class="pct">${Math.round(100 * e.share)}%</span></button>`)}` : x}
      </span>` : x}`;
	}
	static {
		this.styles = [xr, Fr];
	}
};
customElements.define("uxa-persona-filter", Ir);
// src/components/period-filter.ts
var Lr = (e) => `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
function Rr(e, t = /* @__PURE__ */ new Date()) {
	let n = [], r = e ? /* @__PURE__ */ new Date(`${e}T00:00:00`) : null;
	for (let e = 1; e <= 4; e++) {
		let i = new Date(t.getFullYear(), t.getMonth() - e, 1), a = new Date(i.getFullYear(), i.getMonth() + 1, 0);
		if (r && a < r) break;
		n.push({
			token: `month:${i.getFullYear()}-${String(i.getMonth() + 1).padStart(2, "0")}`,
			label: i.toLocaleDateString("en-GB", {
				month: "long",
				year: "numeric"
			})
		});
	}
	return n;
}
var zr = class extends S {
	constructor(...e) {
		super(...e), this.data = null, this.period = "", this.tab = "overview", this.error = "";
	}
	static {
		this.properties = {
			data: { attribute: !1 },
			period: {},
			tab: {},
			error: { state: !0 }
		};
	}
	pick(e) {
		let t = z()?.state();
		z()?.navigate(this.tab, t?.scope, t?.item, e);
	}
	openCustom() {
		let e = this.renderRoot.querySelector("md-dialog"), t = this.data?.period, [n, r] = this.renderRoot.querySelectorAll("input[type=date]");
		t && n && r && (n.value = t.from, r.value = t.to), this.error = "", e && (e.open = !0);
	}
	applyCustom(e) {
		e.preventDefault();
		let [t, n] = this.renderRoot.querySelectorAll("input[type=date]");
		!t.value || !n.value ? this.error = "Choose both dates." : t.value > n.value ? this.error = "The first day has to come before the last day." : (this.renderRoot.querySelector("md-dialog").open = !1, this.pick(`${t.value}_${n.value}`));
	}
	render() {
		let e = this.data?.period;
		if (!e) return x;
		let t = !!this.period && !/^(\d+d|month(:\d{4}-\d{2})?)$/.test(this.period), n = !!this.period && this.period !== "30d", r = [
			["7d", "Last 7 days"],
			["", "Last 30 days"],
			["90d", "Last 90 days"],
			["month", "This month"]
		], i = (e, t) => v`<md-menu-item ?selected=${(this.period || "") === e}
        @click=${() => this.pick(e)}><div slot="headline">${t}</div></md-menu-item>`, a = Lr(/* @__PURE__ */ new Date());
		return v`<span class="anchor">
      <button id="anchor" class="chip ${n ? "selected" : ""}" aria-haspopup="menu"
          aria-label=${`Period: ${e.name}, ${e.label}. Change`} title=${`${e.label}, compared with ${e.previous.label}`}
          @click=${() => {
			let e = this.renderRoot.querySelector("md-menu");
			e && (e.open = !e.open);
		}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${C(ICON("calendar"))}<span class="label">${e.name}</span>
        ${n ? x : C(ICON("arrow-drop-down"))}
      </button>
      ${n ? v`<button class="clear" aria-label="Back to the last 30 days" @click=${() => this.pick("")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${C(ICON("close"))}</button>` : x}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        ${r.map(([e, t]) => i(e, t))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${Rr(e.data_from).map((e) => i(e.token, e.label))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        <md-menu-item ?selected=${t} @click=${() => this.openCustom()}><div slot="headline">Custom range…</div></md-menu-item>
      </md-menu>
      <md-dialog aria-label="Choose a period">
        <div slot="headline">Choose a period</div>
        <form slot="content" id="custom" method="dialog" @submit=${(e) => this.applyCustom(e)}>
          <p>Numbers cover these days. Changes compare them with the same number of days right before.</p>
          <div class="dates">
            <label>First day<input type="date" min=${e.data_from || ""} max=${a} required></label>
            <label>Last day<input type="date" min=${e.data_from || ""} max=${a} required></label>
          </div>
          ${this.error ? v`<p class="error" role="alert">${this.error}</p>` : x}
          ${e.data_from ? v`<p class="note">Data is stored from ${e.data_from}.</p>` : x}
        </form>
        <div slot="actions">
          <md-text-button form="custom" value="cancel" @click=${(e) => {
			e.preventDefault(), this.renderRoot.querySelector("md-dialog").open = !1;
		}}>Cancel</md-text-button>
          <md-text-button form="custom" type="submit">Apply</md-text-button>
        </div>
      </md-dialog></span>`;
	}
	static {
		this.styles = [
			xr,
			Fr,
			d`
    md-dialog { max-width: min(480px, calc(100vw - 48px)); --md-dialog-container-color: var(--md-sys-color-surface-container-high); }
    md-dialog p { margin: 0 0 16px; color: var(--md-sys-color-on-surface-variant); }
    .dates { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 420px) { .dates { grid-template-columns: 1fr; } }
    label { display: grid; gap: 4px; font-size: var(--md-sys-typescale-body-small-size); color: var(--md-sys-color-on-surface-variant); }
    input { font: inherit; font-size: var(--md-sys-typescale-body-large-size); color: var(--md-sys-color-on-surface); background: transparent;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-extra-small); padding: 12px; min-height: 48px; box-sizing: border-box; }
    input:focus { outline: 2px solid var(--md-sys-color-primary); outline-offset: -1px; border-color: transparent; }
    .error { color: var(--md-sys-color-error); margin-top: 12px; }
    .note { margin-top: 12px; font-size: var(--md-sys-typescale-body-small-size); }
  `
		];
	}
};
customElements.define("uxa-period-filter", zr);
// src/views/ui.ts
var B = () => z().h, V = (e) => e ? C(e) : x, H = (e, t = "", n = !1) => C(ICON(e, t, n)), U = class extends S {
	constructor(...e) {
		super(...e), this.data = null, this.scope = "all", this.item = "";
	}
	static {
		this.properties = {
			data: { attribute: !1 },
			scope: {},
			item: {}
		};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.classList.add("m3-view");
	}
	go(e, t, n, r = "") {
		Pr(n, () => {
			z()?.navigate(e, t, r), window.scrollTo(0, 0);
		}, ".m3-detail .m3-hero");
	}
};
function W(e, t, n, r) {
	let i = z(), a = i?.state?.(), o = a?.tab || "", s = !!i?.data?.()?.available?.organizations, c = a?.item ? void 0 : hr(o, s);
	return v`<header class="m3-page-head">
    <div class="m3-page-title">${c && c.items.length > 1 && c.items.some((e) => e.id === o) && c ? v`<nav class="m3-head-switcher" aria-label=${`${c.label} views`}>${c.items.map((t) => t.id === o ? v`<h1 class="m3-headline m3-head-active">${e}</h1>` : v`<a href=${t.id === "overview" ? "/" : `/${t.id}`} class="m3-head-sibling"
            @click=${(e) => {
		e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || (e.preventDefault(), i?.navigate(t.id, i.state().scope, ""), window.scrollTo(0, 0));
	}}>${t.label}</a>`)}</nav>` : v`<h1 class="m3-headline">${e}</h1>`}${n ? v`<div class="m3-page-trailing">${n}</div>` : x}</div>
    ${r ?? x}
    ${t ? v`<p class="m3-supporting">${t}</p>` : x}
  </header>`;
}
function Br(e, t, n) {
	return v`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${e.data} .scope=${e.scope} tab=${t}></uxa-persona-filter>
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${e.data} period=${z()?.state().period || ""} tab=${t}></uxa-period-filter>
      ${n ?? x}
    </div>
  </div>`;
}
function Vr(e, t) {
	return v`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-period-filter .data=${e.data} period=${z()?.state().period || ""} tab=${t}></uxa-period-filter></div>`;
}
function Hr(e, t = !0) {
	let n = e?.period;
	return n ? t ? `${n.label}, compared with ${n.previous.label}` : n.label : "";
}
function Ur(e, t, n = "Print or save as PDF") {
	let r = `export-${t}`;
	return v`<span class="m3-anchor m3-no-print">
    <md-icon-button id=${r} aria-label="Download or print" aria-haspopup="menu" title="Download or print"
      @click=${(e) => {
		let t = e.currentTarget.parentElement.querySelector("md-menu");
		t && (t.open = !t.open);
	}}>${H("download")}</md-icon-button>
    <md-menu anchor=${r} positioning="popover" anchor-corner="end-end" menu-corner="start-end">
      <md-menu-item @click=${() => {
		let n = z(), r = new URLSearchParams(n?.periodQuery?.() || "");
		e.scope && e.scope !== "all" && r.set("persona", e.scope), (navigator.language || "").toLowerCase().startsWith("de") && r.set("sep", ";");
		let i = r.toString();
		location.assign(`/api/export/${t}.csv${i ? `?${i}` : ""}`);
	}}><span slot="start">${H("table")}</span><div slot="headline">Download as CSV</div>
        <div slot="supporting-text">The tables on this page, for this period</div></md-menu-item>
      <md-menu-item @click=${() => setTimeout(() => window.print(), 50)}><span slot="start">${H("printer")}</span><div slot="headline">${n}</div>
        <div slot="supporting-text">This page as it looks, without the navigation</div></md-menu-item>
    </md-menu></span>`;
}
function G(e, t, n) {
	return v`<div class="m3-card-head"><span class="m3-icon-box">${H(e)}</span><h2>${t}</h2>${n ?? x}</div>`;
}
function K(e, t = "") {
	return v`<div class="m3-stats ${t}">${e.map((e) => {
		let t = v`<div class="m3-stat-label">${H(e.icon)}<span>${e.label}</span>${e.open ? H("arrow-right", "sm m3-stat-go") : x}</div>
      <div class="m3-stat-value">${e.value}</div>${V(e.delta)}`;
		return e.open ? v`<button class="m3-stat interactive" @click=${e.open} aria-label=${`${e.label}: ${e.value}. ${e.hint || "Show details"}`}>${t}</button>` : v`<div class="m3-stat">${t}</div>`;
	})}</div>`;
}
// src/views/overview.ts
function Wr(e, t) {
	let n = e.trends.periods, r = B();
	if (!n || !n.current) return x;
	let i = n.current, a = n.previous, o = (e, t, n) => e == null || t == null ? r.delta(null) : r.delta(e - t, n, { points: !0 });
	return K([
		{
			icon: "users",
			label: "Visitors",
			value: r.num(i.visitors),
			delta: r.delta(n.change.visitors, !0)
		},
		{
			icon: "target",
			label: "Key conversion rate",
			value: r.pct(i.conversion_rate, 1),
			delta: o(i.conversion_rate, a.conversion_rate, !0),
			open: t && (() => t("conversions")),
			hint: "See which goals it counts and how it is defined"
		},
		{
			icon: "circle-check",
			label: "Task success rate",
			value: r.pct(i.task_success_rate),
			delta: o(i.task_success_rate, a.task_success_rate, !0)
		},
		{
			icon: "triangle-alert",
			label: "Friction signals per visit",
			value: (i.friction_per_session ?? 0).toFixed(2),
			delta: r.delta(n.change.friction_per_session, !1)
		},
		{
			icon: "layers",
			label: "Pages per visit",
			value: (i.pages_per_session ?? 0).toFixed(1),
			delta: r.delta(n.change.pages_per_session, null)
		}
	]);
}
function Gr(e) {
	let t = B();
	return e.groups.map((n) => {
		let r = e.items.filter((e) => e.group === n.id);
		return r.length ? v`<section class="m3-card">${G(n.icon, n.label)}
      <ul class="m3-list">${r.map((e) => v`<li class="m3-list-item">
        <span class="m3-lead tone-${e.tone}">${H(t.TONE_ICON[e.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
          <div class="m3-list-supporting">${e.text} ${e.basis === "measured" ? x : V(t.ev({
			basis: e.basis,
			confidence: e.confidence,
			why: ""
		}, { compact: !0 }))}</div></div>
      </li>`)}</ul></section>` : x;
	});
}
function Kr(e) {
	return String(e || "?").split(/\s+/).map((e) => e[0] || "").slice(0, 2).join("").toUpperCase();
}
function qr(e) {
	let t = (e.trend?.weekly || []).filter((e) => e != null);
	if (t.length >= 2) return t.slice(-6);
	let n = (e.continuity?.history || []).map((e) => e.visitors).filter((e) => e != null);
	return n.length >= 2 ? n.slice(-6) : [e.visitors || 0, e.visitors || 0];
}
function Jr(e) {
	let t = e.trend?.change;
	if (t != null && Number.isFinite(t)) return t;
	let n = e.continuity?.history || [];
	return n.length >= 2 && n[n.length - 2].visitors > 0 ? (n[n.length - 1].visitors - n[n.length - 2].visitors) / n[n.length - 2].visitors : null;
}
function Yr(e) {
	if (e == null || !Number.isFinite(e)) return "–";
	let t = Math.round(e * 100);
	return `${t > 0 ? "+" : ""}${t}%`;
}
function Xr(e, t) {
	return !Number.isFinite(e) || e <= 0 ? 0 : Math.max(1, Math.min(5, Math.round(e / Math.max(2, t) * 5)));
}
function Zr(e, t, n = 68, r = 22) {
	let i = Math.min(...e) * .9, a = Math.max(...e) * 1.06 - i || 1, o = e.map((t, o) => [e.length === 1 ? n / 2 : o / (e.length - 1) * (n - 8) + 4, r - 4 - (t - i) / a * (r - 8)]), s = o.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join(" "), c = o[o.length - 1];
	return y`<svg class="ov-spark" width=${n} height=${r} viewBox=${`0 0 ${n} ${r}`} aria-hidden="true">
    <polyline fill="none" stroke=${t} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${s}></polyline>
    <circle cx=${c[0].toFixed(1)} cy=${c[1].toFixed(1)} r="2.8" fill=${t}></circle>
  </svg>`;
}
function Qr(e, t) {
	let n = Math.min(...e) * .85, r = Math.max(...e) * 1.1 - n || 1, i = e.map((t, i) => [
		e.length === 1 ? 140 : i / (e.length - 1) * 256 + 12,
		62 - (t - n) / r * 46,
		t
	]), a = i.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join(" ");
	return y`<svg class="ov-area-svg" viewBox=${"0 0 280 74"} aria-hidden="true">
    <polygon points=${`${i[0][0].toFixed(1)},68 ${a} ${i[i.length - 1][0].toFixed(1)},68`} fill=${t} fill-opacity="0.14"></polygon>
    <polyline points=${a} fill="none" stroke=${t} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></polyline>
    ${i.map(([e, n, r], a) => a === 0 || a === i.length - 1 || i.length <= 4 ? y`<circle cx=${e.toFixed(1)} cy=${n.toFixed(1)} r="3.2" fill=${t}></circle>
        <text x=${e.toFixed(1)} y=${Math.max(12, n - 7).toFixed(1)} text-anchor="middle" class="ov-svg-val">${r}</text>` : y`<circle cx=${e.toFixed(1)} cy=${n.toFixed(1)} r="2.5" fill=${t}></circle>`)}
  </svg>`;
}
function $r(e, t) {
	let n = 2 * Math.PI * 10, r = n * (1 - Math.max(0, Math.min(1, (e || 0) / .25)));
	return y`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${10} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${10} fill="none" stroke=${t} stroke-width="3"
      stroke-dasharray=${n.toFixed(1)} stroke-dashoffset=${r.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`;
}
var ei = class extends U {
	constructor(...e) {
		super(...e), this.spotlightId = "", this.radarIds = [], this.sortKey = "share", this.sortDir = -1, this.groupFilter = "all";
	}
	static {
		this.properties = {
			...U.properties,
			spotlightId: { state: !0 },
			radarIds: { state: !0 },
			sortKey: { state: !0 },
			sortDir: { state: !0 },
			groupFilter: { state: !0 }
		};
	}
	activePersonas(e) {
		let t = e.personas || [];
		if (e._group) {
			let n = new Set(e._group.personas || []);
			return t.filter((e) => n.has(e.id));
		}
		return t;
	}
	resolvedSpotlight(e) {
		if (!e.length) return null;
		let t = e.find((e) => e.id === this.spotlightId);
		if (t) return t;
		let n = e.filter((e) => (Jr(e) ?? -1e400) > 0);
		return n.length ? [...n].sort((e, t) => (Jr(t) ?? 0) - (Jr(e) ?? 0))[0] : [...e].sort((e, t) => (t.share || 0) - (e.share || 0))[0];
	}
	resolvedRadarIds(e) {
		let t = this.radarIds.filter((t) => e.some((e) => e.id === t));
		if (t.length) return t;
		let n = this.resolvedSpotlight(e), r = [...e].sort((e, t) => (t.share || 0) - (e.share || 0)), i = [];
		for (let e of r) i.length < 2 && i.push(e.id);
		return n && !i.includes(n.id) && i.length < 3 ? i.push(n.id) : r[2] && i.length < 3 && i.push(r[2].id), i;
	}
	toggleRadar(e, t) {
		this.spotlightId = e;
		let n = [...this.resolvedRadarIds(t)], r = n.indexOf(e);
		r === -1 ? (n.length >= 3 && n.shift(), n.push(e)) : n.length > 1 && n.splice(r, 1), this.radarIds = n;
	}
	setSort(e) {
		this.sortKey === e ? this.sortDir = this.sortDir === -1 ? 1 : -1 : (this.sortKey = e, this.sortDir = -1);
	}
	spotlightCard(e, t) {
		let n = B(), r = window.uxa, i = n.gc(e.group), a = Jr(e), o = qr(e), s = e.pains?.[0], c = e.team_card?.quote || e.summary;
		return v`<section class="m3-card ov-spotlight" style="--gc:${i}" aria-label=${`Spotlight: ${e.alias}`}>
      <div class="ov-spot-top">
        <span class="ov-pill-badge ${a != null && a > 0 ? "tone-pos" : ""}">
          ${t && a != null && a > 0 ? `Fastest-growing · ${Yr(a)}` : `${e.group.label}${a == null ? "" : ` · ${Yr(a)}`}`}
        </span>
        <span class="ov-muted-sm">${n.num(e.visitors)} visitors</span>
      </div>

      <div class="ov-spot-head">
        ${V(r.avatar(e, 52))}
        <div class="ov-spot-title">
          <h2>${e.alias}</h2>
          <p class="m3-supporting">${e.title}</p>
        </div>
      </div>

      ${c ? v`<p class="ov-spot-quote">${c}</p>` : x}

      <div class="ov-spot-chart">
        <div class="ov-spot-chart-label">Recent visitor trend</div>
        ${Qr(o, i)}
      </div>

      ${s ? v`<div class="ov-spot-pain">
        <span class="ov-spot-pain-head">${H("triangle-alert", "sm")} Top friction (${n.pct(s.share)})</span>
        <span>${s.statement}</span>
      </div>` : x}

      <div class="ov-spot-kpis">
        <div><span>Share</span><strong>${n.pct(e.share)}</strong></div>
        <div><span>Task success</span><strong>${n.pct(e.metrics?.task_success_rate)}</strong></div>
        <div><span>Converts</span><strong>${n.pct(e.metrics?.conversion_rate, 1)}</strong></div>
      </div>

      <div class="m3-actions ov-spot-actions">
        <md-filled-button @click=${() => this.go("personas", e.id)}>Open profile</md-filled-button>
        <button type="button" class="m3-btn-sec" @click=${() => this.go("journeys", e.id)}>Journey</button>
      </div>
    </section>`;
	}
	constellationCard(e, t, n) {
		let r = B(), i = t.map((e) => (e.metrics?.task_success_rate ?? .5) * 100), a = t.map((e) => e.metrics?.friction_per_session ?? 0), o = (e.metrics?.task_success_rate ?? i.reduce((e, t) => e + t, 0) / (i.length || 1) / 100) * 100, s = e.metrics?.friction_per_session ?? a.reduce((e, t) => e + t, 0) / (a.length || 1), c = Math.max(0, Math.floor((Math.min(...i, o) - 8) / 5) * 5), l = Math.min(100, Math.ceil((Math.max(...i, o) + 8) / 5) * 5), u = Math.max(15, l - c), d = Math.max(0, Math.floor((Math.min(...a, s) - .3) * 5) / 5), f = Math.ceil((Math.max(...a, s, .8) + .35) * 5) / 5, p = Math.max(.6, f - d), m = (e) => 52 + (e - c) / u * 542, h = (e) => 26 + (e - d) / p * 262, g = m(o), ee = h(s), te = [
			c + u * .15,
			c + u * .5,
			c + u * .85
		].map((e) => Math.round(e)), ne = [
			d + p * .15,
			d + p * .5,
			d + p * .85
		], re = e.groups || [], _ = t.map((e) => {
			let t = (e.metrics?.task_success_rate ?? .5) * 100, r = e.metrics?.friction_per_session ?? 0, i = Math.max(12, Math.min(22, Math.sqrt((e.share || .04) * 100) * 4.3));
			return {
				p: e,
				fr: r,
				cx: m(t),
				cy: h(r),
				r: i,
				firstName: String(e.alias || "").split(" ")[0],
				isSel: e.id === n.id,
				lx: 0,
				ly: 0,
				anchor: "middle"
			};
		});
		for (let e = 0; e < 6; e++) for (let e = 0; e < _.length; e++) for (let t = e + 1; t < _.length; t++) {
			let n = _[e], r = _[t], i = r.cx - n.cx, a = r.cy - n.cy, o = Math.hypot(i, a) || .01, s = n.r + r.r + 4;
			if (o < s) {
				let e = Math.min(2.5, (s - o) / 2), t = i / o, c = a / o;
				n.cx = Math.max(52 + n.r, Math.min(594 - n.r, n.cx - t * e)), n.cy = Math.max(26 + n.r, Math.min(288 - n.r, n.cy - c * e)), r.cx = Math.max(52 + r.r, Math.min(594 - r.r, r.cx + t * e)), r.cy = Math.max(26 + r.r, Math.min(288 - r.r, r.cy + c * e));
			}
		}
		let ie = [];
		for (let e of _) {
			let t = Math.max(36, e.firstName.length * 7.2), n = [
				{
					x: e.cx,
					y: e.cy - e.r - 7,
					anchor: "middle",
					x1: e.cx - t / 2,
					y1: e.cy - e.r - 7 - 13,
					x2: e.cx + t / 2,
					y2: e.cy - e.r - 5
				},
				{
					x: e.cx,
					y: e.cy + e.r + 14,
					anchor: "middle",
					x1: e.cx - t / 2,
					y1: e.cy + e.r + 2,
					x2: e.cx + t / 2,
					y2: e.cy + e.r + 15
				},
				{
					x: e.cx + e.r + 7,
					y: e.cy + 4,
					anchor: "start",
					x1: e.cx + e.r + 6,
					y1: e.cy - 8,
					x2: e.cx + e.r + 7 + t,
					y2: e.cy + 6
				},
				{
					x: e.cx - e.r - 7,
					y: e.cy + 4,
					anchor: "end",
					x1: e.cx - e.r - 7 - t,
					y1: e.cy - 8,
					x2: e.cx - e.r - 6,
					y2: e.cy + 6
				}
			], r = n[0], i = 1e400;
			for (let t of n) {
				let n = 0;
				(t.x1 < 52 || t.x2 > 594 || t.y1 < 26 || t.y2 > 288) && (n += 200);
				for (let r of _) {
					if (r === e) continue;
					let i = Math.max(t.x1, Math.min(r.cx, t.x2)), a = Math.max(t.y1, Math.min(r.cy, t.y2)), o = Math.hypot(r.cx - i, r.cy - a);
					o < r.r + 5 && (n += 100 + (r.r + 5 - o) * 10);
				}
				for (let e of ie) t.x2 < e.x1 - 3 || t.x1 > e.x2 + 3 || t.y2 < e.y1 - 2 || t.y1 > e.y2 + 2 || (n += 90);
				n < i && (i = n, r = t);
			}
			e.lx = r.x, e.ly = r.y, e.anchor = r.anchor, ie.push({
				x1: r.x1,
				y1: r.y1,
				x2: r.x2,
				y2: r.y2
			});
		}
		return _.sort((e, t) => +!!e.isSel - !!t.isSel), v`<section class="m3-card ov-constellation" aria-labelledby="ov-const-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-const-h" class="ov-card-title">Persona Health Constellation</h2>
          <p class="m3-supporting">Task success vs. friction per visit · Size = visitor share · Shape = persona group · Click a persona to inspect</p>
        </div>
        <span class="ov-chip-note">Dashed lines = site average</span>
      </div>

      <div class="ov-svg-wrap">
        <svg class="ov-const-svg" viewBox=${"0 0 620 330"} role="group" aria-label="Persona Health Constellation scatter plot">
          <!-- Quadrant tints -->
          <rect x=${g.toFixed(1)} y=${26} width=${Math.max(0, 594 - g).toFixed(1)} height=${Math.max(0, ee - 26).toFixed(1)}
            fill="var(--md-sys-color-success)" fill-opacity="0.07" rx="4"></rect>
          <rect x=${52} y=${ee.toFixed(1)} width=${Math.max(0, g - 52).toFixed(1)} height=${Math.max(0, 288 - ee).toFixed(1)}
            fill="var(--md-sys-color-error)" fill-opacity="0.07" rx="4"></rect>

          <!-- Quadrant labels -->
          <text x=${586} y=${42} text-anchor="end" class="ov-quad-good">Thriving &amp; smooth</text>
          <text x=${60} y=${278} text-anchor="start" class="ov-quad-bad">High-friction priority</text>

          <!-- Site average crosshairs -->
          <line x1=${g.toFixed(1)} y1=${26} x2=${g.toFixed(1)} y2=${288} stroke="var(--md-sys-color-outline-variant)" stroke-width="1.5" stroke-dasharray="4 4"></line>
          <line x1=${52} y1=${ee.toFixed(1)} x2=${594} y2=${ee.toFixed(1)} stroke="var(--md-sys-color-outline-variant)" stroke-width="1.5" stroke-dasharray="4 4"></line>

          <!-- Axes -->
          <line x1=${52} y1=${288} x2=${594} y2=${288} stroke="var(--md-sys-color-outline-variant)" stroke-width="1"></line>
          <line x1=${52} y1=${26} x2=${52} y2=${288} stroke="var(--md-sys-color-outline-variant)" stroke-width="1"></line>

          <!-- Ticks -->
          ${te.map((e) => y`<text x=${m(e).toFixed(1)} y=${304} text-anchor="middle" class="ov-axis-tick">${e}%</text>`)}
          <text x=${323 .toFixed(1)} y=${325} text-anchor="middle" class="ov-axis-label">Task success rate →</text>

          ${ne.map((e) => y`<text x=${44} y=${(h(e) + 4).toFixed(1)} text-anchor="end" class="ov-axis-tick">${e.toFixed(1)}</text>`)}
          <text x="15" y=${157 .toFixed(1)} text-anchor="middle" class="ov-axis-label"
            transform=${`rotate(-90 15 ${157 .toFixed(1)})`}>← Less friction / More friction →</text>

          <!-- Persona Nodes -->
          ${_.map(({ p: e, fr: t, cx: n, cy: i, r: a, firstName: o, isSel: s, lx: c, ly: l, anchor: u }) => {
			let d = r.gc(e.group), f = e.group?.color || 1, p = s ? .34 : .2, m = s ? 2.8 : 1.75, h;
			return h = f === 1 ? y`<circle cx=${n.toFixed(1)} cy=${i.toFixed(1)} r=${a.toFixed(1)} fill=${d} fill-opacity=${p} stroke=${d} stroke-width=${m}></circle>` : f === 2 ? y`<rect x=${(n - a).toFixed(1)} y=${(i - a).toFixed(1)} width=${(a * 2).toFixed(1)} height=${(a * 2).toFixed(1)} rx=${Math.round(a * .42)} fill=${d} fill-opacity=${p} stroke=${d} stroke-width=${m}></rect>` : f === 3 ? y`<polygon points=${`${n.toFixed(1)},${(i - a * 1.15).toFixed(1)} ${(n + a * 1.15).toFixed(1)},${i.toFixed(1)} ${n.toFixed(1)},${(i + a * 1.15).toFixed(1)} ${(n - a * 1.15).toFixed(1)},${i.toFixed(1)}`} fill=${d} fill-opacity=${p} stroke=${d} stroke-width=${m}></polygon>` : y`<polygon points=${[
				0,
				1,
				2,
				3,
				4,
				5
			].map((e) => {
				let t = Math.PI / 3 * e - Math.PI / 6;
				return `${(n + a * Math.cos(t)).toFixed(1)},${(i + a * Math.sin(t)).toFixed(1)}`;
			}).join(" ")} fill=${d} fill-opacity=${p} stroke=${d} stroke-width=${m}></polygon>`, y`<g class="ov-bubble ${s ? "selected" : ""}" role="button" tabindex="0"
              aria-label=${`${e.alias}: ${r.pct(e.share)} share, ${r.pct(e.metrics?.task_success_rate)} task success, ${t.toFixed(2)} friction per visit`}
              @click=${() => {
				this.spotlightId = e.id;
			}}
              @keydown=${(t) => {
				(t.key === "Enter" || t.key === " ") && (t.preventDefault(), this.spotlightId = e.id);
			}}>
              ${s ? y`<circle cx=${n.toFixed(1)} cy=${i.toFixed(1)} r=${(a + 5).toFixed(1)} fill="none" stroke="var(--md-sys-color-primary)" stroke-width="1.6" stroke-dasharray="3 3"></circle>` : x}
              ${h}
              <text x=${n.toFixed(1)} y=${(i + 4).toFixed(1)} text-anchor="middle" class="ov-bubble-init">${Kr(e.alias)}</text>
              <text x=${c.toFixed(1)} y=${l.toFixed(1)} text-anchor=${u} class="ov-bubble-name ${s ? "bold" : ""}">${o}</text>
            </g>`;
		})}
        </svg>
      </div>

      ${re.length ? v`<div class="ov-legend" aria-label="Persona group shapes">
        ${re.map((e) => v`<span class="ov-legend-item" style="--gc:${r.gc(e)}">
          <span class="ov-shape-key s${e.color || 1}" aria-hidden="true"></span>${e.label} (${r.pct(e.share)})
        </span>`)}
      </div>` : x}
    </section>`;
	}
	mosaicCard(e, t, n) {
		let r = B(), i = window.uxa;
		return v`<section class="m3-card ov-mosaic" aria-labelledby="ov-mosaic-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-mosaic-h" class="ov-card-title">Audience Share Mosaic</h2>
          <p class="m3-supporting">Tile width reflects share of engaged visitors${e.metrics?.bounced_visitors ? ` (${r.num(e.metrics.bounced_visitors)} single-page exits excluded)` : ""} · Click a tile to compare on the radar</p>
        </div>
      </div>

      <div class="ov-mosaic-grid">
        ${t.map((e) => {
			let a = r.gc(e.group), o = n.includes(e.id), s = Jr(e), c = Math.round((e.share || 0) * 100), l = Math.round((e.metrics?.task_success_rate ?? 0) * 100), u = Math.max(28, Math.min(58, Math.round(c * 1.9)));
			return v`<button type="button" class="ov-tile ${o ? "on" : ""}" style="flex:${Math.max(8, c)} 1 ${u}%;--gc:${a}"
            aria-pressed=${o ? "true" : "false"}
            @click=${() => this.toggleRadar(e.id, t)}>
            <div class="ov-tile-top">
              ${V(i.avatar(e, 30))}
              ${s == null ? x : v`<span class="ov-tile-chg ${s >= 0 ? "tone-pos" : "tone-neg"}">${Yr(s)}</span>`}
            </div>
            <div class="ov-tile-body">
              <span class="ov-tile-name">${e.alias}</span>
              <span class="ov-tile-meta">${r.pct(e.share)} · ${r.num(e.visitors)}</span>
            </div>
            <div class="ov-tile-bar" aria-hidden="true"><span style="width:${l}%"></span></div>
          </button>`;
		})}
      </div>
    </section>`;
	}
	radarCard(e, t) {
		let n = B(), r = Math.max(.15, ...e.map((e) => e.share || 0)), i = Math.max(.1, ...e.map((e) => e.metrics?.conversion_rate || 0)), a = Math.max(1.8, ...e.map((e) => e.metrics?.friction_per_session || 0)), o = Math.max(.25, ...e.map((e) => Math.max(0, Jr(e) || 0))), s = [
			{
				label: "Audience share",
				get: (e) => (e.share || 0) / r
			},
			{
				label: "Conversion",
				get: (e) => (e.metrics?.conversion_rate || 0) / i
			},
			{
				label: "Task success",
				get: (e) => e.metrics?.task_success_rate ?? .5
			},
			{
				label: "Smoothness",
				get: (e) => Math.max(.08, 1 - (e.metrics?.friction_per_session || 0) / (a * 1.15))
			},
			{
				label: "Intent depth",
				get: (e) => (e.metrics?.avg_intent || 50) / 100
			},
			{
				label: "Momentum",
				get: (e) => Math.max(.1, ((Jr(e) ?? 0) + o * .4) / (o * 1.4))
			}
		], c = (e) => Math.PI * 2 * e / s.length - Math.PI / 2, l = t.map((t) => e.find((e) => e.id === t)).filter(Boolean), u = [
			"var(--g1)",
			"var(--g2)",
			"var(--g3)"
		], d = [
			"",
			"6 3",
			"2 3"
		];
		return v`<section class="m3-card ov-radar" aria-labelledby="ov-radar-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-radar-h" class="ov-card-title">Behavioral Fingerprint Comparison</h2>
          <p class="m3-supporting">Compare up to 3 personas across 6 dimensions · Toggle pills below</p>
        </div>
        <div class="ov-radar-keys">
          ${l.map((e, t) => v`<span class="ov-radar-key">
            <span class="ov-radar-swatch d${t}" style="--rc:${u[t % 3]}" aria-hidden="true"></span>
            ${String(e.alias).split(" ")[0]}
          </span>`)}
        </div>
      </div>

      <div class="ov-radar-layout">
        <svg class="ov-radar-svg" viewBox="0 0 380 305" role="img"
          aria-label=${`Radar chart comparing ${l.map((e) => e.alias).join(", ")} across 6 behavioral metrics`}>
          ${[
			.33,
			.66,
			1
		].map((e) => y`<polygon points=${s.map((t, n) => `${(190 + 100 * e * Math.cos(c(n))).toFixed(1)},${(152 + 100 * e * Math.sin(c(n))).toFixed(1)}`).join(" ")} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="1"></polygon>`)}
          ${s.map((e, t) => {
			let n = c(t), r = 190 + 100 * Math.cos(n), i = 152 + 100 * Math.sin(n), a = 190 + 118 * Math.cos(n), o = 152 + 116 * Math.sin(n), s = Math.abs(Math.cos(n)) < .2 ? "middle" : Math.cos(n) > 0 ? "start" : "end";
			return y`<line x1=${190} y1=${152} x2=${r.toFixed(1)} y2=${i.toFixed(1)} stroke="var(--md-sys-color-outline-variant)" stroke-width="1"></line>
              <text x=${a.toFixed(1)} y=${(o + 4).toFixed(1)} text-anchor=${s} class="ov-axis-tick">${e.label}</text>`;
		})}
          ${l.map((e, t) => {
			let n = u[t % 3];
			return y`<polygon points=${s.map((t, n) => {
				let r = Math.max(.08, Math.min(1, t.get(e))), i = c(n);
				return `${(190 + 100 * r * Math.cos(i)).toFixed(1)},${(152 + 100 * r * Math.sin(i)).toFixed(1)}`;
			}).join(" ")} fill=${n} fill-opacity="0.18" stroke=${n} stroke-width="2.2" stroke-dasharray=${d[t % 3]}></polygon>`;
		})}
        </svg>

        <div class="ov-radar-picker">
          <div class="ov-muted-sm">Select up to 3 personas</div>
          <div class="ov-pill-wrap">
            ${e.map((n) => {
			let r = t.indexOf(n.id), i = r !== -1;
			return v`<button type="button" class="ov-pick-pill ${i ? "on" : ""}" aria-pressed=${i ? "true" : "false"}
                @click=${() => this.toggleRadar(n.id, e)}>
                ${i ? v`<span class="ov-pick-dot" style="background:${u[r % 3]}" aria-hidden="true"></span>` : x}
                ${String(n.alias).split(" ")[0]}
              </button>`;
		})}
          </div>
          ${l.length >= 2 ? v`<p class="m3-note">
            ${l.map((e) => `${String(e.alias).split(" ")[0]}: ${n.pct(e.metrics?.conversion_rate, 1)} conv · ${n.pct(e.metrics?.task_success_rate)} task`).join(" · ")}
          </p>` : x}
        </div>
      </div>
    </section>`;
	}
	scorecardCard(e, t, n) {
		let r = B(), i = window.uxa, a = Math.round((e.metrics?.task_success_rate ?? .7) * 100), o = Math.max(1.5, ...t.map((e) => e.metrics?.friction_per_session || 0)), s = (e, t) => t === "share" ? e.share || 0 : t === "change" ? Jr(e) ?? -999 : t === "taskSuccess" ? e.metrics?.task_success_rate ?? -1 : t === "friction" ? e.metrics?.friction_per_session ?? 0 : e.metrics?.conversion_rate ?? 0, c = t.filter((t) => e._group || this.groupFilter === "all" || t.group?.id === this.groupFilter).sort((e, t) => (s(e, this.sortKey) - s(t, this.sortKey)) * this.sortDir), l = (e, t, n = !1) => {
			let r = this.sortKey === e, i = r ? this.sortDir === -1 ? " ↓" : " ↑" : "";
			return v`<button type="button" class="ov-sort-btn ${r ? "on" : ""} ${n ? "right" : ""}"
        aria-sort=${r ? this.sortDir === -1 ? "descending" : "ascending" : "none"}
        @click=${() => this.setSort(e)}>${t}${i}</button>`;
		};
		return v`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Inline weekly sparklines, task-success bullet bars (tick = ${a}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${!e._group && e.groups?.length > 1 ? v`<div class="ov-group-filters" role="group" aria-label="Filter scorecard by persona group">
          <button type="button" class="m3-sort-pill ${this.groupFilter === "all" ? "active" : ""}" @click=${() => {
			this.groupFilter = "all";
		}}>All (${t.length})</button>
          ${e.groups.map((e) => v`<button type="button" class="m3-sort-pill ${this.groupFilter === e.id ? "active" : ""}"
            @click=${() => {
			this.groupFilter = this.groupFilter === e.id ? "all" : e.id;
		}}>${e.label}</button>`)}
        </div>` : x}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table">
          <thead>
            <tr>
              <th scope="col">${l("share", "Persona & Share")}</th>
              <th scope="col">${l("change", "Weekly Trend")}</th>
              <th scope="col">${l("taskSuccess", "Task Success")}</th>
              <th scope="col">${l("friction", "Friction")}</th>
              <th scope="col" class="right">${l("conv", "Converts", !0)}</th>
              <th scope="col" class="right"><span class="ov-th-plain">Profile</span></th>
            </tr>
          </thead>
          <tbody>
            ${c.map((e) => {
			let t = r.gc(e.group), s = Jr(e), c = Math.round((e.metrics?.task_success_rate ?? 0) * 100), l = e.metrics?.friction_per_session ?? 0, u = Xr(l, o);
			return v`<tr class=${e.id === n.id ? "active" : ""}>
                <td>
                  <button type="button" class="ov-row-persona" style="--gc:${t}" @click=${() => {
				this.spotlightId = e.id;
			}}>
                    ${V(i.avatar(e, 34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${e.alias}</span>
                      <span class="ov-row-sub">${r.pct(e.share)} · ${r.num(e.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${Zr(qr(e), t)}
                    <span class="ov-num ${s != null && s > 0 ? "tone-pos" : s != null && s < 0 ? "tone-neg" : ""}">${Yr(s)}</span>
                  </div>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${c}%;background:${t}"></span>
                      <span class="ov-bullet-avg" style="left:${a}%" title=${`Site average ${a}%`}></span>
                    </div>
                    <span class="ov-num">${r.pct(e.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[
				1,
				2,
				3,
				4,
				5
			].map((e) => v`<i class=${e <= u ? u >= 4 ? "hot" : "warm" : ""}></i>`)}
                    </span>
                    <span class="ov-num ${u >= 4 ? "tone-neg" : ""}">${l.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${r.pct(e.metrics?.conversion_rate, 1)}</span>
                    ${$r(e.metrics?.conversion_rate || 0, t)}
                  </div>
                </td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${() => this.go("personas", e.id)} aria-label=${`Open ${e.alias}'s profile`}>Open</button>
                </td>
              </tr>`;
		})}
          </tbody>
        </table>
      </div>
    </section>`;
	}
	journeyRibbonCard(e) {
		let t = B(), n = window.uxa, r = e.filter((e) => e.journey_map?.stages?.length).slice(0, 4);
		return r.length ? v`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${r.map((e) => v`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${t.gc(e.group)}" @click=${() => this.go("journeys", e.id)}>
            ${V(n.avatar(e, 28))}<span>${e.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${e.journey_map.stages.slice(0, 5).map((e) => v`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${t.cap(e.stage)}</span>
                <span class="ov-feel-dot ${e.feeling || "neutral"}" title=${t.cap(e.feeling || "neutral")} aria-label=${t.cap(e.feeling || "neutral")}></span>
              </div>
              <strong>${t.pct(e.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>` : x;
	}
	render() {
		let e = z()?.data?.() || this.data;
		if (!e) return x;
		let t = e.personas || [], n = t.length >= 2, r = n ? this.resolvedSpotlight(t) : null, i = n ? this.resolvedRadarIds(t) : [], a = n && (!this.spotlightId || this.spotlightId === r?.id);
		return v`
      ${W("Overview", Hr(e), Ur(this, "overview", "Print the report or save it as PDF"), Vr(this, "overview"))}
      ${e.has_demo === !1 && !e.metrics?.visitors && !e.personas?.length ? v`<section class="m3-card m3-banner">${H("database")}
        <p><strong>No visits for this site yet.</strong> ${z()?.can("admin") ? "Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data." : "An admin needs to connect a data source first. Every page fills in once there is data."}</p>
        ${z()?.can("admin") ? v`<md-text-button @click=${() => this.go("connectors", "all")}>Open connectors</md-text-button>` : x}</section>` : x}
      ${Wr(e, (e) => this.go(e))}

      ${n && r ? v`
        <div class="ov-bento-hero">
          ${this.spotlightCard(r, a)}
          ${this.constellationCard(e, t, r)}
        </div>

        <div class="ov-bento-compare">
          ${this.mosaicCard(e, t, i)}
          ${this.radarCard(t, i)}
        </div>

        ${this.scorecardCard(e, t, r)}

        ${this.journeyRibbonCard(t)}
      ` : x}

      <div class="m3-feed single">
        <div class="m3-feed-main">${Gr(e.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${V(B().whoCards(e, null))}`;
	}
};
customElements.define("uxa-overview", ei);
// node_modules/@material/web/labs/behaviors/focusable.js
var ti = Symbol("isFocusable"), ni = Symbol("privateIsFocusable"), ri = Symbol("externalTabIndex"), ii = Symbol("isUpdatingTabIndex"), ai = Symbol("updateTabIndex");
function oi(e) {
	var t, n, r;
	class i extends e {
		constructor() {
			super(...arguments), this[t] = !0, this[n] = null, this[r] = !1;
		}
		get [ti]() {
			return this[ni];
		}
		set [ti](e) {
			this[ti] !== e && (this[ni] = e, this[ai]());
		}
		connectedCallback() {
			super.connectedCallback(), this[ai]();
		}
		attributeChangedCallback(e, t, n) {
			e === "tabindex" ? (this.requestUpdate("tabIndex", Number(t ?? -1)), this[ii] || (this.hasAttribute("tabindex") ? this[ri] = this.tabIndex : (this[ri] = null, this[ai]()))) : super.attributeChangedCallback(e, t, n);
		}
		[(t = ni, n = ri, r = ii, ai)]() {
			let e = this[ti] ? 0 : -1, t = this[ri] ?? e;
			this[ii] = !0, this.tabIndex = t, this[ii] = !1;
		}
	}
	return w([E({ noAccessor: !0 })], i.prototype, "tabIndex", void 0), i;
}
// node_modules/@material/web/tabs/internal/tab.js
var si = Symbol("animateIndicator"), ci = oi(S), li = class extends ci {
	get selected() {
		return this.active;
	}
	set selected(e) {
		this.active = e;
	}
	constructor() {
		super(), this.isTab = !0, this.active = !1, this.hasIcon = !1, this.iconOnly = !1, this.fullWidthIndicator = !1, this.internals = this.attachInternals(), this.internals.role = "tab", this.addEventListener("keydown", this.handleKeydown.bind(this));
	}
	render() {
		let e = v`<div class="indicator"></div>`;
		return v`<div
      class="button"
      role="presentation"
      @click=${this.handleContentClick}>
      <md-focus-ring part="focus-ring" inward .control=${this}></md-focus-ring>
      <md-elevation part="elevation"></md-elevation>
      <md-ripple .control=${this}></md-ripple>
      <div
        class="content ${A(this.getContentClasses())}"
        role="presentation">
        <slot name="icon" @slotchange=${this.handleIconSlotChange}></slot>
        <slot @slotchange=${this.handleSlotChange}></slot>
        ${this.fullWidthIndicator ? x : e}
      </div>
      ${this.fullWidthIndicator ? e : x}
    </div>`;
	}
	getContentClasses() {
		return {
			"has-icon": this.hasIcon,
			"has-label": !this.iconOnly
		};
	}
	updated() {
		this.internals.ariaSelected = String(this.active);
	}
	async handleKeydown(e) {
		await 0, e.defaultPrevented || (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.click());
	}
	handleContentClick(e) {
		e.stopPropagation(), this.click();
	}
	[si](e) {
		if (!this.indicator) return;
		this.indicator.getAnimations().forEach((e) => {
			e.cancel();
		});
		let t = this.getKeyframes(e);
		t !== null && this.indicator.animate(t, {
			duration: 250,
			easing: pt.EMPHASIZED
		});
	}
	getKeyframes(e) {
		let t = ui();
		if (!this.active) return t ? [{ opacity: 1 }, { transform: "none" }] : null;
		let n = {}, r = e.indicator?.getBoundingClientRect() ?? {}, i = r.left, a = r.width, o = this.indicator.getBoundingClientRect(), s = o.left, c = a / o.width;
		return !t && i !== void 0 && s !== void 0 && !isNaN(c) ? n.transform = `translateX(${(i - s).toFixed(4)}px) scaleX(${c.toFixed(4)})` : n.opacity = 0, [n, { transform: "none" }];
	}
	handleSlotChange() {
		this.iconOnly = !1;
		for (let e of this.assignedDefaultNodes) {
			let t = e.nodeType === Node.TEXT_NODE && !!e.wholeText.match(/\S/);
			if (e.nodeType === Node.ELEMENT_NODE || t) return;
		}
		this.iconOnly = !0;
	}
	handleIconSlotChange() {
		this.hasIcon = this.assignedIcons.length > 0;
	}
};
w([E({
	type: Boolean,
	reflect: !0,
	attribute: "md-tab"
})], li.prototype, "isTab", void 0), w([E({
	type: Boolean,
	reflect: !0
})], li.prototype, "active", void 0), w([E({ type: Boolean })], li.prototype, "selected", null), w([E({
	type: Boolean,
	attribute: "has-icon"
})], li.prototype, "hasIcon", void 0), w([E({
	type: Boolean,
	attribute: "icon-only"
})], li.prototype, "iconOnly", void 0), w([O(".indicator")], li.prototype, "indicator", void 0), w([D()], li.prototype, "fullWidthIndicator", void 0), w([it({ flatten: !0 })], li.prototype, "assignedDefaultNodes", void 0), w([k({
	slot: "icon",
	flatten: !0
})], li.prototype, "assignedIcons", void 0);
function ui() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
// node_modules/@material/web/tabs/internal/tabs.js
var di = class extends S {
	get activeTab() {
		return this.tabs.find((e) => e.active) ?? null;
	}
	set activeTab(e) {
		e && this.activateTab(e);
	}
	get activeTabIndex() {
		return this.tabs.findIndex((e) => e.active);
	}
	set activeTabIndex(e) {
		let t = () => {
			let t = this.tabs[e];
			t && this.activateTab(t);
		};
		this.slotElement ? t() : this.updateComplete.then(t);
	}
	get focusedTab() {
		return this.tabs.find((e) => e.matches(":focus-within"));
	}
	constructor() {
		super(), this.autoActivate = !1, this.internals = this.attachInternals(), this.internals.role = "tablist", this.addEventListener("keydown", this.handleKeydown.bind(this)), this.addEventListener("keyup", this.handleKeyup.bind(this)), this.addEventListener("focusout", this.handleFocusout.bind(this));
	}
	async scrollToTab(e) {
		await this.updateComplete;
		let { tabs: t } = this;
		if (e ??= this.activeTab, !e || !t.includes(e) || !this.tabsScrollerElement) return;
		for (let e of this.tabs) await e.updateComplete;
		let n = e.offsetLeft, r = e.offsetWidth, i = this.scrollLeft, a = this.offsetWidth, o = n - 48, s = n + r - a + 48, c = Math.min(o, Math.max(s, i)), l = this.focusedTab ? "auto" : "instant";
		this.tabsScrollerElement.scrollTo({
			behavior: l,
			top: 0,
			left: c
		});
	}
	render() {
		return v`
      <div class="tabs">
        <slot
          @slotchange=${this.handleSlotChange}
          @click=${this.handleTabClick}></slot>
      </div>
      <md-divider part="divider"></md-divider>
    `;
	}
	async handleTabClick(e) {
		let t = e.target;
		await 0, e.defaultPrevented || !fi(t) || t.active || this.activateTab(t);
	}
	activateTab(e) {
		let { tabs: t } = this, n = this.activeTab;
		if (t.includes(e) && n !== e) {
			for (let n of t) n.active = n === e;
			if (n) {
				if (!this.dispatchEvent(new Event("change", {
					bubbles: !0,
					cancelable: !0
				}))) {
					for (let e of t) e.active = e === n;
					return;
				}
				e[si](n);
			}
			this.updateFocusableTab(e), this.scrollToTab(e);
		}
	}
	updateFocusableTab(e) {
		for (let t of this.tabs) t.tabIndex = t === e ? 0 : -1;
	}
	async handleKeydown(e) {
		await 0;
		let t = e.key === "ArrowLeft", n = e.key === "ArrowRight", r = e.key === "Home", i = e.key === "End";
		if (e.defaultPrevented || !t && !n && !r && !i) return;
		let { tabs: a } = this;
		if (a.length < 2) return;
		e.preventDefault();
		let o;
		if (r || i) o = r ? 0 : a.length - 1;
		else {
			let e = getComputedStyle(this).direction === "rtl" ? t : n, { focusedTab: r } = this;
			if (!r) o = e ? 0 : a.length - 1;
			else {
				let t = this.tabs.indexOf(r);
				o = e ? t + 1 : t - 1, o >= a.length ? o = 0 : o < 0 && (o = a.length - 1);
			}
		}
		let s = a[o];
		s.focus(), this.autoActivate ? this.activateTab(s) : this.updateFocusableTab(s);
	}
	handleKeyup() {
		this.scrollToTab(this.focusedTab ?? this.activeTab);
	}
	handleFocusout() {
		if (this.matches(":focus-within")) return;
		let { activeTab: e } = this;
		e && this.updateFocusableTab(e);
	}
	handleSlotChange() {
		let e = this.tabs[0];
		!this.activeTab && e && this.activateTab(e), this.scrollToTab(this.activeTab);
	}
};
w([k({
	flatten: !0,
	selector: "[md-tab]"
})], di.prototype, "tabs", void 0), w([E({
	type: Number,
	attribute: "active-tab-index"
})], di.prototype, "activeTabIndex", null), w([E({
	type: Boolean,
	attribute: "auto-activate"
})], di.prototype, "autoActivate", void 0), w([O(".tabs")], di.prototype, "tabsScrollerElement", void 0), w([O("slot")], di.prototype, "slotElement", void 0);
function fi(e) {
	return e instanceof HTMLElement && e.hasAttribute("md-tab");
}
// node_modules/@material/web/tabs/internal/tabs-styles.cssresult.js
var pi = d`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;
pi.styleSheet;
// node_modules/@material/web/tabs/tabs.js
var mi = class extends di {};
mi.styles = [pi], mi = w([T("md-tabs")], mi);
// node_modules/@material/web/tabs/internal/secondary-tab.js
var hi = class extends li {
	constructor() {
		super(...arguments), this.fullWidthIndicator = !0;
	}
}, gi = d`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;
gi.styleSheet;
// node_modules/@material/web/tabs/internal/tab-styles.cssresult.js
var _i = d`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;
_i.styleSheet;
// node_modules/@material/web/tabs/secondary-tab.js
var vi = class extends hi {};
vi.styles = [_i, gi], vi = w([T("md-secondary-tab")], vi);
// node_modules/@material/web/button/internal/filled-tonal-button.js
var yi = class extends R {
	renderElevationOrOutline() {
		return v`<md-elevation part="elevation"></md-elevation>`;
	}
}, bi = d`:host{--_container-color: var(--md-filled-tonal-button-container-color, var(--md-sys-color-secondary-container, #e8def8));--_container-elevation: var(--md-filled-tonal-button-container-elevation, 0);--_container-height: var(--md-filled-tonal-button-container-height, 40px);--_container-shadow-color: var(--md-filled-tonal-button-container-shadow-color, var(--md-sys-color-shadow, #000));--_disabled-container-color: var(--md-filled-tonal-button-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-container-elevation: var(--md-filled-tonal-button-disabled-container-elevation, 0);--_disabled-container-opacity: var(--md-filled-tonal-button-disabled-container-opacity, 0.12);--_disabled-label-text-color: var(--md-filled-tonal-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filled-tonal-button-disabled-label-text-opacity, 0.38);--_focus-container-elevation: var(--md-filled-tonal-button-focus-container-elevation, 0);--_focus-label-text-color: var(--md-filled-tonal-button-focus-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-container-elevation: var(--md-filled-tonal-button-hover-container-elevation, 1);--_hover-label-text-color: var(--md-filled-tonal-button-hover-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-state-layer-color: var(--md-filled-tonal-button-hover-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-state-layer-opacity: var(--md-filled-tonal-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filled-tonal-button-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_label-text-font: var(--md-filled-tonal-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filled-tonal-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filled-tonal-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filled-tonal-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-container-elevation: var(--md-filled-tonal-button-pressed-container-elevation, 0);--_pressed-label-text-color: var(--md-filled-tonal-button-pressed-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-color: var(--md-filled-tonal-button-pressed-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-opacity: var(--md-filled-tonal-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-filled-tonal-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-filled-tonal-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-filled-tonal-button-focus-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-icon-color: var(--md-filled-tonal-button-hover-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_icon-color: var(--md-filled-tonal-button-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_icon-size: var(--md-filled-tonal-button-icon-size, 18px);--_pressed-icon-color: var(--md-filled-tonal-button-pressed-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_container-shape-start-start: var(--md-filled-tonal-button-container-shape-start-start, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-filled-tonal-button-container-shape-start-end, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-filled-tonal-button-container-shape-end-end, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-filled-tonal-button-container-shape-end-start, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-filled-tonal-button-leading-space, 24px);--_trailing-space: var(--md-filled-tonal-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-filled-tonal-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-filled-tonal-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-filled-tonal-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-filled-tonal-button-with-trailing-icon-trailing-space, 16px)}
`;
bi.styleSheet;
// node_modules/@material/web/button/filled-tonal-button.js
var xi = class extends yi {};
xi.styles = [
	ir,
	jr,
	bi
], xi = w([T("md-filled-tonal-button")], xi);
// node_modules/@material/web/button/internal/outlined-button.js
var Si = class extends R {
	renderElevationOrOutline() {
		return v`<div class="outline"></div>`;
	}
}, Ci = d`:host{--_container-height: var(--md-outlined-button-container-height, 40px);--_disabled-label-text-color: var(--md-outlined-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-outlined-button-disabled-label-text-opacity, 0.38);--_disabled-outline-color: var(--md-outlined-button-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-outline-opacity: var(--md-outlined-button-disabled-outline-opacity, 0.12);--_focus-label-text-color: var(--md-outlined-button-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-label-text-color: var(--md-outlined-button-hover-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-color: var(--md-outlined-button-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-opacity: var(--md-outlined-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-outlined-button-label-text-color, var(--md-sys-color-primary, #6750a4));--_label-text-font: var(--md-outlined-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-outlined-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-outlined-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-outlined-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_outline-color: var(--md-outlined-button-outline-color, var(--md-sys-color-outline, #79747e));--_outline-width: var(--md-outlined-button-outline-width, 1px);--_pressed-label-text-color: var(--md-outlined-button-pressed-label-text-color, var(--md-sys-color-primary, #6750a4));--_pressed-outline-color: var(--md-outlined-button-pressed-outline-color, var(--md-sys-color-outline, #79747e));--_pressed-state-layer-color: var(--md-outlined-button-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-opacity: var(--md-outlined-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-outlined-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-outlined-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-outlined-button-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-icon-color: var(--md-outlined-button-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-color: var(--md-outlined-button-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-size: var(--md-outlined-button-icon-size, 18px);--_pressed-icon-color: var(--md-outlined-button-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_container-shape-start-start: var(--md-outlined-button-container-shape-start-start, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-outlined-button-container-shape-start-end, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-outlined-button-container-shape-end-end, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-outlined-button-container-shape-end-start, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-outlined-button-leading-space, 24px);--_trailing-space: var(--md-outlined-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-outlined-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-outlined-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-outlined-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-outlined-button-with-trailing-icon-trailing-space, 16px);--_container-color: none;--_disabled-container-color: none;--_disabled-container-opacity: 0}.outline{inset:0;border-style:solid;position:absolute;box-sizing:border-box;border-color:var(--_outline-color);border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}:host(:active) .outline{border-color:var(--_pressed-outline-color)}:host(:is([disabled],[soft-disabled])) .outline{border-color:var(--_disabled-outline-color);opacity:var(--_disabled-outline-opacity)}@media(forced-colors: active){:host(:is([disabled],[soft-disabled])) .background{border-color:GrayText}:host(:is([disabled],[soft-disabled])) .outline{opacity:1}}.outline,md-ripple{border-width:var(--_outline-width)}md-ripple{inline-size:calc(100% - 2*var(--_outline-width));block-size:calc(100% - 2*var(--_outline-width));border-style:solid;border-color:rgba(0,0,0,0)}
`;
Ci.styleSheet;
// node_modules/@material/web/button/outlined-button.js
var wi = class extends Si {};
wi.styles = [ir, Ci], wi = w([T("md-outlined-button")], wi);
// src/views/fit.ts
var Ti = .3, Ei = .45, Di = .6, Oi = (e) => `${Math.round(100 * e)}%`, ki = (e) => e >= Di ? "Strong match" : e >= Ei ? "Moderate match" : e >= Ti ? "Weak match" : "No match", Ai = (e) => `Content mix ${Oi(e.topic)} · Role ${Oi(e.role)} · Tasks ${Oi(e.tasks)}`, ji = () => v`<details class="m3-expand"><summary>${H("info", "sm")}<span>How is the match calculated?</span>${H("arrow-drop-down", "m3-chevron")}</summary>
  <p class="m3-body">The match says how well a persona's description agrees with what one group of real visitors actually does on the website.
    It combines three comparisons:</p>
  <ul class="m3-bullets">
    <li><strong>Content mix (45%)</strong>: are the topics the persona should read the ones this group reads?</li>
    <li><strong>Role (40%)</strong>: what share of the group behaves like the persona's role, for example a researcher?</li>
    <li><strong>Tasks (15%)</strong>: does the group attempt the tasks the persona is expected to do?</li>
  </ul>
  <p class="m3-note">Below 30%: no match. 30 to 44%: weak, worth checking. 45 to 59%: moderate. 60% and up: strong.
    Each group is matched to at most one persona, best matches first. Behaviour alone can't prove who someone is, so even a strong match is a lead, not proof.</p>
</details>`;
// src/views/settings-ui.ts
async function q(e) {
	let t = await fetch(e);
	if (!t.ok) throw Error(`Something went wrong on the server (${t.status}). Try again`);
	return t.json();
}
async function Mi(e, t, n, r) {
	let i = await fetch(e, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(t)
	});
	if (!i.ok) {
		let e = `Something went wrong on the server (${i.status}). Try again`;
		try {
			e = (await i.json()).detail || e;
		} catch {}
		throw Error(e);
	}
	let a = await i.json();
	return await z()?.refresh(n), window.uxaUI?.snackbar(r), a;
}
var J = (e, t) => window.uxaUI?.alert(e, t instanceof Error ? t.message : String(t)), Ni = class extends U {
	constructor(...e) {
		super(...e), this.loaded = null, this.draft = null, this.error = "", this.url = "";
	}
	static {
		this.properties = {
			...U.properties,
			loaded: { state: !0 },
			draft: { state: !0 },
			error: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.reload();
	}
	async reload() {
		try {
			this.loaded = await q(this.url), this.draft = this.toDraft(this.loaded), this.error = "";
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	toDraft(e) {
		return {};
	}
	get dirty() {
		return JSON.stringify(this.draft) !== JSON.stringify(this.toDraft(this.loaded));
	}
	set(e) {
		this.draft = {
			...this.draft,
			...e
		};
	}
	saveBar(e) {
		return this.dirty ? v`<div class="m3-save-bar" role="region" aria-label="Unsaved changes">
      ${H("info", "sm")}<span>Unsaved changes. Saving rebuilds the analysis, which takes about 30 seconds.</span>
      <md-text-button @click=${() => {
			this.draft = this.toDraft(this.loaded);
		}}>Discard</md-text-button>
      <md-filled-button @click=${e}>Save</md-filled-button></div>` : x;
	}
	loading() {
		return this.error ? v`<section class="m3-card m3-banner error">${H("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.reload()}>Try again</md-text-button></section>` : v`<p class="m3-supporting">Loading…</p>`;
	}
}, Y = (e) => e.target.value, Pi = /* @__PURE__ */ new Set([
	"name",
	"title",
	"role",
	"description",
	"goals",
	"key_pages",
	"channels",
	"devices",
	"age",
	"gender"
]);
function Fi(e) {
	return JSON.parse(JSON.stringify(e || []));
}
function X(e) {
	return e == null ? "" : String(e);
}
function Ii(e) {
	return Array.isArray(e) ? e.map((e) => String(e)) : typeof e == "string" && e.trim() ? [e.trim()] : [];
}
function Li(e) {
	let t = e.replace(/_/g, " ").trim();
	return t ? t[0].toUpperCase() + t.slice(1) : e;
}
function Ri(e) {
	if (typeof e == "number") return e;
	if (!e) return 0;
	let t = String(e).match(/^team_(\d+)$/);
	return t ? Number(t[1]) : 0;
}
function zi(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) if (n === "goals" || n === "key_pages" || n === "channels" || n === "devices") {
		let e = Array.isArray(r) ? r.map((e) => String(e).trim()).filter(Boolean) : [];
		e.length && (t[n] = e);
	} else if (Pi.has(n)) {
		let e = X(r).trim();
		e && (t[n] = e);
	} else if (Array.isArray(r) && r.every((e) => typeof e == "string")) {
		let e = r.map((e) => e.trim()).filter(Boolean);
		e.length && (t[n] = e);
	} else if (typeof r == "string") {
		let e = r.trim();
		e && (t[n] = e);
	} else r != null && (t[n] = r);
	return t;
}
var Bi = class extends S {
	constructor(...e) {
		super(...e), this.open = !1, this.loading = !1, this.saving = !1, this.error = "", this.original = [], this.cards = [], this.selected = 0, this.editing = !1, this.filter = "";
	}
	static {
		this.properties = {
			open: { state: !0 },
			loading: { state: !0 },
			saving: { state: !0 },
			error: { state: !0 },
			original: { state: !0 },
			cards: { state: !0 },
			selected: { state: !0 },
			editing: { state: !0 },
			filter: { state: !0 }
		};
	}
	createRenderRoot() {
		return this;
	}
	get canEdit() {
		return z()?.can("editor") ?? !0;
	}
	get dirty() {
		return JSON.stringify(this.cards.map(zi)) !== JSON.stringify(this.original.map(zi));
	}
	async show(e) {
		this.open = !0, this.loading = !0, this.error = "", this.filter = "", this.editing = !!(e?.edit && this.canEdit), await this.updateComplete;
		let t = this.querySelector("md-dialog");
		t && (t.open = !0);
		try {
			let t = await q("/api/persona-cards");
			this.original = Fi(t), this.cards = Fi(t);
			let n = Ri(e?.cardId);
			this.selected = n >= 0 && n < this.cards.length ? n : 0, !this.cards.length && this.canEdit && this.addCard();
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		} finally {
			this.loading = !1;
		}
	}
	async closeDialog(e = !1) {
		if (!e && this.dirty && window.uxaUI && !await window.uxaUI.confirm({
			icon: "id-card",
			title: "Discard unsaved changes?",
			text: "You edited your persona sedcards without saving. Close anyway?",
			confirm: "Discard"
		})) return;
		let t = this.querySelector("md-dialog");
		t && (t.open = !1), this.open = !1, this.editing = !1;
	}
	onDialogClosed() {
		this.open = !1, this.editing = !1;
	}
	matchInfo(e) {
		let t = z()?.data()?.cards;
		if (!t) return {};
		let n = `team_${e}`, r = (t.matched || []).find((e) => e.card_id === n);
		if (r) return {
			matched: r,
			persona: B().persona(r.persona)
		};
		let i = (t.unmatched || []).find((e) => e.card_id === n);
		return i ? { unmatched: i } : {};
	}
	patchSelected(e) {
		this.cards = this.cards.map((t, n) => n === this.selected ? {
			...t,
			...e
		} : t);
	}
	addCard() {
		if (this.cards.length >= 30) {
			window.uxaUI?.snackbar("You can store up to 30 persona sedcards.");
			return;
		}
		let e = {
			name: "",
			title: "",
			role: "",
			description: "",
			goals: [],
			key_pages: [],
			channels: [],
			devices: []
		};
		this.cards = [...this.cards, e], this.selected = this.cards.length - 1, this.editing = !0;
	}
	deleteSelected() {
		let e = this.cards.filter((e, t) => t !== this.selected);
		this.cards = e, this.selected = Math.max(0, Math.min(this.selected, e.length - 1)), e.length || (this.editing = !1);
	}
	downloadJson() {
		let e = { personas: this.cards.map(zi) }, t = new Blob([JSON.stringify(e, null, 2)], { type: "application/json" }), n = URL.createObjectURL(t), r = Object.assign(document.createElement("a"), {
			href: n,
			download: "persona-sedcards.json"
		});
		document.body.append(r), r.click(), r.remove(), URL.revokeObjectURL(n);
	}
	async save() {
		let e = this.cards.map(zi);
		for (let t = 0; t < e.length; t++) if (!X(e[t].name).trim() && !X(e[t].title).trim()) {
			this.selected = t, this.editing = !0, window.uxaUI?.alert("Missing name or title", `Persona card #${t + 1} needs a name or a title before saving.`);
			return;
		}
		this.saving = !0;
		try {
			let t = await fetch("/api/persona-cards", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ personas: e })
			});
			if (!t.ok) {
				let e = `Something went wrong on the server (${t.status}). Try again`;
				try {
					e = (await t.json()).detail || e;
				} catch {}
				throw Error(e);
			}
			let n = await t.json();
			this.original = Fi(n.personas ?? e), this.cards = Fi(n.personas ?? e), this.editing = !1, await z()?.refresh("Updating your sedcards and comparing them with the data…");
			let r = n.cards ?? e.length, i = n.report?.matched?.length ?? 0;
			window.uxaUI?.snackbar(r ? `${r} sedcard${r === 1 ? "" : "s"} saved: ${i} matched to the data` : "All sedcards removed");
		} catch (e) {
			J("Could not save persona sedcards", e);
		} finally {
			this.saving = !1;
		}
	}
	renderList() {
		let e = this.filter.trim().toLowerCase(), t = this.cards.map((e, t) => ({
			c: e,
			idx: t
		})).filter(({ c: t }) => !e || `${X(t.name)} ${X(t.title)} ${X(t.role)} ${X(t.segment)}`.toLowerCase().includes(e));
		return v`<aside class="m3-sc-list" aria-label="Uploaded persona sedcards">
      ${this.cards.length > 5 ? v`<div class="m3-sc-search">
        <label class="m3-field bare"><span class="sr-only">Filter personas</span>
          <input type="search" placeholder="Filter personas…" .value=${this.filter} @input=${(e) => {
			this.filter = Y(e);
		}}>
        </label></div>` : x}
      <ul class="m3-list dense">
        ${t.map(({ c: e, idx: t }) => {
			let n = t === this.selected, r = this.matchInfo(t), i = X(e.name) || X(e.title) || `Persona #${t + 1}`, a = X(e.name) && X(e.title) || X(e.role), o = r.matched ? v`<span class="m3-sc-dot matched" title=${`Matched (${Oi(r.matched.fit)})`}>${H("circle-check", "sm")}</span>` : r.unmatched ? v`<span class="m3-sc-dot unmatched" title="Not matched to a behaviour group">${H("circle", "sm")}</span>` : x;
			return v`<li><button type="button" class="m3-list-item interactive ${n ? "selected" : ""}"
              aria-current=${n ? "true" : "false"}
              @click=${() => {
				this.selected = t;
			}}>
            <div class="m3-list-text">
              <div class="m3-list-headline">${i}</div>
              ${a ? v`<div class="m3-list-supporting">${a}</div>` : x}
            </div>
            <span class="m3-trailing">${o}</span>
          </button></li>`;
		})}
      </ul>
      ${this.canEdit ? v`<div class="m3-sc-list-foot">
        <md-text-button @click=${() => this.addCard()}><span slot="icon">${H("add")}</span>Add persona</md-text-button>
      </div>` : x}
    </aside>`;
	}
	renderView(e) {
		let t = this.matchInfo(this.selected), n = X(e.name) || X(e.title) || `Persona #${this.selected + 1}`, r = X(e.name) ? X(e.title) : "", i = X(e.role), a = X(e.segment), o = X(e.quote), s = X(e.description), c = Ii(e.goals), l = Ii(e.key_pages), u = Ii(e.channels), d = Ii(e.devices), f = X(e.age), p = X(e.gender), m = Ii(e.tags), h = Object.entries(e).filter(([e, t]) => !Pi.has(e) && e !== "segment" && e !== "quote" && e !== "tags" && t != null && (Array.isArray(t) ? t.length > 0 : String(t).trim() !== "")), g = [];
		return i && g.push(["Role", i]), a && g.push(["Segment", a]), f && g.push(["Age", f]), p && g.push(["Gender", p]), u.length && g.push(["Channels", u.join(", ")]), d.length && g.push(["Devices", d.join(", ")]), v`<div class="m3-sc-detail">
      <div class="m3-sc-head">
        <div>
          <h3 class="m3-title-large">${n}</h3>
          ${r ? v`<p class="m3-supporting">${r}</p>` : x}
          ${t.matched && t.persona ? v`<p class="m3-sc-match matched">
            ${H("circle-check", "sm")} Matched to <strong>${t.persona.alias}</strong> (${Oi(t.matched.fit)} ${ki(t.matched.fit).toLowerCase()})
            <button type="button" class="m3-link-btn" @click=${() => {
			this.closeDialog(), z()?.navigate("personas", t.persona.id);
		}}>Open persona</button>
          </p>` : t.unmatched ? v`<p class="m3-sc-match unmatched">
            ${H("circle-x", "sm")} Not matched to a behaviour group (best fit ${Oi(t.unmatched.best_fit)})
          </p>` : x}
        </div>
        ${this.canEdit ? v`<div class="m3-sc-head-actions">
          <md-filled-tonal-button @click=${() => {
			this.editing = !0;
		}}>
            <span slot="icon">${H("pencil", "", !1)}</span>Edit
          </md-filled-tonal-button>
          <md-icon-button aria-label="Remove this persona" title="Remove this persona" @click=${() => this.deleteSelected()}>
            ${H("delete")}
          </md-icon-button>
        </div>` : x}
      </div>

      ${o ? v`<blockquote class="m3-sc-quote">“${o}”</blockquote>` : x}
      ${s ? v`<p class="m3-body">${s}</p>` : x}

      ${g.length ? v`<dl class="m3-facts m3-sc-facts">
        ${g.map(([e, t]) => v`<div><dt>${e}</dt><dd>${t}</dd></div>`)}
      </dl>` : x}

      ${m.length ? v`<div class="m3-sc-section">
        <h4 class="m3-overline">Tags</h4>
        <div class="m3-chips-inline tight">${m.map((e) => v`<span class="m3-assist plain">${e}</span>`)}</div>
      </div>` : x}

      ${c.length ? v`<div class="m3-sc-section">
        <h4 class="m3-overline">Goals</h4>
        <ul class="m3-bullets">${c.map((e) => v`<li>${e}</li>`)}</ul>
      </div>` : x}

      ${l.length ? v`<div class="m3-sc-section">
        <h4 class="m3-overline">Key pages &amp; topics</h4>
        <div class="m3-chips-inline tight">${l.map((e) => v`<span class="m3-assist plain">${e}</span>`)}</div>
      </div>` : x}

      ${h.map(([e, t]) => v`<div class="m3-sc-section">
        <h4 class="m3-overline">${Li(e)}</h4>
        ${Array.isArray(t) ? v`<ul class="m3-bullets">${t.map((e) => v`<li>${typeof e == "string" ? e : JSON.stringify(e)}</li>`)}</ul>` : v`<p class="m3-body">${typeof t == "string" ? t : JSON.stringify(t)}</p>`}
      </div>`)}
    </div>`;
	}
	renderEdit(e) {
		let t = Object.keys(e).filter((e) => !Pi.has(e)), n = (e) => Y(e).split("\n"), r = (e) => Y(e).split(",").map((e) => e.trimStart());
		return v`<div class="m3-sc-detail m3-sc-form">
      <div class="m3-sc-head">
        <div>
          <h3 class="m3-title-large">${X(e.name) || X(e.title) || "New persona"}</h3>
          <p class="m3-supporting">Changes are applied to the analysis when you click Save.</p>
        </div>
        <div class="m3-sc-head-actions">
          <md-text-button @click=${() => {
			this.editing = !1;
		}}>Preview</md-text-button>
          <md-icon-button aria-label="Remove this persona" title="Remove this persona" @click=${() => this.deleteSelected()}>
            ${H("delete")}
          </md-icon-button>
        </div>
      </div>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Name</span>
          <input .value=${X(e.name)} placeholder="Dr. Lena" @input=${(e) => this.patchSelected({ name: Y(e) })}>
        </label>
        <label class="m3-field"><span>Title</span>
          <input .value=${X(e.title)} placeholder="Immunology postdoc" @input=${(e) => this.patchSelected({ title: Y(e) })}>
        </label>
      </div>

      <div class="m3-sc-grid-3">
        <label class="m3-field"><span>Role</span>
          <input .value=${X(e.role)} placeholder="Postdoctoral researcher" @input=${(e) => this.patchSelected({ role: Y(e) })}>
        </label>
        <label class="m3-field"><span>Age</span>
          <input .value=${X(e.age)} placeholder="25-34" @input=${(e) => this.patchSelected({ age: Y(e) })}>
        </label>
        <label class="m3-field"><span>Gender</span>
          <input .value=${X(e.gender)} placeholder="female" @input=${(e) => this.patchSelected({ gender: Y(e) })}>
        </label>
      </div>

      <label class="m3-field"><span>Description</span>
        <textarea class="m3-prose-input" rows="4" .value=${X(e.description)}
          placeholder="Short summary of who this persona is and what matters to them."
          @input=${(e) => this.patchSelected({ description: Y(e) })}></textarea>
      </label>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Goals (one per line)</span>
          <textarea class="m3-prose-input" rows="4" .value=${Ii(e.goals).join("\n")}
            placeholder="Find the right product&#10;Follow a proven protocol"
            @input=${(e) => this.patchSelected({ goals: n(e) })}></textarea>
        </label>
        <label class="m3-field"><span>Key pages or topics (one per line)</span>
          <textarea class="m3-prose-input" rows="4" .value=${Ii(e.key_pages).join("\n")}
            placeholder="/products/...&#10;protocols and MACS Handbook"
            @input=${(e) => this.patchSelected({ key_pages: n(e) })}></textarea>
        </label>
      </div>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Channels (comma-separated)</span>
          <input .value=${Ii(e.channels).join(", ")} placeholder="organic, referral, email"
            @input=${(e) => this.patchSelected({ channels: r(e) })}>
          <small>e.g. organic, referral, social, email, paid, direct, ai_assistant</small>
        </label>
        <label class="m3-field"><span>Devices (comma-separated)</span>
          <input .value=${Ii(e.devices).join(", ")} placeholder="desktop, mobile"
            @input=${(e) => this.patchSelected({ devices: r(e) })}>
          <small>e.g. desktop, mobile, tablet</small>
        </label>
      </div>

      ${t.length ? v`<fieldset class="m3-fieldset">
        <legend>Additional card fields</legend>
        ${t.map((t) => {
			let r = e[t];
			if (Array.isArray(r) && r.every((e) => typeof e == "string")) return v`<label class="m3-field"><span>${Li(t)} (one per line)</span>
              <textarea class="m3-prose-input" rows=${Math.min(6, Math.max(2, r.length))}
                .value=${r.join("\n")}
                @input=${(e) => this.patchSelected({ [t]: n(e) })}></textarea>
            </label>`;
			if (typeof r == "string" || r == null) {
				let e = X(r);
				return e.length > 90 ? v`<label class="m3-field"><span>${Li(t)}</span>
                  <textarea class="m3-prose-input" rows="3" .value=${e}
                    @input=${(e) => this.patchSelected({ [t]: Y(e) })}></textarea></label>` : v`<label class="m3-field"><span>${Li(t)}</span>
                  <input .value=${e} @input=${(e) => this.patchSelected({ [t]: Y(e) })}></label>`;
			}
			return x;
		})}
      </fieldset>` : x}
    </div>`;
	}
	render() {
		let e = this.cards[this.selected], t = this.dirty;
		return v`<md-dialog class="m3-sc-dialog" aria-label="Uploaded persona sedcards"
        @cancel=${(e) => {
			this.dirty && (e.preventDefault(), this.closeDialog());
		}}
        @closed=${() => this.onDialogClosed()}>
      <div slot="headline" class="m3-sc-headline">
        <span>${H("id-card", "sm")} Uploaded persona sedcards</span>
        <span class="m3-count">${this.cards.length}</span>
        ${t ? v`<span class="m3-sc-unsaved">Unsaved changes</span>` : x}
        <md-icon-button class="m3-sc-close" aria-label="Close" @click=${() => this.closeDialog()}>${H("close")}</md-icon-button>
      </div>
      <div slot="content" class="m3-sc-body">
        ${this.loading ? v`<p class="m3-supporting">Loading uploaded personas…</p>` : this.error ? v`<div class="m3-banner error">${H("circle-alert")}<p>${this.error}</p></div>` : this.cards.length ? v`<div class="m3-sc-layout">
              ${this.renderList()}
              <div class="m3-sc-pane">${e ? this.editing && this.canEdit ? this.renderEdit(e) : this.renderView(e) : x}</div>
            </div>` : v`<div class="m3-empty">
              ${H("id-card", "lg")}
              <h3 class="m3-title-large">No uploaded persona sedcards</h3>
              <p class="m3-supporting">Add a persona card here, or upload a JSON/YAML file under Connectors.</p>
              ${this.canEdit ? v`<div class="m3-actions">
                <md-filled-tonal-button @click=${() => this.addCard()}><span slot="icon">${H("add")}</span>Add persona</md-filled-tonal-button>
              </div>` : x}
            </div>`}
      </div>
      <div slot="actions" class="m3-sc-actions">
        ${this.cards.length ? v`<md-text-button @click=${() => this.downloadJson()}>
          <span slot="icon">${H("download")}</span>Download JSON
        </md-text-button>` : x}
        <span class="m3-sc-spacer"></span>
        ${t && this.canEdit ? v`
          <md-text-button ?disabled=${this.saving} @click=${() => {
			this.cards = Fi(this.original), this.selected = Math.min(this.selected, Math.max(0, this.cards.length - 1)), this.editing = !1;
		}}>Discard</md-text-button>
          <md-filled-button ?disabled=${this.saving} @click=${() => this.save()}>${this.saving ? "Saving…" : "Save changes"}</md-filled-button>
        ` : v`<md-text-button @click=${() => this.closeDialog(!0)}>Close</md-text-button>`}
      </div>
    </md-dialog>`;
	}
};
customElements.define("uxa-sedcard-manager", Bi);
function Vi(e) {
	let t = document.querySelector("uxa-sedcard-manager");
	t || (t = document.createElement("uxa-sedcard-manager"), document.body.append(t)), t.show(e);
}
window.uxaOpenSedcards = Vi;
// src/views/personas.ts
var Hi = [
	"Profile",
	"Jobs and pains",
	"Journey",
	"Evidence"
], Ui = class extends U {
	constructor(...e) {
		super(...e), this.tab = 0, this.sortBy = "share";
	}
	static {
		this.properties = {
			...U.properties,
			tab: { state: !0 },
			sortBy: { state: !0 }
		};
	}
	sortedGroups(e) {
		let t = [...e.groups || []];
		return this.sortBy === "conv" ? t.sort((e, t) => (t.metrics?.conversion_rate || 0) - (e.metrics?.conversion_rate || 0)) : this.sortBy === "friction" ? t.sort((e, t) => (t.metrics?.friction_per_session || 0) - (e.metrics?.friction_per_session || 0)) : t.sort((e, t) => (t.share || 0) - (e.share || 0));
	}
	list(e) {
		let t = B(), n = window.uxa;
		return v`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${this.sortedGroups(e).map((r) => {
			let i = `group:${r.id}`, a = this.scope === i;
			return v`<section class="m3-pgroup" aria-labelledby=${`pg-${r.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${r.id}`} style="--gc:${t.gc(r)};--gshape:var(--md-shape-${t.gshape(r)})">
          <button type="button" class="m3-pgroup-btn ${a ? "selected" : ""}" aria-current=${a ? "true" : "false"}
            @click=${(e) => {
				this.tab = 0, this.go("personas", a ? "all" : i, a ? null : e.currentTarget);
			}}>
            <span class="m3-swatch sm">${H(r.icon)}</span><span class="m3-pgroup-name">${r.label}</span>
            <span class="m3-pgroup-share">${t.pct(r.share)} of engaged visitors</span></button></h2>
        <ul class="m3-list m3-pgroup-list">${r.personas.map((r) => {
				let i = e.personas.find((e) => e.id === r), a = r === this.scope;
				return v`<li><button class="m3-list-item interactive ${a ? "selected" : ""}" aria-current=${a ? "true" : "false"}
              style="--gc:${t.gc(i.group)}" @click=${(e) => {
					this.tab = 0, this.go("personas", a ? "all" : i.id, a ? null : e.currentTarget);
				}}>
            <span class="m3-lead">${V(n.avatar(i, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}
              ${i.continuity && i.continuity.emerging ? v`<span class="m3-badge-new">New</span>` : x}</span>
              <span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`;
			})}</ul></section>`;
		})}
    </nav>`;
	}
	groupDetail(e, t) {
		let n = B(), r = window.uxa, i = n.gc(t), a = t.personas.map((t) => e.personas.find((e) => e.id === t)).filter(Boolean);
		return v`<article class="m3-detail" aria-label=${`Persona group ${t.label}`} style="--gc:${i};--gshape:var(--md-shape-${n.gshape(t)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${() => this.go("personas", "all")}>${H("arrow-back")}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        <span class="m3-swatch lg">${H(t.icon)}</span>
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.label}</h2>
          <p class="m3-supporting">${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors · ${a.length} persona${a.length === 1 ? "" : "s"}</p>
          <p class="m3-body-large">Aggregated behaviour for all personas in ${t.label}. Choose any persona below to inspect their individual journeys, jobs and pains.</p>
          <div class="m3-actions">
            <md-filled-button @click=${() => this.go("journeys")}>Group journey map</md-filled-button>
            <md-text-button @click=${() => this.go("jobs")}>Jobs to be done</md-text-button>
            <md-text-button @click=${() => this.go("pains")}>Pains and needs</md-text-button>
            <md-text-button @click=${() => this.go("personas", "all")}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${t.metrics ? K([
			{
				icon: "target",
				label: "Converts",
				value: n.pct(t.metrics.conversion_rate)
			},
			{
				icon: "circle-check",
				label: "Task success",
				value: n.pct(t.metrics.task_success_rate)
			},
			{
				icon: "triangle-alert",
				label: "Friction per visit",
				value: (t.metrics.friction_per_session ?? 0).toFixed(2)
			},
			{
				icon: "layers",
				label: "Pages per visit",
				value: (t.metrics.pages_per_session ?? 0).toFixed(1)
			}
		], "compact") : x}
      <section class="m3-card">${G("users", `Personas in ${t.label}`)}
        <ul class="m3-list divided">${a.map((e) => v`<li class="m3-list-item">
          <span class="m3-lead">${V(r.avatar(e, 44))}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.alias}, ${e.title}</div>
            <div class="m3-list-supporting">${n.num(e.visitors)} visitors (${n.pct(e.share)}) · Converts ${n.pct(e.metrics.conversion_rate)} · Task success ${n.pct(e.metrics.task_success_rate)}</div>
            <div class="m3-actions" style="margin-top:8px">
              <md-text-button @click=${() => this.go("personas", e.id)}>Open profile</md-text-button>
              <md-text-button @click=${() => this.go("journeys", e.id)}>Journey</md-text-button>
              <md-text-button @click=${() => this.go("jobs", e.id)}>Jobs</md-text-button>
              <md-text-button @click=${() => this.go("pains", e.id)}>Pains</md-text-button>
            </div>
          </div>
          <span class="m3-trailing">${n.pct(e.share)}</span>
        </li>`)}</ul>
      </section>
    </article>`;
	}
	empty(e) {
		let t = B(), n = e.cards?.uploaded || 0, r = z()?.can("editor");
		return v`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${H("users", "lg")}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p>
        ${n ? v`<div class="m3-actions" style="justify-content:center;margin-top:12px">
          <md-filled-tonal-button @click=${() => Vi()}>
            <span slot="icon">${H(r ? "pencil" : "eye", "", !1)}</span>${r ? "View & edit" : "View"} uploaded personas (${n})
          </md-filled-tonal-button>
        </div>` : x}
      </section>
      ${e.unsupported_hypotheses.length ? v`<section class="m3-card outlined">${G("circle-x", "Hypotheses without their own behaviour group")}
        <p class="m3-supporting">These audiences did not form a separate behaviour group in this period—either because they are too small, land on a single page, or overlap with a larger persona.</p>
        <ul class="m3-list">${e.unsupported_hypotheses.map((e) => v`<li class="m3-list-item"><span class="m3-lead tone-neutral">${H("user")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title} ${V(t.ev({
			basis: "assumption",
			confidence: "low",
			why: e.rationale,
			validate: e.validate
		}))}</div>
          <div class="m3-list-supporting">${e.summary || ""} ${Gi(e, t)}</div></div></li>`)}</ul></section>` : x}
      ${V(t.continuityCard(e))}
      <p class="m3-supporting">${H("id-card", "sm")} Upload your team's own persona sedcards in
        <a href="/connectors" data-tab-link="connectors" data-anchor="sedcards">Connectors</a>.</p>
    </div>`;
	}
	detail(e, t) {
		let n = B(), r = window.uxa, i = n.gc(t.group), a = t.trend && t.trend.change, o = t.identity_source === "team" ? ", named from your sedcard" : t.identity_source === "unexplained" ? ", not explained by any hypothesis" : "";
		return v`<article class="m3-detail" aria-label=${`Persona ${t.alias}`} style="--gc:${i};--gshape:var(--md-shape-${n.gshape(t.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${() => this.go("personas", "all")}>${H("arrow-back")}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${V(r.avatar(t, 84))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.alias}, ${t.title} ${V(n.ev(t.claims.identity))}</h2>
          <p class="m3-supporting">${H(t.group.icon, "sm")} ${t.group.label}, ${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors${o}</p>
          <p class="m3-body-large">${t.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${() => this.go("journeys", t.id)}>Journey map</md-filled-button>
            <button type="button" class="m3-btn-sec" @click=${() => this.go("jobs", t.id)}>Jobs</button>
            <button type="button" class="m3-btn-sec" @click=${() => this.go("pains", t.id)}>Pains</button>
            <md-text-button @click=${() => this.go("personas", "all")}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${K([
			{
				icon: "target",
				label: "Converts",
				value: n.pct(t.metrics.conversion_rate)
			},
			{
				icon: "circle-check",
				label: "Task success",
				value: n.pct(t.metrics.task_success_rate)
			},
			{
				icon: "triangle-alert",
				label: "Friction / visit",
				value: t.metrics.friction_per_session
			},
			{
				icon: "gauge",
				label: "Intent (0–100)",
				value: t.metrics.avg_intent
			},
			{
				icon: "trending-up",
				label: "30-day change",
				value: a == null ? "–" : `${a > 0 ? "+" : ""}${Math.round(100 * a)}%`
			}
		], "compact")}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${(e) => {
			this.tab = e.target.activeTabIndex;
		}}>
        ${Hi.map((e) => v`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${Hi[this.tab]}>${this.panel(e, t)}</div>
    </article>`;
	}
	panel(e, t) {
		let n = B(), r = n.gc(t.group);
		switch (this.tab) {
			case 0: return V(n.whoCards(e, t));
			case 1: return v`<div class="m3-grid-2">
        <section class="m3-card">${G("target", "Jobs to be done", V(n.ev(t.claims.jobs)))}${t.jobs.length ? v`<ol class="m3-numbered">${t.jobs.map((e) => v`<li>${e}</li>`)}</ol>` : v`<p class="m3-supporting">No task fits this role yet or reaches 10% of this persona.</p>`}
          ${Wi(t.jobs_also_seen, n)}</section>
        <section class="m3-card">${G("list-checks", "Tasks and how well they go", t.tasks[0] ? V(n.ev(t.tasks[0].claims.success)) : x)}
          ${V(n.bars(t.goals, {
				label: "task",
				value: "success_rate",
				fmt: (e) => n.pct(e),
				max: 1,
				color: r,
				tip: (e) => `${e.task}: ${n.pct(e.success_rate)} success across ${n.num(e.visitors)} visitors`
			}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${G("triangle-alert", "Pains")}
          ${t.pains.length ? v`<ul class="m3-list">${t.pains.slice(0, 5).map((e) => v`<li class="m3-list-item"><span class="m3-lead tone-negative">${H(n.SIGNAL_ICON[e.signal] || "triangle-alert")}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${n.pct(e.share)} of this persona ${V(n.ev(e.claims.cause, { compact: !0 }))}</div></div></li>`)}</ul>` : v`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${G("book-open", "Needs", V(n.ev(t.claims.needs)))}${V(n.bars(t.needs.content_needs.filter((e) => e.core !== !1).slice(0, 6), {
				value: "share",
				fmt: (e) => n.pct(e),
				max: 1,
				color: r
			}))}
          ${Wi(t.needs.content_needs.filter((e) => e.core === !1).slice(0, 3), n)}
          ${t.needs.content_gaps.length ? v`<p class="m3-note">${H("search-x", "sm")} ${t.needs.content_gaps_basis === "measured" ? "Searches that find nothing" : "Searches they struggle with"}: ${t.needs.content_gaps.slice(0, 4).map((e) => `“${e.label || e.query}”`).join(", ")}</p>` : x}</section>
      </div>`;
			case 2: return v`<section class="m3-card">${G("route", "Journey at a glance")}
        <ol class="m3-stage-chain">${t.journey_map.stages.map((e) => v`<li class="m3-stage">
          <span class="m3-stage-icon">${H(n.STAGE_ICON[e.stage] || "flag")}</span>
          <span class="m3-list-headline">${n.cap(e.stage)}</span>
          <span class="m3-list-supporting">${n.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${H(n.FEEL_ICON[e.feeling], "sm")} ${n.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${() => this.go("journeys")}>Open ${t.alias}'s journey map</md-filled-button></div></section>`;
			default: return v`<div class="m3-stack">
        ${t.hypothesis ? v`<section class="m3-card">${G("lightbulb", t.identity_source === "team" ? `Original hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}` : `Our hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}`)}
          ${t.identity_source === "team" ? v`<p class="m3-supporting">Your sedcard's name is used instead.</p>` : x}
          <p>${t.hypothesis.summary || ""}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${t.hypothesis.rationale || ""}</dd>
            <dt>How to check</dt><dd>${t.hypothesis.validate || ""}</dd>
            <dt>Match with the data</dt><dd>${Oi(t.hypothesis.fit.score)}, ${ki(t.hypothesis.fit.score).toLowerCase()} (${Ai(t.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${t.hypothesis.origin || ""}</dd></dl>
          <div class="m3-expanders">${ji()}</div>
          ${String(t.hypothesis.id).startsWith("draft_") ? v`<div class="m3-actions"><md-text-button data-remove-hyp=${t.hypothesis.id}>Remove this accepted draft</md-text-button></div>` : x}
        </section>` : x}
        ${t.draft ? V(n.draftPanel(t)) : x}
        ${t.team_card ? v`<section class="m3-card">
          ${V(n.teamCardPanel(t))}
          <div class="m3-actions" style="margin-top:16px">
            <md-outlined-button @click=${() => Vi({
				cardId: t.team_card.card_id,
				edit: !1
			})}>
              <span slot="icon">${H("eye", "", !1)}</span>View sedcard
            </md-outlined-button>
            ${z()?.can("editor") ? v`<md-filled-tonal-button @click=${() => Vi({
				cardId: t.team_card.card_id,
				edit: !0
			})}>
              <span slot="icon">${H("pencil", "", !1)}</span>Edit sedcard
            </md-filled-tonal-button>` : x}
          </div>
        </section>` : x}
        <section class="m3-card">${V(n.historyPanel(t))}</section>
      </div>`;
		}
	}
	render() {
		let e = this.data;
		if (!e) return x;
		if (!e.personas.length) return v`${W("Personas", Hr(e, !1), void 0, Vr(this, "personas"))}<p class="m3-supporting">Not enough active personas in this period.</p>`;
		let t = B(), n = e._persona, r = e._group, i = e.cards?.uploaded || 0, a = z()?.can("editor"), o = v`<div class="m3-filter-row" role="group" aria-label="Filters">
      <uxa-period-filter .data=${e} period=${z()?.state().period || ""} tab="personas"></uxa-period-filter>
      <span class="m3-sort-group" role="group" aria-label="Sort persona groups">
        ${[
			["share", "By share"],
			["conv", "By conversion"],
			["friction", "By friction"]
		].map(([e, t]) => v`
          <button type="button" class="m3-sort-pill" aria-pressed=${this.sortBy === e ? "true" : "false"} @click=${() => {
			this.sortBy = e;
		}}>${t}</button>`)}
      </span>
      ${i ? v`<button type="button" class="m3-assist" @click=${() => Vi()}>
        ${H("id-card", "sm")} ${a ? "Edit" : "View"} uploaded personas (${i})
      </button>` : x}
    </div>`;
		return v`
      ${W("Personas", `${Hr(e, !1)}. ${e.personas.length} personas in ${e.groups.length} groups, from behaviour tested against our hypotheses.` + (e.metrics?.bounced_visitors ? ` ${t.num(e.metrics.engaged_visitors)} engaged visitors (${t.num(e.metrics.bounced_visitors)} single-page visits excluded).` : "") + (e.inactive_personas?.length ? ` Not active in this period: ${e.inactive_personas.map((e) => e.alias).join(", ")}.` : ""), Ur(this, "personas", n ? `Print ${n.alias}'s brief or save it as PDF` : "Print or save as PDF"), o)}
      <div class="m3-list-detail ${n || r ? "has-detail" : ""}">
        ${this.list(e)}
        <div class="m3-detail-pane">
          ${n ? this.detail(e, n) : r ? this.groupDetail(e, r) : this.empty(e)}
        </div>
      </div>`;
	}
};
customElements.define("uxa-personas", Ui);
function Wi(e, t) {
	return e?.length ? v`<p class="m3-note">Also seen, but not typical for this persona: ${e.map((e) => `${e.label} (${t.pct(e.share)})`).join("; ")}</p>` : x;
}
function Gi(e, t) {
	let n = e.overlaps_with ? `, overlapping with ${e.overlaps_with}.` : ", but they did not form a separate group.";
	return e.observed_visitors ? `${t.num(e.observed_visitors)} visitors (${t.pct(e.observed_share)}) showed this role's behaviour${n}` : e.topic_visitors ? `${t.num(e.topic_visitors)} visitors read related pages${n}` : e.overlaps_with ? `Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.` : "Too few visitors matched this behaviour in this period.";
}
// src/views/journey-map.ts
var Ki = {
	get: (e, t) => {
		try {
			return localStorage.getItem(e) || t;
		} catch {
			return t;
		}
	},
	set: (e, t) => {
		try {
			localStorage.setItem(e, t);
		} catch {}
	}
}, qi = Ki.get("uxa-emo", "aggregated") === "individual", Ji = (e) => Math.abs(e) < .05 ? "0.0" : e > 0 ? `+${e.toFixed(1)}` : e.toFixed(1), Yi = {
	positive: "positive",
	neutral: "neutral",
	frustrated: "negative"
}, Xi = (e) => {
	let t = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(e || "");
	return t ? [t[2], t[1]] : [e, ""];
}, Zi = (e) => {
	let t = e.split("/").filter(Boolean);
	return t.length > 1 ? `…/${t[t.length - 1]}` : e;
}, Qi = (e) => e.struggle_share == null ? `${e.friction_rate.toFixed(2)} friction signals per page` : `${Math.round(100 * e.struggle_share)}% struggled`;
function $i(e) {
	let t = e.feeling_settings || {
		band: 1.25,
		floor: .02
	};
	return `A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click (a dead click counts 0.6, a quick exit 0.3). Across the site, ${Math.round(100 * (e.struggle_baseline || 0))}% of visitors struggle per stage. Frustrated: at least ${Math.round(100 * (t.band - 1))}% more struggle here than that. Positive: at least ${Math.round(100 * (1 - 1 / t.band))}% fewer, or under ${Math.round(100 * t.floor)}% overall. Neutral: in between.`;
}
function ea(e, t) {
	let n = window.uxa?.data(), r = B(), i = (e, t, n, r, i = !1) => ({
		id: e,
		name: t,
		color: r,
		ref: i,
		values: Object.fromEntries((n && n.stages || []).map((e) => [e.stage, e]))
	}), a = t !== "all" && e._persona;
	if (a) return [i("all", "All visitors", n.journey_map, "var(--md-sys-color-outline)", !0), i(a.id, a.alias, e.journey_map, r.gc(a.group))];
	let o = t !== "all" && e._group;
	if (o) {
		if (qi && o.personas?.length > 1) {
			let e = o.personas.map((e) => n.personas.find((t) => t.id === e)).filter(Boolean);
			return [i("all", "All visitors", n.journey_map, "var(--md-sys-color-outline)", !0), ...e.map((e, t) => i(e.id, e.alias, e.journey_map, `var(--emo-${t % 10 + 1})`))];
		}
		return [i("all", "All visitors", n.journey_map, "var(--md-sys-color-outline)", !0), i(`group:${o.id}`, o.label, e.journey_map, r.gc(o))];
	}
	return qi ? n.personas.map((e, t) => i(e.id, e.alias, e.journey_map, r.gc(e.group) || `var(--emo-${t % 10 + 1})`)) : [i("all", "All visitors", e.journey_map, "var(--series-1)")];
}
function ta(e) {
	let t = [], n = [];
	return e.forEach((e) => {
		e ? n.push(e) : (n.length && t.push(n), n = []);
	}), n.length && t.push(n), t.filter((e) => e.length > 1).map((e) => {
		let t = `M${e[0][0]},${e[0][1]}`;
		for (let n = 0; n < e.length - 1; n++) {
			let r = e[n - 1] || e[n], i = e[n], a = e[n + 1], o = e[n + 2] || a;
			t += ` C${i[0] + (a[0] - r[0]) / 6},${i[1] + (a[1] - r[1]) / 6} ${a[0] - (o[0] - i[0]) / 6},${a[1] - (o[1] - i[1]) / 6} ${a[0]},${a[1]}`;
		}
		return t;
	}).join(" ");
}
function na(e, t, n, r) {
	let i = ea(e, t), a = n.length, o = 100 * a, s = (e) => 14 + (2 - Math.max(-2, Math.min(2, e))) / 4 * 96, c = (e) => n.map((t, n) => {
		let r = e.values[t.stage];
		return r && r.emotion != null ? [100 * n + 50, s(r.emotion)] : null;
	}), l = c(i[i.length - 1]).filter(Boolean), u = l.length > 1 ? `${ta(l)} L${l[l.length - 1][0]},62 L${l[0][0]},62 Z` : "", d = B();
	return v`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${o} ${124}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${o} height=${62}/></clipPath><clipPath id="jm-down"><rect x="0" y=${62} width=${o} height=${62}/></clipPath></defs>
      ${[
		14,
		38,
		86,
		110
	].map((e) => y`<line class="grid" x1="0" x2=${o} y1=${e} y2=${e}/>`)}
      <line class="zero" x1="0" x2=${o} y1=${62} y2=${62}/>
      ${i.length <= 2 && u ? y`<path class="area up" d=${u} clip-path="url(#jm-up)"/><path class="area down" d=${u} clip-path="url(#jm-down)"/>` : x}
      ${i.map((e) => y`<path class="line ${e.ref ? "ref" : ""} ${i.length > 2 ? "thin" : ""}" d=${ta(c(e))} stroke=${e.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${i.flatMap((e) => n.map((t, n) => {
		let r = e.values[t.stage];
		if (!r || r.emotion == null) return x;
		let o = `${e.name}, ${t.stage}: mood ${Ji(r.emotion)} (${r.feeling}), ${Qi(r)}, ${d.num(r.visitors)} visitors`, c = i.length <= 2 && !e.ref;
		return v`<span class="jm-dot ${c ? `big tone-${Yi[r.feeling] || "neutral"}` : ""} ${e.ref ? "ref" : ""}" tabindex="0" role="img" aria-label=${o} data-tip=${o}
        style="left:${100 * (n + .5) / a}%;top:${100 * s(r.emotion) / 124}%;--c:${e.color}">${c ? H(d.FEEL_ICON[r.feeling] || "meh", "sm") : x}</span>`;
	}))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${t === "all" || e._group && e._group.personas?.length > 1 ? v`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!qi)} @click=${() => {
		qi && (qi = !1, Ki.set("uxa-emo", "aggregated"), r());
	}}>${qi ? x : H("check", "sm")}${e._group ? "Group average" : "All visitors"}</button>
          <button aria-pressed=${String(qi)} @click=${() => {
		qi || (qi = !0, Ki.set("uxa-emo", "individual"), r());
	}}>${qi ? H("check", "sm") : x}Compare personas</button></div>` : x}
      ${i.length > 1 ? i.map((e) => e.id !== "all" && e.id !== t ? v`<button class="jm-key" data-scope=${e.id} style="--c:${e.color}" data-tip=${`Focus on ${e.name}`}><i></i>${e.name}</button>` : v`<span class="jm-key ${e.ref ? "ref" : ""}" style="--c:${e.color}"><i></i>${e.name}</span>`) : x}
    </div>
  </div>`;
}
function ra(e, t, n) {
	let r = B(), i = e.journey_map, a = i.stages || [];
	if (!a.length) return v`<p class="m3-supporting">Not enough data for a journey map.</p>`;
	let o = a[0].claims, s = a.length, c = Math.max(...a.map((e) => e.share), .01), l = (e, t, n, i) => v`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${H(e, "sm")}${t}${n ? V(r.ev(n, { compact: !0 })) : x}</span>${i ? v`<span class="jm-rowh-s">${i}</span>` : x}</div>`, u = (e, t) => v`<div class="jm-stage" style="--i:${t}">
    <span class="jm-step">${t + 1}</span><span class="jm-stage-icon">${H(r.STAGE_ICON[e.stage] || "flag")}</span>
    <h3 class="jm-stage-name">${r.cap(e.stage)}</h3></div>`, d = (e) => v`<div class="jm-reach" data-tip=${`${r.num(e.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${100 * e.share / c}%"></span></div>
    <div class="jm-reach-n"><strong>${r.pct(e.share)}</strong><span>${r.num(e.visitors)} visitors</span></div></div>`, f = (e) => v`<div class="jm-feel">
    <span class="jm-feel-chip tone-${Yi[e.feeling] || "neutral"}" tabindex="0" data-tip=${$i(i)}>${H(r.FEEL_ICON[e.feeling] || "meh", "sm")}${r.cap(e.feeling)}${e.emotion == null ? x : v`<b>${Ji(e.emotion)}</b>`}</span>
    <span class="jm-sub">${Qi(e)}${i.struggle_baseline == null ? x : v`<br>site average ${r.pct(i.struggle_baseline)}`}${e.median_seconds_per_page ? v`<br>${e.median_seconds_per_page} s per page` : x}</span></div>`, p = (e) => e.doing.length ? v`<ul class="jm-bars">${e.doing.map((e) => v`<li>
      <span class="jm-bar-label">${e.topic}</span><span class="jm-bar-val">${r.pct(e.share)}</span>
      <span class="jm-bar"><span style="width:${100 * e.share}%"></span></span></li>`)}</ul>` : v`<span class="jm-sub">–</span>`, m = (e) => {
		if (!e.pain) return v`<span class="jm-sub">No problem clears the threshold</span>`;
		let [t, n] = Xi(e.pain.where);
		return v`<div class="jm-pain" data-tip=${e.pain.statement}>
      <span class="jm-pain-signal">${H(r.SIGNAL_ICON[e.pain.signal] || "triangle-alert", "sm")}${r.short(e.pain.signal_label)}</span>
      <span class="jm-pain-where">${r.cap(t)}</span>${n ? v`<span class="jm-pain-path" title=${n}>${Zi(n)}</span>` : x}
      <span class="jm-pain-n">${r.num(e.pain.visitors)} visitors</span></div>`;
	}, h = (e) => v`<ul class="jm-next">${e.next.map((e) => {
		let t = e.to === "converted" ? "conv" : e.to === "left the site" ? "left" : "";
		return v`<li class=${t}>${H(t === "conv" ? "circle-check" : t === "left" ? "log-out" : r.STAGE_ICON[e.to] || "arrow-right", "sm")}<span class="jm-next-to">${r.cap(e.to)}</span><span class="jm-next-v">${r.pct(e.share)}</span>
        <span class="jm-bar"><span style="width:${100 * e.share}%"></span></span></li>`;
	})}</ul>
    <div class="jm-later">${H("target", "sm")}<span><strong>${r.pct(e.converted_later)}</strong> convert later</span></div>`, g = [
		[l("users", "Reach", o.stage, "share of visitors"), d],
		[l("activity", "What they do"), p],
		[l("smile", "How it feels", o.feeling), f],
		[l("triangle-alert", "Main problem"), m],
		[l("arrow-right", "Where they go next"), h]
	];
	return v`
    <div class="jm" style="--n:${s}" role="table" aria-label="Journey map">
      <div class="jm-row jm-head" role="row"><div class="jm-corner" role="columnheader"><span class="jm-sub">Stage</span></div>
        ${a.map((e, t) => v`<div class="jm-cell" role="columnheader">${u(e, t)}</div>`)}</div>
      <div class="jm-row" role="row">${g[0][0]}${a.map((e) => v`<div class="jm-cell" role="cell">${g[0][1](e)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${l("heart", "Emotion", o.feeling, "+2 smooth, −2 frustrating")}
        <div class="jm-emo-cell" role="cell">${na(e, t, a, n)}</div></div>
      ${g.slice(1).map(([e, t]) => v`<div class="jm-row" role="row">${e}${a.map((e) => v`<div class="jm-cell" role="cell">${t(e)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${a.map((e, t) => v`<article class="jm-card">
      ${u(e, t)}${d(e)}
      <h4 class="jm-card-h">How it feels</h4>${f(e)}
      <h4 class="jm-card-h">What they do</h4>${p(e)}
      <h4 class="jm-card-h">Main problem</h4>${m(e)}
      <h4 class="jm-card-h">Where they go next</h4>${h(e)}</article>`)}</div>`;
}
// src/views/journeys.ts
var ia = class extends U {
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = e.journeys, r = (n.top_paths || [])[0];
		return v`
      ${W("Journeys", `${Hr(e, !1)}. Each column is a stage, from first contact to using the product and getting support.`, Ur(this, "journeys"), Br(this, "journeys"))}
      ${K([
			{
				icon: "target",
				label: "Key conversion rate",
				value: t.pct(n.conversion_rate, 1),
				open: () => this.go("conversions"),
				hint: "See which goals it counts and how it is defined"
			},
			{
				icon: "repeat",
				label: "Median visits to convert",
				value: n.median_sessions_to_convert || "–"
			},
			{
				icon: "clock",
				label: "Median days to convert",
				value: n.median_days_to_convert || "–"
			}
		])}
      <section class="m3-card m3-full-bleed">
        ${G("route", "Journey map", v`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${ra(e, this.scope, () => this.requestUpdate())}
      </section>
      <section class="m3-card">${G("workflow", "Most common stage sequences")}
        ${(n.top_paths || []).length ? v`<ul class="m3-list">${n.top_paths.map((e) => v`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${e.path.replace(" ↺", "").split(" → ").map((e, n) => v`${n ? H("arrow-right", "sm") : x}
            <span class="m3-assist">${H(t.STAGE_ICON[e] || "circle", "sm")}${t.cap(e)}</span>`)}
            ${e.path.endsWith("↺") ? v`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${H("repeat", "sm")} back and forth</span>` : x}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${t.pct(e.share)}><span style="width:${Math.min(100, 100 * e.share / (r.share || 1))}%"></span></div>
          <span class="m3-trailing">${t.pct(e.share)}</span></li>`)}</ul>` : v`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${e.k_anonymity} visitors are shown.</p>
      </section>`;
	}
};
customElements.define("uxa-journeys", ia);
// src/views/jtbd-map.ts
var aa = {
	functional: "var(--md-sys-color-primary)",
	emotional: "var(--md-sys-color-secondary)",
	social: "var(--md-sys-color-outline)"
}, oa = {
	functional: "Getting something done",
	emotional: "How it makes them feel",
	social: "How it makes them look to others"
}, sa = (e) => e.satisfaction > e.importance ? "overserved" : e.opportunity > 10 ? "underserved" : "served", ca = {
	underserved: "Underserved",
	served: "Appropriately served",
	overserved: "Overserved"
}, la = () => window.matchMedia("(max-width: 599px)").matches;
function ua(e, t, n, r) {
	let i = Math.max(1, ...e.map((e) => e.visitors)), a = e.map((e, a) => {
		let o = e.satisfaction / 10 * t, s = (1 - e.importance / 10) * n;
		return {
			t: e,
			n: a + 1,
			r: r * (12 + 16 * Math.sqrt(e.visitors / i)),
			x: o,
			y: s,
			px: o,
			py: s
		};
	});
	for (let e = 0; e < 60; e++) {
		let e = !1;
		for (let t = 0; t < a.length; t++) for (let n = t + 1; n < a.length; n++) {
			let r = a[t], i = a[n], o = i.x - r.x, s = i.y - r.y, c = Math.hypot(o, s) || .01, l = r.r + i.r + 2;
			if (c < l) {
				let t = (l - c) / 2, n = o / c, a = s / c;
				r.x -= n * t, r.y -= a * t, i.x += n * t, i.y += a * t, e = !0;
			}
		}
		if (a.forEach((e) => {
			e.x = Math.min(t, Math.max(0, e.x)), e.y = Math.min(n, Math.max(0, e.y));
		}), !e) break;
	}
	return a;
}
function da(e, t, n) {
	let r = B();
	if (!e.length) return v`<p class="m3-supporting">No jobs found in this data.</p>`;
	let i = la(), a = i ? 260 : 640, o = i ? 300 : 340, s = ua(e, a, o, i ? .75 : 1), c = (e, t) => `${100 * e / t}%`, l = [...new Set(e.map((e) => e.job_dimension))], u = [
		0,
		2,
		4,
		6,
		8,
		10
	], d = {
		underserved: 0,
		served: 0,
		overserved: 0
	};
	return e.forEach((e) => {
		d[sa(e)] += 1;
	}), v`<div class="jt" @pointerleave=${() => n(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${u.map((e) => v`<span style="bottom:${c(e, 10)}">${e}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${e.length} jobs. ${d.underserved} underserved, ${d.served} appropriately served, ${d.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${y`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${u.map((e) => y`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${H("target", "sm")}Underserved <b>${d.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${d.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${d.overserved}</b></span>
      ${s.filter((e) => Math.hypot(e.x - e.px, e.y - e.py) > 3).map((e) => v`<span class="jt-pin" aria-hidden="true"
          style="left:${c(e.px, a)};top:${c(e.py, o)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${a} ${o}" preserveAspectRatio="none" aria-hidden="true">
        ${s.filter((e) => Math.hypot(e.x - e.px, e.y - e.py) > 3).map((e) => y`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...s].sort((e, t) => t.r - e.r).map((e) => {
		let i = e.t, s = `${e.n}. ${i.label}\n${r.cap(i.job_dimension)} job, ${ca[sa(i)].toLowerCase()}\nImportance ${i.importance}, satisfaction ${i.satisfaction}, opportunity ${i.opportunity}\n${r.num(i.visitors)} visitors`;
		return v`<span class="jt-bubble ${t === i.id ? "hl" : ""} ${t && t !== i.id ? "dim" : ""}" tabindex="0" role="img"
          aria-label=${s.replace(/\n/g, ". ")} data-tip=${s}
          style="left:${c(e.x, a)};top:${c(e.y, o)};--r:${e.r}px;--c:${aa[i.job_dimension] || "var(--series-1)"}"
          @pointerenter=${() => n(i.id)} @focus=${() => n(i.id)} @blur=${() => n(null)}>${e.n}</span>`;
	})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${u.map((e) => v`<span style="left:${c(e, 10)}">${e}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${l.map((e) => v`<span class="jt-key" title=${oa[e] || ""}><i style="--c:${aa[e] || "var(--series-1)"}"></i>${r.cap(e)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${d.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${d.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${d.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${H("hash", "sm")}Number: rank in the list below</span>
  </div>`;
}
// src/views/task-detail.ts
var fa = (e) => e == null ? "–" : e < 90 ? `${Math.round(e)} s` : `${(e / 60).toFixed(1)} min`, pa = class extends U {
	constructor(...e) {
		super(...e), this.detail = null, this.error = "", this.loadedFor = "";
	}
	static {
		this.properties = {
			...U.properties,
			detail: { state: !0 },
			error: { state: !0 }
		};
	}
	updated() {
		let e = `${this.item}|${this.scope}|${window.uxa?.periodQuery?.() || ""}`;
		e !== this.loadedFor && (this.loadedFor = e, this.load());
	}
	async load() {
		let e = [this.scope && this.scope !== "all" ? `persona=${encodeURIComponent(this.scope)}` : "", window.uxa?.periodQuery?.() || ""].filter(Boolean).join("&"), t = e ? `?${e}` : "";
		try {
			this.detail = await q(`/api/tasks/${encodeURIComponent(this.item)}${t}`), this.error = "";
		} catch (e) {
			this.detail = null, this.error = e instanceof Error ? e.message : String(e);
		}
	}
	render() {
		let e = (this.data?.tasks)?.find((e) => e.id === this.item), t = this.detail?.label || e?.label || "Task", n = v`<md-text-button class="m3-back" @click=${() => this.go("jobs")}><span slot="icon">${H("arrow-back")}</span>Jobs to be done</md-text-button>`, r = W(t, e?.job?.text, void 0, Br(this, "jobs"));
		if (this.error) return v`${n}${r}<section class="m3-card m3-banner error">${H("circle-alert")}<p>Could not load this task: ${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
		let i = this.detail;
		return i ? v`${n}${r}
      ${i.enough ? this.stats(i) : x}
      ${this.measured(i)}
      ${i.enough ? v`${this.funnel(i)}${this.who(i)}${this.pages(i)}${this.routes(i)}${this.exits(i)}` : v`<section class="m3-card m3-banner">${H("info")}<p>Fewer than ${i.k} visitors ${this.scope === "all" ? "" : "in this persona "}started this task,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}` : v`${n}${r}<p class="m3-supporting">Loading…</p>`;
	}
	stats(e) {
		let t = B();
		return K([
			{
				icon: "users",
				label: "Visitors who started",
				value: t.num(e.visitors)
			},
			{
				icon: "circle-check",
				label: "Succeeded",
				value: t.pct(e.success_rate)
			},
			{
				icon: "layers",
				label: "Median pages",
				value: String(e.median_steps)
			},
			{
				icon: "clock",
				label: "Median time",
				value: fa(e.median_seconds)
			},
			{
				icon: "triangle-alert",
				label: "Friction per attempt",
				value: (e.friction_per_attempt ?? 0).toFixed(2)
			}
		]);
	}
	measured(e) {
		let t = e.definition, n = t.success_goals.filter((e) => !(this.data?.trends?.periods?.current?.goals || []).some((t) => t.goal === e));
		return v`<section class="m3-card">
      ${G("target", "How it's measured", t.source === "site" ? x : v`<span class="m3-hint">Changed in Setup</span>`)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> ${t.text.start}</li>
        ${t.steps.length ? v`<li><strong>Steps.</strong> The pages in between, in this order:
          ${t.steps.map((e, t) => v`<span class="m3-step-words">${t + 1}. ${e.label}: ${e.words}</span>`)}</li>` : x}
        <li><strong>Success.</strong> ${t.text.success}</li>
        <li><strong>Counting.</strong> ${t.text.count}</li>
      </ol>
      ${z()?.can("editor") ? v`<details class="m3-exact-rules"><summary>Exact rules (page patterns)</summary>
        <div class="m3-code-list">${t.start.map((e) => v`<span>Start <code>${e}</code></span>`)}
          ${t.steps.map((e, t) => v`<span>${t + 1}. ${e.label} <code>${e.pattern}</code></span>`)}
          ${t.success_pages.map((e) => v`<span>Success <code>${e}</code></span>`)}</div></details>` : x}
      ${n.length ? v`<p class="m3-note">${H("info", "sm")} No such goal in Setup > Goals: ${n.map((e) => `“${e}”`).join(", ")}. Add it there or change the task.</p>` : x}
      <div class="m3-actions">
        <md-outlined-button @click=${() => this.go("tasks-setup", void 0, null, e.id)}><span slot="icon">${H("settings")}</span>Change how this task is measured</md-outlined-button>
        <md-text-button @click=${() => this.go("goals")}>Goals</md-text-button>
      </div>
    </section>`;
	}
	mf(e, t) {
		return e.mouseflow ? v`<md-text-button class="m3-mf" href=${e.mouseflow} target="_blank" rel="noopener"
      title=${t ? `Opens your Mouseflow recordings. Filter them by the visited page ${t}.` : "Opens your Mouseflow recordings"}>
      <span slot="icon">${H("scan-eye")}</span>Recordings</md-text-button>` : x;
	}
	funnel(e) {
		let t = B(), n = e.funnel;
		return v`<section class="m3-card">
      ${G("route", "Steps from start to success")}
      <ol class="m3-funnel">${n.map((r, i) => {
			let a = i === n.length - 1;
			return v`<li class="m3-funnel-step ${a ? "success" : ""}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${a ? H("circle-check", "sm") : i + 1}</span>
            <span class="m3-funnel-name">${r.step}</span>
            <span class="m3-trailing">${r.visitors == null ? `fewer than ${e.k}` : `${t.num(r.visitors)} visitors`}, ${t.pct(r.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${r.step}: ${t.pct(r.share)} of the visitors who started`}><span style="width:${Math.max(1, r.share * 100)}%"></span></div>
          ${r.struggled != null || r.signals.length ? v`<div class="m3-chips-inline">
            ${r.struggled == null ? x : v`<span class="m3-assist plain">${H("triangle-alert", "sm")}${t.pct(r.struggled)} had friction here</span>`}
            ${r.signals.map((e) => v`<span class="m3-assist plain" data-tip=${e.label}>${H(t.SIGNAL_ICON[e.signal] || "triangle-alert", "sm")}${t.short ? t.short(e.label) : e.label} (${e.count})</span>`)}
            ${a ? x : this.mf(e, r.pattern)}
          </div>` : x}
          ${!a && r.dropped ? v`<div class="m3-funnel-drop">${H("log-out", "sm")}<span><strong>${t.num(r.dropped)}</strong> stopped here
            (${t.pct(r.drop_share)} of those who got this far)</span></div>` : x}
          ${!a && r.dropped == null ? v`<div class="m3-funnel-drop muted">Fewer than ${e.k} stopped here.</div>` : x}
        </li>`;
		})}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${n.length <= 2 ? v`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do;
        add steps in <a href="/tasks-setup" data-tab-link="tasks-setup" data-item=${e.id}>Setup › Tasks</a>.` : x}</p>
    </section>`;
	}
	who(e) {
		let t = B(), n = window.uxa, r = e.personas;
		return v`<section class="m3-card">
      ${G("users", "Who does it")}
      ${r.length ? v`<ul class="m3-list dense">${r.map((e) => {
			let r = t.persona(e.id);
			return v`<li><button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${t.gc(e.group || {})}">
          <span class="m3-lead">${r ? V(n.avatar(r, 40)) : H("user")}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${e.alias}, ${e.title}</span>
            <span class="m3-list-supporting">${t.pct(e.share_of_task)} of the people doing this task · ${t.pct(e.share_of_persona)} of this persona try it
              ${e.fits_role ? v` · <span class="m3-tag">${H("badge-check", "sm")}Their own job</span>` : x}</span></span>
          <span class="m3-trailing">${V(t.statusFor(e.success_rate))}</span></button></li>`;
		})}</ul>` : v`<p class="m3-supporting">No persona has at least ${e.k} visitors doing this task.</p>`}
      ${e.no_persona ? v`<p class="m3-note">${t.num(e.no_persona)} visitors doing it belong to no persona.</p>` : x}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the task through its eyes.</p>
    </section>`;
	}
	pages(e) {
		let t = B(), n = e.pages;
		return n.length ? v`<section class="m3-card">
      ${G("file-text", "Pages people use for it")}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${n.map((n) => v`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline"><code class="m3-path-code">${n.path}</code></div>
          <div class="m3-list-supporting">${[n.step ? n.step === "Start" ? "Start page" : `Step: ${n.step}` : null, n.topic].filter(Boolean).join(" · ")}</div>
          ${n.signals.length ? v`<div class="m3-chips-inline">${n.signals.map((e) => v`<span class="m3-assist plain" data-tip=${e.label}>${H(t.SIGNAL_ICON[e.signal] || "triangle-alert", "sm")}${t.short ? t.short(e.label) : e.label} (${e.count})</span>`)}${this.mf(e, n.path)}</div>` : x}</div>
        <span class="m3-metric" data-label="Visitors">${t.num(n.visitors)}</span>
        <span class="m3-metric" data-label="Success">${V(t.statusFor(n.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${n.struggled == null ? "–" : t.pct(n.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${e.k} visitors are left out.</p>
    </section>` : x;
	}
	routes(e) {
		let t = B(), n = e.paths;
		return n.length ? v`<section class="m3-card">
      ${G("workflow", "Most common routes")}
      <ul class="m3-list divided">${n.map((e) => v`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${e.pages.map((e, t) => v`${t ? H("arrow-right", "sm") : x}<span>${e}</span>`)}</div>
          <div class="m3-list-supporting">${t.num(e.visitors)} visitors, ${t.pct(e.share)}</div></div>
        <span class="m3-trailing">${V(t.statusFor(e.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>` : x;
	}
	exits(e) {
		let t = B(), n = e.exits;
		return n.length ? v`<section class="m3-card">
      ${G("log-out", "Where unsuccessful visits ended")}
      <ul class="m3-list dense">${n.map((n) => v`<li class="m3-list-item">
        <span class="m3-lead">${H("log-out", "sm")}</span>
        <div class="m3-list-text"><code class="m3-path-code">${n.path}</code></div>
        <span class="m3-trailing m3-row-actions">${t.num(n.visitors)} visitors${this.mf(e, n.path)}</span></li>`)}</ul>
    </section>` : x;
	}
};
customElements.define("uxa-task-detail", pa);
// src/views/jobs.ts
var ma = class extends U {
	constructor(...e) {
		super(...e), this.hl = null;
	}
	static {
		this.properties = {
			...U.properties,
			hl: { state: !0 }
		};
	}
	render() {
		let e = this.data;
		if (!e) return x;
		if (this.item) return v`<uxa-task-detail .data=${e} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;
		let t = B(), n = e.tasks[0] && e.tasks[0].claims, r = Object.fromEntries(e.trends.tasks.map((e) => [e.id, e])), i = e.tasks.filter((e) => e.importance_source !== "team");
		return v`
      ${W("Jobs to be done", `${Hr(e, !1)}. Choose a job to see its steps, how it is measured and who does it.`, Ur(this, "jobs"), Br(this, "jobs"))}
      ${i.length ? v`<section class="m3-card m3-banner">${H("info")}<p>${i.length === e.tasks.length ? "No job has" : `${i.length} of ${e.tasks.length} jobs have`} an importance
        rating yet, so they sit in the middle of the scale. Rate them in Setup › Tasks.</p>
        <md-text-button @click=${() => this.go("tasks-setup", "all")}>Rate the jobs</md-text-button></section>` : x}
      <section class="m3-card">${G("chart-line", "Opportunity landscape", v`${n ? V(t.ev(n.importance)) : x}`)}
        ${da(e.tasks, this.hl, (e) => {
			this.hl = e;
		})}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team in Setup › Tasks (an assumption until a survey confirms it).
          Satisfaction: observed task success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${G("list-checks", "Jobs, most opportunity first", n ? V(t.ev(n.success, { compact: !0 })) : x)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${e.tasks.map((e, n) => v`<li class="m3-list-item m3-job ${this.hl === e.id ? "hl" : ""}"
          @pointerenter=${() => {
			this.hl = e.id;
		}} @pointerleave=${() => {
			this.hl = null;
		}}>
          <span class="m3-lead jt-num" style="--c:${aa[e.job_dimension] || "var(--series-1)"}" aria-label=${`Rank ${n + 1}`}>${n + 1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a></div>
            <div class="m3-list-supporting">${e.job.text} ${V(t.ev(e.claims.job, { compact: !0 }))}</div>
            <div class="m3-job-meta">
              <span class="m3-job-tag">${H(t.DIM_ICON[e.job_dimension] || "wrench", "sm")}${t.cap(e.job_dimension)}</span>
              <span class="m3-job-tag zone-${sa(e)}">${H(sa(e) === "underserved" ? "target" : sa(e) === "overserved" ? "trending-down" : "circle-check", "sm")}${ca[sa(e)]}</span>
              ${e.success_drivers.length ? v`<span class="m3-job-fact" data-tip=${`Success more likely after: ${e.success_drivers.map((e) => e.topic).join(", ")}`}>Success after <b>${e.success_drivers[0].topic}</b>${e.success_drivers.length > 1 ? ` +${e.success_drivers.length - 1}` : ""}</span>` : x}
              ${e.top_exit_pages.length ? v`<span class="m3-job-fact" data-tip=${`Most leave from: ${e.top_exit_pages.slice(0, 3).map((e) => `${e.name || e.url} (${e.url})`).join(", ")}`}>Top exit: <b>${e.top_exit_pages[0].name || e.top_exit_pages[0].url}</b></span>` : x}
              ${e.failing_visitors ? v`<span class="m3-job-fact" data-tip="Visitors who started the job and didn't succeed in this period.">${t.num(e.failing_visitors)} didn't succeed</span>` : x}
              <span class="m3-job-fact" data-tip=${e.importance_source === "team" ? "Importance rated by your team in Setup › Tasks" : "Not rated yet: counts as 5 of 10"}>Importance ${e.importance}${e.importance_source === "team" ? "" : " (default)"}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${t.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Success">${V(t.statusFor(e.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${r[e.id] ? V(t.delta(r[e.id].change_points, !0, { points: !0 })) : "–"}</span>
          <span class="m3-metric strong" data-label="Opportunity">${Number(e.opportunity).toFixed(1)}</span>
        </li>`)}</ul></section>`;
	}
};
customElements.define("uxa-jobs", ma);
// src/components/select-chip.ts
var ha = class extends S {
	constructor(...e) {
		super(...e), this.label = "", this.icon = "", this.value = "all", this.options = [];
	}
	static {
		this.properties = {
			label: {},
			icon: {},
			value: {},
			options: { attribute: !1 }
		};
	}
	choose(e) {
		this.value = e, this.dispatchEvent(new CustomEvent("change", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		let e = this.options.find((e) => e.value === this.value);
		return v`<span class="anchor">
      <button id="anchor" class="chip ${e ? "selected" : ""}" aria-haspopup="menu"
          aria-label=${`${this.label}: ${e ? e.label : "all"}. Change`}
          @click=${() => {
			let e = this.renderRoot.querySelector("md-menu");
			e && (e.open = !e.open);
		}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${e && e.icon ? C(ICON(e.icon)) : this.icon ? C(ICON(this.icon)) : x}
        <span class="label">${e ? e.label : this.label}</span>${e ? x : C(ICON("arrow-drop-down"))}
      </button>
      ${e ? v`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${() => this.choose("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${C(ICON("close"))}</button>` : x}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!e} @click=${() => this.choose("all")}><div slot="headline">All</div></md-menu-item>
        ${this.options.map((e) => v`<md-menu-item ?selected=${e.value === this.value} @click=${() => this.choose(e.value)}>
          ${e.icon ? v`<span slot="start">${C(ICON(e.icon))}</span>` : x}
          <div slot="headline">${e.label}</div>${e.count == null ? x : v`<span slot="end" class="count">${e.count}</span>`}</md-menu-item>`)}
      </md-menu></span>`;
	}
	static {
		this.styles = [xr, Fr];
	}
};
customElements.define("uxa-select-chip", ha);
// node_modules/@material/web/field/internal/field.js
var Z = class extends S {
	constructor() {
		super(...arguments), this.disabled = !1, this.error = !1, this.focused = !1, this.label = "", this.noAsterisk = !1, this.populated = !1, this.required = !1, this.resizable = !1, this.supportingText = "", this.errorText = "", this.count = -1, this.max = -1, this.hasStart = !1, this.hasEnd = !1, this.isAnimating = !1, this.refreshErrorAlert = !1, this.disableTransitions = !1;
	}
	get counterText() {
		let e = this.count ?? -1, t = this.max ?? -1;
		return e < 0 || t <= 0 ? "" : `${e} / ${t}`;
	}
	get supportingOrErrorText() {
		return this.error && this.errorText ? this.errorText : this.supportingText;
	}
	reannounceError() {
		this.refreshErrorAlert = !0;
	}
	update(e) {
		e.has("disabled") && e.get("disabled") !== void 0 && (this.disableTransitions = !0), this.disabled && this.focused && (e.set("focused", !0), this.focused = !1), this.animateLabelIfNeeded({
			wasFocused: e.get("focused"),
			wasPopulated: e.get("populated")
		}), super.update(e);
	}
	render() {
		let e = this.renderLabel(!0), t = this.renderLabel(!1), n = this.renderOutline?.(e);
		return v`
      <div class="field ${A({
			disabled: this.disabled,
			"disable-transitions": this.disableTransitions,
			error: this.error && !this.disabled,
			focused: this.focused,
			"with-start": this.hasStart,
			"with-end": this.hasEnd,
			populated: this.populated,
			resizable: this.resizable,
			required: this.required,
			"no-label": !this.label
		})}">
        <div class="container-overflow">
          ${this.renderBackground?.()}
          <slot name="container"></slot>
          ${this.renderStateLayer?.()} ${this.renderIndicator?.()} ${n}
          <div class="container">
            <div class="start">
              <slot name="start"></slot>
            </div>
            <div class="middle">
              <div class="label-wrapper">
                ${t} ${n ? x : e}
              </div>
              <div class="content">
                <slot></slot>
              </div>
            </div>
            <div class="end">
              <slot name="end"></slot>
            </div>
          </div>
        </div>
        ${this.renderSupportingText()}
      </div>
    `;
	}
	updated(e) {
		(e.has("supportingText") || e.has("errorText") || e.has("count") || e.has("max")) && this.updateSlottedAriaDescribedBy(), this.refreshErrorAlert && requestAnimationFrame(() => {
			this.refreshErrorAlert = !1;
		}), this.disableTransitions && requestAnimationFrame(() => {
			this.disableTransitions = !1;
		});
	}
	renderSupportingText() {
		let { supportingOrErrorText: e, counterText: t } = this;
		if (!e && !t) return x;
		let n = v`<span>${e}</span>`, r = t ? v`<span class="counter">${t}</span>` : x;
		return v`
      <div class="supporting-text" role=${this.error && this.errorText && !this.refreshErrorAlert ? "alert" : x}>${n}${r}</div>
      <slot
        name="aria-describedby"
        @slotchange=${this.updateSlottedAriaDescribedBy}></slot>
    `;
	}
	updateSlottedAriaDescribedBy() {
		for (let e of this.slottedAriaDescribedBy) qe(v`${this.supportingOrErrorText} ${this.counterText}`, e), e.setAttribute("hidden", "");
	}
	renderLabel(e) {
		if (!this.label) return x;
		let t;
		t = e ? this.focused || this.populated || this.isAnimating : !this.focused && !this.populated && !this.isAnimating;
		let n = {
			hidden: !t,
			floating: e,
			resting: !e
		}, r = `${this.label}${this.required && !this.noAsterisk ? "*" : ""}`;
		return v`
      <span class="label ${A(n)}" aria-hidden=${!t}
        >${r}</span
      >
    `;
	}
	animateLabelIfNeeded({ wasFocused: e, wasPopulated: t }) {
		if (!this.label || (e ??= this.focused, t ??= this.populated, (e || t) === (this.focused || this.populated))) return;
		let n = this.getLabelKeyframes();
		n.length && (this.isAnimating = !0, this.labelAnimation?.cancel(), this.labelAnimation = this.floatingLabelEl?.animate(n, {
			duration: 150,
			easing: pt.STANDARD
		}), this.labelAnimation?.addEventListener("finish", () => {
			this.isAnimating = !1;
		}));
	}
	getLabelKeyframes() {
		let { floatingLabelEl: e, restingLabelEl: t } = this;
		if (!e || !t) return [];
		let { x: n, y: r, height: i } = e.getBoundingClientRect(), { x: a, y: o, height: s } = t.getBoundingClientRect(), c = e.scrollWidth, l = t.scrollWidth;
		if (c === 0 || l === 0) return [];
		let u = l / c, d = `translateX(${a - n}px) translateY(${o - r + Math.round((s - i * u) / 2)}px) scale(${u})`, f = "translateX(0) translateY(0) scale(1)", p = t.clientWidth, m = l > p ? `${p / u}px` : "";
		return this.focused || this.populated ? [{
			transform: d,
			width: m
		}, {
			transform: f,
			width: m
		}] : [{
			transform: f,
			width: m
		}, {
			transform: d,
			width: m
		}];
	}
	getSurfacePositionClientRect() {
		return this.containerEl.getBoundingClientRect();
	}
};
w([E({ type: Boolean })], Z.prototype, "disabled", void 0), w([E({ type: Boolean })], Z.prototype, "error", void 0), w([E({ type: Boolean })], Z.prototype, "focused", void 0), w([E()], Z.prototype, "label", void 0), w([E({
	type: Boolean,
	attribute: "no-asterisk"
})], Z.prototype, "noAsterisk", void 0), w([E({ type: Boolean })], Z.prototype, "populated", void 0), w([E({ type: Boolean })], Z.prototype, "required", void 0), w([E({ type: Boolean })], Z.prototype, "resizable", void 0), w([E({ attribute: "supporting-text" })], Z.prototype, "supportingText", void 0), w([E({ attribute: "error-text" })], Z.prototype, "errorText", void 0), w([E({ type: Number })], Z.prototype, "count", void 0), w([E({ type: Number })], Z.prototype, "max", void 0), w([E({
	type: Boolean,
	attribute: "has-start"
})], Z.prototype, "hasStart", void 0), w([E({
	type: Boolean,
	attribute: "has-end"
})], Z.prototype, "hasEnd", void 0), w([k({ slot: "aria-describedby" })], Z.prototype, "slottedAriaDescribedBy", void 0), w([D()], Z.prototype, "isAnimating", void 0), w([D()], Z.prototype, "refreshErrorAlert", void 0), w([D()], Z.prototype, "disableTransitions", void 0), w([O(".label.floating")], Z.prototype, "floatingLabelEl", void 0), w([O(".label.resting")], Z.prototype, "restingLabelEl", void 0), w([O(".container")], Z.prototype, "containerEl", void 0);
// node_modules/@material/web/field/internal/outlined-field.js
var ga = class extends Z {
	renderOutline(e) {
		return v`
      <div class="outline">
        <div class="outline-start"></div>
        <div class="outline-notch">
          <div class="outline-panel-inactive"></div>
          <div class="outline-panel-active"></div>
          <div class="outline-label">${e}</div>
        </div>
        <div class="outline-end"></div>
      </div>
    `;
	}
}, _a = d`@layer styles{:host{--_bottom-space: var(--md-outlined-field-bottom-space, 16px);--_content-color: var(--md-outlined-field-content-color, var(--md-sys-color-on-surface, #1d1b20));--_content-font: var(--md-outlined-field-content-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));--_content-line-height: var(--md-outlined-field-content-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));--_content-size: var(--md-outlined-field-content-size, var(--md-sys-typescale-body-large-size, 1rem));--_content-space: var(--md-outlined-field-content-space, 16px);--_content-weight: var(--md-outlined-field-content-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));--_disabled-content-color: var(--md-outlined-field-disabled-content-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-content-opacity: var(--md-outlined-field-disabled-content-opacity, 0.38);--_disabled-label-text-color: var(--md-outlined-field-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-outlined-field-disabled-label-text-opacity, 0.38);--_disabled-leading-content-color: var(--md-outlined-field-disabled-leading-content-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-leading-content-opacity: var(--md-outlined-field-disabled-leading-content-opacity, 0.38);--_disabled-outline-color: var(--md-outlined-field-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-outline-opacity: var(--md-outlined-field-disabled-outline-opacity, 0.12);--_disabled-outline-width: var(--md-outlined-field-disabled-outline-width, 1px);--_disabled-supporting-text-color: var(--md-outlined-field-disabled-supporting-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-supporting-text-opacity: var(--md-outlined-field-disabled-supporting-text-opacity, 0.38);--_disabled-trailing-content-color: var(--md-outlined-field-disabled-trailing-content-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-trailing-content-opacity: var(--md-outlined-field-disabled-trailing-content-opacity, 0.38);--_error-content-color: var(--md-outlined-field-error-content-color, var(--md-sys-color-on-surface, #1d1b20));--_error-focus-content-color: var(--md-outlined-field-error-focus-content-color, var(--md-sys-color-on-surface, #1d1b20));--_error-focus-label-text-color: var(--md-outlined-field-error-focus-label-text-color, var(--md-sys-color-error, #b3261e));--_error-focus-leading-content-color: var(--md-outlined-field-error-focus-leading-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_error-focus-outline-color: var(--md-outlined-field-error-focus-outline-color, var(--md-sys-color-error, #b3261e));--_error-focus-supporting-text-color: var(--md-outlined-field-error-focus-supporting-text-color, var(--md-sys-color-error, #b3261e));--_error-focus-trailing-content-color: var(--md-outlined-field-error-focus-trailing-content-color, var(--md-sys-color-error, #b3261e));--_error-hover-content-color: var(--md-outlined-field-error-hover-content-color, var(--md-sys-color-on-surface, #1d1b20));--_error-hover-label-text-color: var(--md-outlined-field-error-hover-label-text-color, var(--md-sys-color-on-error-container, #410e0b));--_error-hover-leading-content-color: var(--md-outlined-field-error-hover-leading-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_error-hover-outline-color: var(--md-outlined-field-error-hover-outline-color, var(--md-sys-color-on-error-container, #410e0b));--_error-hover-supporting-text-color: var(--md-outlined-field-error-hover-supporting-text-color, var(--md-sys-color-error, #b3261e));--_error-hover-trailing-content-color: var(--md-outlined-field-error-hover-trailing-content-color, var(--md-sys-color-on-error-container, #410e0b));--_error-label-text-color: var(--md-outlined-field-error-label-text-color, var(--md-sys-color-error, #b3261e));--_error-leading-content-color: var(--md-outlined-field-error-leading-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_error-outline-color: var(--md-outlined-field-error-outline-color, var(--md-sys-color-error, #b3261e));--_error-supporting-text-color: var(--md-outlined-field-error-supporting-text-color, var(--md-sys-color-error, #b3261e));--_error-trailing-content-color: var(--md-outlined-field-error-trailing-content-color, var(--md-sys-color-error, #b3261e));--_focus-content-color: var(--md-outlined-field-focus-content-color, var(--md-sys-color-on-surface, #1d1b20));--_focus-label-text-color: var(--md-outlined-field-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_focus-leading-content-color: var(--md-outlined-field-focus-leading-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-outline-color: var(--md-outlined-field-focus-outline-color, var(--md-sys-color-primary, #6750a4));--_focus-outline-width: var(--md-outlined-field-focus-outline-width, 3px);--_focus-supporting-text-color: var(--md-outlined-field-focus-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-trailing-content-color: var(--md-outlined-field-focus-trailing-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-content-color: var(--md-outlined-field-hover-content-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-outlined-field-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-leading-content-color: var(--md-outlined-field-hover-leading-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-outline-color: var(--md-outlined-field-hover-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-outline-width: var(--md-outlined-field-hover-outline-width, 1px);--_hover-supporting-text-color: var(--md-outlined-field-hover-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-trailing-content-color: var(--md-outlined-field-hover-trailing-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_label-text-color: var(--md-outlined-field-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_label-text-font: var(--md-outlined-field-label-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-outlined-field-label-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));--_label-text-padding-bottom: var(--md-outlined-field-label-text-padding-bottom, 8px);--_label-text-populated-line-height: var(--md-outlined-field-label-text-populated-line-height, var(--md-sys-typescale-body-small-line-height, 1rem));--_label-text-populated-size: var(--md-outlined-field-label-text-populated-size, var(--md-sys-typescale-body-small-size, 0.75rem));--_label-text-size: var(--md-outlined-field-label-text-size, var(--md-sys-typescale-body-large-size, 1rem));--_label-text-weight: var(--md-outlined-field-label-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));--_leading-content-color: var(--md-outlined-field-leading-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_leading-space: var(--md-outlined-field-leading-space, 16px);--_outline-color: var(--md-outlined-field-outline-color, var(--md-sys-color-outline, #79747e));--_outline-label-padding: var(--md-outlined-field-outline-label-padding, 4px);--_outline-width: var(--md-outlined-field-outline-width, 1px);--_supporting-text-color: var(--md-outlined-field-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_supporting-text-font: var(--md-outlined-field-supporting-text-font, var(--md-sys-typescale-body-small-font, var(--md-ref-typeface-plain, Roboto)));--_supporting-text-leading-space: var(--md-outlined-field-supporting-text-leading-space, 16px);--_supporting-text-line-height: var(--md-outlined-field-supporting-text-line-height, var(--md-sys-typescale-body-small-line-height, 1rem));--_supporting-text-size: var(--md-outlined-field-supporting-text-size, var(--md-sys-typescale-body-small-size, 0.75rem));--_supporting-text-top-space: var(--md-outlined-field-supporting-text-top-space, 4px);--_supporting-text-trailing-space: var(--md-outlined-field-supporting-text-trailing-space, 16px);--_supporting-text-weight: var(--md-outlined-field-supporting-text-weight, var(--md-sys-typescale-body-small-weight, var(--md-ref-typeface-weight-regular, 400)));--_top-space: var(--md-outlined-field-top-space, 16px);--_trailing-content-color: var(--md-outlined-field-trailing-content-color, var(--md-sys-color-on-surface-variant, #49454f));--_trailing-space: var(--md-outlined-field-trailing-space, 16px);--_with-leading-content-leading-space: var(--md-outlined-field-with-leading-content-leading-space, 12px);--_with-trailing-content-trailing-space: var(--md-outlined-field-with-trailing-content-trailing-space, 12px);--_container-shape-start-start: var(--md-outlined-field-container-shape-start-start, var(--md-outlined-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_container-shape-start-end: var(--md-outlined-field-container-shape-start-end, var(--md-outlined-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_container-shape-end-end: var(--md-outlined-field-container-shape-end-end, var(--md-outlined-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_container-shape-end-start: var(--md-outlined-field-container-shape-end-start, var(--md-outlined-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)))}.outline{border-color:var(--_outline-color);border-radius:inherit;display:flex;pointer-events:none;height:100%;position:absolute;width:100%;z-index:1}.outline-start::before,.outline-start::after,.outline-panel-inactive::before,.outline-panel-inactive::after,.outline-panel-active::before,.outline-panel-active::after,.outline-end::before,.outline-end::after{border:inherit;content:"";inset:0;position:absolute}.outline-start,.outline-end{border:inherit;border-radius:inherit;box-sizing:border-box;position:relative}.outline-start::before,.outline-start::after,.outline-end::before,.outline-end::after{border-bottom-style:solid;border-top-style:solid}.outline-start::after,.outline-end::after{opacity:0;transition:opacity 150ms cubic-bezier(0.2, 0, 0, 1)}.focused .outline-start::after,.focused .outline-end::after{opacity:1}.outline-start::before,.outline-start::after{border-inline-start-style:solid;border-inline-end-style:none;border-start-start-radius:inherit;border-start-end-radius:0;border-end-start-radius:inherit;border-end-end-radius:0;margin-inline-end:var(--_outline-label-padding)}.outline-end{flex-grow:1;margin-inline-start:calc(-1*var(--_outline-label-padding))}.outline-end::before,.outline-end::after{border-inline-start-style:none;border-inline-end-style:solid;border-start-start-radius:0;border-start-end-radius:inherit;border-end-start-radius:0;border-end-end-radius:inherit}.outline-notch{align-items:flex-start;border:inherit;display:flex;margin-inline-start:calc(-1*var(--_outline-label-padding));margin-inline-end:var(--_outline-label-padding);max-width:calc(100% - var(--_leading-space) - var(--_trailing-space));padding:0 var(--_outline-label-padding);position:relative}.no-label .outline-notch{display:none}.outline-panel-inactive,.outline-panel-active{border:inherit;border-bottom-style:solid;inset:0;position:absolute}.outline-panel-inactive::before,.outline-panel-inactive::after,.outline-panel-active::before,.outline-panel-active::after{border-top-style:solid;border-bottom:none;bottom:auto;transform:scaleX(1);transition:transform 150ms cubic-bezier(0.2, 0, 0, 1)}.outline-panel-inactive::before,.outline-panel-active::before{right:50%;transform-origin:top left}.outline-panel-inactive::after,.outline-panel-active::after{left:50%;transform-origin:top right}.populated .outline-panel-inactive::before,.populated .outline-panel-inactive::after,.populated .outline-panel-active::before,.populated .outline-panel-active::after,.focused .outline-panel-inactive::before,.focused .outline-panel-inactive::after,.focused .outline-panel-active::before,.focused .outline-panel-active::after{transform:scaleX(0)}.outline-panel-active{opacity:0;transition:opacity 150ms cubic-bezier(0.2, 0, 0, 1)}.focused .outline-panel-active{opacity:1}.outline-label{display:flex;max-width:100%;transform:translateY(calc(-100% + var(--_label-text-padding-bottom)))}.outline-start,.field:not(.with-start) .content ::slotted(*){padding-inline-start:max(var(--_leading-space),max(var(--_container-shape-start-start),var(--_container-shape-end-start)) + var(--_outline-label-padding))}.field:not(.with-start) .label-wrapper{margin-inline-start:max(var(--_leading-space),max(var(--_container-shape-start-start),var(--_container-shape-end-start)) + var(--_outline-label-padding))}.field:not(.with-end) .content ::slotted(*){padding-inline-end:max(var(--_trailing-space),max(var(--_container-shape-start-end),var(--_container-shape-end-end)))}.field:not(.with-end) .label-wrapper{margin-inline-end:max(var(--_trailing-space),max(var(--_container-shape-start-end),var(--_container-shape-end-end)))}.outline-start::before,.outline-end::before,.outline-panel-inactive,.outline-panel-inactive::before,.outline-panel-inactive::after{border-width:var(--_outline-width)}:hover .outline{border-color:var(--_hover-outline-color);color:var(--_hover-outline-color)}:hover .outline-start::before,:hover .outline-end::before,:hover .outline-panel-inactive,:hover .outline-panel-inactive::before,:hover .outline-panel-inactive::after{border-width:var(--_hover-outline-width)}.focused .outline{border-color:var(--_focus-outline-color);color:var(--_focus-outline-color)}.outline-start::after,.outline-end::after,.outline-panel-active,.outline-panel-active::before,.outline-panel-active::after{border-width:var(--_focus-outline-width)}.disabled .outline{border-color:var(--_disabled-outline-color);color:var(--_disabled-outline-color)}.disabled .outline-start,.disabled .outline-end,.disabled .outline-panel-inactive{opacity:var(--_disabled-outline-opacity)}.disabled .outline-start::before,.disabled .outline-end::before,.disabled .outline-panel-inactive,.disabled .outline-panel-inactive::before,.disabled .outline-panel-inactive::after{border-width:var(--_disabled-outline-width)}.error .outline{border-color:var(--_error-outline-color);color:var(--_error-outline-color)}.error:hover .outline{border-color:var(--_error-hover-outline-color);color:var(--_error-hover-outline-color)}.error.focused .outline{border-color:var(--_error-focus-outline-color);color:var(--_error-focus-outline-color)}.resizable .container{bottom:var(--_focus-outline-width);inset-inline-end:var(--_focus-outline-width);clip-path:inset(var(--_focus-outline-width) 0 0 var(--_focus-outline-width))}.resizable .container>*{top:var(--_focus-outline-width);inset-inline-start:var(--_focus-outline-width)}.resizable .container:dir(rtl){clip-path:inset(var(--_focus-outline-width) var(--_focus-outline-width) 0 0)}}@layer hcm{@media(forced-colors: active){.disabled .outline{border-color:GrayText;color:GrayText}.disabled :is(.outline-start,.outline-end,.outline-panel-inactive){opacity:1}}}
`;
_a.styleSheet;
// node_modules/@material/web/field/internal/shared-styles.cssresult.js
var va = d`:host{display:inline-flex;resize:both}.field{display:flex;flex:1;flex-direction:column;writing-mode:horizontal-tb;max-width:100%}.container-overflow{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start);display:flex;height:100%;position:relative}.container{align-items:center;border-radius:inherit;display:flex;flex:1;max-height:100%;min-height:100%;min-width:min-content;position:relative}.field,.container-overflow{resize:inherit}.resizable:not(.disabled) .container{resize:inherit;overflow:hidden}.disabled{pointer-events:none}slot[name=container]{border-radius:inherit}slot[name=container]::slotted(*){border-radius:inherit;inset:0;pointer-events:none;position:absolute}@layer styles{.start,.middle,.end{display:flex;box-sizing:border-box;height:100%;position:relative}.start{color:var(--_leading-content-color)}.end{color:var(--_trailing-content-color)}.start,.end{align-items:center;justify-content:center}.with-start .start{margin-inline:var(--_with-leading-content-leading-space) var(--_content-space)}.with-end .end{margin-inline:var(--_content-space) var(--_with-trailing-content-trailing-space)}.middle{align-items:stretch;align-self:baseline;flex:1}.content{color:var(--_content-color);display:flex;flex:1;opacity:0;transition:opacity 83ms cubic-bezier(0.2, 0, 0, 1)}.no-label .content,.focused .content,.populated .content{opacity:1;transition-delay:67ms}:is(.disabled,.disable-transitions) .content{transition:none}.content ::slotted(*){all:unset;color:currentColor;font-family:var(--_content-font);font-size:var(--_content-size);line-height:var(--_content-line-height);font-weight:var(--_content-weight);width:100%;overflow-wrap:revert;white-space:revert}.content ::slotted(:not(textarea)){padding-top:var(--_top-space);padding-bottom:var(--_bottom-space)}.content ::slotted(textarea){margin-top:var(--_top-space);margin-bottom:var(--_bottom-space)}:hover .content{color:var(--_hover-content-color)}:hover .start{color:var(--_hover-leading-content-color)}:hover .end{color:var(--_hover-trailing-content-color)}.focused .content{color:var(--_focus-content-color)}.focused .start{color:var(--_focus-leading-content-color)}.focused .end{color:var(--_focus-trailing-content-color)}.disabled .content{color:var(--_disabled-content-color)}.disabled.no-label .content,.disabled.focused .content,.disabled.populated .content{opacity:var(--_disabled-content-opacity)}.disabled .start{color:var(--_disabled-leading-content-color);opacity:var(--_disabled-leading-content-opacity)}.disabled .end{color:var(--_disabled-trailing-content-color);opacity:var(--_disabled-trailing-content-opacity)}.error .content{color:var(--_error-content-color)}.error .start{color:var(--_error-leading-content-color)}.error .end{color:var(--_error-trailing-content-color)}.error:hover .content{color:var(--_error-hover-content-color)}.error:hover .start{color:var(--_error-hover-leading-content-color)}.error:hover .end{color:var(--_error-hover-trailing-content-color)}.error.focused .content{color:var(--_error-focus-content-color)}.error.focused .start{color:var(--_error-focus-leading-content-color)}.error.focused .end{color:var(--_error-focus-trailing-content-color)}}@layer hcm{@media(forced-colors: active){.disabled :is(.start,.content,.end){color:GrayText;opacity:1}}}@layer styles{.label{box-sizing:border-box;color:var(--_label-text-color);overflow:hidden;max-width:100%;text-overflow:ellipsis;white-space:nowrap;z-index:1;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);width:min-content}.label-wrapper{inset:0;pointer-events:none;position:absolute}.label.resting{position:absolute;top:var(--_top-space)}.label.floating{font-size:var(--_label-text-populated-size);line-height:var(--_label-text-populated-line-height);transform-origin:top left}.label.hidden{opacity:0}.no-label .label{display:none}.label-wrapper{inset:0;position:absolute;text-align:initial}:hover .label{color:var(--_hover-label-text-color)}.focused .label{color:var(--_focus-label-text-color)}.disabled .label{color:var(--_disabled-label-text-color)}.disabled .label:not(.hidden){opacity:var(--_disabled-label-text-opacity)}.error .label{color:var(--_error-label-text-color)}.error:hover .label{color:var(--_error-hover-label-text-color)}.error.focused .label{color:var(--_error-focus-label-text-color)}}@layer hcm{@media(forced-colors: active){.disabled .label:not(.hidden){color:GrayText;opacity:1}}}@layer styles{.supporting-text{color:var(--_supporting-text-color);display:flex;font-family:var(--_supporting-text-font);font-size:var(--_supporting-text-size);line-height:var(--_supporting-text-line-height);font-weight:var(--_supporting-text-weight);gap:16px;justify-content:space-between;padding-inline-start:var(--_supporting-text-leading-space);padding-inline-end:var(--_supporting-text-trailing-space);padding-top:var(--_supporting-text-top-space)}.supporting-text :nth-child(2){flex-shrink:0}:hover .supporting-text{color:var(--_hover-supporting-text-color)}.focus .supporting-text{color:var(--_focus-supporting-text-color)}.disabled .supporting-text{color:var(--_disabled-supporting-text-color);opacity:var(--_disabled-supporting-text-opacity)}.error .supporting-text{color:var(--_error-supporting-text-color)}.error:hover .supporting-text{color:var(--_error-hover-supporting-text-color)}.error.focus .supporting-text{color:var(--_error-focus-supporting-text-color)}}@layer hcm{@media(forced-colors: active){.disabled .supporting-text{color:GrayText;opacity:1}}}
`;
va.styleSheet;
// node_modules/@material/web/field/outlined-field.js
var ya = class extends ga {};
ya.styles = [va, _a], ya = w([T("md-outlined-field")], ya);
// node_modules/@material/web/labs/behaviors/constraint-validation.js
var ba = Symbol("createValidator"), xa = Symbol("getValidityAnchor"), Sa = Symbol("privateValidator"), Ca = Symbol("privateSyncValidity"), wa = Symbol("privateCustomValidationMessage");
function Ta(e) {
	var t;
	class n extends e {
		constructor() {
			super(...arguments), this[t] = "";
		}
		get validity() {
			return this[Ca](), this[M].validity;
		}
		get validationMessage() {
			return this[Ca](), this[M].validationMessage;
		}
		get willValidate() {
			return this[Ca](), this[M].willValidate;
		}
		checkValidity() {
			return this[Ca](), this[M].checkValidity();
		}
		reportValidity() {
			return this[Ca](), this[M].reportValidity();
		}
		setCustomValidity(e) {
			this[wa] = e, this[Ca]();
		}
		requestUpdate(e, t, n) {
			super.requestUpdate(e, t, n), this[Ca]();
		}
		firstUpdated(e) {
			super.firstUpdated(e), this[Ca]();
		}
		[(t = wa, Ca)]() {
			this[Sa] || (this[Sa] = this[ba]());
			let { validity: e, validationMessage: t } = this[Sa].getValidity(), n = !!this[wa], r = this[wa] || t;
			this[M].setValidity({
				...e,
				customError: n
			}, r, this[xa]() ?? void 0);
		}
		[ba]() {
			throw Error("Implement [createValidator]");
		}
		[xa]() {
			throw Error("Implement [getValidityAnchor]");
		}
	}
	return n;
}
// node_modules/@material/web/labs/behaviors/on-report-validity.js
var Ea = Symbol("onReportValidity"), Da = Symbol("privateCleanupFormListeners"), Oa = Symbol("privateDoNotReportInvalid"), ka = Symbol("privateIsSelfReportingValidity"), Aa = Symbol("privateCallOnReportValidity");
function ja(e) {
	var t, n, r;
	class i extends e {
		constructor(...e) {
			super(...e), this[t] = new AbortController(), this[n] = !1, this[r] = !1, this.addEventListener("invalid", (e) => {
				!this[Oa] && e.isTrusted && this.addEventListener("invalid", () => {
					this[Aa](e);
				}, { once: !0 });
			}, { capture: !0 });
		}
		checkValidity() {
			this[Oa] = !0;
			let e = super.checkValidity();
			return this[Oa] = !1, e;
		}
		reportValidity() {
			this[ka] = !0;
			let e = super.reportValidity();
			return e && this[Aa](null), this[ka] = !1, e;
		}
		[(t = Da, n = Oa, r = ka, Aa)](e) {
			let t = e?.defaultPrevented;
			t || (this[Ea](e), !t && e?.defaultPrevented && (this[ka] || Fa(this[M].form, this)) && this.focus());
		}
		[Ea](e) {
			throw Error("Implement [onReportValidity]");
		}
		formAssociatedCallback(e) {
			super.formAssociatedCallback && super.formAssociatedCallback(e), this[Da].abort(), e && (this[Da] = new AbortController(), Ma(this, e, () => {
				this[Aa](null);
			}, this[Da].signal));
		}
	}
	return i;
}
function Ma(e, t, n, r) {
	let i = Pa(t), a = !1, o, s = !1;
	i.addEventListener("before", () => {
		s = !0, o = new AbortController(), a = !1, e.addEventListener("invalid", () => {
			a = !0;
		}, { signal: o.signal });
	}, { signal: r }), i.addEventListener("after", () => {
		s = !1, o?.abort(), a || n();
	}, { signal: r }), t.addEventListener("submit", () => {
		s || n();
	}, { signal: r });
}
var Na = /* @__PURE__ */ new WeakMap();
function Pa(e) {
	if (!Na.has(e)) {
		let t = new EventTarget();
		Na.set(e, t);
		for (let n of ["reportValidity", "requestSubmit"]) {
			let r = e[n];
			e[n] = function() {
				t.dispatchEvent(new Event("before"));
				let e = Reflect.apply(r, this, arguments);
				return t.dispatchEvent(new Event("after")), e;
			};
		}
	}
	return Na.get(e);
}
function Fa(e, t) {
	if (!e) return !0;
	let n;
	for (let t of e.elements) if (t.matches(":invalid")) {
		n = t;
		break;
	}
	return n === t;
}
// node_modules/@material/web/labs/behaviors/validators/validator.js
var Ia = class {
	constructor(e) {
		this.getCurrentState = e, this.currentValidity = {
			validity: {},
			validationMessage: ""
		};
	}
	getValidity() {
		let e = this.getCurrentState();
		if (this.prevState && this.equals(this.prevState, e)) return this.currentValidity;
		let { validity: t, validationMessage: n } = this.computeValidity(e);
		return this.prevState = this.copy(e), this.currentValidity = {
			validationMessage: n,
			validity: {
				badInput: t.badInput,
				customError: t.customError,
				patternMismatch: t.patternMismatch,
				rangeOverflow: t.rangeOverflow,
				rangeUnderflow: t.rangeUnderflow,
				stepMismatch: t.stepMismatch,
				tooLong: t.tooLong,
				tooShort: t.tooShort,
				typeMismatch: t.typeMismatch,
				valueMissing: t.valueMissing
			}
		}, this.currentValidity;
	}
}, La = class extends Ia {
	computeValidity(e) {
		return this.selectControl ||= document.createElement("select"), qe(v`<option value=${e.value}></option>`, this.selectControl), this.selectControl.value = e.value, this.selectControl.required = e.required, {
			validity: this.selectControl.validity,
			validationMessage: this.selectControl.validationMessage
		};
	}
	equals(e, t) {
		return e.value === t.value && e.required === t.required;
	}
	copy({ value: e, required: t }) {
		return {
			value: e,
			required: t
		};
	}
};
// node_modules/@material/web/select/internal/shared.js
function Ra(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		r.selected && t.push([r, n]);
	}
	return t;
}
// node_modules/@material/web/select/internal/select.js
var za, Ba = Symbol("value"), Va = zt(ja(Ta(Qt(Yt(S))))), Q = class extends Va {
	get value() {
		return this[Ba];
	}
	set value(e) {
		this.lastUserSetValue = e, this.select(e);
	}
	get options() {
		return this.menu?.items ?? [];
	}
	get selectedIndex() {
		let [e, t] = (this.getSelectedOptions() ?? [])[0] ?? [];
		return t ?? -1;
	}
	set selectedIndex(e) {
		this.lastUserSetSelectedIndex = e, this.selectIndex(e);
	}
	get selectedOptions() {
		return (this.getSelectedOptions() ?? []).map(([e]) => e);
	}
	get hasError() {
		return this.error || this.nativeError;
	}
	constructor() {
		super(), this.quick = !1, this.required = !1, this.errorText = "", this.label = "", this.noAsterisk = !1, this.supportingText = "", this.error = !1, this.menuPositioning = "popover", this.clampMenuWidth = !1, this.typeaheadDelay = 200, this.hasLeadingIcon = !1, this.displayText = "", this.menuAlign = "start", this[za] = "", this.lastUserSetValue = null, this.lastUserSetSelectedIndex = null, this.lastSelectedOption = null, this.lastSelectedOptionRecords = [], this.nativeError = !1, this.nativeErrorText = "", this.focused = !1, this.open = !1, this.defaultFocus = jn.NONE, this.prevOpen = this.open, this.selectWidth = 0, this.addEventListener("focus", this.handleFocus.bind(this)), this.addEventListener("blur", this.handleBlur.bind(this));
	}
	select(e) {
		let t = this.options.find((t) => t.value === e);
		t && this.selectItem(t);
	}
	selectIndex(e) {
		let t = this.options[e];
		t && this.selectItem(t);
	}
	reset() {
		for (let e of this.options) e.selected = e.hasAttribute("selected");
		this.updateValueAndDisplayText(), this.nativeError = !1, this.nativeErrorText = "";
	}
	showPicker() {
		this.open = !0;
	}
	[(za = Ba, Ea)](e) {
		e?.preventDefault();
		let t = this.getErrorText();
		this.nativeError = !!e, this.nativeErrorText = this.validationMessage, t === this.getErrorText() && this.field?.reannounceError();
	}
	update(e) {
		if (this.hasUpdated || this.initUserSelection(), this.prevOpen !== this.open && this.open) {
			let e = this.getBoundingClientRect();
			this.selectWidth = e.width;
		}
		this.prevOpen = this.open, super.update(e);
	}
	render() {
		return v`
      <span
        class="select ${A(this.getRenderClasses())}"
        @focusout=${this.handleFocusout}>
        ${this.renderField()} ${this.renderMenu()}
      </span>
    `;
	}
	async firstUpdated(e) {
		await this.menu?.updateComplete, this.lastSelectedOptionRecords.length || this.initUserSelection(), !this.lastSelectedOptionRecords.length && !this.options.length && setTimeout(() => {
			this.updateValueAndDisplayText();
		}), super.firstUpdated(e);
	}
	getRenderClasses() {
		return {
			disabled: this.disabled,
			error: this.error,
			open: this.open
		};
	}
	renderField() {
		let e = this.ariaLabel || this.label;
		return Nt`
      <${this.fieldTag}
          aria-haspopup="listbox"
          role="combobox"
          part="field"
          id="field"
          tabindex=${this.disabled ? "-1" : "0"}
          aria-label=${e || x}
          aria-describedby="description"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls="listbox"
          class="field"
          label=${this.label}
          ?no-asterisk=${this.noAsterisk}
          .focused=${this.focused || this.open}
          .populated=${!!this.displayText}
          .disabled=${this.disabled}
          .required=${this.required}
          .error=${this.hasError}
          ?has-start=${this.hasLeadingIcon}
          has-end
          supporting-text=${this.supportingText}
          error-text=${this.getErrorText()}
          @keydown=${this.handleKeydown}
          @click=${this.handleClick}>
         ${this.renderFieldContent()}
         <div id="description" slot="aria-describedby"></div>
      </${this.fieldTag}>`;
	}
	renderFieldContent() {
		return [
			this.renderLeadingIcon(),
			this.renderLabel(),
			this.renderTrailingIcon()
		];
	}
	renderLeadingIcon() {
		return v`
      <span class="icon leading" slot="start">
        <slot name="leading-icon" @slotchange=${this.handleIconChange}></slot>
      </span>
    `;
	}
	renderTrailingIcon() {
		return v`
      <span class="icon trailing" slot="end">
        <slot name="trailing-icon" @slotchange=${this.handleIconChange}>
          <svg height="5" viewBox="7 10 10 5" focusable="false">
            <polygon
              class="down"
              stroke="none"
              fill-rule="evenodd"
              points="7 10 12 15 17 10"></polygon>
            <polygon
              class="up"
              stroke="none"
              fill-rule="evenodd"
              points="7 15 12 10 17 15"></polygon>
          </svg>
        </slot>
      </span>
    `;
	}
	renderLabel() {
		return v`<div id="label">${this.displayText || v`&nbsp;`}</div>`;
	}
	renderMenu() {
		let e = this.label || this.ariaLabel;
		return v`<div class="menu-wrapper">
      <md-menu
        id="listbox"
        .defaultFocus=${this.defaultFocus}
        role="listbox"
        tabindex="-1"
        aria-label=${e || x}
        stay-open-on-focusout
        part="menu"
        exportparts="focus-ring: menu-focus-ring"
        anchor="field"
        style=${dn({
			"--__menu-min-width": `${this.selectWidth}px`,
			"--__menu-max-width": this.clampMenuWidth ? `${this.selectWidth}px` : void 0
		})}
        no-navigation-wrap
        .open=${this.open}
        .quick=${this.quick}
        .positioning=${this.menuPositioning}
        .typeaheadDelay=${this.typeaheadDelay}
        .anchorCorner=${this.menuAlign === "start" ? "end-start" : "end-end"}
        .menuCorner=${this.menuAlign === "start" ? "start-start" : "start-end"}
        @opening=${this.handleOpening}
        @opened=${this.redispatchEvent}
        @closing=${this.redispatchEvent}
        @closed=${this.handleClosed}
        @close-menu=${this.handleCloseMenu}
        @request-selection=${this.handleRequestSelection}
        @request-deselection=${this.handleRequestDeselection}>
        ${this.renderMenuContent()}
      </md-menu>
    </div>`;
	}
	renderMenuContent() {
		return v`<slot></slot>`;
	}
	handleKeydown(e) {
		if (this.open || this.disabled || !this.menu) return;
		let t = this.menu.typeaheadController, n = e.code === "Space" || e.code === "ArrowDown" || e.code === "ArrowUp" || e.code === "End" || e.code === "Home" || e.code === "Enter";
		if (!t.isTypingAhead && n) switch (e.preventDefault(), this.open = !0, e.code) {
			case "Space":
			case "ArrowDown":
			case "Enter":
				this.defaultFocus = jn.NONE;
				break;
			case "End":
				this.defaultFocus = jn.LAST_ITEM;
				break;
			case "ArrowUp":
			case "Home": this.defaultFocus = jn.FIRST_ITEM;
		}
		else if (e.key.length === 1) {
			t.onKeydown(e), e.preventDefault();
			let { lastActiveRecord: n } = t;
			if (!n) return;
			this.labelEl?.setAttribute?.("aria-live", "polite"), this.selectItem(n[P.ITEM]) && this.dispatchInteractionEvents();
		}
	}
	handleClick() {
		this.open = !this.open;
	}
	handleFocus() {
		this.focused = !0;
	}
	handleBlur() {
		this.focused = !1;
	}
	handleFocusout(e) {
		e.relatedTarget && An(e.relatedTarget, this) || (this.open = !1);
	}
	getSelectedOptions() {
		if (!this.menu) return this.lastSelectedOptionRecords = [], null;
		let e = this.menu.items;
		return this.lastSelectedOptionRecords = Ra(e), this.lastSelectedOptionRecords;
	}
	async getUpdateComplete() {
		return await this.menu?.updateComplete, super.getUpdateComplete();
	}
	updateValueAndDisplayText() {
		let e = this.getSelectedOptions() ?? [], t = !1;
		if (e.length) {
			let [n] = e[0];
			t = this.lastSelectedOption !== n, this.lastSelectedOption = n, this[Ba] = n.value, this.displayText = n.displayText;
		} else t = this.lastSelectedOption !== null, this.lastSelectedOption = null, this[Ba] = "", this.displayText = "";
		return t;
	}
	async handleOpening(e) {
		if (this.labelEl?.removeAttribute?.("aria-live"), this.redispatchEvent(e), this.defaultFocus !== jn.NONE) return;
		let t = this.menu.items, n = mn(t)?.item, [r] = this.lastSelectedOptionRecords[0] ?? [null];
		n && n !== r && (n.tabIndex = -1), r ??= t[0], r && (r.tabIndex = 0, r.focus());
	}
	redispatchEvent(e) {
		Zn(this, e);
	}
	handleClosed(e) {
		this.open = !1, this.redispatchEvent(e);
	}
	handleCloseMenu(e) {
		let t = e.detail.reason, n = e.detail.itemPath[0];
		this.open = !1;
		let r = !1;
		t.kind === "click-selection" || t.kind === "keydown" && kn(t.key) ? r = this.selectItem(n) : (n.tabIndex = -1, n.blur()), r && this.dispatchInteractionEvents();
	}
	selectItem(e) {
		return (this.getSelectedOptions() ?? []).forEach(([t]) => {
			e !== t && (t.selected = !1, t.tabIndex = -1);
		}), e.selected = !0, e.tabIndex = 0, this.updateValueAndDisplayText();
	}
	handleRequestSelection(e) {
		let t = e.target;
		this.lastSelectedOptionRecords.some(([e]) => e === t) || this.selectItem(t);
	}
	handleRequestDeselection(e) {
		let t = e.target;
		this.lastSelectedOptionRecords.some(([e]) => e === t) && this.updateValueAndDisplayText();
	}
	initUserSelection() {
		this.lastUserSetValue && !this.lastSelectedOptionRecords.length ? this.select(this.lastUserSetValue) : this.lastUserSetSelectedIndex !== null && !this.lastSelectedOptionRecords.length ? this.selectIndex(this.lastUserSetSelectedIndex) : this.updateValueAndDisplayText();
	}
	handleIconChange() {
		this.hasLeadingIcon = this.leadingIcons.length > 0;
	}
	dispatchInteractionEvents() {
		this.dispatchEvent(new Event("input", {
			bubbles: !0,
			composed: !0
		})), this.dispatchEvent(new Event("change", { bubbles: !0 }));
	}
	getErrorText() {
		return this.error ? this.errorText : this.nativeErrorText;
	}
	[Xt]() {
		return this.value;
	}
	formResetCallback() {
		this.reset();
	}
	formStateRestoreCallback(e) {
		this.value = e;
	}
	click() {
		this.field?.click();
	}
	[ba]() {
		return new La(() => this);
	}
	[xa]() {
		return this.field;
	}
};
Q.shadowRootOptions = {
	...S.shadowRootOptions,
	delegatesFocus: !0
}, w([E({ type: Boolean })], Q.prototype, "quick", void 0), w([E({ type: Boolean })], Q.prototype, "required", void 0), w([E({
	type: String,
	attribute: "error-text"
})], Q.prototype, "errorText", void 0), w([E()], Q.prototype, "label", void 0), w([E({
	type: Boolean,
	attribute: "no-asterisk"
})], Q.prototype, "noAsterisk", void 0), w([E({
	type: String,
	attribute: "supporting-text"
})], Q.prototype, "supportingText", void 0), w([E({
	type: Boolean,
	reflect: !0
})], Q.prototype, "error", void 0), w([E({ attribute: "menu-positioning" })], Q.prototype, "menuPositioning", void 0), w([E({
	type: Boolean,
	attribute: "clamp-menu-width"
})], Q.prototype, "clampMenuWidth", void 0), w([E({
	type: Number,
	attribute: "typeahead-delay"
})], Q.prototype, "typeaheadDelay", void 0), w([E({
	type: Boolean,
	attribute: "has-leading-icon"
})], Q.prototype, "hasLeadingIcon", void 0), w([E({ attribute: "display-text" })], Q.prototype, "displayText", void 0), w([E({ attribute: "menu-align" })], Q.prototype, "menuAlign", void 0), w([E()], Q.prototype, "value", null), w([E({
	type: Number,
	attribute: "selected-index"
})], Q.prototype, "selectedIndex", null), w([D()], Q.prototype, "nativeError", void 0), w([D()], Q.prototype, "nativeErrorText", void 0), w([D()], Q.prototype, "focused", void 0), w([D()], Q.prototype, "open", void 0), w([D()], Q.prototype, "defaultFocus", void 0), w([O(".field")], Q.prototype, "field", void 0), w([O("md-menu")], Q.prototype, "menu", void 0), w([O("#label")], Q.prototype, "labelEl", void 0), w([k({
	slot: "leading-icon",
	flatten: !0
})], Q.prototype, "leadingIcons", void 0);
// node_modules/@material/web/select/internal/outlined-select.js
var Ha = class extends Q {
	constructor() {
		super(...arguments), this.fieldTag = jt`md-outlined-field`;
	}
}, Ua = d`:host{--_text-field-disabled-input-text-color: var(--md-outlined-select-text-field-disabled-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-disabled-input-text-opacity: var(--md-outlined-select-text-field-disabled-input-text-opacity, 0.38);--_text-field-disabled-label-text-color: var(--md-outlined-select-text-field-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-disabled-label-text-opacity: var(--md-outlined-select-text-field-disabled-label-text-opacity, 0.38);--_text-field-disabled-leading-icon-color: var(--md-outlined-select-text-field-disabled-leading-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-disabled-leading-icon-opacity: var(--md-outlined-select-text-field-disabled-leading-icon-opacity, 0.38);--_text-field-disabled-outline-color: var(--md-outlined-select-text-field-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-disabled-outline-opacity: var(--md-outlined-select-text-field-disabled-outline-opacity, 0.12);--_text-field-disabled-outline-width: var(--md-outlined-select-text-field-disabled-outline-width, 1px);--_text-field-disabled-supporting-text-color: var(--md-outlined-select-text-field-disabled-supporting-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-disabled-supporting-text-opacity: var(--md-outlined-select-text-field-disabled-supporting-text-opacity, 0.38);--_text-field-disabled-trailing-icon-color: var(--md-outlined-select-text-field-disabled-trailing-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-disabled-trailing-icon-opacity: var(--md-outlined-select-text-field-disabled-trailing-icon-opacity, 0.38);--_text-field-error-focus-input-text-color: var(--md-outlined-select-text-field-error-focus-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-error-focus-label-text-color: var(--md-outlined-select-text-field-error-focus-label-text-color, var(--md-sys-color-error, #b3261e));--_text-field-error-focus-leading-icon-color: var(--md-outlined-select-text-field-error-focus-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-error-focus-outline-color: var(--md-outlined-select-text-field-error-focus-outline-color, var(--md-sys-color-error, #b3261e));--_text-field-error-focus-supporting-text-color: var(--md-outlined-select-text-field-error-focus-supporting-text-color, var(--md-sys-color-error, #b3261e));--_text-field-error-focus-trailing-icon-color: var(--md-outlined-select-text-field-error-focus-trailing-icon-color, var(--md-sys-color-error, #b3261e));--_text-field-error-hover-input-text-color: var(--md-outlined-select-text-field-error-hover-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-error-hover-label-text-color: var(--md-outlined-select-text-field-error-hover-label-text-color, var(--md-sys-color-on-error-container, #410e0b));--_text-field-error-hover-leading-icon-color: var(--md-outlined-select-text-field-error-hover-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-error-hover-outline-color: var(--md-outlined-select-text-field-error-hover-outline-color, var(--md-sys-color-on-error-container, #410e0b));--_text-field-error-hover-supporting-text-color: var(--md-outlined-select-text-field-error-hover-supporting-text-color, var(--md-sys-color-error, #b3261e));--_text-field-error-hover-trailing-icon-color: var(--md-outlined-select-text-field-error-hover-trailing-icon-color, var(--md-sys-color-on-error-container, #410e0b));--_text-field-error-input-text-color: var(--md-outlined-select-text-field-error-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-error-label-text-color: var(--md-outlined-select-text-field-error-label-text-color, var(--md-sys-color-error, #b3261e));--_text-field-error-leading-icon-color: var(--md-outlined-select-text-field-error-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-error-outline-color: var(--md-outlined-select-text-field-error-outline-color, var(--md-sys-color-error, #b3261e));--_text-field-error-supporting-text-color: var(--md-outlined-select-text-field-error-supporting-text-color, var(--md-sys-color-error, #b3261e));--_text-field-error-trailing-icon-color: var(--md-outlined-select-text-field-error-trailing-icon-color, var(--md-sys-color-error, #b3261e));--_text-field-focus-input-text-color: var(--md-outlined-select-text-field-focus-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-focus-label-text-color: var(--md-outlined-select-text-field-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_text-field-focus-leading-icon-color: var(--md-outlined-select-text-field-focus-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-focus-outline-color: var(--md-outlined-select-text-field-focus-outline-color, var(--md-sys-color-primary, #6750a4));--_text-field-focus-outline-width: var(--md-outlined-select-text-field-focus-outline-width, 3px);--_text-field-focus-supporting-text-color: var(--md-outlined-select-text-field-focus-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-focus-trailing-icon-color: var(--md-outlined-select-text-field-focus-trailing-icon-color, var(--md-sys-color-primary, #6750a4));--_text-field-hover-input-text-color: var(--md-outlined-select-text-field-hover-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-hover-label-text-color: var(--md-outlined-select-text-field-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-hover-leading-icon-color: var(--md-outlined-select-text-field-hover-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-hover-outline-color: var(--md-outlined-select-text-field-hover-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-hover-outline-width: var(--md-outlined-select-text-field-hover-outline-width, 1px);--_text-field-hover-supporting-text-color: var(--md-outlined-select-text-field-hover-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-hover-trailing-icon-color: var(--md-outlined-select-text-field-hover-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-input-text-color: var(--md-outlined-select-text-field-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_text-field-input-text-font: var(--md-outlined-select-text-field-input-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));--_text-field-input-text-line-height: var(--md-outlined-select-text-field-input-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));--_text-field-input-text-size: var(--md-outlined-select-text-field-input-text-size, var(--md-sys-typescale-body-large-size, 1rem));--_text-field-input-text-weight: var(--md-outlined-select-text-field-input-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));--_text-field-label-text-color: var(--md-outlined-select-text-field-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-label-text-font: var(--md-outlined-select-text-field-label-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));--_text-field-label-text-line-height: var(--md-outlined-select-text-field-label-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));--_text-field-label-text-populated-line-height: var(--md-outlined-select-text-field-label-text-populated-line-height, var(--md-sys-typescale-body-small-line-height, 1rem));--_text-field-label-text-populated-size: var(--md-outlined-select-text-field-label-text-populated-size, var(--md-sys-typescale-body-small-size, 0.75rem));--_text-field-label-text-size: var(--md-outlined-select-text-field-label-text-size, var(--md-sys-typescale-body-large-size, 1rem));--_text-field-label-text-weight: var(--md-outlined-select-text-field-label-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));--_text-field-leading-icon-color: var(--md-outlined-select-text-field-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-leading-icon-size: var(--md-outlined-select-text-field-leading-icon-size, 24px);--_text-field-outline-color: var(--md-outlined-select-text-field-outline-color, var(--md-sys-color-outline, #79747e));--_text-field-outline-width: var(--md-outlined-select-text-field-outline-width, 1px);--_text-field-supporting-text-color: var(--md-outlined-select-text-field-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-supporting-text-font: var(--md-outlined-select-text-field-supporting-text-font, var(--md-sys-typescale-body-small-font, var(--md-ref-typeface-plain, Roboto)));--_text-field-supporting-text-line-height: var(--md-outlined-select-text-field-supporting-text-line-height, var(--md-sys-typescale-body-small-line-height, 1rem));--_text-field-supporting-text-size: var(--md-outlined-select-text-field-supporting-text-size, var(--md-sys-typescale-body-small-size, 0.75rem));--_text-field-supporting-text-weight: var(--md-outlined-select-text-field-supporting-text-weight, var(--md-sys-typescale-body-small-weight, var(--md-ref-typeface-weight-regular, 400)));--_text-field-trailing-icon-color: var(--md-outlined-select-text-field-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_text-field-trailing-icon-size: var(--md-outlined-select-text-field-trailing-icon-size, 24px);--_text-field-container-shape-start-start: var(--md-outlined-select-text-field-container-shape-start-start, var(--md-outlined-select-text-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_text-field-container-shape-start-end: var(--md-outlined-select-text-field-container-shape-start-end, var(--md-outlined-select-text-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_text-field-container-shape-end-end: var(--md-outlined-select-text-field-container-shape-end-end, var(--md-outlined-select-text-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_text-field-container-shape-end-start: var(--md-outlined-select-text-field-container-shape-end-start, var(--md-outlined-select-text-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--md-outlined-field-container-shape-end-end: var(--_text-field-container-shape-end-end);--md-outlined-field-container-shape-end-start: var(--_text-field-container-shape-end-start);--md-outlined-field-container-shape-start-end: var(--_text-field-container-shape-start-end);--md-outlined-field-container-shape-start-start: var(--_text-field-container-shape-start-start);--md-outlined-field-content-color: var(--_text-field-input-text-color);--md-outlined-field-content-font: var(--_text-field-input-text-font);--md-outlined-field-content-line-height: var(--_text-field-input-text-line-height);--md-outlined-field-content-size: var(--_text-field-input-text-size);--md-outlined-field-content-weight: var(--_text-field-input-text-weight);--md-outlined-field-disabled-content-color: var(--_text-field-disabled-input-text-color);--md-outlined-field-disabled-content-opacity: var(--_text-field-disabled-input-text-opacity);--md-outlined-field-disabled-label-text-color: var(--_text-field-disabled-label-text-color);--md-outlined-field-disabled-label-text-opacity: var(--_text-field-disabled-label-text-opacity);--md-outlined-field-disabled-leading-content-color: var(--_text-field-disabled-leading-icon-color);--md-outlined-field-disabled-leading-content-opacity: var(--_text-field-disabled-leading-icon-opacity);--md-outlined-field-disabled-outline-color: var(--_text-field-disabled-outline-color);--md-outlined-field-disabled-outline-opacity: var(--_text-field-disabled-outline-opacity);--md-outlined-field-disabled-outline-width: var(--_text-field-disabled-outline-width);--md-outlined-field-disabled-supporting-text-color: var(--_text-field-disabled-supporting-text-color);--md-outlined-field-disabled-supporting-text-opacity: var(--_text-field-disabled-supporting-text-opacity);--md-outlined-field-disabled-trailing-content-color: var(--_text-field-disabled-trailing-icon-color);--md-outlined-field-disabled-trailing-content-opacity: var(--_text-field-disabled-trailing-icon-opacity);--md-outlined-field-error-content-color: var(--_text-field-error-input-text-color);--md-outlined-field-error-focus-content-color: var(--_text-field-error-focus-input-text-color);--md-outlined-field-error-focus-label-text-color: var(--_text-field-error-focus-label-text-color);--md-outlined-field-error-focus-leading-content-color: var(--_text-field-error-focus-leading-icon-color);--md-outlined-field-error-focus-outline-color: var(--_text-field-error-focus-outline-color);--md-outlined-field-error-focus-supporting-text-color: var(--_text-field-error-focus-supporting-text-color);--md-outlined-field-error-focus-trailing-content-color: var(--_text-field-error-focus-trailing-icon-color);--md-outlined-field-error-hover-content-color: var(--_text-field-error-hover-input-text-color);--md-outlined-field-error-hover-label-text-color: var(--_text-field-error-hover-label-text-color);--md-outlined-field-error-hover-leading-content-color: var(--_text-field-error-hover-leading-icon-color);--md-outlined-field-error-hover-outline-color: var(--_text-field-error-hover-outline-color);--md-outlined-field-error-hover-supporting-text-color: var(--_text-field-error-hover-supporting-text-color);--md-outlined-field-error-hover-trailing-content-color: var(--_text-field-error-hover-trailing-icon-color);--md-outlined-field-error-label-text-color: var(--_text-field-error-label-text-color);--md-outlined-field-error-leading-content-color: var(--_text-field-error-leading-icon-color);--md-outlined-field-error-outline-color: var(--_text-field-error-outline-color);--md-outlined-field-error-supporting-text-color: var(--_text-field-error-supporting-text-color);--md-outlined-field-error-trailing-content-color: var(--_text-field-error-trailing-icon-color);--md-outlined-field-focus-content-color: var(--_text-field-focus-input-text-color);--md-outlined-field-focus-label-text-color: var(--_text-field-focus-label-text-color);--md-outlined-field-focus-leading-content-color: var(--_text-field-focus-leading-icon-color);--md-outlined-field-focus-outline-color: var(--_text-field-focus-outline-color);--md-outlined-field-focus-outline-width: var(--_text-field-focus-outline-width);--md-outlined-field-focus-supporting-text-color: var(--_text-field-focus-supporting-text-color);--md-outlined-field-focus-trailing-content-color: var(--_text-field-focus-trailing-icon-color);--md-outlined-field-hover-content-color: var(--_text-field-hover-input-text-color);--md-outlined-field-hover-label-text-color: var(--_text-field-hover-label-text-color);--md-outlined-field-hover-leading-content-color: var(--_text-field-hover-leading-icon-color);--md-outlined-field-hover-outline-color: var(--_text-field-hover-outline-color);--md-outlined-field-hover-outline-width: var(--_text-field-hover-outline-width);--md-outlined-field-hover-supporting-text-color: var(--_text-field-hover-supporting-text-color);--md-outlined-field-hover-trailing-content-color: var(--_text-field-hover-trailing-icon-color);--md-outlined-field-label-text-color: var(--_text-field-label-text-color);--md-outlined-field-label-text-font: var(--_text-field-label-text-font);--md-outlined-field-label-text-line-height: var(--_text-field-label-text-line-height);--md-outlined-field-label-text-populated-line-height: var(--_text-field-label-text-populated-line-height);--md-outlined-field-label-text-populated-size: var(--_text-field-label-text-populated-size);--md-outlined-field-label-text-size: var(--_text-field-label-text-size);--md-outlined-field-label-text-weight: var(--_text-field-label-text-weight);--md-outlined-field-leading-content-color: var(--_text-field-leading-icon-color);--md-outlined-field-outline-color: var(--_text-field-outline-color);--md-outlined-field-outline-width: var(--_text-field-outline-width);--md-outlined-field-supporting-text-color: var(--_text-field-supporting-text-color);--md-outlined-field-supporting-text-font: var(--_text-field-supporting-text-font);--md-outlined-field-supporting-text-line-height: var(--_text-field-supporting-text-line-height);--md-outlined-field-supporting-text-size: var(--_text-field-supporting-text-size);--md-outlined-field-supporting-text-weight: var(--_text-field-supporting-text-weight);--md-outlined-field-trailing-content-color: var(--_text-field-trailing-icon-color)}[has-start] .icon.leading{font-size:var(--_text-field-leading-icon-size);height:var(--_text-field-leading-icon-size);width:var(--_text-field-leading-icon-size)}.icon.trailing{font-size:var(--_text-field-trailing-icon-size);height:var(--_text-field-trailing-icon-size);width:var(--_text-field-trailing-icon-size)}
`;
Ua.styleSheet;
// node_modules/@material/web/select/internal/shared-styles.cssresult.js
var Wa = d`:host{color:unset;min-width:210px;display:flex}.field{cursor:default;outline:none}.select{position:relative;flex-direction:column}.icon.trailing svg,.icon ::slotted(*){fill:currentColor}.icon ::slotted(*){width:inherit;height:inherit;font-size:inherit}.icon slot{display:flex;height:100%;width:100%;align-items:center;justify-content:center}.icon.trailing :is(.up,.down){opacity:0;transition:opacity 75ms linear 75ms}.select:not(.open) .down,.select.open .up{opacity:1}.field,.select,md-menu{min-width:inherit;width:inherit;max-width:inherit;display:flex}md-menu{min-width:var(--__menu-min-width);max-width:var(--__menu-max-width, inherit)}.menu-wrapper{width:0px;height:0px;max-width:inherit}md-menu ::slotted(:not[disabled]){cursor:pointer}.field,.select{width:100%}:host{display:inline-flex}:host([disabled]){pointer-events:none}
`;
Wa.styleSheet;
// node_modules/@material/web/select/outlined-select.js
var Ga = class extends Ha {};
Ga.styles = [Wa, Ua], Ga = w([T("md-outlined-select")], Ga);
// node_modules/@material/web/select/internal/selectoption/selectOptionController.js
function Ka() {
	return new Event("request-selection", {
		bubbles: !0,
		composed: !0
	});
}
function qa() {
	return new Event("request-deselection", {
		bubbles: !0,
		composed: !0
	});
}
var Ja = class {
	get role() {
		return this.menuItemController.role;
	}
	get typeaheadText() {
		return this.menuItemController.typeaheadText;
	}
	setTypeaheadText(e) {
		this.menuItemController.setTypeaheadText(e);
	}
	get displayText() {
		return this.internalDisplayText === null ? this.menuItemController.typeaheadText : this.internalDisplayText;
	}
	setDisplayText(e) {
		this.internalDisplayText = e;
	}
	constructor(e, t) {
		this.host = e, this.internalDisplayText = null, this.firstUpdate = !0, this.onClick = () => {
			this.menuItemController.onClick();
		}, this.onKeydown = (e) => {
			this.menuItemController.onKeydown(e);
		}, this.lastSelected = this.host.selected, this.menuItemController = new Wn(e, t), e.addController(this);
	}
	hostUpdate() {
		this.lastSelected !== this.host.selected && (this.host.ariaSelected = this.host.selected ? "true" : "false");
	}
	hostUpdated() {
		this.lastSelected !== this.host.selected && !this.firstUpdate && (this.host.selected ? this.host.dispatchEvent(Ka()) : this.host.dispatchEvent(qa())), this.lastSelected = this.host.selected, this.firstUpdate = !1;
	}
}, Ya = zt(S), Xa = class extends Ya {
	constructor() {
		super(...arguments), this.disabled = !1, this.isMenuItem = !0, this.selected = !1, this.value = "", this.type = "option", this.selectOptionController = new Ja(this, {
			getHeadlineElements: () => this.headlineElements,
			getSupportingTextElements: () => this.supportingTextElements,
			getDefaultElements: () => this.defaultElements,
			getInteractiveElement: () => this.listItemRoot
		});
	}
	get typeaheadText() {
		return this.selectOptionController.typeaheadText;
	}
	set typeaheadText(e) {
		this.selectOptionController.setTypeaheadText(e);
	}
	get displayText() {
		return this.selectOptionController.displayText;
	}
	set displayText(e) {
		this.selectOptionController.setDisplayText(e);
	}
	render() {
		return this.renderListItem(v`
      <md-item>
        <div slot="container">
          ${this.renderRipple()} ${this.renderFocusRing()}
        </div>
        <slot name="start" slot="start"></slot>
        <slot name="end" slot="end"></slot>
        ${this.renderBody()}
      </md-item>
    `);
	}
	renderListItem(e) {
		return v`
      <li
        id="item"
        tabindex=${this.disabled ? -1 : 0}
        role=${this.selectOptionController.role}
        aria-label=${this.ariaLabel || x}
        aria-selected=${this.ariaSelected || x}
        aria-checked=${this.ariaChecked || x}
        aria-expanded=${this.ariaExpanded || x}
        aria-haspopup=${this.ariaHasPopup || x}
        class="list-item ${A(this.getRenderClasses())}"
        @click=${this.selectOptionController.onClick}
        @keydown=${this.selectOptionController.onKeydown}
        >${e}</li
      >
    `;
	}
	renderRipple() {
		return v` <md-ripple
      part="ripple"
      for="item"
      ?disabled=${this.disabled}></md-ripple>`;
	}
	renderFocusRing() {
		return v` <md-focus-ring
      part="focus-ring"
      for="item"
      inward></md-focus-ring>`;
	}
	getRenderClasses() {
		return {
			disabled: this.disabled,
			selected: this.selected
		};
	}
	renderBody() {
		return v`
      <slot></slot>
      <slot name="overline" slot="overline"></slot>
      <slot name="headline" slot="headline"></slot>
      <slot name="supporting-text" slot="supporting-text"></slot>
      <slot
        name="trailing-supporting-text"
        slot="trailing-supporting-text"></slot>
    `;
	}
	focus() {
		this.listItemRoot?.focus();
	}
};
Xa.shadowRootOptions = {
	...S.shadowRootOptions,
	delegatesFocus: !0
}, w([E({
	type: Boolean,
	reflect: !0
})], Xa.prototype, "disabled", void 0), w([E({
	type: Boolean,
	attribute: "md-menu-item",
	reflect: !0
})], Xa.prototype, "isMenuItem", void 0), w([E({ type: Boolean })], Xa.prototype, "selected", void 0), w([E()], Xa.prototype, "value", void 0), w([O(".list-item")], Xa.prototype, "listItemRoot", void 0), w([k({ slot: "headline" })], Xa.prototype, "headlineElements", void 0), w([k({ slot: "supporting-text" })], Xa.prototype, "supportingTextElements", void 0), w([it({ slot: "" })], Xa.prototype, "defaultElements", void 0), w([E({ attribute: "typeahead-text" })], Xa.prototype, "typeaheadText", null), w([E({ attribute: "display-text" })], Xa.prototype, "displayText", null);
// node_modules/@material/web/select/select-option.js
var Za = class extends Xa {};
Za.styles = [Kn], Za = w([T("md-select-option")], Za);
// src/views/pains.ts
var Qa = "all", $a = "all", eo = {
	open: {
		label: "Open",
		icon: "circle"
	},
	in_progress: {
		label: "In progress",
		icon: "construction"
	},
	fixed: {
		label: "Fixed",
		icon: "build"
	},
	verified: {
		label: "Verified",
		icon: "task-alt"
	}
}, to = class extends U {
	constructor(...e) {
		super(...e), this.filter = Qa, this.status = $a, this.why = {}, this.statuses = null;
	}
	static {
		this.properties = {
			...U.properties,
			filter: { state: !0 },
			status: { state: !0 },
			why: { state: !0 },
			statuses: { state: !0 }
		};
	}
	setFilter(e) {
		this.filter = Qa = e;
	}
	setStatus(e) {
		this.status = $a = e;
	}
	statusOf(e) {
		return (this.statuses || this.data.pain_status || {})[e] || { status: "open" };
	}
	async changeStatus(e, t) {
		try {
			let n = await fetch(`/api/pains/${e.id}/status`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ status: t })
			}), r = await n.json().catch(() => ({}));
			if (!n.ok) throw Error(r.detail || `Something went wrong on the server (${n.status}). Try again`);
			this.statuses = r.pain_status, this.data.pain_status = r.pain_status, window.uxaUI?.snackbar(`Marked as ${eo[t].label.toLowerCase()}`);
		} catch (e) {
			J("Could not change the status", e);
		}
	}
	async lookWhy(e) {
		if (this.why[e.id] && this.why[e.id] !== "loading") {
			let { [e.id]: t, ...n } = this.why;
			this.why = n;
		} else {
			this.why = {
				...this.why,
				[e.id]: "loading"
			};
			try {
				let t = z()?.periodQuery() || "";
				this.why = {
					...this.why,
					[e.id]: await q(`/api/pains/${e.id}/recordings${t ? `?${t}` : ""}`)
				};
			} catch (t) {
				this.why = {
					...this.why,
					[e.id]: { error: t instanceof Error ? t.message : String(t) }
				};
			}
		}
	}
	whyPanel(e) {
		let t = this.why[e.id], n = B();
		if (!t) return x;
		if (t === "loading") return v`<div class="m3-why" aria-live="polite"><p class="m3-supporting">Looking for recordings in Mouseflow…</p></div>`;
		if (t.error) return v`<div class="m3-why"><p class="m3-supporting">${t.error}</p></div>`;
		if (!t.configured) return v`<div class="m3-why"><p class="m3-supporting">Connect Mouseflow's live API to watch recordings of this pain.
      <a href="/connectors" data-tab-link="connectors">See connectors</a></p></div>`;
		if (t.note) return v`<div class="m3-why"><p class="m3-supporting">${t.note}</p></div>`;
		let r = t.recordings || [];
		return v`<div class="m3-why">
      <p class="m3-supporting">${r.length ? v`Recordings from the last days that show this on <code>${t.path}</code>. They open in Mouseflow.` : v`No recording of the last days shows this on <code>${t.path}</code>. Mouseflow records a sample of visits, so try again later or look in Mouseflow.`}</p>
      ${r.length ? v`<ul class="m3-why-list">${r.map((e) => v`<li><a href=${e.url} target="_blank" rel="noopener">${H("play", "sm")}
        <span>${n.fmtDate(e.day)}${e.seconds ? `, ${Math.max(1, Math.round(e.seconds / 60))} min` : ""}${e.pages ? `, ${e.pages} pages` : ""}${e.device ? `, ${e.device}` : ""}</span></a></li>`)}</ul>` : x}
      ${t.list ? v`<a class="m3-link-out" href=${t.list} target="_blank" rel="noopener">All recordings in Mouseflow ${H("open-in-new", "sm")}</a>` : x}
    </div>`;
	}
	impactLine(e) {
		let t = e.impact, n = B();
		return e.overlay_only ? v`<span class="m3-impact none" title="Measured from Mouseflow recordings as a page-level overlay (not linked to GA4 conversions).">Page-level Mouseflow signal</span>` : t ? t.lost_conversions > 0 ? v`<span class="m3-impact" title=${`Of the ${n.num(t.exposed)} visitors who were there, ${n.pct(t.rate_with)} of those with this pain reached a key conversion, ${n.pct(t.rate_without)} of those without. An estimate, not proof.`}>
          ≈ ${n.num(t.lost_conversions)} conversion${t.lost_conversions === 1 ? "" : "s"} lost</span>` : v`<span class="m3-impact none" title=${`Of the ${n.num(t.exposed)} visitors who were there, ${n.pct(t.rate_with)} of those with this pain reached a key conversion, ${n.pct(t.rate_without)} of those without.`}>No conversion loss seen</span>` : v`<span class="m3-impact none" title="Fewer than ${this.data.k_anonymity} visitors on one side, so the conversions it costs can't be estimated.">Too few visitors to estimate the cost</span>`;
	}
	statusControl(e) {
		let t = this.statusOf(e.id), n = B(), r = z()?.can("editor"), i = t.since ? `since ${n.fmtDate(t.since)}${t.by ? `, ${t.by}` : ""}` : "";
		return r ? v`<md-outlined-select class="m3-status-pick" aria-label="Status" title=${i} .value=${t.status}
        @change=${(n) => {
			let r = Y(n);
			r !== t.status && this.changeStatus(e, r);
		}}>
        ${Object.entries(eo).map(([e, n]) => v`<md-select-option value=${e} ?selected=${t.status === e}>
          <span slot="start">${H(n.icon, "sm")}</span><div slot="headline">${n.label}</div></md-select-option>`)}</md-outlined-select>` : t.status === "open" ? x : v`<span class="m3-pain-status ${t.status}" title=${i}>${H(eo[t.status].icon, "sm")}${eo[t.status].label}</span>`;
	}
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = e.needs, r = {};
		e.pains.forEach((e) => {
			(r[e.signal] = r[e.signal] || []).push(e);
		}), this.filter !== "all" && !r[this.filter] && (this.filter = "all");
		let i = Object.fromEntries(e.trends.pains.map((e) => [e.signal + e.where, e])), a = Object.entries(r).filter(([e]) => this.filter === "all" || e === this.filter), o = (e) => this.status === "all" || this.statusOf(e.id).status === this.status, s = a.map(([e, t]) => [e, t.filter(o)]).filter(([, e]) => e.length), c = e.pains.reduce((e, t) => e + (t.impact?.lost_conversions || 0), 0), l = !!(e.connectors || []).find((e) => e.id === "mouseflow")?.live?.configured, u = {};
		return e.pains.forEach((e) => {
			let t = this.statusOf(e.id).status;
			u[t] = (u[t] || 0) + 1;
		}), v`
      ${W("Pains and needs", `${Hr(e, !1)}. Severity = share of visitors affected × signal weight.${c ? " Per-pain conversion gaps are shown individually (not summed, since one visitor can hit multiple pains)." : ""}`, Ur(this, "pains"), Br(this, "pains", v`
        ${Object.keys(r).length > 1 ? v`<uxa-select-chip label="Signal" icon="triangle-alert" .value=${this.filter}
          .options=${Object.entries(r).map(([e, n]) => ({
			value: e,
			label: t.short(n[0].signal_label),
			count: n.length,
			icon: t.SIGNAL_ICON[e] || "triangle-alert"
		}))}
          @change=${(e) => this.setFilter(e.detail)}></uxa-select-chip>` : x}
        <uxa-select-chip label="Status" icon="task-alt" .value=${this.status}
          .options=${Object.entries(eo).map(([e, t]) => ({
			value: e,
			label: t.label,
			count: u[e] || 0,
			icon: t.icon
		}))}
          @change=${(e) => this.setStatus(e.detail)}></uxa-select-chip>`))}
      ${!e.available.click_signals && e.available.unlinked_mouseflow_mode !== "overlay" ? v`<section class="m3-card m3-banner">${H("info")}<p>Only Google Analytics is connected, so frustration is read from behaviour:
        going straight back, forms started but not sent or started twice, reworded searches, 404 pages and very short visits. Rage clicks, dead clicks and errors need a session analytics tool.</p>
        ${z()?.can("admin") ? v`<md-text-button @click=${() => this.go("connectors")}>See connectors</md-text-button>` : x}</section>` : x}
      ${s.length ? x : v`<p class="m3-supporting">No pain has this status.</p>`}
      <div class="m3-grid-2">${s.map(([e, n]) => v`<section class="m3-card">
        ${G(t.SIGNAL_ICON[e] || "triangle-alert", t.short(n[0].signal_label), V(t.ev(n[0].claims.signal)))}
        <ul class="m3-list divided">${n.map((e) => {
			let n = i[e.signal + e.where];
			return v`<li class="m3-list-item m3-pain-row">
          <span class="m3-lead tone-negative">${H("triangle-alert")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement} ${V(t.ev(e.claims.cause, { compact: !0 }))}</div>
            <div class="m3-list-supporting">${t.num(e.visitors)} visitors (${t.pct(e.share, 1)}) ${n ? V(t.delta(n.change, !1, { note: "vs the period before" })) : x}</div>
            <div class="m3-pain-meta">${this.impactLine(e)}${this.statusControl(e)}
              ${e.path && l ? v`<md-text-button class="m3-why-btn" @click=${() => this.lookWhy(e)} aria-expanded=${this.why[e.id] ? "true" : "false"}>
                <span slot="icon">${H("play")}</span>Why? See recordings</md-text-button>` : x}</div>
            ${this.whyPanel(e)}</div>
          <span class="m3-metric strong" title="Severity">${e.severity}</span></li>`;
		})}</ul></section>`)}</div>
      <h2 class="m3-section-title">Needs</h2>
      <div class="m3-grid-3">
        <section class="m3-card">${G("book-open", "What people read up on", V(t.ev({
			basis: "assumption",
			confidence: "medium",
			why: "Needs are attached to pages in taxonomy.yaml; reading a page suggests the need."
		})))}${V(t.bars(n.content_needs, { icon: () => "book-open" }))}</section>
        <section class="m3-card">${G("search-x", n.content_gaps_basis === "measured" ? "Searches that find nothing" : "Searches people struggle with", V(t.ev(n.claim)))}${V(t.bars(n.content_gaps, {
			label: "label",
			icon: () => "search-x",
			color: "var(--bad)",
			tip: (e) => `${e.query}: ${t.num(e.visitors)} visitors${e.struggle_rate ? `, ${t.pct(e.struggle_rate)} of those who searched it reworded or left` : ""}`
		}))}</section>
        <section class="m3-card">${G("search", "Top search terms")}${V(t.bars(n.search_terms, {
			label: "label",
			icon: () => "search"
		}))}</section>
      </div>`;
	}
};
customElements.define("uxa-pains", to);
// src/views/trends.ts
var no = class extends U {
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = e.trends, r = n.weeks, i = n.annotations, a = (e) => r.map((t) => t[e]), o = (e, n, a) => V(t.lineChart({
			weeks: r,
			annotations: i,
			title: e,
			series: n,
			...a ? { fmt: a } : {}
		})), s = n.pains.filter((e) => Math.min(e.exposed_visitors.current, e.exposed_visitors.previous) >= 20).slice(0, 8), c = {
			basis: e.available.click_signals ? "measured" : "derived",
			confidence: "medium",
			why: e.available.click_signals ? "Click-level friction from session analytics plus GA4 behaviour." : "Derived from GA4 behaviour only."
		};
		return v`
      ${W("Trends", `${Hr(e)}. The weekly charts show all ${r.length} stored weeks; a dashed line is the week in progress.`, Ur(this, "trends"), Br(this, "trends"))}
      ${Wr(e, (e) => this.go(e))}
      ${i.length ? v`<section class="m3-card">${G("flag", "Logged events", v`<span class="m3-hint">Marked on every chart</span>`)}
        <div class="m3-chips-inline">${i.map((e) => v`<span class="m3-assist">${H(t.KIND_ICON[e.kind] || "flag", "sm")}
          <strong>${e.label}</strong>&nbsp;${t.fmtDate(e.start)}${e.end ? ` to ${t.fmtDate(e.end)}` : " onward"}</span>`)}</div></section>` : x}
      <div class="m3-charts">
        <section class="m3-card">${G("users", "Visitors per week")}${o("Visitors per week", [{
			name: "Active visitors",
			values: a("visitors"),
			color: "var(--series-1)"
		}, {
			name: "New visitors",
			values: a("new_visitors"),
			color: "var(--series-2)"
		}])}</section>
        <section class="m3-card">${G("target", "Key conversion rate", v`<md-text-button class="m3-head-action" @click=${() => this.go("conversions")}>How it's counted</md-text-button>`)}${o("Conversion rate per week", [{
			name: "Conversion rate",
			values: a("conversion_rate"),
			color: "var(--series-1)"
		}], (e) => t.pct(e))}
          <p class="m3-note">Each point counts one week's visitors and visits, so it sits below the ${n.periods.days}-day rate of ${t.pct(e.metrics.conversion_rate, 1)}:
            over a longer period people have more visits in which to convert.</p></section>
        <section class="m3-card">${G("circle-check", "Task success rate", e.tasks[0] ? V(t.ev(e.tasks[0].claims.success)) : x)}${o("Task success per week", [{
			name: "Task success",
			values: a("task_success_rate"),
			color: "var(--series-1)"
		}], (e) => t.pct(e))}</section>
        <section class="m3-card">${G("triangle-alert", "Friction signals per visit", V(t.ev(c)))}${o("Friction per visit per week", [{
			name: "Friction per visit",
			values: a("friction_per_session"),
			color: "var(--series-1)"
		}], (e) => e.toFixed(2))}</section>
      </div>
      <div class="m3-grid-2">
        ${e._persona ? x : v`<section class="m3-card">${G("users", "How each persona develops", v`<span class="m3-hint">Active visitors in this period against the ${n.periods.days} days before</span>`)}
          <ul class="m3-list sparks">${e.personas.map((e) => {
			let r = n.personas.find((t) => t.id === e.id) || {};
			return v`<li>
            <button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${t.gc(e.group)}">
              <span class="m3-lead">${V(z().avatar(e, 40))}</span>
              <div class="m3-list-text"><div class="m3-list-headline">${e.alias}</div><div class="m3-list-supporting">${e.title}</div></div>
              <span class="m3-spark">${V(t.sparkline(r.weekly || [], t.gc(e.group)))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${t.num(r.current)}</strong>${V(t.delta(r.change, null))}</span></button></li>`;
		})}</ul></section>`}
        <section class="m3-card">${G("activity", "Pains on the move", v`<span class="m3-hint">Share of visitors on that page who hit it</span>`)}
          ${s.length ? v`<ul class="m3-list divided sparks">${s.map((e) => {
			let n = ["rising", "new"].includes(e.direction), r = ["falling", "resolved"].includes(e.direction), i = n ? "negative" : r ? "positive" : "neutral", a = e.linked_event && Math.min(e.exposed_visitors.current, e.exposed_visitors.previous) >= 40 ? e.linked_event : null;
			return v`<li class="m3-list-item">
              <span class="m3-lead tone-${i}">${H(n ? "trending-up" : r ? "trending-down" : "minus")}</span>
              <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div>
                <div class="m3-list-supporting">${H(t.SIGNAL_ICON[e.signal] || "triangle-alert", "sm")} ${t.short(e.signal_label || e.signal)}</div>
                ${a ? v`<div class="m3-chips-inline"><span class="m3-assist plain">${H(t.KIND_ICON[a.kind] || "flag", "sm")}Changed around “${a.label}”, ${t.fmtDate(a.start)} ${V(t.ev(a.claim, { compact: !0 }))}</span></div>` : x}</div>
              <span class="m3-spark">${V(t.sparkline(e.weekly, n ? "var(--bad)" : r ? "var(--good)" : "var(--ink-3)"))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current_share)}</strong><span class="m3-hint">was ${t.pct(e.previous_share)}</span></span></li>`;
		})}</ul>` : v`<p class="m3-supporting">No significant changes.</p>`}</section>
      </div>
      <div class="m3-grid-3">
        <section class="m3-card">${G("search", "Searches gaining ground")}
          ${V(t.bars(t.dedupeTerms(n.searches).slice(0, 8).map((e) => ({
			...e,
			label: e.term
		})), {
			value: "current",
			icon: () => "search",
			tip: (e) => `${e.term}: ${e.current} visitors in this period (was ${e.previous})`
		}))}
          <p class="m3-note">Visitors who searched for it in this period, sorted by growth.</p></section>
        <section class="m3-card">${G("share-2", "Channel mix")}
          <ul class="m3-list dense">${n.channels.map((e) => v`<li class="m3-list-item">
            <span class="m3-lead">${H(t.CHANNEL_ICON[e.channel] || "link")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t.cap(e.channel)}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current_share)}</strong>${V(t.delta(e.change, null))}</span></li>`)}</ul>
          <p class="m3-note">Share of visitors arriving through each channel at least once in this period, so the shares add up to more than 100%.</p></section>
        <section class="m3-card">${G("list-checks", "Task success change", v`<span class="m3-hint">Against the ${n.periods.days} days before</span>`)}
          <ul class="m3-list dense no-lead">${n.tasks.map((e) => v`<li class="m3-list-item">
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.label}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current)}</strong>${V(t.delta(e.change_points, !0, { points: !0 }))}</span></li>`)}</ul></section>
      </div>`;
	}
};
customElements.define("uxa-trends", no);
// node_modules/@material/web/chips/internal/chip.js
var ro = zt(S), io = class extends ro {
	get rippleDisabled() {
		return this.disabled || this.softDisabled;
	}
	constructor() {
		super(), this.disabled = !1, this.softDisabled = !1, this.alwaysFocusable = !1, this.label = "", this.hasIcon = !1, this.addEventListener("click", this.handleClick.bind(this));
	}
	focus(e) {
		(!this.disabled || this.alwaysFocusable) && super.focus(e);
	}
	render() {
		return v`
      <div class="container ${A(this.getContainerClasses())}">
        ${this.renderContainerContent()}
      </div>
    `;
	}
	updated(e) {
		e.has("disabled") && e.get("disabled") !== void 0 && this.dispatchEvent(new Event("update-focus", { bubbles: !0 }));
	}
	getContainerClasses() {
		return {
			disabled: this.disabled || this.softDisabled,
			"has-icon": this.hasIcon
		};
	}
	renderContainerContent() {
		return v`
      ${this.renderOutline()}
      <md-focus-ring part="focus-ring" for=${this.primaryId}></md-focus-ring>
      <md-ripple
        for=${this.primaryId}
        ?disabled=${this.rippleDisabled}></md-ripple>
      ${this.renderPrimaryAction(this.renderPrimaryContent())}
    `;
	}
	renderOutline() {
		return v`<span class="outline"></span>`;
	}
	renderLeadingIcon() {
		return v`<slot name="icon" @slotchange=${this.handleIconChange}></slot>`;
	}
	renderPrimaryContent() {
		return v`
      <span class="leading icon" aria-hidden="true">
        ${this.renderLeadingIcon()}
      </span>
      <span class="label">
        <span class="label-text" id="label">
          ${this.label ? this.label : v`<slot></slot>`}
        </span>
      </span>
      <span class="touch"></span>
    `;
	}
	handleIconChange(e) {
		let t = e.target;
		this.hasIcon = t.assignedElements({ flatten: !0 }).length > 0;
	}
	handleClick(e) {
		(this.softDisabled || this.disabled && this.alwaysFocusable) && (e.stopImmediatePropagation(), e.preventDefault());
	}
};
io.shadowRootOptions = {
	...S.shadowRootOptions,
	delegatesFocus: !0
}, w([E({
	type: Boolean,
	reflect: !0
})], io.prototype, "disabled", void 0), w([E({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], io.prototype, "softDisabled", void 0), w([E({
	type: Boolean,
	attribute: "always-focusable"
})], io.prototype, "alwaysFocusable", void 0), w([E()], io.prototype, "label", void 0), w([E({
	type: Boolean,
	reflect: !0,
	attribute: "has-icon"
})], io.prototype, "hasIcon", void 0);
// node_modules/@material/web/chips/internal/chip-set.js
var ao = class extends S {
	get chips() {
		return this.childElements.filter((e) => e instanceof io);
	}
	constructor() {
		super(), this.internals = this.attachInternals(), this.addEventListener("focusin", this.updateTabIndices.bind(this)), this.addEventListener("update-focus", this.updateTabIndices.bind(this)), this.addEventListener("keydown", this.handleKeyDown.bind(this)), this.internals.role = "toolbar";
	}
	render() {
		return v`<slot @slotchange=${this.updateTabIndices}></slot>`;
	}
	handleKeyDown(e) {
		let t = e.key === "ArrowLeft", n = e.key === "ArrowRight", r = e.key === "Home", i = e.key === "End";
		if (!t && !n && !r && !i) return;
		let { chips: a } = this;
		if (a.length < 2) return;
		if (e.preventDefault(), r || i) {
			a[r ? 0 : a.length - 1].focus({ trailing: i }), this.updateTabIndices();
			return;
		}
		let o = getComputedStyle(this).direction === "rtl" ? t : n, s = a.find((e) => e.matches(":focus-within"));
		if (!s) {
			(o ? a[0] : a[a.length - 1]).focus({ trailing: !o }), this.updateTabIndices();
			return;
		}
		let c = a.indexOf(s), l = o ? c + 1 : c - 1;
		for (; l !== c;) {
			l >= a.length ? l = 0 : l < 0 && (l = a.length - 1);
			let e = a[l];
			if (e.disabled && !e.alwaysFocusable) o ? l++ : l--;
			else {
				e.focus({ trailing: !o }), this.updateTabIndices();
				break;
			}
		}
	}
	updateTabIndices() {
		let { chips: e } = this, t;
		for (let n of e) {
			let e = n.alwaysFocusable || !n.disabled;
			n.matches(":focus-within") && e ? t = n : (e && !t && (t = n), n.tabIndex = -1);
		}
		t && (t.tabIndex = 0);
	}
};
w([k()], ao.prototype, "childElements", void 0);
// node_modules/@material/web/chips/internal/chip-set-styles.cssresult.js
var oo = d`:host{display:flex;flex-wrap:wrap;gap:8px}
`;
oo.styleSheet;
// node_modules/@material/web/chips/chip-set.js
var so = class extends ao {};
so.styles = [oo], so = w([T("md-chip-set")], so);
// node_modules/@material/web/chips/internal/elevated-styles.cssresult.js
var co = d`.elevated{--md-elevation-level: var(--_elevated-container-elevation);--md-elevation-shadow-color: var(--_elevated-container-shadow-color)}.elevated::before{background:var(--_elevated-container-color)}.elevated:hover{--md-elevation-level: var(--_elevated-hover-container-elevation)}.elevated:focus-within{--md-elevation-level: var(--_elevated-focus-container-elevation)}.elevated:active{--md-elevation-level: var(--_elevated-pressed-container-elevation)}.elevated.disabled{--md-elevation-level: var(--_elevated-disabled-container-elevation)}.elevated.disabled::before{background:var(--_elevated-disabled-container-color);opacity:var(--_elevated-disabled-container-opacity)}@media(forced-colors: active){.elevated md-elevation{border:1px solid CanvasText}.elevated.disabled md-elevation{border-color:GrayText}}
`;
co.styleSheet;
// node_modules/@material/web/chips/internal/multi-action-chip.js
var lo = "aria-label-remove", uo = class extends io {
	get ariaLabelRemove() {
		if (this.hasAttribute(lo)) return this.getAttribute(lo);
		let { ariaLabel: e } = this;
		return e || this.label ? `Remove ${e || this.label}` : null;
	}
	set ariaLabelRemove(e) {
		e !== this.ariaLabelRemove && (e === null ? this.removeAttribute(lo) : this.setAttribute(lo, e), this.requestUpdate());
	}
	constructor() {
		super(), this.handleTrailingActionFocus = this.handleTrailingActionFocus.bind(this), this.addEventListener("keydown", this.handleKeyDown.bind(this));
	}
	focus(e) {
		(this.alwaysFocusable || !this.disabled) && e?.trailing && this.trailingAction ? this.trailingAction.focus(e) : super.focus(e);
	}
	renderContainerContent() {
		return v`
      ${super.renderContainerContent()}
      ${this.renderTrailingAction(this.handleTrailingActionFocus)}
    `;
	}
	handleKeyDown(e) {
		let t = e.key === "ArrowLeft", n = e.key === "ArrowRight";
		if (!t && !n || !this.primaryAction || !this.trailingAction) return;
		let r = getComputedStyle(this).direction === "rtl" ? t : n, i = this.primaryAction?.matches(":focus-within"), a = this.trailingAction?.matches(":focus-within");
		r && a || !r && i || (e.preventDefault(), e.stopPropagation(), (r ? this.trailingAction : this.primaryAction).focus());
	}
	handleTrailingActionFocus() {
		let { primaryAction: e, trailingAction: t } = this;
		e && t && (e.tabIndex = -1, t.addEventListener("focusout", () => {
			e.tabIndex = 0;
		}, { once: !0 }));
	}
};
// node_modules/@material/web/chips/internal/trailing-icons.js
function fo({ ariaLabel: e, disabled: t, focusListener: n, tabbable: r = !1 }) {
	return v`
    <span id="remove-label" hidden aria-hidden="true">Remove</span>
    <button
      class="trailing action"
      aria-label=${e || x}
      aria-labelledby=${e ? x : "remove-label label"}
      tabindex=${r ? x : -1}
      @click=${po}
      @focus=${n}>
      <md-focus-ring part="trailing-focus-ring"></md-focus-ring>
      <md-ripple ?disabled=${t}></md-ripple>
      <span class="trailing icon" aria-hidden="true">
        <slot name="remove-trailing-icon">
          <svg viewBox="0 96 960 960">
            <path
              d="m249 849-42-42 231-231-231-231 42-42 231 231 231-231 42 42-231 231 231 231-42 42-231-231-231 231Z" />
          </svg>
        </slot>
      </span>
      <span class="touch"></span>
    </button>
  `;
}
function po(e) {
	this.disabled || this.softDisabled || (e.stopPropagation(), this.dispatchEvent(new Event("remove", { cancelable: !0 })) && this.remove());
}
// node_modules/@material/web/chips/internal/filter-chip.js
var mo = class extends uo {
	constructor() {
		super(...arguments), this.elevated = !1, this.removable = !1, this.selected = !1, this.hasSelectedIcon = !1;
	}
	get primaryId() {
		return "button";
	}
	getContainerClasses() {
		return {
			...super.getContainerClasses(),
			elevated: this.elevated,
			selected: this.selected,
			"has-trailing": this.removable,
			"has-icon": this.hasIcon || this.selected
		};
	}
	renderPrimaryAction(e) {
		let { ariaLabel: t } = this;
		return v`
      <button
        class="primary action"
        id="button"
        aria-label=${t || x}
        aria-pressed=${this.selected}
        aria-disabled=${this.softDisabled || x}
        ?disabled=${this.disabled && !this.alwaysFocusable}
        @click=${this.handleClickOnChild}
        >${e}</button
      >
    `;
	}
	renderLeadingIcon() {
		return this.selected ? v`
      <slot name="selected-icon">
        <svg class="checkmark" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M6.75012 12.1274L3.62262 8.99988L2.55762 10.0574L6.75012 14.2499L15.7501 5.24988L14.6926 4.19238L6.75012 12.1274Z" />
        </svg>
      </slot>
    ` : super.renderLeadingIcon();
	}
	renderTrailingAction(e) {
		return this.removable ? fo({
			focusListener: e,
			ariaLabel: this.ariaLabelRemove,
			disabled: this.disabled || this.softDisabled
		}) : x;
	}
	renderOutline() {
		return this.elevated ? v`<md-elevation part="elevation"></md-elevation>` : super.renderOutline();
	}
	handleClickOnChild(e) {
		if (this.disabled || this.softDisabled) return;
		let t = this.selected;
		this.selected = !this.selected, Zn(this, e) || (this.selected = t);
	}
};
w([E({ type: Boolean })], mo.prototype, "elevated", void 0), w([E({ type: Boolean })], mo.prototype, "removable", void 0), w([E({
	type: Boolean,
	reflect: !0
})], mo.prototype, "selected", void 0), w([E({
	type: Boolean,
	reflect: !0,
	attribute: "has-selected-icon"
})], mo.prototype, "hasSelectedIcon", void 0), w([O(".primary.action")], mo.prototype, "primaryAction", void 0), w([O(".trailing.action")], mo.prototype, "trailingAction", void 0);
// node_modules/@material/web/chips/internal/filter-styles.cssresult.js
var ho = d`:host{--_container-height: var(--md-filter-chip-container-height, 32px);--_disabled-label-text-color: var(--md-filter-chip-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filter-chip-disabled-label-text-opacity, 0.38);--_elevated-container-elevation: var(--md-filter-chip-elevated-container-elevation, 1);--_elevated-container-shadow-color: var(--md-filter-chip-elevated-container-shadow-color, var(--md-sys-color-shadow, #000));--_elevated-disabled-container-color: var(--md-filter-chip-elevated-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_elevated-disabled-container-elevation: var(--md-filter-chip-elevated-disabled-container-elevation, 0);--_elevated-disabled-container-opacity: var(--md-filter-chip-elevated-disabled-container-opacity, 0.12);--_elevated-focus-container-elevation: var(--md-filter-chip-elevated-focus-container-elevation, 1);--_elevated-hover-container-elevation: var(--md-filter-chip-elevated-hover-container-elevation, 2);--_elevated-pressed-container-elevation: var(--md-filter-chip-elevated-pressed-container-elevation, 1);--_elevated-selected-container-color: var(--md-filter-chip-elevated-selected-container-color, var(--md-sys-color-secondary-container, #e8def8));--_label-text-font: var(--md-filter-chip-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filter-chip-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filter-chip-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filter-chip-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_selected-focus-label-text-color: var(--md-filter-chip-selected-focus-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-label-text-color: var(--md-filter-chip-selected-hover-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-state-layer-color: var(--md-filter-chip-selected-hover-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-state-layer-opacity: var(--md-filter-chip-selected-hover-state-layer-opacity, 0.08);--_selected-label-text-color: var(--md-filter-chip-selected-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-label-text-color: var(--md-filter-chip-selected-pressed-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-state-layer-color: var(--md-filter-chip-selected-pressed-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_selected-pressed-state-layer-opacity: var(--md-filter-chip-selected-pressed-state-layer-opacity, 0.12);--_elevated-container-color: var(--md-filter-chip-elevated-container-color, var(--md-sys-color-surface-container-low, #f7f2fa));--_disabled-outline-color: var(--md-filter-chip-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-outline-opacity: var(--md-filter-chip-disabled-outline-opacity, 0.12);--_disabled-selected-container-color: var(--md-filter-chip-disabled-selected-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-selected-container-opacity: var(--md-filter-chip-disabled-selected-container-opacity, 0.12);--_focus-outline-color: var(--md-filter-chip-focus-outline-color, var(--md-sys-color-on-surface-variant, #49454f));--_outline-color: var(--md-filter-chip-outline-color, var(--md-sys-color-outline, #79747e));--_outline-width: var(--md-filter-chip-outline-width, 1px);--_selected-container-color: var(--md-filter-chip-selected-container-color, var(--md-sys-color-secondary-container, #e8def8));--_selected-outline-width: var(--md-filter-chip-selected-outline-width, 0px);--_focus-label-text-color: var(--md-filter-chip-focus-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-label-text-color: var(--md-filter-chip-hover-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-color: var(--md-filter-chip-hover-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-opacity: var(--md-filter-chip-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filter-chip-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-label-text-color: var(--md-filter-chip-pressed-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-color: var(--md-filter-chip-pressed-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-opacity: var(--md-filter-chip-pressed-state-layer-opacity, 0.12);--_icon-size: var(--md-filter-chip-icon-size, 18px);--_disabled-leading-icon-color: var(--md-filter-chip-disabled-leading-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-leading-icon-opacity: var(--md-filter-chip-disabled-leading-icon-opacity, 0.38);--_selected-focus-leading-icon-color: var(--md-filter-chip-selected-focus-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-leading-icon-color: var(--md-filter-chip-selected-hover-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-leading-icon-color: var(--md-filter-chip-selected-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-leading-icon-color: var(--md-filter-chip-selected-pressed-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_focus-leading-icon-color: var(--md-filter-chip-focus-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-leading-icon-color: var(--md-filter-chip-hover-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_leading-icon-color: var(--md-filter-chip-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_pressed-leading-icon-color: var(--md-filter-chip-pressed-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_disabled-trailing-icon-color: var(--md-filter-chip-disabled-trailing-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-trailing-icon-opacity: var(--md-filter-chip-disabled-trailing-icon-opacity, 0.38);--_selected-focus-trailing-icon-color: var(--md-filter-chip-selected-focus-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-trailing-icon-color: var(--md-filter-chip-selected-hover-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-trailing-icon-color: var(--md-filter-chip-selected-pressed-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-trailing-icon-color: var(--md-filter-chip-selected-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_focus-trailing-icon-color: var(--md-filter-chip-focus-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-trailing-icon-color: var(--md-filter-chip-hover-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-trailing-icon-color: var(--md-filter-chip-pressed-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_trailing-icon-color: var(--md-filter-chip-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_container-shape-start-start: var(--md-filter-chip-container-shape-start-start, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-start-end: var(--md-filter-chip-container-shape-start-end, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-end-end: var(--md-filter-chip-container-shape-end-end, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-end-start: var(--md-filter-chip-container-shape-end-start, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_leading-space: var(--md-filter-chip-leading-space, 16px);--_trailing-space: var(--md-filter-chip-trailing-space, 16px);--_icon-label-space: var(--md-filter-chip-icon-label-space, 8px);--_with-leading-icon-leading-space: var(--md-filter-chip-with-leading-icon-leading-space, 8px);--_with-trailing-icon-trailing-space: var(--md-filter-chip-with-trailing-icon-trailing-space, 8px)}.selected.elevated::before{background:var(--_elevated-selected-container-color)}.checkmark{height:var(--_icon-size);width:var(--_icon-size)}.disabled .checkmark{opacity:var(--_disabled-leading-icon-opacity)}@media(forced-colors: active){.disabled .checkmark{opacity:1}}
`;
ho.styleSheet;
// node_modules/@material/web/chips/internal/selectable-styles.cssresult.js
var go = d`.selected{--md-ripple-hover-color: var(--_selected-hover-state-layer-color);--md-ripple-hover-opacity: var(--_selected-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_selected-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_selected-pressed-state-layer-opacity)}:where(.selected)::before{background:var(--_selected-container-color)}:where(.selected) .outline{border-width:var(--_selected-outline-width)}:where(.selected.disabled)::before{background:var(--_disabled-selected-container-color);opacity:var(--_disabled-selected-container-opacity)}:where(.selected) .label{color:var(--_selected-label-text-color)}:where(.selected:hover) .label{color:var(--_selected-hover-label-text-color)}:where(.selected:focus) .label{color:var(--_selected-focus-label-text-color)}:where(.selected:active) .label{color:var(--_selected-pressed-label-text-color)}:where(.selected) .leading.icon{color:var(--_selected-leading-icon-color)}:where(.selected:hover) .leading.icon{color:var(--_selected-hover-leading-icon-color)}:where(.selected:focus) .leading.icon{color:var(--_selected-focus-leading-icon-color)}:where(.selected:active) .leading.icon{color:var(--_selected-pressed-leading-icon-color)}@media(forced-colors: active){:where(.selected:not(.elevated))::before{border:1px solid CanvasText}:where(.selected) .outline{border-width:1px}}
`;
go.styleSheet;
// node_modules/@material/web/chips/internal/shared-styles.cssresult.js
var _o = d`:host{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end);display:inline-flex;height:var(--_container-height);cursor:pointer;-webkit-tap-highlight-color:rgba(0,0,0,0);--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}:host(:is([disabled],[soft-disabled])){pointer-events:none}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) 0}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}.container{border-radius:inherit;box-sizing:border-box;display:flex;height:100%;position:relative;width:100%}.container::before{border-radius:inherit;content:"";inset:0;pointer-events:none;position:absolute}.container:not(.disabled){cursor:pointer}.container.disabled{pointer-events:none}.cell{display:flex}.action{align-items:baseline;appearance:none;background:none;border:none;border-radius:inherit;display:flex;outline:none;padding:0;position:relative;text-decoration:none}.primary.action{min-width:0;padding-inline-start:var(--_leading-space);padding-inline-end:var(--_trailing-space)}.has-icon .primary.action{padding-inline-start:var(--_with-leading-icon-leading-space)}.touch{height:48px;inset:50% 0 0;position:absolute;transform:translateY(-50%);width:100%}:host([touch-target=none]) .touch{display:none}.outline{border:var(--_outline-width) solid var(--_outline-color);border-radius:inherit;inset:0;pointer-events:none;position:absolute}:where(:focus) .outline{border-color:var(--_focus-outline-color)}:where(.disabled) .outline{border-color:var(--_disabled-outline-color);opacity:var(--_disabled-outline-opacity)}md-ripple{border-radius:inherit}.label,.icon,.touch{z-index:1}.label{align-items:center;color:var(--_label-text-color);display:flex;font-family:var(--_label-text-font);font-size:var(--_label-text-size);font-weight:var(--_label-text-weight);height:100%;line-height:var(--_label-text-line-height);overflow:hidden;user-select:none}.label-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}:where(:hover) .label{color:var(--_hover-label-text-color)}:where(:focus) .label{color:var(--_focus-label-text-color)}:where(:active) .label{color:var(--_pressed-label-text-color)}:where(.disabled) .label{color:var(--_disabled-label-text-color);opacity:var(--_disabled-label-text-opacity)}.icon{align-self:center;display:flex;fill:currentColor;position:relative}.icon ::slotted(:first-child){font-size:var(--_icon-size);height:var(--_icon-size);width:var(--_icon-size)}.leading.icon{color:var(--_leading-icon-color)}.leading.icon ::slotted(*),.leading.icon svg{margin-inline-end:var(--_icon-label-space)}:where(:hover) .leading.icon{color:var(--_hover-leading-icon-color)}:where(:focus) .leading.icon{color:var(--_focus-leading-icon-color)}:where(:active) .leading.icon{color:var(--_pressed-leading-icon-color)}:where(.disabled) .leading.icon{color:var(--_disabled-leading-icon-color);opacity:var(--_disabled-leading-icon-opacity)}@media(forced-colors: active){:where(.disabled) :is(.label,.outline,.leading.icon){color:GrayText;opacity:1}}a,button{text-transform:inherit}a,button:not(:disabled,[aria-disabled=true]){cursor:inherit}
`;
_o.styleSheet;
// node_modules/@material/web/chips/internal/trailing-icon-styles.cssresult.js
var vo = d`.trailing.action{align-items:center;justify-content:center;padding-inline-start:var(--_icon-label-space);padding-inline-end:var(--_with-trailing-icon-trailing-space)}.trailing.action :is(md-ripple,md-focus-ring){border-radius:50%;height:calc(1.3333333333*var(--_icon-size));width:calc(1.3333333333*var(--_icon-size))}.trailing.action md-focus-ring{inset:unset}.has-trailing .primary.action{padding-inline-end:0}.trailing.icon{color:var(--_trailing-icon-color);height:var(--_icon-size);width:var(--_icon-size)}:where(:hover) .trailing.icon{color:var(--_hover-trailing-icon-color)}:where(:focus) .trailing.icon{color:var(--_focus-trailing-icon-color)}:where(:active) .trailing.icon{color:var(--_pressed-trailing-icon-color)}:where(.disabled) .trailing.icon{color:var(--_disabled-trailing-icon-color);opacity:var(--_disabled-trailing-icon-opacity)}:where(.selected) .trailing.icon{color:var(--_selected-trailing-icon-color)}:where(.selected:hover) .trailing.icon{color:var(--_selected-hover-trailing-icon-color)}:where(.selected:focus) .trailing.icon{color:var(--_selected-focus-trailing-icon-color)}:where(.selected:active) .trailing.icon{color:var(--_selected-pressed-trailing-icon-color)}@media(forced-colors: active){.trailing.icon{color:ButtonText}:where(.disabled) .trailing.icon{color:GrayText;opacity:1}}
`;
vo.styleSheet;
// node_modules/@material/web/chips/filter-chip.js
var yo = class extends mo {};
yo.styles = [
	_o,
	co,
	vo,
	go,
	ho
], yo = w([T("md-filter-chip")], yo);
// src/views/assumptions.ts
var bo = {
	area: "all",
	confidence: "all"
}, xo = [
	"low",
	"medium",
	"high"
], So = class extends U {
	constructor(...e) {
		super(...e), this.area = bo.area, this.confidence = bo.confidence, this.allOpen = !1;
	}
	static {
		this.properties = {
			...U.properties,
			area: { state: !0 },
			confidence: { state: !0 },
			allOpen: { state: !0 }
		};
	}
	set(e, t) {
		let n = this[e] === t ? "all" : t;
		this[e] = bo[e] = n;
	}
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = z(), r = (t) => e.personas.find((e) => e.id === t), i = e.assumptions;
		e._persona && (i = i.filter((t) => t.persona === e._persona.id));
		let a = {
			low: 0,
			medium: 0,
			high: 0
		};
		i.forEach((e) => {
			a[e.confidence] != null && (a[e.confidence] += 1);
		});
		let o = i.length || 1, s = [...new Set(i.map((e) => e.area))];
		this.area !== "all" && !s.includes(this.area) && (this.area = "all");
		let c = i.filter((e) => (this.area === "all" || e.area === this.area) && (this.confidence === "all" || e.confidence === this.confidence)), l = {};
		c.forEach((e) => {
			(l[e.area] = l[e.area] || []).push(e);
		});
		let u = (e) => t.AREA_LABEL[e] || t.cap(e), d = Object.entries(l), f = this.area !== "all" || this.confidence !== "all";
		return v`
      ${W("Assumptions", "Everything interpreted rather than counted, least certain first", void 0, Br(this, "assumptions", v`
        <uxa-select-chip label="Topic" icon="tag" .value=${this.area}
          .options=${s.map((e) => ({
			value: e,
			label: u(e),
			count: i.filter((t) => t.area === e).length
		}))}
          @change=${(e) => {
			this.area = bo.area = e.detail;
		}}></uxa-select-chip>
        <md-chip-set class="m3-filters" aria-label="Filter by confidence">
          ${xo.map((e) => v`<md-filter-chip label=${`${t.cap(e)} confidence`} ?selected=${this.confidence === e} ?disabled=${!a[e]}
            @click=${() => this.set("confidence", e)}></md-filter-chip>`)}
        </md-chip-set>`))}
      <section class="m3-card">
        ${G("lightbulb", `${i.length} assumptions`, v`<span class="m3-hint">${a.low} low, ${a.medium} medium, ${a.high} high confidence</span>
          ${d.length > 1 ? v`<button type="button" class="m3-btn-sec sm" @click=${() => {
			this.allOpen = !this.allOpen;
		}}>${this.allOpen ? "Collapse groups" : `Expand all ${d.length} groups`}</button>` : x}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${a.low} low, ${a.medium} medium, ${a.high} high confidence`}>
          ${xo.map((e) => a[e] ? v`<span class="c-${e}" style="flex-grow:${a[e] / o}"></span>` : x)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${d.length ? d.map(([e, i], a) => {
			let o = [...new Set(i.map((e) => e.validate).filter(Boolean))], s = i.length > 1 && o.length === 1 ? o[0] : "", c = i.filter((e) => e.confidence === "low").length;
			return v`<details class="m3-card m3-acc" ?open=${a === 0 || f || this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${H(t.AREA_ICON?.[e] || "lightbulb")}</span>
            <h2>${u(e)}</h2>
            <span class="m3-hint">${i.length} assumption${i.length > 1 ? "s" : ""}${c ? `, ${c} low confidence` : ""}</span>
            <span class="m3-acc-chev" aria-hidden="true">${H("chevron-down", "sm")}</span>
          </summary>
          ${s ? v`<div class="m3-check shared">${H("flask-conical", "sm")}<span><strong>How to check this group:</strong> ${s}</span></div>` : x}
          <ul class="m3-list divided">${i.map((e) => {
				let i = e.persona && r(e.persona);
				return v`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${e.confidence}" title=${`${t.cap(e.confidence)} confidence`}>${H(e.confidence === "high" ? "circle-check" : e.confidence === "medium" ? "circle-dot" : "circle-dashed")}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${e.claim} ${V(t.ev(e, { compact: !0 }))}</div>
              ${e.why ? v`<div class="m3-list-supporting">${e.why}</div>` : x}
              ${e.validate && !s ? v`<div class="m3-check">${H("flask-conical", "sm")}<span><strong>How to check:</strong> ${e.validate}</span></div>` : x}
              <div class="m3-chips-inline">
                ${i ? v`<button class="m3-assist" data-scope=${i.id} style="--gc:${t.gc(i.group)}">${V(n.avatar(i, 20))}${i.alias}</button>` : e.subject ? v`<span class="m3-assist plain">${H("tag", "sm")}${e.subject}</span>` : x}
                ${(e.improve_with || []).map((e) => v`<button class="m3-assist" data-tab-link="connectors">${H("link", "sm")}${t.connectorName(e)}</button>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${e.confidence}">${t.cap(e.confidence)}</span>
          </li>`;
			})}</ul></details>`;
		}) : v`<section class="m3-card m3-empty">${H("filter-x")}<p>No assumptions match these filters.</p>
          <md-text-button @click=${() => {
			this.area = bo.area = "all", this.confidence = bo.confidence = "all";
		}}>Show all</md-text-button></section>`}`;
	}
};
customElements.define("uxa-assumptions", So);
// src/views/orgs.ts
var Co = class extends U {
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = e.organizations;
		return v`
      ${W("Organisations", `${t.pct(n.coverage)} of visitors on identifiable corporate networks`)}
      <section class="m3-card">${G("building-2", "Organisations, most visitors first")}
        ${n.organizations.length ? v`
        <div class="m3-cols-head m3-org" aria-hidden="true"><span>Organisation</span><span>Visitors</span><span>Roles</span><span>Intent</span></div>
        <ul class="m3-list divided">${n.organizations.map((e) => v`<li class="m3-list-item m3-org">
          <span class="m3-lead">${H("building-2")}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.name}${e.converted ? v`<span class="m3-status connected">${H("circle-check", "sm")}Converted</span>` : x}</div>
            <div class="m3-list-supporting">${e.industry} · ${e.size_band}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${H(t.STAGE_ICON[e.furthest_stage] || "flag", "sm")}Furthest: ${t.cap(e.furthest_stage)}</span>
              ${e.top_topics.map((e) => v`<span class="m3-assist plain">${e}</span>`)}
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${t.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Roles">${e.committee_breadth}</span>
          <span class="m3-metric strong" data-label="Intent">${e.avg_intent}</span>
        </li>`)}</ul>` : v`<p class="m3-supporting">No organisation has enough visitors to be listed.</p>`}
        <p class="m3-note">Only organisations with at least ${e.k_anonymity} visitors are listed. Home and mobile networks are never resolved,
          and per-role counts inside an organisation are never shown.</p></section>`;
	}
};
customElements.define("uxa-orgs", Co);
// src/views/connectors.ts
var wo = {
	connected: "circle-check",
	available: "circle",
	planned: "clock"
}, To = [
	[
		"connected",
		"Connected",
		"Data from these sources is in the analysis"
	],
	[
		"available",
		"Available",
		"Implemented: try them with demo data, upload an export, or set up credentials"
	],
	[
		"planned",
		"Planned",
		"Described, not implemented yet"
	]
], Eo = {
	persona_cards: "What your sedcards add",
	file_import: "What a file import adds"
}, Do = "<script>\n(function () {\n  var tries = 0;\n  (function setGaClientId() {\n    var m = document.cookie.match(/(?:^|; )_ga=([^;]+)/);\n    if (m) {\n      window._mfq = window._mfq || [];\n      window._mfq.push([\"setVariable\", \"ga_client_id\", decodeURIComponent(m[1])]);\n    } else if (tries++ < 20) {\n      setTimeout(setGaClientId, 500);   // GA may set the cookie a moment later\n    }\n  })();\n})();\n<\/script>", Oo = (e) => e.currentTarget.parentElement.querySelector("input[type=file]").click(), ko = class extends U {
	render() {
		let e = this.data;
		if (!e) return x;
		let t = e.connectors, n = e.data_mode === "uploaded";
		return v`
      ${W("Connectors", `${t.filter((e) => e.status === "connected").length} of ${t.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${e.has_demo === !1 ? v`<section class="m3-card m3-banner">${H("database")}<p>${e.metrics?.visitors ? v`<strong>You're looking at this site's own data.</strong> Upload more files below, or set up a live source under Setup › Sites.` : v`<strong>This site has no data yet.</strong> Upload an export from Google Analytics or Mouseflow below, or set up a live source
            under Setup › Sites. The first day with data fills every page.`}</p></section>` : n ? v`<section class="m3-card m3-banner tonal">${H("database")}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>` : v`<section class="m3-card m3-banner">${H("info")}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${this.sedcards(e)}
      ${To.map(([e, r, i]) => {
			let a = t.filter((t) => t.status === e);
			return a.length ? v`<section class="m3-conn-section" aria-labelledby=${`sec-${e}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${e}`}>${r} <span class="m3-count">${a.length}</span></h2><p class="m3-supporting">${i}</p></div>
          <div class="m3-conn-grid">${a.map((e) => this.card(e, n))}</div></section>` : x;
		})}`;
	}
	sedcards(e) {
		let t = B(), n = z(), r = e.cards, i = n.can("editor"), a = r.unmatched || [], o = (r.suggested_new || []).map((e) => t.persona(e)).filter(Boolean), s = (e, r = "") => v`<button class="m3-assist" data-scope=${e.id} style="--gc:${t.gc(e.group)}">${V(n.avatar(e, 20))}${e.alias}${r}</button>`;
		return v`<section class="m3-card" id="sedcards">
      ${G("id-card", "Check your own persona sedcards", r.uploaded ? v`<span class="m3-hint">${r.uploaded} uploaded</span>` : x)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML. Each card is matched to a behaviour group, every field is checked against the data,
        and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${Oo}><span slot="icon">${H("upload", "", !1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        ${r.uploaded ? v`<md-filled-tonal-button @click=${() => Vi()}>
          <span slot="icon">${H(i ? "pencil" : "eye", "", !1)}</span>${i ? "View & edit sedcards" : "View sedcards"}
        </md-filled-tonal-button>` : x}
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${r.uploaded ? v`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>` : x}
      </div>
      ${r.uploaded ? v`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${r.matched.length ? v`<ul class="m3-list dense">${r.matched.map((e) => {
			let n = t.persona(e.persona);
			return n ? v`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${H("circle-check")}</span><div class="m3-list-text"><div class="m3-fit-line">${s(n)}<span class="m3-fit" title="Match score ${e.fit.toFixed(2)} on a 0 to 1 scale"><strong>${Oi(e.fit)}</strong> ${ki(e.fit)}</span></div>
            ${e.topic == null ? x : v`<div class="m3-list-supporting">${Ai(e)}</div>`}</div>
            <md-icon-button class="m3-trailing" aria-label=${`${i ? "View or edit" : "View"} ${n.alias}'s sedcard`} title=${i ? "View or edit sedcard" : "View sedcard"}
              @click=${() => Vi({ cardId: e.card_id })}>${H(i ? "pencil" : "eye")}</md-icon-button></li>` : x;
		})}</ul>` : v`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${a.length ? v`<ul class="m3-list dense">${a.map((e) => v`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${H("circle-x")}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${e.name}</strong>${e.title ? `, ${e.title}` : ""}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${Oi(e.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`${i ? "View or edit" : "View"} ${e.name}'s sedcard`} title=${i ? "View or edit sedcard" : "View sedcard"}
              @click=${() => Vi({ cardId: e.card_id })}>${H(i ? "pencil" : "eye")}</md-icon-button></li>`)}</ul>` : v`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${ji()}</div>
        ${o.length ? v`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${o.map((e) => s(e, `, ${e.title}, ${t.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>` : x}
      </div>` : x}
    </section>`;
	}
	card(e, t) {
		let n = e.uploads || [], r = !(!e.demo_source || e.required || t || n.length || this.data?.has_demo === !1), i = !!e.live?.configured, a = e.status === "planned", o = e.name.replace(/ \(.*\)$/, ""), s = e.link_import || {}, c = !!s.running || s.step === "done" && !s.ok;
		return v`<article class="m3-card m3-conn ${e.status}" id=${`conn-${e.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${H(e.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${e.name}</h3><div class="m3-list-supporting">${e.category}</div></div>
        <span class="m3-status ${e.status}">${H(wo[e.status], "sm")}${B().cap(e.status)}${e.mode ? `, ${e.mode}` : ""}</span></header>
      ${a ? v`<p class="m3-supporting m3-conn-lead">${e.helps[0]}.</p>` : i ? this.live(e.live) : this.panel(e, n, r)}
      <div class="m3-expanders">
        ${e.live ? this.gaLink(e.live) : x}
        ${this.row("info", Eo[e.id] || `What ${o} ${a ? "would add" : "adds"}`, x, this.about(e))}
        ${this.row("shield-check", "Setup and privacy", x, v`<ul class="m3-bullets">${e.setup.map((e) => v`<li>${e}</li>`)}</ul><p class="m3-note">${e.privacy}</p>`)}
        ${e.export ? this.row("download", i ? "Upload an export instead" : "How to export", x, v`
          <ol class="m3-bullets">${e.export.how.map((e) => v`<li>${e}</li>`)}</ol>
          <p class="m3-note">Files: ${e.export.accept.replace(/\./g, "").replace(/,/g, ", ").toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p>
          ${i ? v`<div class="m3-actions">${this.upload(e, !1)}</div>` : x}`) : x}
        ${e.export?.link ? this.row("link", "Import from a Google Drive link", v`<span class="m3-hint">${s.running ? "Importing…" : "For files too large to upload"}</span>`, this.linkImport(e), c) : x}
      </div>
    </article>`;
	}
	row(e, t, n, r, i = !1) {
		return v`<details class="m3-expand" ?open=${i || x}><summary>${H(e, "sm")}
        <span class="m3-expand-label">${t}${n}</span>${H("arrow-drop-down", "m3-chevron")}</summary>
      <div class="m3-expand-body">${r}</div></details>`;
	}
	about(e) {
		return v`<div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${e.provides.map((e) => v`<li>${e}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${e.helps.map((e) => v`<li>${e}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${e.improves_labels.map((e) => v`<span class="m3-assist plain">${e}</span>`)}</div></div>`;
	}
	upload(e, t) {
		return v`<span class="m3-file">
        ${t ? v`<md-filled-tonal-button @click=${Oo}><span slot="icon">${H("upload", "", !1)}</span>Upload export</md-filled-tonal-button>` : v`<md-outlined-button @click=${Oo}><span slot="icon">${H("upload", "", !1)}</span>${(e.uploads || []).length ? "Upload another file" : "Upload export"}</md-outlined-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${e.id} accept=${e.export.accept}></span>`;
	}
	panel(e, t, n) {
		let r = B(), i = t[0], a = e.status === "connected", o = e.mode === "demo data", s = e.sync, c = this.data?.cards?.uploaded || 0, l = e.name.replace(/ \(.*\)$/, ""), u = e.id === "persona_cards" ? c ? "Your sedcards in the app" : "No sedcards yet" : e.id === "ai_drafts" ? a ? "Drafting with Claude is on" : "Drafting with Claude is off" : i ? `Uploaded from ${l}` : o ? "Running on demo data" : a ? `Pulled from ${l}` : "Not connected yet", d = [
			e.export && "upload an export",
			n && "try it with demo data",
			e.live && "set up the live API"
		].filter(Boolean), f = e.id === "persona_cards" ? "JSON or YAML upload · matched to the behaviour groups" : e.id === "ai_drafts" ? a ? "Groups nothing explains yet get a drafted persona hypothesis" : "Drafts are written by rules from the same data. Turn it on under Setup and privacy." : i ? `Uploaded file${t.length > 1 ? ` · ${t.length} uploads so far` : ""}` : o ? "Simulated, as if the source were connected" : d.length ? `You can ${d.join(", or ")}` : "", p = [];
		if (e.id === "persona_cards" && c && p.push(["Cards uploaded", r.num(c)], ["Matched to the data", r.num(this.data?.cards?.matched?.length || 0)]), i && p.push(["Last file", v`${i.file}<div class="m3-hint">${r.fmtDateTime(i.at)}</div>`], ["Added", r.uploadSummary(e.id, i.summary) || "Done"]), s) {
			let e = s.last;
			p.push(["Daily sync", s.enabled ? `At ${s.schedule}` : "Off"], ["Last sync", e ? v`${r.fmtDateTime(e.at)}<div class="m3-hint">${e.ok ? `${e.mode}, ${r.num(e.stored)} visits stored` : `Failed: ${e.error}`}</div>` : "Not run yet"]), s.enabled && p.push(["Next sync", r.fmtDateTime(s.next)]);
		}
		e.live && !e.live.configured && p.push(["Live API", v`Not set up<div class="m3-hint">Credentials go on the server, see Setup and privacy</div>`]);
		let m = n ? a ? v`<md-text-button data-demo=${e.demo_source} data-enable="false">Disconnect demo data</md-text-button>` : e.export ? v`<md-outlined-button data-demo=${e.demo_source} data-enable="true"><span slot="icon">${H("sparkles", "", !1)}</span>Try with demo data</md-outlined-button>` : v`<md-filled-tonal-button data-demo=${e.demo_source} data-enable="true"><span slot="icon">${H("sparkles", "", !1)}</span>Try with demo data</md-filled-tonal-button>` : x, h = [
			e.upload ? v`<md-filled-tonal-button data-tab-link="connectors" data-anchor="sedcards"><span slot="icon">${H("id-card", "", !1)}</span>${c ? "Review sedcards" : "Upload sedcards"}</md-filled-tonal-button>` : x,
			e.export ? this.upload(e, !i) : x,
			s ? v`<md-outlined-button data-sync-now><span slot="icon">${H("cloud-sync", "", !1)}</span>Sync now</md-outlined-button>` : x,
			m
		].filter((e) => e !== x);
		return v`<section class="m3-live" aria-label=${`${l}: status`}>
      <div class="m3-live-head"><div><h4 class="m3-live-title">${u}</h4>${f ? v`<p class="m3-live-source">${f}</p>` : x}</div></div>
      ${p.length ? v`<dl class="m3-facts">${p.map(([e, t]) => v`<div><dt>${e}</dt><dd>${t}</dd></div>`)}</dl>` : x}
      ${e.no_export ? v`<p class="m3-note m3-inline-note">${H("ban", "sm")}<span>${e.no_export}</span></p>` : x}
      ${h.length ? v`<div class="m3-actions">${h}</div>` : x}
    </section>`;
	}
	linkImport(e) {
		let t = e.link_import || {}, n = !!t.running, r = B();
		return v`<form class="m3-link-import" data-link-form=${e.id} @submit=${(e) => e.preventDefault()}>
      <div class="m3-link-row">
        <md-outlined-text-field label="Google Drive share link" type="url" inputmode="url" autocomplete="off"
          placeholder="https://drive.google.com/file/d/…" ?disabled=${n} data-link-input=${e.id}></md-outlined-text-field>
        <md-outlined-button type="submit" data-import-link=${e.id} ?disabled=${n}><span slot="icon">${H("link")}</span>Import</md-outlined-button>
      </div>
      ${n ? v`<p class="m3-note" role="status">${H("refresh", "sm")} Importing${t.file ? ` ${t.file}` : ""}: ${r.num(t.mb || 0)}${t.total_mb ? ` of ${r.num(t.total_mb)}` : ""} MB read. You can keep working.</p>` : t.step === "done" && !t.ok ? v`<p class="m3-note m3-inline-note" role="status">${H("triangle-alert", "sm")} ${t.error}</p>` : v`<p class="m3-note">Share the file as “Anyone with the link” (Viewer). The server reads it directly, without saving it, keeps a sample of about 30,000 visits, and doesn't store the link. Unshare the file afterwards.</p>`}
    </form>`;
	}
	live(e) {
		let t = B(), n = e.last, r = !e.running && n && !n.ok, i = e.running ? v`<span class="m3-status available">${H("cloud-sync", "sm")}Pulling…</span>` : r ? v`<span class="m3-status error">${H("circle-alert", "sm")}Needs attention</span>` : n ? x : v`<span class="m3-status">${H("circle", "sm")}Not pulled yet</span>`, a = e.website?.name || e.website?.domain || "Website not checked yet", o = e.calls_this_month || 0, s = e.monthly_quota || 1, c = Math.min(100, 100 * o / s);
		return v`<section class="m3-live" aria-label="Mouseflow live API">
      <div class="m3-live-head"><div><h4 class="m3-live-title">Pulled from Mouseflow</h4>
        <p class="m3-live-source">Live API, ${String(e.region).toUpperCase()} · every night and on demand</p></div>${i}</div>
      <dl class="m3-facts">
        <div><dt>Website</dt><dd>${a}</dd></div>
        <div><dt>Last pull</dt><dd>${n ? t.fmtDateTime(n.at) : "Never"}</dd></div>
        ${this.coverage(e, n)}
        <div><dt>API calls this month</dt><dd>${t.num(o)} <span class="m3-hint">of ${t.num(s)}</span>
          <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${o} aria-valuemin="0" aria-valuemax=${s}
            aria-valuetext=${`${t.num(o)} of ${t.num(s)}`}><span style="width:${c}%"></span></div></dd></div>
      </dl>
      ${e.running ? this.pulling(e.progress) : x}
      ${r ? v`<div class="m3-live-error">${H("circle-alert", "sm")}<div><p>${n.error}</p>
        ${n.detail ? v`<details class="m3-live-detail"><summary>Details</summary><pre>${n.detail}</pre></details>` : x}</div></div>` : x}
      <div class="m3-actions">
        <md-filled-tonal-button data-mf-sync ?disabled=${e.running}><span slot="icon">${H("cloud-sync", "", !1)}</span>Pull now</md-filled-tonal-button>
        <md-outlined-button data-mf-test>Test connection</md-outlined-button>
      </div></section>`;
	}
	coverage(e, t) {
		let n = B(), r = t?.ok ? t.coverage : null, i = e.pending;
		if (!r && !i) return x;
		let a = i ? Math.round((Date.parse(i.until) - Date.parse(i.since)) / 864e5) + 1 : 0, o = r && !r.sample && r.pulled >= r.reported;
		return v`<div><dt>Recordings</dt><dd>${r ? o ? v`${n.num(r.pulled)} <span class="m3-hint">all Mouseflow has</span>` : v`${n.num(r.pulled)} <span class="m3-hint">of ${n.num(r.reported)}${r.sample ? `, ${n.num(r.sample)} a day` : ""}</span>` : x}
      ${i ? v`<p class="m3-hint">${n.num(a)} older ${a === 1 ? "day" : "days"} still to load. The next pull carries on.</p>` : x}</dd></div>`;
	}
	gaLink(e) {
		let t = B(), n = e.configured ? e.last : null, r = n?.ok && n.recordings || 0, i = n?.with_ga_client_id || 0, a = n?.joined_to_ga4_visits || 0, o = r ? i === 0 ? "missing" : a === 0 ? "nomatch" : "ok" : "unknown", s = o === "ok" ? `${t.num(a)} of ${t.num(r)} recordings linked` : o === "unknown" ? "shows after the next pull" : o === "nomatch" ? "ids arrive, no GA visits to match yet" : "not set up yet";
		return v`<details class="m3-expand m3-ga-link"><summary>${H(o === "ok" ? "circle-check" : "link", "sm")}
        <span class="m3-expand-label">Match with Google Analytics visits <span class="m3-hint">Optional, ${s}</span></span>${H("arrow-drop-down", "m3-chevron")}</summary>
      <p class="m3-supporting">The recordings above come from Mouseflow either way. Matched, a recording's rage clicks and errors count for the same visit,
        persona and task as its Google Analytics data, instead of as a separate visit.
        ${r ? v`In the last pull, <strong>${t.num(i)} of ${t.num(r)}</strong> recordings carried the GA client id and <strong>${t.num(a)}</strong>
          were matched to their Google Analytics visit.` : x}
        ${o === "nomatch" ? " The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export." : ""}</p>
      ${o === "ok" ? x : v`<h5 class="m3-overline">How to set it up</h5>
        <ol class="m3-bullets">
          <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
            with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
          <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
          <li>New recordings carry it from then on. After the next pull, this row shows how many were matched.</li>
        </ol>
        <pre class="m3-code">${Do}</pre>
        <div class="m3-actions"><md-outlined-button @click=${() => navigator.clipboard.writeText(Do).then(() => window.uxaUI?.snackbar("Code copied"))}>
          <span slot="icon">${H("content-copy")}</span>Copy the code</md-outlined-button></div>
        <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
          keyed pseudonym as the visit and never stores it as it is.</p>`}
    </details>`;
	}
	pulling(e) {
		let t = B(), n = e && e.days ? Math.round(100 * e.days_done / e.days) : 0, r = e ? e.step === "analysing" ? `Adding ${t.num(e.recordings)} recordings to the analysis…` : `Day ${e.days_done} of ${e.days} · ${t.num(e.recordings)} recordings so far` : "Starting…";
		return v`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${n} aria-valuemin="0" aria-valuemax="100">
      <span style="width:${Math.max(n, 2)}%"></span></div><p class="m3-supporting" aria-live="polite">${r}</p></div>`;
	}
};
customElements.define("uxa-connectors", ko);
// src/views/privacy.ts
var Ao = class extends U {
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = e.privacy, r = n.ingest, i = [
			[
				"circle-check",
				"Consent gate",
				"Visits without analytics consent are discarded before storage."
			],
			[
				"lock",
				"Keyed pseudonyms",
				`HMAC-SHA256, rotated ${n.pseudonym_rotation}.`
			],
			[
				"globe",
				"No IP addresses",
				"None from Google Analytics. With company lookup, IPs are truncated and discarded after the lookup."
			],
			[
				"link",
				"Clean URLs",
				"Reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed."
			],
			[
				"users",
				`k-anonymity, k = ${n.k_anonymity}`,
				"On every breakdown; no individual-level views."
			],
			[
				"ban",
				"No special-category data",
				"Nothing under Art. 9 is inferred. Age and gender only as Google's aggregates or estimates from them."
			],
			[
				"type",
				"Local fonts",
				"Fonts are served by this app, not loaded from Google."
			],
			[
				"calendar",
				`Retention: ${n.retention_days} days`,
				"Enforced on every sync."
			],
			[
				"file-text",
				"Data-subject rights",
				"Export and erasure via /api/dsar/*; all actions audit-logged."
			]
		], a = Object.entries(n.suppressed_by_dimension).map(([e, t]) => ({
			label: e.replace(/_/g, " "),
			visitors: t
		})).sort((e, t) => t.visitors - e.visitors).slice(0, 10);
		return v`
      ${W("Privacy and compliance", "How visits are filtered, pseudonymised and aggregated before anything is shown.")}
      ${n.using_dev_secret ? v`<section class="m3-card m3-banner error">${H("triangle-alert")}<p><strong>Development secret in use.</strong>
        Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</p></section>` : x}
      ${K([
			{
				icon: "download",
				label: "Visits received",
				value: t.num(r.received)
			},
			{
				icon: "ban",
				label: "Dropped: no consent",
				value: t.num(r.dropped_no_consent)
			},
			{
				icon: "lock",
				label: "Stored, pseudonymised",
				value: t.num(r.stored)
			},
			{
				icon: "eye",
				label: "Breakdown cells hidden",
				value: t.num(n.cells_suppressed)
			}
		])}
      <div class="m3-grid-2">
        <section class="m3-card">${G("shield-check", "Safeguards active")}
          <ul class="m3-list divided">${i.map(([e, t, n]) => v`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${H(e)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t}</div><div class="m3-list-supporting">${n}</div></div><span></span></li>`)}</ul>
          <div class="m3-actions"><md-text-button href="/api/privacy/ropa" target="_blank"><span slot="icon">${H("file-text")}</span>Open the record of processing (JSON)</md-text-button></div>
        </section>
        <section class="m3-card">${G("eye", "Hidden cells by dimension", v`<span class="m3-hint">Fewer than ${n.k_anonymity} visitors</span>`)}
          ${V(t.bars(a))}
          <p class="m3-note">Connected sources: ${n.sources.map((e) => t.connectorName(e)).join(", ")}.</p></section>
      </div>`;
	}
};
customElements.define("uxa-privacy", Ao);
// node_modules/@material/web/labs/behaviors/validators/checkbox-validator.js
var jo = class extends Ia {
	computeValidity(e) {
		return this.checkboxControl || (this.checkboxControl = document.createElement("input"), this.checkboxControl.type = "checkbox"), this.checkboxControl.checked = e.checked, this.checkboxControl.required = e.required, {
			validity: this.checkboxControl.validity,
			validationMessage: this.checkboxControl.validationMessage
		};
	}
	equals(e, t) {
		return e.checked === t.checked && e.required === t.required;
	}
	copy({ checked: e, required: t }) {
		return {
			checked: e,
			required: t
		};
	}
}, Mo = zt(Ta(Qt(Yt(S)))), No = class extends Mo {
	constructor() {
		super(), this.checked = !1, this.indeterminate = !1, this.required = !1, this.value = "on", this.prevChecked = !1, this.prevDisabled = !1, this.prevIndeterminate = !1, this.addEventListener("click", (e) => {
			or(e) && this.input && (this.focus(), ar(this.input));
		});
	}
	update(e) {
		(e.has("checked") || e.has("disabled") || e.has("indeterminate")) && (this.prevChecked = e.get("checked") ?? this.checked, this.prevDisabled = e.get("disabled") ?? this.disabled, this.prevIndeterminate = e.get("indeterminate") ?? this.indeterminate), super.update(e);
	}
	render() {
		let e = !this.prevChecked && !this.prevIndeterminate, t = this.prevChecked && !this.prevIndeterminate, n = this.prevIndeterminate, r = this.checked && !this.indeterminate, i = this.indeterminate, a = A({
			disabled: this.disabled,
			selected: r || i,
			unselected: !r && !i,
			checked: r,
			indeterminate: i,
			"prev-unselected": e,
			"prev-checked": t,
			"prev-indeterminate": n,
			"prev-disabled": this.prevDisabled
		}), { ariaLabel: o, ariaInvalid: s } = this;
		return v`
      <div class="container ${a}">
        <input
          type="checkbox"
          id="input"
          aria-checked=${i ? "mixed" : x}
          aria-label=${o || x}
          aria-invalid=${s || x}
          ?disabled=${this.disabled}
          ?required=${this.required}
          .indeterminate=${this.indeterminate}
          .checked=${this.checked}
          @input=${this.handleInput}
          @change=${this.handleChange} />

        <div class="outline"></div>
        <div class="background"></div>
        <md-focus-ring part="focus-ring" for="input"></md-focus-ring>
        <md-ripple for="input" ?disabled=${this.disabled}></md-ripple>
        <svg class="icon" viewBox="0 0 18 18" aria-hidden="true">
          <rect class="mark short" />
          <rect class="mark long" />
        </svg>
      </div>
    `;
	}
	handleInput(e) {
		let t = e.target;
		this.checked = t.checked, this.indeterminate = t.indeterminate;
	}
	handleChange(e) {
		Zn(this, e);
	}
	[Xt]() {
		return !this.checked || this.indeterminate ? null : this.value;
	}
	[Zt]() {
		return String(this.checked);
	}
	formResetCallback() {
		this.checked = this.hasAttribute("checked");
	}
	formStateRestoreCallback(e) {
		this.checked = e === "true";
	}
	[ba]() {
		return new jo(() => this);
	}
	[xa]() {
		return this.input;
	}
};
No.shadowRootOptions = {
	...S.shadowRootOptions,
	delegatesFocus: !0
}, w([E({ type: Boolean })], No.prototype, "checked", void 0), w([E({ type: Boolean })], No.prototype, "indeterminate", void 0), w([E({ type: Boolean })], No.prototype, "required", void 0), w([E()], No.prototype, "value", void 0), w([D()], No.prototype, "prevChecked", void 0), w([D()], No.prototype, "prevDisabled", void 0), w([D()], No.prototype, "prevIndeterminate", void 0), w([O("input")], No.prototype, "input", void 0);
// node_modules/@material/web/checkbox/internal/checkbox-styles.cssresult.js
var Po = d`:host{border-start-start-radius:var(--md-checkbox-container-shape-start-start, var(--md-checkbox-container-shape, 2px));border-start-end-radius:var(--md-checkbox-container-shape-start-end, var(--md-checkbox-container-shape, 2px));border-end-end-radius:var(--md-checkbox-container-shape-end-end, var(--md-checkbox-container-shape, 2px));border-end-start-radius:var(--md-checkbox-container-shape-end-start, var(--md-checkbox-container-shape, 2px));display:inline-flex;height:var(--md-checkbox-container-size, 18px);position:relative;vertical-align:top;width:var(--md-checkbox-container-size, 18px);-webkit-tap-highlight-color:rgba(0,0,0,0);cursor:pointer}:host([disabled]){cursor:default}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--md-checkbox-container-size, 18px))/2)}md-focus-ring{height:44px;inset:unset;width:44px}input{appearance:none;height:48px;margin:0;opacity:0;outline:none;position:absolute;width:48px;z-index:1;cursor:inherit}:host([touch-target=none]) input{height:100%;width:100%}.container{border-radius:inherit;display:flex;height:100%;place-content:center;place-items:center;position:relative;width:100%}.outline,.background,.icon{inset:0;position:absolute}.outline,.background{border-radius:inherit}.outline{border-color:var(--md-checkbox-outline-color, var(--md-sys-color-on-surface-variant, #49454f));border-style:solid;border-width:var(--md-checkbox-outline-width, 2px);box-sizing:border-box}.background{background-color:var(--md-checkbox-selected-container-color, var(--md-sys-color-primary, #6750a4))}.background,.icon{opacity:0;transition-duration:150ms,50ms;transition-property:transform,opacity;transition-timing-function:cubic-bezier(0.3, 0, 0.8, 0.15),linear;transform:scale(0.6)}:where(.selected) :is(.background,.icon){opacity:1;transition-duration:350ms,50ms;transition-timing-function:cubic-bezier(0.05, 0.7, 0.1, 1),linear;transform:scale(1)}md-ripple{border-radius:var(--md-checkbox-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));height:var(--md-checkbox-state-layer-size, 40px);inset:unset;width:var(--md-checkbox-state-layer-size, 40px);--md-ripple-hover-color: var(--md-checkbox-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-checkbox-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-checkbox-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-pressed-opacity: var(--md-checkbox-pressed-state-layer-opacity, 0.12)}.selected md-ripple{--md-ripple-hover-color: var(--md-checkbox-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-hover-opacity: var(--md-checkbox-selected-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-checkbox-selected-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-opacity: var(--md-checkbox-selected-pressed-state-layer-opacity, 0.12)}.icon{fill:var(--md-checkbox-selected-icon-color, var(--md-sys-color-on-primary, #fff));height:var(--md-checkbox-icon-size, 18px);width:var(--md-checkbox-icon-size, 18px)}.mark.short{height:2px;transition-property:transform,height;width:2px}.mark.long{height:2px;transition-property:transform,width;width:10px}.mark{animation-duration:150ms;animation-timing-function:cubic-bezier(0.3, 0, 0.8, 0.15);transition-duration:150ms;transition-timing-function:cubic-bezier(0.3, 0, 0.8, 0.15)}.selected .mark{animation-duration:350ms;animation-timing-function:cubic-bezier(0.05, 0.7, 0.1, 1);transition-duration:350ms;transition-timing-function:cubic-bezier(0.05, 0.7, 0.1, 1)}.checked .mark,.prev-checked.unselected .mark{transform:scaleY(-1) translate(7px, -14px) rotate(45deg)}.checked .mark.short,.prev-checked.unselected .mark.short{height:5.6568542495px}.checked .mark.long,.prev-checked.unselected .mark.long{width:11.313708499px}.indeterminate .mark,.prev-indeterminate.unselected .mark{transform:scaleY(-1) translate(4px, -10px) rotate(0deg)}.prev-unselected .mark{transition-property:none}.prev-unselected.checked .mark.long{animation-name:prev-unselected-to-checked}@keyframes prev-unselected-to-checked{from{width:0}}:where(:hover) .outline{border-color:var(--md-checkbox-hover-outline-color, var(--md-sys-color-on-surface, #1d1b20));border-width:var(--md-checkbox-hover-outline-width, 2px)}:where(:hover) .background{background:var(--md-checkbox-selected-hover-container-color, var(--md-sys-color-primary, #6750a4))}:where(:hover) .icon{fill:var(--md-checkbox-selected-hover-icon-color, var(--md-sys-color-on-primary, #fff))}:where(:focus-within) .outline{border-color:var(--md-checkbox-focus-outline-color, var(--md-sys-color-on-surface, #1d1b20));border-width:var(--md-checkbox-focus-outline-width, 2px)}:where(:focus-within) .background{background:var(--md-checkbox-selected-focus-container-color, var(--md-sys-color-primary, #6750a4))}:where(:focus-within) .icon{fill:var(--md-checkbox-selected-focus-icon-color, var(--md-sys-color-on-primary, #fff))}:where(:active) .outline{border-color:var(--md-checkbox-pressed-outline-color, var(--md-sys-color-on-surface, #1d1b20));border-width:var(--md-checkbox-pressed-outline-width, 2px)}:where(:active) .background{background:var(--md-checkbox-selected-pressed-container-color, var(--md-sys-color-primary, #6750a4))}:where(:active) .icon{fill:var(--md-checkbox-selected-pressed-icon-color, var(--md-sys-color-on-primary, #fff))}:where(.disabled,.prev-disabled) :is(.background,.icon,.mark){animation-duration:0s;transition-duration:0s}:where(.disabled) .outline{border-color:var(--md-checkbox-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));border-width:var(--md-checkbox-disabled-outline-width, 2px);opacity:var(--md-checkbox-disabled-container-opacity, 0.38)}:where(.selected.disabled) .outline{visibility:hidden}:where(.selected.disabled) .background{background:var(--md-checkbox-selected-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-checkbox-selected-disabled-container-opacity, 0.38)}:where(.disabled) .icon{fill:var(--md-checkbox-selected-disabled-icon-color, var(--md-sys-color-surface, #fef7ff))}@media(forced-colors: active){.background{background-color:CanvasText}.selected.disabled .background{background-color:GrayText;opacity:1}.outline{border-color:CanvasText}.disabled .outline{border-color:GrayText;opacity:1}.icon{fill:Canvas}}
`;
Po.styleSheet;
// node_modules/@material/web/checkbox/checkbox.js
var Fo = class extends No {};
Fo.styles = [Po], Fo = w([T("md-checkbox")], Fo);
// src/views/goals.ts
var Io = class extends Ni {
	constructor(...e) {
		super(...e), this.newEvent = "", this.url = "/api/settings/goals";
	}
	static {
		this.properties = {
			...Ni.properties,
			newEvent: { state: !0 }
		};
	}
	toDraft(e) {
		return {
			events: e.events.filter((e) => e.selected).map((e) => e.name).sort(),
			goal_pages: e.goal_pages.map((e) => ({
				pattern: e.pattern,
				label: e.label
			}))
		};
	}
	render() {
		if (!this.loaded || !this.draft) return v`${W("Goals")}${this.loading()}`;
		let e = this.loaded, t = this.draft;
		return v`
      ${W("Goals", "What counts as a conversion. Conversion rates, “convert later” in the journey map and the trends all use these goals.")}
      ${this.events(e, t)}
      ${this.pages(e, t)}
      ${e.customised ? v`<section class="m3-card m3-banner">${H("info")}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : x}
      ${this.saveBar(() => this.save())}`;
	}
	events(e, t) {
		let n = B(), r = new Set(t.events), i = [...e.events.map((e) => e.name), ...t.events.filter((t) => !e.events.some((e) => e.name === t))], a = (t) => e.events.find((e) => e.name === t), o = (e, n) => this.set({ events: n ? [...r, e].sort() : t.events.filter((t) => t !== e) }), s = () => {
			let e = this.newEvent.trim();
			e && !r.has(e) && this.set({ events: [...r, e].sort() }), this.newEvent = "";
		};
		return v`<section class="m3-card">
      ${G("target", "Events that count as a goal")}
      <p class="m3-body">Conversion events your analytics sends, such as <code>purchase</code> or <code>generate_lead</code>.
        A visitor converts when one of the checked events happens.</p>
      <ul class="m3-list dense m3-check-list">${i.map((t) => {
			let i = a(t), s = !i || !i.seen ? "Not in your data yet" : i.visitors == null ? `Fewer than ${e.k} visitors` : `${n.num(i.visitors)} visitors`;
			return v`<li class="m3-list-item"><label class="m3-check-row">
          <md-checkbox touch-target="wrapper" ?checked=${r.has(t)} @change=${(e) => o(t, e.target.checked)}></md-checkbox>
          <code>${t}</code></label><span></span><span class="m3-trailing">${s}</span></li>`;
		})}</ul>
      <div class="m3-inline-form">
        <label class="m3-field"><span>Add an event name</span>
          <input .value=${this.newEvent} @input=${(e) => {
			this.newEvent = Y(e);
		}} @keydown=${(e) => {
			e.key === "Enter" && s();
		}}
            placeholder="e.g. book_demo" spellcheck="false" autocomplete="off"></label>
        <md-text-button @click=${s} ?disabled=${!this.newEvent.trim()}>Add</md-text-button>
      </div>
      <p class="m3-note">Mark the same events as key events in Google Analytics. A new name counts for data imported from now on;
        events that were never imported as conversions can't be counted for the past.</p>
    </section>`;
	}
	pages(e, t) {
		let n = B(), r = t.goal_pages, i = (e, t) => this.set({ goal_pages: r.map((n, r) => r === e ? {
			...n,
			...t
		} : n) }), a = (t) => e.goal_pages.find((e) => e.pattern === t.pattern && e.label === t.label);
		return v`<section class="m3-card">
      ${G("flag", "Pages that count as a goal")}
      <p class="m3-body">Reaching one of these pages counts as converting, for example a thank-you page after a form.
        This works with any source, including Mouseflow on its own.</p>
      ${r.length ? v`<div class="m3-rule-table goals" role="table" aria-label="Page goals">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Goal name</span><span role="columnheader">Address contains or matches</span><span role="columnheader">Visitors</span><span></span></div>
        ${r.map((t, o) => {
			let s = a(t);
			return v`<div class="m3-rule-row" role="row">
            <label class="m3-field bare" role="cell"><span class="sr-only">Goal name</span><input .value=${t.label} placeholder="Form sent" @input=${(e) => i(o, { label: Y(e) })}></label>
            <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${t.pattern} placeholder="thank-you" spellcheck="false" @input=${(e) => i(o, { pattern: Y(e) })}></label>
            <span class="m3-trailing" role="cell">${s ? s.visitors == null ? `<${e.k}` : n.num(s.visitors) : "–"}</span>
            <md-icon-button role="cell" aria-label=${`Remove ${t.label || "page goal"}`} @click=${() => this.set({ goal_pages: r.filter((e, t) => t !== o) })}>${H("close")}</md-icon-button>
          </div>`;
		})}</div>` : v`<p class="m3-supporting">No page goals yet.</p>`}
      <div class="m3-actions"><md-text-button @click=${() => this.set({ goal_pages: [...r, {
			label: "",
			pattern: ""
		}] })}>
        <span slot="icon">${H("add")}</span>Add a page goal</md-text-button></div>
      <p class="m3-note">The pattern is matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text such as
        <code>thank-you</code> matches anywhere; <code>^/shop/checkout/done</code> matches the start.</p>
    </section>`;
	}
	async save() {
		let e = this.draft;
		try {
			this.loaded = await Mi(this.url, {
				key_conversions: e.events,
				goal_pages: e.goal_pages.filter((e) => e.pattern.trim())
			}, "Saving the goals and rebuilding the analysis…", "Goals saved"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			J("Could not save the goals", e);
		}
	}
	async reset() {
		if (await window.uxaUI?.confirm({
			icon: "flag",
			title: "Go back to the goals from the site file?",
			text: "Your changes to the goals are removed.",
			confirm: "Reset"
		})) try {
			this.loaded = await Mi(this.url, {
				key_conversions: null,
				goal_pages: null
			}, "Resetting the goals and rebuilding the analysis…", "Goals reset"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			J("Could not reset the goals", e);
		}
	}
};
customElements.define("uxa-goals", Io);
// src/views/page-mapping.ts
var Lo = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), Ro = class extends Ni {
	constructor(...e) {
		super(...e), this.testUrl = "", this.tested = null, this.filter = "", this.url = "/api/settings/pages";
	}
	static {
		this.properties = {
			...Ni.properties,
			testUrl: { state: !0 },
			tested: { state: !0 },
			filter: { state: !0 }
		};
	}
	toDraft(e) {
		return {
			custom: e.rules.filter((e) => e.source === "custom").map((e) => ({
				pattern: e.pattern,
				topic: e.topic,
				stage: e.stage
			})),
			feeling: { ...e.feeling }
		};
	}
	render() {
		if (!this.loaded || !this.draft) return v`${W("Page mapping")}${this.loading()}`;
		let e = this.loaded, t = B(), n = e.rules.filter((e) => e.source === "site");
		return v`
      ${W("Page mapping", "Which journey stage each page belongs to. The journey map, the emotion curve and the personas' content mix all build on this.")}
      ${K([
			{
				icon: "map",
				label: "Page views with a stage",
				value: e.mapped_share == null ? "–" : t.pct(e.mapped_share)
			},
			{
				icon: "list-checks",
				label: "Rules",
				value: `${e.rules.length}`
			},
			{
				icon: "file-x",
				label: "Pages without a stage",
				value: e.unmapped.length ? `${e.unmapped.length}${e.unmapped.length >= 25 ? "+" : ""}` : "0"
			}
		])}
      ${this.tester()}
      ${this.custom(e)}
      ${this.unmapped(e)}
      ${this.feeling(e)}
      ${this.siteRules(n)}
      ${this.saveBar(() => this.save())}`;
	}
	tester() {
		let e = this.tested, t = B(), n = async () => {
			if (this.testUrl.trim()) try {
				this.tested = await q(`/api/settings/pages/test?url=${encodeURIComponent(this.testUrl)}`);
			} catch (e) {
				J("Could not test the address", e);
			}
		};
		return v`<section class="m3-card">
      ${G("search", "Test an address")}
      <div class="m3-inline-form">
        <label class="m3-field grow"><span>Page address</span>
          <input type="url" .value=${this.testUrl} @input=${(e) => {
			this.testUrl = Y(e);
		}} @keydown=${(e) => {
			e.key === "Enter" && n();
		}}
            placeholder="https://www.miltenyibiotec.com/DE-en/products/…" spellcheck="false" autocomplete="off"></label>
        <md-outlined-button @click=${n} ?disabled=${!this.testUrl.trim()}>Test</md-outlined-button>
      </div>
      ${e ? v`<div class="m3-test-result" aria-live="polite">
        ${e.rule ? v`${H("circle-check", "sm")}<span><strong>${t.cap(e.rule.stage)}</strong>, topic “${e.rule.topic}”.
            Matched by ${e.rule.source === "custom" ? "your rule" : "the site file's rule"} <code>${e.rule.pattern}</code>.</span>` : v`${H("circle-alert", "sm")}<span>No rule matches <code>${e.path}</code>, so these views are left out of the journey map.
            <md-text-button @click=${() => this.addRule(e.path)}>Add a rule for it</md-text-button></span>`}
        ${e.goal ? v`<span class="m3-test-goal">${H("flag", "sm")}Counts as the goal “${e.goal}”.</span>` : x}
      </div>` : x}
    </section>`;
	}
	custom(e) {
		let t = this.draft.custom, n = (e, n) => this.set({ custom: t.map((t, r) => r === e ? {
			...t,
			...n
		} : t) });
		return v`<section class="m3-card" id="custom-rules">
      ${G("workflow", "Your rules")}
      <p class="m3-body">Your rules are checked before the site file's rules, so they win when both match. The first matching rule decides.</p>
      ${t.length ? v`<div class="m3-rule-table" role="table" aria-label="Your page rules">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
        ${t.map((r, i) => v`<div class="m3-rule-row" role="row">
          <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${r.pattern} spellcheck="false" placeholder="^/company/" @input=${(e) => n(i, { pattern: Y(e) })}></label>
          <label class="m3-field bare" role="cell"><span class="sr-only">Topic</span><input .value=${r.topic} list="uxa-topics" placeholder="product page" @input=${(e) => n(i, { topic: Y(e) })}></label>
          <label class="m3-field bare" role="cell"><span class="sr-only">Stage</span><select .value=${r.stage} @change=${(e) => n(i, { stage: Y(e) })}>
            ${e.stages.map((e) => v`<option value=${e} ?selected=${e === r.stage}>${B().cap(e)}</option>`)}</select></label>
          <md-icon-button role="cell" aria-label="Remove this rule" @click=${() => this.set({ custom: t.filter((e, t) => t !== i) })}>${H("close")}</md-icon-button>
        </div>`)}</div>` : v`<p class="m3-supporting">No rules of your own yet. Every page is mapped by the site file.</p>`}
      <datalist id="uxa-topics">${e.topics.map((e) => v`<option value=${e}></option>`)}</datalist>
      <div class="m3-actions"><md-text-button @click=${() => this.addRule("")}><span slot="icon">${H("add")}</span>Add a rule</md-text-button></div>
      <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). <code>^/company/</code> matches every
        page under /company; <code>thank-you</code> matches the text anywhere.</p>
    </section>`;
	}
	unmapped(e) {
		let t = B(), n = e.unmapped;
		return v`<section class="m3-card">
      ${G("file-x", "Most visited pages without a stage")}
      ${n.length ? v`<ul class="m3-list dense">${n.map((e) => v`<li class="m3-list-item">
          <span class="m3-lead">${H("file", "sm")}</span>
          <div class="m3-list-text"><code class="m3-path-code">${e.path}</code></div>
          <span class="m3-trailing m3-row-actions">${t.num(e.visitors)} visitors<md-text-button @click=${() => this.addRule(e.path)}>Map</md-text-button></span></li>`)}</ul>
          <p class="m3-note">Pages seen by fewer than ${e.k} visitors are not listed.</p>` : v`<p class="m3-supporting">Every page with at least ${e.k} visitors has a stage.</p>`}
    </section>`;
	}
	feeling(e) {
		let t = this.draft.feeling, n = (e) => Number(Y(e));
		return v`<section class="m3-card">
      ${G("smile", "How it feels", e.feeling_customised ? v`<span class="m3-hint">Changed in the app</span>` : x)}
      <p class="m3-body">Each stage is compared with the site average: how many visitors struggled there, against how many struggle per stage across the site.</p>
      <div class="m3-number-fields">
        <label class="m3-field"><span>A visitor struggled at</span>
          <input type="number" min="0.1" max="10" step="0.1" .value=${String(t.struggle_at)} @input=${(e) => this.set({ feeling: {
			...t,
			struggle_at: n(e)
		} })}>
          <small>Weighted friction, 1 = one rage click (a dead click is 0.6, a quick exit 0.3)</small></label>
        <label class="m3-field"><span>Clearly different from average</span>
          <span class="m3-suffix"><input type="number" min="5" max="300" step="5" .value=${String(Math.round((t.band - 1) * 100))}
            @input=${(e) => this.set({ feeling: {
			...t,
			band: 1 + n(e) / 100
		} })}>%</span>
          <small>This much more struggle is frustrated; the same factor less is positive</small></label>
        <label class="m3-field"><span>Always positive below</span>
          <span class="m3-suffix"><input type="number" min="0" max="50" step="1" .value=${String(Math.round(t.floor * 100))}
            @input=${(e) => this.set({ feeling: {
			...t,
			floor: n(e) / 100
		} })}>%</span>
          <small>Stages where hardly anyone struggles stay positive</small></label>
      </div>
      ${e.feeling_customised ? v`<div class="m3-actions"><md-text-button @click=${() => this.resetFeeling()}>Reset to the defaults</md-text-button></div>` : x}
    </section>`;
	}
	siteRules(e) {
		let t = B(), n = this.filter.trim().toLowerCase(), r = n ? e.filter((e) => `${e.pattern} ${e.topic} ${e.stage}`.toLowerCase().includes(n)) : e;
		return v`<section class="m3-card">
      <details class="m3-expand">
        <summary>${H("file-text", "sm")}<span>Rules from the site file (${e.length})</span>${H("arrow-drop-down", "m3-chevron")}</summary>
        <p class="m3-supporting">From <code>taxonomy.yaml</code>. To change one, add a rule of your own with the same pattern: yours comes first.</p>
        <label class="m3-field"><span>Filter</span><input .value=${this.filter} @input=${(e) => {
			this.filter = Y(e);
		}} placeholder="product, decision, /shop…"></label>
        <div class="m3-rule-table readonly" role="table" aria-label="Rules from the site file">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span></div>
          ${r.map((e) => v`<div class="m3-rule-row" role="row"><code role="cell">${e.pattern}</code><span role="cell">${e.topic}</span><span role="cell">${t.cap(e.stage)}</span></div>`)}
        </div>
      </details>
    </section>`;
	}
	addRule(e) {
		let t = e ? `^${Lo(e)}$` : "";
		this.set({ custom: [...this.draft.custom, {
			pattern: t,
			topic: "",
			stage: "consideration"
		}] }), this.updateComplete.then(() => {
			let t = this.querySelectorAll("#custom-rules .m3-rule-row:not(.head)"), n = t[t.length - 1];
			n?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			}), (n?.querySelector(e ? "input[list]" : "input"))?.focus({ preventScroll: !0 });
		});
	}
	async save() {
		let e = this.draft;
		try {
			let t = { custom_pages: e.custom.filter((e) => e.pattern.trim()) };
			JSON.stringify(e.feeling) !== JSON.stringify(this.loaded.feeling) && (t.feeling = e.feeling), this.loaded = await Mi(this.url, t, "Saving the page mapping and rebuilding the analysis…", "Page mapping saved"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			J("Could not save the page mapping", e);
		}
	}
	async resetFeeling() {
		try {
			this.loaded = await Mi(this.url, { feeling: null }, "Resetting “How it feels” and rebuilding the analysis…", "“How it feels” reset"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			J("Could not reset", e);
		}
	}
};
customElements.define("uxa-page-mapping", Ro);
// src/views/conversions.ts
var zo = class extends U {
	constructor(...e) {
		super(...e), this.tasks = [];
	}
	static {
		this.properties = {
			...U.properties,
			tasks: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), q("/api/settings/tasks").then((e) => {
			this.tasks = e.tasks;
		}).catch(() => {
			this.tasks = [];
		});
	}
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = e.trends.periods.current || {}, r = e.trends.weeks, i = n.goals || [], a = i.filter((e) => e.visitors), o = i.filter((e) => e.kind === "page").length;
		return v`
      <md-text-button class="m3-back" @click=${() => this.go("overview")}><span slot="icon">${H("arrow-back")}</span>Overview</md-text-button>
      ${W("Key conversion rate", Hr(e), void 0, Br(this, "conversions"))}
      ${K([
			{
				icon: "target",
				label: "Key conversion rate",
				value: t.pct(n.conversion_rate, 1)
			},
			{
				icon: "users",
				label: "Visitors",
				value: t.num(n.visitors)
			},
			{
				icon: "flag",
				label: "Goals reached at least once",
				value: `${a.length} of ${i.length}`
			}
		])}
      <section class="m3-card">
        ${G("info", "How it's defined")}
        <p class="m3-body-large">The share of visitors who reached <strong>at least one goal</strong> in any of their visits during the period.</p>
        <ul class="m3-rules-explained">
          <li><strong>Goals</strong> are set in Setup › Goals. A goal is either a page, such as a thank-you or order confirmation page,
            or a conversion event from your analytics, such as <code>purchase</code> in Google Analytics.</li>
          <li><strong>Mouseflow</strong> sends no conversion events. With Mouseflow data alone, only page goals count${o ? "" : v`, and <strong>no page goal is set yet</strong>, so the rate stays at 0%`}.</li>
          <li>Each visitor counts once, however many goals they reach. A visitor who reaches several goals appears in each goal below, so the goals can add up to more than the rate.</li>
          <li>The weekly chart uses the same rule per week: visitors that week who reached a goal ÷ visitors that week.</li>
        </ul>
        <div class="m3-actions"><md-outlined-button @click=${() => this.go("goals")}><span slot="icon">${H("settings")}</span>Change the goals</md-outlined-button></div>
      </section>
      ${n.visitors && !a.length ? v`<section class="m3-card m3-banner">${H("circle-alert")}<p>No visitor reached a goal in this period.
        Check that the page goals match your confirmation pages, for example by testing an address in Page mapping.</p>
        <md-text-button @click=${() => this.go("page-mapping")}>Test an address</md-text-button></section>` : x}
      <section class="m3-card">
        ${G("flag", "Goals that make up the rate")}
        ${i.length ? v`<div class="m3-cols-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Share of visitors</span></div>
        <ul class="m3-list divided">${i.map((n) => {
			let r = this.tasks.filter((e) => (e.success_goals || []).includes(n.goal) || (e.success_events || []).includes(`conversion:${n.goal}`));
			return v`<li class="m3-list-item m3-goal-row">
            <span class="m3-lead">${H(n.kind === "page" ? "file-check" : "target")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${n.goal}</div>
              <div class="m3-list-supporting">${n.kind === "page" ? v`Page goal: address matches <code>${n.pattern}</code>` : v`Conversion event <code>${n.goal}</code>`}</div>
              ${r.length ? v`<div class="m3-chips-inline">${r.map((e) => v`<a class="m3-link m3-assist plain" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${H("list-checks", "sm")}Completes “${e.label}”</a>`)}</div>` : x}
            </div>
            <span class="m3-metric" data-label="Visitors">${n.visitors == null ? `<${e.k_anonymity}` : t.num(n.visitors)}</span>
            <span class="m3-metric m3-share" data-label="Share">${n.share == null ? "–" : v`<span class="m3-mini-bar"><span style="width:${Math.min(100, n.share / Math.max(1e-4, ...i.map((e) => e.share || 0)) * 100)}%"></span></span>${t.pct(n.share, 1)}`}</span>
          </li>`;
		})}</ul>` : v`<p class="m3-supporting">No goals are set. Add page goals or events in Setup › Goals.</p>`}
        <p class="m3-note">Goals reached by fewer than ${e.k_anonymity} visitors show no exact number.</p>
      </section>
      <section class="m3-card">${G("chart-line", "Per week")}${V(t.lineChart({
			weeks: r,
			annotations: e.trends.annotations,
			title: "Conversion rate per week",
			series: [{
				name: "Conversion rate",
				values: r.map((e) => e.conversion_rate),
				color: "var(--series-1)"
			}],
			fmt: (e) => t.pct(e)
		}))}</section>`;
	}
};
customElements.define("uxa-conversions", zo);
// src/views/task-setup.ts
var Bo = (e) => Y(e).split("\n"), Vo = class extends Ni {
	constructor(...e) {
		super(...e), this.url = "/api/settings/tasks", this.scrolled = "";
	}
	toDraft(e) {
		return e.tasks.map((e) => ({
			id: e.id,
			label: e.label,
			start: [...e.start],
			success_goals: [...e.success_goals],
			success_events: [...e.success_events],
			success_pages: [...e.success_pages],
			steps: e.steps.map((e) => ({ ...e })),
			in_file: e.in_file,
			importance: e.importance ?? null,
			job: { ...e.job || {} }
		}));
	}
	set(e) {
		this.draft = e;
	}
	updated() {
		if (this.item && this.loaded && this.scrolled !== this.item) {
			this.scrolled = this.item;
			let e = this.querySelector(`#task-${CSS.escape(this.item)}`);
			e && (e.open = !0, e.scrollIntoView({
				block: "start",
				behavior: "smooth"
			}));
		}
	}
	render() {
		if (!this.loaded || !this.draft) return v`${W("Tasks")}${this.loading()}`;
		let e = this.loaded, t = this.draft;
		return v`
      ${W("Tasks", "How each task is measured: where it starts, what counts as success, and the steps in between. Jobs to be done, the personas and the task pages all use these rules.")}
      <section class="m3-card m3-banner">${H("info")}<p>A task starts on the first page of a visit that matches a start pattern. It succeeds when the
        <strong>same visit</strong> reaches one of its goals, events or success pages. Goals come from <a href="/goals" data-tab-link="goals">Setup › Goals</a>,
        so a page goal such as an order confirmation also works with Mouseflow alone.</p></section>
      <div class="m3-stack">${t.map((t, n) => this.task(t, n, e))}</div>
      <div class="m3-actions"><md-text-button @click=${() => this.add()}><span slot="icon">${H("add")}</span>Add a task</md-text-button></div>
      ${e.customised ? v`<section class="m3-card m3-banner">${H("info")}<p>Tasks were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : x}
      ${this.saveBar(() => this.save())}`;
	}
	task(e, t, n) {
		let r = B(), i = this.draft, a = n.tasks.find((t) => t.id === e.id), o = (e) => this.set(i.map((n, r) => r === t ? {
			...n,
			...e
		} : n)), s = [.../* @__PURE__ */ new Set([...n.goals, ...e.success_goals])], c = (t, n) => o({ success_goals: n ? [...e.success_goals, t] : e.success_goals.filter((e) => e !== t) }), l = (t, n) => o({ steps: e.steps.map((e, r) => r === t ? {
			...e,
			...n
		} : e) }), u = (t, n) => {
			let r = [...e.steps], [i] = r.splice(t, 1);
			r.splice(t + n, 0, i), o({ steps: r });
		}, d = a?.visitors == null ? e.id ? `Fewer than ${n.k} visitors` : "New" : `${r.num(a.visitors)} visitors, ${r.pct(a.success_rate)} succeed`;
		return v`<section class="m3-card m3-task-card">
      <details class="m3-expand" id=${`task-${e.id || `new-${t}`}`} ?open=${!e.id}>
        <summary>${H("list-checks", "sm")}<span>${e.label || "New task"}</span><span class="m3-hint">${d}</span>${H("arrow-drop-down", "m3-chevron")}</summary>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input .value=${e.label} placeholder="Order through procurement" @input=${(e) => o({ label: Y(e) })}></label>
          <label class="m3-field"><span>Start pages, one pattern per line</span>
            <textarea rows="2" spellcheck="false" .value=${e.start.join("\n")} placeholder="^/support/ordering/purchase-order-upload" @input=${(e) => o({ start: Bo(e) })}></textarea>
            <small>The task starts on the first page of a visit that matches one of these.</small></label>

          <fieldset class="m3-fieldset"><legend>Succeeds when the same visit reaches</legend>
            ${s.length ? v`<ul class="m3-list dense m3-check-list">${s.map((t) => v`<li class="m3-list-item"><label class="m3-check-row">
              <md-checkbox touch-target="wrapper" ?checked=${e.success_goals.includes(t)} @change=${(e) => c(t, e.target.checked)}></md-checkbox>
              <span>The goal “${t}”</span></label>${n.goals.includes(t) ? x : v`<span class="m3-trailing">Not in Setup › Goals</span>`}</li>`)}</ul>` : v`<p class="m3-supporting">No goals yet. Add page goals in <a href="/goals" data-tab-link="goals">Setup › Goals</a>.</p>`}
            <label class="m3-field"><span>Or a page, one pattern per line</span>
              <textarea rows="1" spellcheck="false" .value=${e.success_pages.join("\n")} placeholder="purchase-order-confirmation" @input=${(e) => o({ success_pages: Bo(e) })}></textarea></label>
            <label class="m3-field"><span>Or an event, one per line</span>
              <textarea rows="1" spellcheck="false" .value=${e.success_events.join("\n")} placeholder="conversion:po_upload" @input=${(e) => o({ success_events: Bo(e) })}></textarea>
              <small><code>conversion:po_upload</code> is the analytics conversion po_upload; <code>download</code> is any download.</small></label>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>Steps in between (optional, in order)</legend>
            ${e.steps.length ? v`<div class="m3-rule-table steps" role="table" aria-label="Steps">
              <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Address pattern</span><span></span></div>
              ${e.steps.map((t, n) => v`<div class="m3-rule-row" role="row">
                <label class="m3-field bare" role="cell"><span class="sr-only">Step name</span><input .value=${t.label} placeholder="Upload form" @input=${(e) => l(n, { label: Y(e) })}></label>
                <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${t.pattern} spellcheck="false" placeholder="^/support/ordering/purchase-order-upload" @input=${(e) => l(n, { pattern: Y(e) })}></label>
                <span role="cell" class="m3-row-actions">
                  <md-icon-button aria-label="Move up" ?disabled=${n === 0} @click=${() => u(n, -1)}>${H("chevron-up")}</md-icon-button>
                  <md-icon-button aria-label="Move down" ?disabled=${n === e.steps.length - 1} @click=${() => u(n, 1)}>${H("chevron-down")}</md-icon-button>
                  <md-icon-button aria-label=${`Remove step ${t.label || n + 1}`} @click=${() => o({ steps: e.steps.filter((e, t) => t !== n) })}>${H("close")}</md-icon-button></span>
              </div>`)}</div>` : v`<p class="m3-supporting">No steps. The task page then shows only start and success, plus the routes people actually take.</p>`}
            <div class="m3-actions"><md-text-button @click=${() => o({ steps: [...e.steps, {
			label: "",
			pattern: ""
		}] })}><span slot="icon">${H("add")}</span>Add a step</md-text-button></div>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>The job behind it</legend>
            <label class="m3-field"><span>How much it matters to the people who do it, 1 to 10</span>
              <input type="number" min="1" max="10" step="1" inputmode="numeric" .value=${e.importance == null ? "" : String(e.importance)} placeholder="Not rated (counts as 5)"
                @input=${(e) => o({ importance: Y(e) === "" ? null : Number(Y(e)) })}>
              <small>Your team's rating, an assumption until people confirm it. It sets the job's importance in the opportunity landscape; how many people try it does not.</small></label>
            <div class="m3-job-fields">
              <label class="m3-field"><span>When …</span><input .value=${e.job.situation || ""} placeholder="a lab has asked me to buy products"
                @input=${(t) => o({ job: {
			...e.job,
			situation: Y(t)
		} })}></label>
              <label class="m3-field"><span>I want to …</span><input .value=${e.job.motivation || ""} placeholder="place orders through our purchasing system"
                @input=${(t) => o({ job: {
			...e.job,
			motivation: Y(t)
		} })}></label>
              <label class="m3-field"><span>so I can …</span><input .value=${e.job.outcome || ""} placeholder="stay compliant with our procurement rules"
                @input=${(t) => o({ job: {
			...e.job,
			outcome: Y(t)
		} })}></label>
            </div>
          </fieldset>

          <div class="m3-actions">
            ${e.id && a ? v`<md-text-button @click=${() => this.go("jobs", "all", null, e.id)}>Open the task page</md-text-button>` : x}
            ${e.in_file ? x : v`<md-text-button @click=${() => this.set(i.filter((e, n) => n !== t))}>Remove this task</md-text-button>`}
          </div>
          <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text matches anywhere; <code>^</code> matches the start.</p>
        </div>
      </details>
    </section>`;
	}
	add() {
		this.set([...this.draft, {
			id: "",
			label: "",
			start: [],
			success_goals: [],
			success_events: [],
			success_pages: [],
			steps: [],
			in_file: !1,
			importance: null,
			job: {}
		}]), this.updateComplete.then(() => {
			let e = this.querySelectorAll(".m3-task-card"), t = e[e.length - 1];
			t?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			}), (t?.querySelector("input"))?.focus({ preventScroll: !0 });
		});
	}
	async save() {
		let e = (e) => e.map((e) => e.trim()).filter(Boolean), t = this.draft.map((t) => ({
			id: t.id,
			label: t.label.trim(),
			start: e(t.start),
			success_goals: t.success_goals,
			success_events: e(t.success_events),
			success_pages: e(t.success_pages),
			steps: t.steps.filter((e) => e.pattern.trim()),
			importance: t.importance,
			job: t.job
		}));
		try {
			this.loaded = await Mi(this.url, { tasks: t }, "Saving the tasks and rebuilding the analysis…", "Tasks saved"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			J("Could not save the tasks", e);
		}
	}
	async reset() {
		if (await window.uxaUI?.confirm({
			icon: "list-checks",
			title: "Go back to the tasks from the site file?",
			text: "Your changes to the tasks are removed, and tasks you added are deleted.",
			confirm: "Reset"
		})) try {
			this.loaded = await Mi(this.url, { tasks: null }, "Resetting the tasks and rebuilding the analysis…", "Tasks reset"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			J("Could not reset the tasks", e);
		}
	}
};
customElements.define("uxa-task-setup", Vo);
// src/views/marketing.ts
var Ho = {
	campaign: "Campaign",
	release: "Release",
	other: "Other",
	season: "Season"
}, Uo = 10, Wo = class extends U {
	constructor(...e) {
		super(...e), this.events = null, this.more = {};
	}
	static {
		this.properties = {
			...U.properties,
			events: { state: !0 },
			more: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.loadEvents();
	}
	async loadEvents() {
		try {
			this.events = (await q("/api/events")).events;
		} catch {
			this.events = [];
		}
	}
	row(e, t, n, r, i) {
		let a = B();
		return v`<li class="m3-list-item m3-mkt-row">
      <span class="m3-lead">${H(t)}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${n}</div>
        ${r ? v`<div class="m3-list-supporting">${r}</div>` : x}
        ${e.personas.length ? v`<div class="m3-chips-inline">${e.personas.map((e) => {
			let t = this.data.personas.find((t) => t.id === e.id);
			return v`<button class="m3-assist m3-link interactive" data-scope=${e.id} style=${t ? `--gc:${a.gc(t.group)}` : ""}
            aria-label=${`${e.alias}: ${a.pct(e.share)} of these visitors. Focus on ${e.alias}`}>${H("user", "sm")}${e.alias} ${a.pct(e.share)}</button>`;
		})}</div>` : x}
      </div>
      <span class="m3-metric" data-label="Visitors"><strong>${a.num(e.visitors)}</strong><span class="m3-hint">${a.pct(e.share)}</span></span>
      <span class="m3-metric m3-share" data-label="Key conversion rate">
        <span class="m3-mini-bar"><span style="width:${Math.min(100, 100 * e.conversion_rate / Math.max(1e-4, i))}%"></span></span>${a.pct(e.conversion_rate, 1)}
        ${e.conversion_rate_in_visit == null ? x : v`<span class="m3-hint">${a.pct(e.conversion_rate_in_visit, 1)} in that visit</span>`}</span>
      <span class="m3-metric" data-label="Single page">${a.pct(e.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${e.pages_per_visit}</span>
    </li>`;
	}
	table(e, t, n, r, i, a, o, s, c) {
		let l = this.more[e] ? r : r.slice(0, Uo), u = Math.max(0, ...r.map((e) => e.conversion_rate));
		return v`<section class="m3-card">${G(n, t)}
      ${r.length ? v`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${t}</span><span>Visitors</span><span>Key conversion rate</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${l.map((e) => this.row(e, o(e), i(e), a(e), u))}</ul>
        ${r.length > Uo ? v`<md-text-button @click=${() => {
			this.more = {
				...this.more,
				[e]: !this.more[e]
			};
		}}>
          <span slot="icon">${H(this.more[e] ? "chevron-up" : "chevron-down")}</span>${this.more[e] ? "Show less" : `Show all ${r.length}`}</md-text-button>` : x}` : v`<p class="m3-supporting">${s}</p>`}
      ${c ? v`<p class="m3-note">${c}</p>` : x}
    </section>`;
	}
	eventsCard() {
		let e = B(), t = this.events;
		return v`<section class="m3-card" id="events">${G("event-note", "Campaigns and releases", v`<md-text-button class="m3-head-action" @click=${() => this.go("releases")}>${z()?.can("editor") ? "Log one or see its effect" : "See their effect"}</md-text-button>`)}
      <p class="m3-supporting">Logged events are marked on every trend chart. Releases and campaigns compares the days before and after each one.</p>
      ${t === null ? v`<p class="m3-supporting">Loading…</p>` : t.length ? v`<ul class="m3-list divided">${t.map((t) => v`<li class="m3-list-item">
          <span class="m3-lead">${H(e.KIND_ICON[t.kind] || "flag")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${t.label}</div>
            <div class="m3-list-supporting">${Ho[t.kind] || t.kind}, ${e.fmtDate(t.start)}${t.end ? ` to ${e.fmtDate(t.end)}` : " onward"}${t.editable ? "" : ", from the data source"}</div></div>
        </li>`)}</ul>` : v`<p class="m3-supporting">No events logged yet.</p>`}
    </section>`;
	}
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = e.marketing || {
			channels: [],
			campaigns: [],
			landing_pages: [],
			sources: []
		}, r = (e) => t.cap(String(e).replace(/_/g, " ")).replace(/^Ai /, "AI ");
		return v`
      ${W("Marketing", `${Hr(e, !1)}. Which channels, campaigns and landing pages bring which people, and whether those visits reach a goal.`, Ur(this, "marketing"), Br(this, "marketing"))}
      ${K([
			{
				icon: "users",
				label: "Visitors",
				value: t.num(n.visitors)
			},
			{
				icon: "repeat",
				label: "Visits",
				value: t.num(n.visits)
			},
			{
				icon: "target",
				label: "Key conversion rate",
				value: t.pct(n.conversion_rate, 1),
				open: () => this.go("conversions"),
				hint: "See which goals it counts"
			},
			{
				icon: "megaphone",
				label: "Visits with a campaign tag",
				value: t.pct(n.campaign_coverage)
			}
		])}
      <section class="m3-card m3-banner">${H("info")}<p><strong>How it's counted.</strong> A visitor counts for every channel, referring site, campaign and
        landing page one of their visits arrived with, so the visitor shares add up to more than 100%.
        <strong>Key conversion rate</strong> means the same as above: the share of these visitors who reached a key conversion in this period, in any visit.
        Below it, the share who converted in a visit that arrived this way. <strong>Single page</strong> is the share of visits that saw one page only.
        Personas show who makes up at least ${e.k_anonymity} of the visitors.</p></section>
      ${this.table("channels", "Channels", "share-2", n.channels, (e) => r(e.key), (e) => e.top_goal ? `Most reached goal: ${e.top_goal}` : "", (e) => t.CHANNEL_ICON[e.key] || "link", "No channel reaches enough visitors in this period.")}
      ${this.table("campaigns", "Campaigns", "megaphone", n.campaigns, (e) => v`<span title=${`utm_campaign=${e.key}`}>${e.name || e.key}</span>`, (e) => v`${t.fmtDate(e.first_day)} to ${t.fmtDate(e.last_day)}, mostly ${r(e.channel)}${e.landing_page ? v`, lands on “${e.landing_name || e.landing_page}”` : x}`, () => "megaphone", "No visits with a campaign tag (utm_campaign) reach enough visitors in this period.", "From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.")}
      ${this.table("landing", "Landing pages", "web", n.landing_pages, (e) => v`<span title=${e.key}>${e.name || e.key}</span>`, (e) => [
			e.key,
			e.topic ? t.cap(e.topic) : "",
			e.stage ? `${t.cap(e.stage)} stage` : "",
			`mostly ${r(e.channel)}`
		].filter(Boolean).join(", "), () => "web", "No landing page reaches enough visitors in this period.", "The first page of each visit.")}
      ${this.table("sources", "Referring sites", "link", n.sources, (e) => e.key, (e) => e.top_goal ? `Most reached goal: ${e.top_goal}` : "", () => "link", "No referring site reaches enough visitors in this period.")}
      ${this.eventsCard()}`;
	}
};
customElements.define("uxa-marketing", Wo);
// src/views/users.ts
var Go = {
	viewer: "Viewer",
	editor: "Editor",
	admin: "Admin"
};
function Ko(e, t, n, r) {
	if (n === "admin") return v`<p class="m3-note m3-site-access">Admins always have every site.</p>`;
	let i = t !== null, a = n === "editor" ? ["viewer", "editor"] : ["viewer"], o = (e, i) => {
		let a = { ...t || {} };
		i ? a[e] = n : delete a[e], r(a);
	};
	return v`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!i} @change=${() => r(null)}> Every site, as ${Go[n].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${i} @change=${() => r(t || {})}> Only these sites</label>
    ${i ? v`<ul class="m3-site-picks">${e.map((e) => v`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!t[e.id]} @change=${(t) => o(e.id, t.target.checked)}> ${e.name}</label>
      ${t[e.id] && a.length > 1 ? v`<label class="m3-field bare"><span class="sr-only">Role on ${e.name}</span>
        <select @change=${(n) => r({
		...t,
		[e.id]: Y(n)
	})}>${a.map((n) => v`<option value=${n} ?selected=${t[e.id] === n}>${Go[n]}</option>`)}</select></label>` : x}
    </li>`)}</ul>` : x}
  </fieldset>`;
}
function qo(e, t) {
	if (e.length < 2) return "";
	if (t.role === "admin" || !t.sites) return "every site";
	let n = (t) => e.find((e) => e.id === t)?.name || t;
	return Object.entries(t.sites).map(([e, t]) => `${n(e)} (${Go[t].toLowerCase()})`).join(", ");
}
async function Jo(e, t, n) {
	let r = await fetch(t, {
		method: e,
		headers: { "Content-Type": "application/json" },
		body: n ? JSON.stringify(n) : void 0
	}), i = await r.json().catch(() => ({}));
	if (!r.ok) throw Error(i.detail || `Something went wrong on the server (${r.status}). Try again`);
	return i;
}
var Yo = class extends U {
	constructor(...e) {
		super(...e), this.list = null, this.error = "", this.adding = null, this.reset = null, this.access = null;
	}
	static {
		this.properties = {
			...U.properties,
			list: { state: !0 },
			error: { state: !0 },
			adding: { state: !0 },
			reset: { state: !0 },
			access: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.load();
	}
	async load() {
		try {
			this.list = await q("/api/users"), this.error = "";
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	async act(e, t, n) {
		try {
			return await e(), await this.load(), window.uxaUI?.snackbar(t), !0;
		} catch (e) {
			return J(n, e), !1;
		}
	}
	addForm() {
		let e = this.adding, t = (e) => {
			this.adding = {
				...this.adding,
				...e
			};
		};
		return v`<form class="m3-user-form" @submit=${(t) => {
			t.preventDefault(), this.act(() => Jo("POST", "/api/users", e), `${e.email} can sign in now`, "Could not add the account").then((e) => {
				e && (this.adding = null);
			});
		}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${e.email} @input=${(e) => t({ email: Y(e) })}></label>
      <label class="m3-field"><span>Name</span><input .value=${e.name} autocomplete="off" @input=${(e) => t({ name: Y(e) })}></label>
      <label class="m3-field"><span>Role</span><select .value=${e.role} @change=${(e) => t({ role: Y(e) })}>
        ${Object.entries(Go).map(([t, n]) => v`<option value=${t} ?selected=${e.role === t}>${n}</option>`)}</select></label>
      <label class="m3-field"><span>First password, at least 10 characters</span><input type="text" required minlength="10" autocomplete="off" spellcheck="false"
        .value=${e.password} @input=${(e) => t({ password: Y(e) })}></label>
      ${(this.list?.sites || []).length > 1 ? Ko(this.list.sites, e.sites ?? null, e.role, (e) => t({ sites: e })) : x}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${() => {
			this.adding = null;
		}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`;
	}
	user(e, t, n) {
		let r = B(), i = t?.id === e.id, a = (t, n) => this.act(() => Jo("PATCH", `/api/users/${e.id}`, t), n, "Could not change the account");
		return v`<li class="m3-list-item m3-user-row ${e.active ? "" : "off"}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(e.name || e.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${e.name}${i ? " (you)" : ""}${e.active ? "" : ", turned off"}</div>
        <div class="m3-list-supporting">${e.email}${e.email === n ? ", set on the server" : ""} · ${e.last_login ? `last signed in ${r.fmtDateTime(e.last_login)}` : "never signed in"}${qo(this.list.sites || [], e) ? v`<br>Sites: ${qo(this.list.sites, e)}` : x}</div>
        ${this.access?.id === e.id ? v`<form class="m3-access-form" @submit=${(t) => {
			t.preventDefault();
			let n = this.access.sites;
			a(n === null ? { all_sites: !0 } : { sites: n }, `Sites changed for ${e.email}`).then((e) => {
				e && (this.access = null);
			});
		}}>
          ${Ko(this.list.sites, this.access.sites, e.role, (t) => {
			this.access = {
				id: e.id,
				sites: t
			};
		})}
          <div class="m3-actions"><md-text-button type="button" @click=${() => {
			this.access = null;
		}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>` : x}
        ${this.reset === e.id ? v`<form class="m3-inline-form" @submit=${(t) => {
			t.preventDefault();
			let n = t.target.querySelector("input").value;
			a({ password: n }, `New password set for ${e.email}`).then((e) => {
				e && (this.reset = null);
			});
		}}>
          <label class="m3-field grow"><span>New password, at least 10 characters</span><input type="text" required minlength="10" autocomplete="off" spellcheck="false"></label>
          <md-text-button type="button" @click=${() => {
			this.reset = null;
		}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>` : x}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${e.email}</span>
        <select ?disabled=${i} @change=${(t) => a({ role: Y(t) }, `${e.email} is now ${Go[Y(t)].toLowerCase()}`)}>
          ${Object.entries(Go).map(([t, n]) => v`<option value=${t} ?selected=${e.role === t}>${n}</option>`)}</select></label>
      <span class="m3-row-actions">
        ${(this.list.sites || []).length > 1 && e.role !== "admin" ? v`<md-icon-button aria-label=${`Choose the sites ${e.email} can open`} title="Choose sites"
          @click=${() => {
			this.access = {
				id: e.id,
				sites: e.sites ?? null
			};
		}}>${H("web")}</md-icon-button>` : x}
        <md-icon-button aria-label=${`Set a new password for ${e.email}`} title="Set a new password" @click=${() => {
			this.reset = e.id;
		}}>${H("key")}</md-icon-button>
        ${i ? x : v`<md-icon-button aria-label=${e.active ? `Turn off ${e.email}` : `Turn on ${e.email}`} title=${e.active ? "Turn off" : "Turn on"}
          @click=${() => a({ active: !e.active }, e.active ? `${e.email} can't sign in any more` : `${e.email} can sign in again`)}>${H(e.active ? "ban" : "check")}</md-icon-button>
        <md-icon-button aria-label=${`Remove ${e.email}`} title="Remove" @click=${async () => {
			await window.uxaUI?.confirm({
				icon: "delete",
				title: `Remove ${e.email}?`,
				text: "The account is deleted and signed out everywhere. What it changed stays.",
				confirm: "Remove"
			}) && this.act(() => Jo("DELETE", `/api/users/${e.id}`), `${e.email} removed`, "Could not remove the account");
		}}>${H("delete")}</md-icon-button>`}
      </span>
    </li>`;
	}
	keepCard(e) {
		let t = e.env_up_to_date;
		return v`<section class="m3-card m3-banner">${H(t ? "info" : "circle-alert")}
      <p>${t ? v`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.` : v`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${() => this.copyEnv()}><span slot="icon">${H("key")}</span>Copy accounts</md-filled-tonal-button>
    </section>`;
	}
	async copyEnv() {
		try {
			let { value: e } = await q("/api/users/env");
			await navigator.clipboard.writeText(e), window.uxaUI?.snackbar("Copied. Paste it as the value of UXA_USERS in Railway.");
		} catch (e) {
			J("Could not copy the accounts", e);
		}
	}
	render() {
		let e = W("Users", "Who can sign in, and what each role may do.");
		if (this.error) return v`${e}<section class="m3-card m3-banner error">${H("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
		let t = this.list, n = z()?.me();
		return t ? n?.enabled ? v`${e}
      ${t.persistent ? x : this.keepCard(t)}
      <section class="m3-card">${G("user-cog", "Accounts", this.adding ? x : v`<md-filled-tonal-button class="m3-head-action"
          @click=${() => {
			this.adding = {
				email: "",
				name: "",
				role: "viewer",
				password: "",
				sites: null
			};
		}}><span slot="icon">${H("user-plus")}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding ? this.addForm() : x}
        <ul class="m3-list divided">${t.users.map((e) => this.user(e, n.user, t.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${G("shield-check", "Roles")}
        <ul class="m3-list dense">${Object.entries(t.roles).map(([e, t]) => v`<li class="m3-list-item">
          <span class="m3-lead">${H(e === "admin" ? "user-cog" : e === "editor" ? "pencil" : "scan-eye")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${Go[e]}</div><div class="m3-list-supporting">${t}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>` : v`${e}<section class="m3-card m3-banner">${H("info")}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>` : v`${e}<p class="m3-supporting">Loading…</p>`;
	}
};
customElements.define("uxa-users", Yo);
// src/views/pages.ts
var Xo = [
	{
		key: "device",
		label: "Device",
		icon: "monitor-smartphone"
	},
	{
		key: "country",
		label: "Country",
		icon: "globe"
	},
	{
		key: "region",
		label: "Site version",
		icon: "map"
	},
	{
		key: "channel",
		label: "Channel",
		icon: "share-2"
	},
	{
		key: "visitor",
		label: "Visit",
		icon: "user-check",
		name: (e) => e === "new" ? "First visits" : "Return visits"
	}
], Zo = 50, Qo = {}, $o = class extends U {
	constructor(...e) {
		super(...e), this.pages = null, this.segment = { ...Qo }, this.sort = "visitors", this.desc = !0, this.query = "", this.all = !1, this.error = "", this.loadedFor = "";
	}
	static {
		this.properties = {
			...U.properties,
			pages: { state: !0 },
			segment: { state: !0 },
			sort: { state: !0 },
			desc: { state: !0 },
			query: { state: !0 },
			all: { state: !0 },
			error: { state: !0 }
		};
	}
	key() {
		return [
			z()?.periodQuery() || "",
			this.scope,
			JSON.stringify(this.segment)
		].join("|");
	}
	updated() {
		this.data && this.key() !== this.loadedFor && this.load();
	}
	async load() {
		let e = this.loadedFor = this.key(), t = new URLSearchParams(z()?.periodQuery() || "");
		this.scope && this.scope !== "all" && t.set("persona", this.scope), Object.entries(this.segment).forEach(([e, n]) => {
			n && n !== "all" && t.set(e, n);
		});
		try {
			let n = await q(`/api/pages?${t}`);
			e === this.loadedFor && (this.pages = n, this.error = "");
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	setSegment(e, t) {
		let n = {
			...this.segment,
			[e]: t
		};
		t === "all" && delete n[e], this.segment = Qo = n, this.all = !1;
	}
	sortBy(e) {
		this.sort === e ? this.desc = !this.desc : (this.sort = e, this.desc = e !== "path");
	}
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = this.pages, r = (n?.pages || []).some((e) => e.click_friction_rate != null), i = [
			{
				key: "visitors",
				label: "Visitors",
				num: !0,
				fmt: (e) => t.num(e.visitors)
			},
			{
				key: "entries",
				label: "Entries",
				num: !0,
				fmt: (e) => t.num(e.entries)
			},
			{
				key: "exit_rate",
				label: "Exit rate",
				num: !0,
				fmt: (e) => e.exit_rate == null ? "–" : t.pct(e.exit_rate)
			},
			{
				key: "seconds",
				label: "Time on page",
				num: !0,
				fmt: (e) => e.seconds == null ? "–" : e.seconds >= 90 ? `${Math.round(e.seconds / 60)} min` : `${e.seconds} s`
			},
			{
				key: "struggle_rate",
				label: "Struggled",
				num: !0,
				fmt: (e) => t.pct(e.struggle_rate)
			},
			...r ? [{
				key: "click_friction_rate",
				label: "Click friction",
				num: !0,
				fmt: (e) => e.click_friction_rate == null ? "–" : t.pct(e.click_friction_rate)
			}] : [],
			{
				key: "converted_rate",
				label: "Reached a goal",
				num: !0,
				fmt: (e) => t.pct(e.converted_rate)
			}
		], a = this.query.trim().toLowerCase(), o = (n?.pages || []).filter((e) => !a || e.path.toLowerCase().includes(a) || (e.name || "").toLowerCase().includes(a) || (e.topic || "").toLowerCase().includes(a)), s = this.desc ? -1 : 1;
		o.sort((e, t) => {
			let n = e[this.sort], r = t[this.sort];
			return n == null ? 1 : r == null ? -1 : (typeof n == "string" ? n.localeCompare(r) : n - r) * s;
		});
		let c = this.all ? o : o.slice(0, Zo), l = n?.options || {}, u = Xo.map((e) => (l[e.key] || []).length > 1 || this.segment[e.key] ? v`<uxa-select-chip label=${e.label} icon=${e.icon}
        .value=${this.segment[e.key] || "all"}
        .options=${(l[e.key] || []).map((n) => ({
			value: n.value,
			label: e.name ? e.name(n.value) : e.key === "channel" ? t.cap(n.value.replace(/_/g, " ")) : e.key === "device" ? t.cap(n.value) : n.value,
			count: n.visitors
		}))}
        @change=${(t) => this.setSegment(e.key, t.detail)}></uxa-select-chip>` : x), d = Object.entries(this.segment).map(([e, t]) => {
			let n = Xo.find((t) => t.key === e);
			return n?.name ? n.name(t) : t;
		}).join(", ");
		return v`
      ${W("Pages", `${e.period.label}${d ? `, ${d}` : ""}. How each page does: who arrives, how long they stay, whether they struggle and whether they reach a goal afterwards.`, void 0, Br(this, "pages", u))}
      ${this.error ? v`<section class="m3-card m3-banner error">${H("circle-alert")}<p>${this.error}</p>
        <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>` : x}
      ${n ? v`
      ${K([
			{
				icon: "users",
				label: "Visitors",
				value: n.visitors == null ? "–" : t.num(n.visitors)
			},
			{
				icon: "repeat",
				label: "Visits",
				value: n.visits == null ? "–" : t.num(n.visits)
			},
			{
				icon: "web",
				label: "Pages with enough visitors",
				value: t.num(n.total_pages)
			}
		])}
      <section class="m3-card">${G("web", "All pages", v`<label class="m3-field bare m3-page-search"><span class="sr-only">Find a page</span>
          <input type="search" placeholder="Find a page or topic" .value=${this.query} @input=${(e) => {
			this.query = Y(e);
		}}></label>`)}
        ${n.visitors == null ? v`<p class="m3-supporting">Fewer than ${n.k_anonymity} visitors match this segment, so nothing is shown. Choose a wider segment.</p>` : o.length ? v`<div class="m3-table-wrap"><table class="m3-table m3-pages-table">
            <thead><tr><th scope="col" aria-sort=${this.sortState("path")}>${this.head("path", "Page")}</th>${i.map((e) => v`<th scope="col" class="num" aria-sort=${this.sortState(e.key)}>${this.head(e.key, e.label)}</th>`)}</tr></thead>
            <tbody>${c.map((e) => v`<tr>
              <th scope="row"><span class="m3-page-name">${e.name || e.path}</span><span class="m3-hint m3-page-path">${e.path}</span>${e.topic || e.stage ? v`<span class="m3-hint">${[e.topic ? t.cap(e.topic) : "", e.stage ? `${t.cap(e.stage)} stage` : ""].filter(Boolean).join(", ")}</span>` : x}</th>
              ${i.map((t) => v`<td class="num">${t.fmt(e)}${t.key === "struggle_rate" && e.top_signal_label ? v`<span class="m3-hint">${e.top_signal_label}</span>` : t.key === "click_friction_rate" && e.click_signal_label ? v`<span class="m3-hint">${e.click_signal_label}</span>` : x}</td>`)}
            </tr>`)}</tbody></table></div>
            ${o.length > Zo ? v`<md-text-button @click=${() => {
			this.all = !this.all;
		}}><span slot="icon">${H(this.all ? "chevron-up" : "chevron-down")}</span>
              ${this.all ? "Show fewer" : `Show all ${o.length}`}</md-text-button>` : x}` : v`<p class="m3-supporting">No page matches “${this.query}”.</p>`}
        <p class="m3-note">Struggled: visitors with a frustration signal on the page (the most common one is named).${r ? " Click friction: measured on Mouseflow recordings of that page (unlinked overlay; GA4 visitor counts and conversion rates stay untouched)." : ""} Reached a goal: visitors who reached a goal later in the same visit.
          Time on page is the median until the next page. Pages with fewer than ${n.k_anonymity} visitors are left out.</p>
      </section>` : v`<p class="m3-supporting">Loading…</p>`}`;
	}
	sortState(e) {
		return this.sort === e ? this.desc ? "descending" : "ascending" : "none";
	}
	head(e, t) {
		let n = this.sort === e;
		return v`<button class="m3-sort ${n ? "on" : ""}" @click=${() => this.sortBy(e)} aria-label=${`Sort by ${t.toLowerCase()}`}>
      ${t}${n ? H(this.desc ? "arrow-drop-down" : "arrow-drop-up", "sm") : x}</button>`;
	}
};
customElements.define("uxa-pages", $o);
// node_modules/@material/web/switch/internal/switch.js
var es = zt(Ta(Qt(Yt(S)))), ts = class extends es {
	constructor() {
		super(), this.selected = !1, this.icons = !1, this.showOnlySelectedIcon = !1, this.required = !1, this.value = "on", this.addEventListener("click", (e) => {
			or(e) && this.input && (this.focus(), ar(this.input));
		}), qt(this, "keydown"), this.addEventListener("keydown", (e) => {
			Gt(e, () => {
				e.defaultPrevented || e.key !== "Enter" || this.disabled || !this.input || this.input.click();
			});
		});
	}
	render() {
		return v`
      <div class="switch ${A(this.getRenderClasses())}">
        <input
          id="switch"
          class="touch"
          type="checkbox"
          role="switch"
          aria-label=${this.ariaLabel || x}
          ?checked=${this.selected}
          ?disabled=${this.disabled}
          ?required=${this.required}
          @input=${this.handleInput}
          @change=${this.handleChange} />

        <md-focus-ring part="focus-ring" for="switch"></md-focus-ring>
        <span class="track"> ${this.renderHandle()} </span>
      </div>
    `;
	}
	getRenderClasses() {
		return {
			selected: this.selected,
			unselected: !this.selected,
			disabled: this.disabled
		};
	}
	renderHandle() {
		let e = { "with-icon": this.showOnlySelectedIcon ? this.selected : this.icons };
		return v`
      ${this.renderTouchTarget()}
      <span class="handle-container">
        <md-ripple for="switch" ?disabled="${this.disabled}"></md-ripple>
        <span class="handle ${A(e)}">
          ${this.shouldShowIcons() ? this.renderIcons() : v``}
        </span>
      </span>
    `;
	}
	renderIcons() {
		return v`
      <div class="icons">
        ${this.renderOnIcon()}
        ${this.showOnlySelectedIcon ? v`` : this.renderOffIcon()}
      </div>
    `;
	}
	renderOnIcon() {
		return v`
      <slot class="icon icon--on" name="on-icon">
        <svg viewBox="0 0 24 24">
          <path
            d="M9.55 18.2 3.65 12.3 5.275 10.675 9.55 14.95 18.725 5.775 20.35 7.4Z" />
        </svg>
      </slot>
    `;
	}
	renderOffIcon() {
		return v`
      <slot class="icon icon--off" name="off-icon">
        <svg viewBox="0 0 24 24">
          <path
            d="M6.4 19.2 4.8 17.6 10.4 12 4.8 6.4 6.4 4.8 12 10.4 17.6 4.8 19.2 6.4 13.6 12 19.2 17.6 17.6 19.2 12 13.6Z" />
        </svg>
      </slot>
    `;
	}
	renderTouchTarget() {
		return v`<span class="touch"></span>`;
	}
	shouldShowIcons() {
		return this.icons || this.showOnlySelectedIcon;
	}
	handleInput(e) {
		let t = e.target;
		this.selected = t.checked;
	}
	handleChange(e) {
		Zn(this, e);
	}
	[Xt]() {
		return this.selected ? this.value : null;
	}
	[Zt]() {
		return String(this.selected);
	}
	formResetCallback() {
		this.selected = this.hasAttribute("selected");
	}
	formStateRestoreCallback(e) {
		this.selected = e === "true";
	}
	[ba]() {
		return new jo(() => ({
			checked: this.selected,
			required: this.required
		}));
	}
	[xa]() {
		return this.input;
	}
};
ts.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, w([E({ type: Boolean })], ts.prototype, "selected", void 0), w([E({ type: Boolean })], ts.prototype, "icons", void 0), w([E({
	type: Boolean,
	attribute: "show-only-selected-icon"
})], ts.prototype, "showOnlySelectedIcon", void 0), w([E({ type: Boolean })], ts.prototype, "required", void 0), w([E()], ts.prototype, "value", void 0), w([O("input")], ts.prototype, "input", void 0);
// node_modules/@material/web/switch/internal/switch-styles.cssresult.js
var ns = d`@layer styles, hcm;@layer styles{:host{display:inline-flex;outline:none;vertical-align:top;-webkit-tap-highlight-color:rgba(0,0,0,0);cursor:pointer}:host([disabled]){cursor:default}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--md-switch-track-height, 32px))/2) 0px}md-focus-ring{--md-focus-ring-shape-start-start: var(--md-switch-track-shape-start-start, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));--md-focus-ring-shape-start-end: var(--md-switch-track-shape-start-end, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));--md-focus-ring-shape-end-end: var(--md-switch-track-shape-end-end, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));--md-focus-ring-shape-end-start: var(--md-switch-track-shape-end-start, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)))}.switch{align-items:center;display:inline-flex;flex-shrink:0;position:relative;width:var(--md-switch-track-width, 52px);height:var(--md-switch-track-height, 32px);border-start-start-radius:var(--md-switch-track-shape-start-start, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));border-start-end-radius:var(--md-switch-track-shape-start-end, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));border-end-end-radius:var(--md-switch-track-shape-end-end, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));border-end-start-radius:var(--md-switch-track-shape-end-start, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)))}input{appearance:none;background:none;height:max(100%,var(--md-switch-touch-target-size, 48px));outline:none;margin:0;position:absolute;width:max(100%,var(--md-switch-touch-target-size, 48px));z-index:1;cursor:inherit;top:50%;left:50%;transform:translate(-50%, -50%)}:host([touch-target=none]) input{display:none}}@layer styles{.track{position:absolute;width:100%;height:100%;box-sizing:border-box;border-radius:inherit;display:flex;justify-content:center;align-items:center}.track::before{content:"";display:flex;position:absolute;height:100%;width:100%;border-radius:inherit;box-sizing:border-box;transition-property:opacity,background-color;transition-timing-function:linear;transition-duration:67ms}.disabled .track{background-color:rgba(0,0,0,0);border-color:rgba(0,0,0,0)}.disabled .track::before,.disabled .track::after{transition:none;opacity:var(--md-switch-disabled-track-opacity, 0.12)}.disabled .track::before{background-clip:content-box}.selected .track::before{background-color:var(--md-switch-selected-track-color, var(--md-sys-color-primary, #6750a4))}.selected:hover .track::before{background-color:var(--md-switch-selected-hover-track-color, var(--md-sys-color-primary, #6750a4))}.selected:focus-within .track::before{background-color:var(--md-switch-selected-focus-track-color, var(--md-sys-color-primary, #6750a4))}.selected:active .track::before{background-color:var(--md-switch-selected-pressed-track-color, var(--md-sys-color-primary, #6750a4))}.selected.disabled .track{background-clip:border-box}.selected.disabled .track::before{background-color:var(--md-switch-disabled-selected-track-color, var(--md-sys-color-on-surface, #1d1b20))}.unselected .track::before{background-color:var(--md-switch-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-track-outline-color, var(--md-sys-color-outline, #79747e));border-style:solid;border-width:var(--md-switch-track-outline-width, 2px)}.unselected:hover .track::before{background-color:var(--md-switch-hover-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-hover-track-outline-color, var(--md-sys-color-outline, #79747e))}.unselected:focus-visible .track::before{background-color:var(--md-switch-focus-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-focus-track-outline-color, var(--md-sys-color-outline, #79747e))}.unselected:active .track::before{background-color:var(--md-switch-pressed-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-pressed-track-outline-color, var(--md-sys-color-outline, #79747e))}.unselected.disabled .track::before{background-color:var(--md-switch-disabled-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-disabled-track-outline-color, var(--md-sys-color-on-surface, #1d1b20))}}@layer hcm{@media(forced-colors: active){.selected .track::before{background:ButtonText;border-color:ButtonText}.disabled .track::before{border-color:GrayText;opacity:1}.disabled.selected .track::before{background:GrayText}}}@layer styles{.handle-container{display:flex;place-content:center;place-items:center;position:relative;transition:margin 300ms cubic-bezier(0.175, 0.885, 0.32, 1.275)}.selected .handle-container{margin-inline-start:calc(var(--md-switch-track-width, 52px) - var(--md-switch-track-height, 32px))}.unselected .handle-container{margin-inline-end:calc(var(--md-switch-track-width, 52px) - var(--md-switch-track-height, 32px))}.disabled .handle-container{transition:none}.handle{border-start-start-radius:var(--md-switch-handle-shape-start-start, var(--md-switch-handle-shape, var(--md-sys-shape-corner-full, 9999px)));border-start-end-radius:var(--md-switch-handle-shape-start-end, var(--md-switch-handle-shape, var(--md-sys-shape-corner-full, 9999px)));border-end-end-radius:var(--md-switch-handle-shape-end-end, var(--md-switch-handle-shape, var(--md-sys-shape-corner-full, 9999px)));border-end-start-radius:var(--md-switch-handle-shape-end-start, var(--md-switch-handle-shape, var(--md-sys-shape-corner-full, 9999px)));height:var(--md-switch-handle-height, 16px);width:var(--md-switch-handle-width, 16px);transform-origin:center;transition-property:height,width;transition-duration:250ms,250ms;transition-timing-function:cubic-bezier(0.2, 0, 0, 1),cubic-bezier(0.2, 0, 0, 1);z-index:0}.handle::before{content:"";display:flex;inset:0;position:absolute;border-radius:inherit;box-sizing:border-box;transition:background-color 67ms linear}.disabled .handle,.disabled .handle::before{transition:none}.selected .handle{height:var(--md-switch-selected-handle-height, 24px);width:var(--md-switch-selected-handle-width, 24px)}.handle.with-icon{height:var(--md-switch-with-icon-handle-height, 24px);width:var(--md-switch-with-icon-handle-width, 24px)}.selected:not(.disabled):active .handle,.unselected:not(.disabled):active .handle{height:var(--md-switch-pressed-handle-height, 28px);width:var(--md-switch-pressed-handle-width, 28px);transition-timing-function:linear;transition-duration:100ms}.selected .handle::before{background-color:var(--md-switch-selected-handle-color, var(--md-sys-color-on-primary, #fff))}.selected:hover .handle::before{background-color:var(--md-switch-selected-hover-handle-color, var(--md-sys-color-primary-container, #eaddff))}.selected:focus-within .handle::before{background-color:var(--md-switch-selected-focus-handle-color, var(--md-sys-color-primary-container, #eaddff))}.selected:active .handle::before{background-color:var(--md-switch-selected-pressed-handle-color, var(--md-sys-color-primary-container, #eaddff))}.selected.disabled .handle::before{background-color:var(--md-switch-disabled-selected-handle-color, var(--md-sys-color-surface, #fef7ff));opacity:var(--md-switch-disabled-selected-handle-opacity, 1)}.unselected .handle::before{background-color:var(--md-switch-handle-color, var(--md-sys-color-outline, #79747e))}.unselected:hover .handle::before{background-color:var(--md-switch-hover-handle-color, var(--md-sys-color-on-surface-variant, #49454f))}.unselected:focus-within .handle::before{background-color:var(--md-switch-focus-handle-color, var(--md-sys-color-on-surface-variant, #49454f))}.unselected:active .handle::before{background-color:var(--md-switch-pressed-handle-color, var(--md-sys-color-on-surface-variant, #49454f))}.unselected.disabled .handle::before{background-color:var(--md-switch-disabled-handle-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-switch-disabled-handle-opacity, 0.38)}md-ripple{border-radius:var(--md-switch-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));height:var(--md-switch-state-layer-size, 40px);inset:unset;width:var(--md-switch-state-layer-size, 40px)}.selected md-ripple{--md-ripple-hover-color: var(--md-switch-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-pressed-color: var(--md-switch-selected-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-hover-opacity: var(--md-switch-selected-hover-state-layer-opacity, 0.08);--md-ripple-pressed-opacity: var(--md-switch-selected-pressed-state-layer-opacity, 0.12)}.unselected md-ripple{--md-ripple-hover-color: var(--md-switch-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-color: var(--md-switch-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-switch-hover-state-layer-opacity, 0.08);--md-ripple-pressed-opacity: var(--md-switch-pressed-state-layer-opacity, 0.12)}}@layer hcm{@media(forced-colors: active){.unselected .handle::before{background:ButtonText}.disabled .handle::before{opacity:1}.disabled.unselected .handle::before{background:GrayText}}}@layer styles{.icons{position:relative;height:100%;width:100%}.icon{position:absolute;inset:0;margin:auto;display:flex;align-items:center;justify-content:center;fill:currentColor;transition:fill 67ms linear,opacity 33ms linear,transform 167ms cubic-bezier(0.2, 0, 0, 1);opacity:0}.disabled .icon{transition:none}.selected .icon--on,.unselected .icon--off{opacity:1}.unselected .handle:not(.with-icon) .icon--on{transform:rotate(-45deg)}.icon--off{width:var(--md-switch-icon-size, 16px);height:var(--md-switch-icon-size, 16px);color:var(--md-switch-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9))}.unselected:hover .icon--off{color:var(--md-switch-hover-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9))}.unselected:focus-within .icon--off{color:var(--md-switch-focus-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9))}.unselected:active .icon--off{color:var(--md-switch-pressed-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9))}.unselected.disabled .icon--off{color:var(--md-switch-disabled-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9));opacity:var(--md-switch-disabled-icon-opacity, 0.38)}.icon--on{width:var(--md-switch-selected-icon-size, 16px);height:var(--md-switch-selected-icon-size, 16px);color:var(--md-switch-selected-icon-color, var(--md-sys-color-on-primary-container, #21005d))}.selected:hover .icon--on{color:var(--md-switch-selected-hover-icon-color, var(--md-sys-color-on-primary-container, #21005d))}.selected:focus-within .icon--on{color:var(--md-switch-selected-focus-icon-color, var(--md-sys-color-on-primary-container, #21005d))}.selected:active .icon--on{color:var(--md-switch-selected-pressed-icon-color, var(--md-sys-color-on-primary-container, #21005d))}.selected.disabled .icon--on{color:var(--md-switch-disabled-selected-icon-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-switch-disabled-selected-icon-opacity, 0.38)}}@layer hcm{@media(forced-colors: active){.icon--off{fill:Canvas}.icon--on{fill:ButtonText}.disabled.unselected .icon--off,.disabled.selected .icon--on{opacity:1}.disabled .icon--on{fill:GrayText}}}
`;
ns.styleSheet;
// node_modules/@material/web/switch/switch.js
var rs = class extends ts {};
rs.styles = [ns], rs = w([T("md-switch")], rs);
// src/views/alerts.ts
async function is(e, t, n) {
	let r = await fetch(t, {
		method: e,
		headers: { "Content-Type": "application/json" },
		body: n ? JSON.stringify(n) : void 0
	}), i = await r.json().catch(() => ({}));
	if (!r.ok) throw Error(i.detail || `Something went wrong on the server (${r.status}). Try again`);
	return i;
}
var as = {
	new_pain: "A pain with at least 5 visitors in the last 7 days that wasn't there the week before.",
	task_drop: "A task's success falls by at least the points below, with at least 20 visitors starting it.",
	broken_page: "Pages not found (404) or errors appear on a page, or at least double."
}, os = class extends U {
	constructor(...e) {
		super(...e), this.view = null, this.draft = null, this.busy = "", this.error = "";
	}
	static {
		this.properties = {
			...U.properties,
			view: { state: !0 },
			draft: { state: !0 },
			busy: { state: !0 },
			error: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.load();
	}
	async load() {
		try {
			this.take(await q("/api/alerts")), this.error = "";
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	take(e) {
		this.view = e, this.draft = {
			...e.settings,
			rules: { ...e.settings.rules },
			recipients: (e.settings.recipients || []).join(", ")
		};
	}
	set(e) {
		this.draft = {
			...this.draft,
			...e
		};
	}
	get dirty() {
		let e = this.view.settings;
		return JSON.stringify({
			...this.draft,
			recipients: void 0
		}) !== JSON.stringify({
			...e,
			recipients: void 0
		}) || this.draft.recipients !== (e.recipients || []).join(", ");
	}
	async run(e, t) {
		this.busy = e;
		try {
			await t();
		} catch (t) {
			J(`Could not ${e}`, t);
		} finally {
			this.busy = "";
		}
	}
	save() {
		return this.run("save the alerts", async () => {
			this.take(await is("PUT", "/api/alerts", this.draft)), window.uxaUI?.snackbar(this.draft.enabled ? "Alerts saved. They run after every daily sync." : "Saved. Alerts are off.");
		});
	}
	test() {
		return this.run("send a test", async () => {
			let e = await is("POST", "/api/alerts/test"), t = Object.entries(e.delivery).map(([e, t]) => `${e === "email" ? "E-mail" : "Teams"}: ${t === "sent" ? "sent" : t}`);
			window.uxaUI?.snackbar(t.join(". ") || "No channel to send to");
		});
	}
	check() {
		return this.run("check now", async () => {
			let e = await is("POST", "/api/alerts/check");
			this.take(e);
			let t = e.new.length;
			window.uxaUI?.snackbar(t ? e.delivery && Object.keys(e.delivery).length ? `${t} found and sent` : `${t} found${e.enabled ? "" : ". Alerts are off, so nothing was sent"}` : "Nothing new to report");
		});
	}
	render() {
		let e = W("Alerts", "The app checks the last 7 days against the 7 days before after every daily sync, and tells your team when something needs a look.");
		if (this.error) return v`${e}<section class="m3-card m3-banner error">${H("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
		if (!this.view) return v`${e}<p class="m3-supporting">Loading…</p>`;
		let t = this.view, n = this.draft, r = t.channels, i = B();
		return v`${e}
      ${!r.email && !r.teams ? v`<section class="m3-card m3-banner">${H("info")}<p><strong>No channel is set up yet.</strong>
        Set the variables below on the server (in Railway: the service's Variables), then come back to send a test.</p></section>` : x}
      <section class="m3-card">${G("bell", "What to alert on", v`<label class="m3-switch-row"><span>${n.enabled ? "On" : "Off"}</span>
          <md-switch ?selected=${n.enabled} aria-label="Alerts on" @change=${(e) => this.set({ enabled: e.target.selected })}></md-switch></label>`)}
        <ul class="m3-list dense m3-check-list">${Object.entries(t.rules).map(([e, t]) => v`<li class="m3-list-item">
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${n.rules[e]}
            @change=${(t) => this.set({ rules: {
			...n.rules,
			[e]: t.target.checked
		} })}></md-checkbox>
          <span class="m3-list-text"><span class="m3-list-headline">${t}</span><span class="m3-list-supporting">${as[e]}</span></span></label></li>`)}</ul>
        <div class="m3-inline-form">
          <label class="m3-field"><span>Task drop, in percentage points</span><input type="number" min="1" max="50" step="1" .value=${String(n.task_drop_points)}
            @input=${(e) => this.set({ task_drop_points: Number(Y(e)) })}></label>
        </div>
      </section>
      <section class="m3-card">${G("send", "Who gets them")}
        <div class="m3-channel ${r.email ? "on" : ""}">
          <div class="m3-live-head"><h3 class="m3-live-title">E-mail</h3>${r.email ? v`<span class="m3-status connected">${H("circle-check", "sm")}Set up</span>` : v`<span class="m3-status">${H("circle", "sm")}Not set up</span>`}</div>
          <label class="m3-field grow"><span>E-mail addresses, separated by commas</span><input type="text" autocomplete="off" spellcheck="false"
            placeholder="ux-team@example.com, marketing@example.com" .value=${n.recipients} @input=${(e) => this.set({ recipients: Y(e) })}></label>
          ${r.email ? x : v`<p class="m3-note">Set <code>UXA_SMTP_HOST</code>, <code>UXA_SMTP_FROM</code> and, if your mail server needs them,
            <code>UXA_SMTP_USER</code>, <code>UXA_SMTP_PASSWORD</code> and <code>UXA_SMTP_PORT</code> (587 by default) on the server.</p>`}
        </div>
        <div class="m3-channel ${r.teams ? "on" : ""}">
          <div class="m3-live-head"><h3 class="m3-live-title">Microsoft Teams</h3>${r.teams ? v`<span class="m3-status connected">${H("circle-check", "sm")}Set up</span>` : v`<span class="m3-status">${H("circle", "sm")}Not set up</span>`}</div>
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${n.teams} ?disabled=${!r.teams}
            @change=${(e) => this.set({ teams: e.target.checked })}></md-checkbox><span>Post alerts to the Teams channel</span></label>
          ${r.teams ? x : v`<p class="m3-note">In Teams, open the channel's <strong>Workflows</strong>, choose
            <strong>Post to a channel when a webhook request is received</strong>, and copy the address it shows. Set it as <code>UXA_TEAMS_WEBHOOK</code> on the server.</p>`}
        </div>
        <div class="m3-actions">
          <md-outlined-button ?disabled=${!!this.busy || !r.email && !r.teams} @click=${() => this.test()}><span slot="icon">${H("send")}</span>Send a test</md-outlined-button>
          <md-outlined-button ?disabled=${!!this.busy} @click=${() => this.check()}><span slot="icon">${H("refresh")}</span>Check now</md-outlined-button>
          <md-filled-button ?disabled=${!!this.busy || !this.dirty} @click=${() => this.save()}>Save</md-filled-button>
        </div>
        <p class="m3-note">Alerts run after the daily sync at ${t.schedule}. Each finding is sent once; the same one isn't repeated within 7 days.
          They carry the same cohort numbers as the app, never anything about one person.</p>
      </section>
      <section class="m3-card">${G("history", "Recent findings")}
        ${t.log.length ? v`<ul class="m3-list divided">${t.log.map((e) => v`<li class="m3-list-item">
            <span class="m3-lead">${H(e.rule === "task_drop" ? "target" : e.rule === "broken_page" ? "ban" : "triangle-alert")}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.tab ? v`<a href=${"/" + e.tab} data-tab-link=${e.tab.split("/")[0]} data-item=${e.tab.split("/")[1] || ""}>${e.title}</a>` : e.title}</div>
              <div class="m3-list-supporting">${e.text}</div>
              <div class="m3-list-supporting">${i.fmtDate(e.day)}, ${e.sent ? "sent" : "not sent"}${e.sent ? "" : e.delivery && Object.keys(e.delivery).length ? ` (${Object.values(e.delivery).join("; ")})` : " (alerts were off or no channel was set up)"}</div></div></li>`)}</ul>` : v`<p class="m3-supporting">Nothing found yet. Use Check now to run the rules on the last 7 days.</p>`}
      </section>`;
	}
};
customElements.define("uxa-alerts", os);
// src/views/releases.ts
var ss = {
	campaign: "Campaign",
	release: "Release",
	other: "Other",
	season: "Season",
	event: "Event"
}, cs = {
	better: {
		label: "Better",
		icon: "trending-up",
		tone: "positive"
	},
	worse: {
		label: "Worse",
		icon: "trending-down",
		tone: "negative"
	},
	mixed: {
		label: "Mixed",
		icon: "activity",
		tone: "neutral"
	},
	no_clear_change: {
		label: "No clear change",
		icon: "minus",
		tone: "neutral"
	},
	too_few: {
		label: "Too few visitors",
		icon: "users",
		tone: "neutral"
	},
	too_early: {
		label: "Too early to judge",
		icon: "clock",
		tone: "neutral"
	},
	no_history: {
		label: "No data before it",
		icon: "clock",
		tone: "neutral"
	}
};
async function ls(e, t, n) {
	let r = await fetch(t, {
		method: e,
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(n)
	}), i = await r.json().catch(() => ({}));
	if (!r.ok) throw Error(i.detail || `Something went wrong on the server (${r.status}). Try again`);
	return i;
}
var us = class extends U {
	constructor(...e) {
		super(...e), this.view = null, this.events = [], this.draft = null, this.targeting = null, this.saving = !1, this.error = "";
	}
	static {
		this.properties = {
			...U.properties,
			view: { state: !0 },
			events: { state: !0 },
			draft: { state: !0 },
			targeting: { state: !0 },
			saving: { state: !0 },
			error: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.load(), location.hash === "#new" && z()?.can("editor") && this.newDraft();
	}
	async load() {
		try {
			let [e, t] = await Promise.all([q("/api/releases"), q("/api/events")]);
			this.view = e, this.events = t.events, this.error = "";
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	newDraft() {
		let e = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		this.draft = {
			label: "",
			kind: "release",
			start: e,
			end: null
		};
	}
	async put(e, t) {
		this.saving = !0;
		try {
			let n = await ls("PUT", "/api/events", { events: e.filter((e) => e.editable !== !1).map(({ editable: e, ...t }) => t) });
			this.events = n.events, this.draft = null, await z()?.refresh("Updating the trends with the logged events…"), await this.load(), window.uxaUI?.snackbar(t);
		} catch (e) {
			J("Could not save the event", e);
		} finally {
			this.saving = !1;
		}
	}
	saveDraft() {
		let e = this.draft, t = this.events.filter((e) => e.editable), n = e.id ? t.map((t) => t.id === e.id ? {
			...e,
			editable: !0
		} : t) : [...t, {
			...e,
			editable: !0
		}];
		this.put(n, e.id ? "Event changed" : "Event logged. Now say what it is meant to change.");
	}
	async removeEvent(e) {
		await window.uxaUI?.confirm({
			icon: "delete",
			title: `Remove “${e.label}”?`,
			text: "It disappears from the charts. Its data stays.",
			confirm: "Remove"
		}) && this.put(this.events.filter((t) => t.editable && t.id !== e.id), "Event removed");
	}
	draftForm() {
		let e = this.draft;
		if (!e) return x;
		let t = (e) => {
			this.draft = {
				...this.draft,
				...e
			};
		};
		return v`<section class="m3-card">${G("event-note", e.id ? "Change the event" : "Log a release or campaign")}
      <form class="m3-event-form" @submit=${(e) => {
			e.preventDefault(), this.saveDraft();
		}}>
        <label class="m3-field grow"><span>Name</span><input required .value=${e.label} placeholder="Checkout with saved addresses" @input=${(e) => t({ label: Y(e) })}></label>
        <label class="m3-field"><span>Kind</span><select .value=${e.kind} @change=${(e) => t({ kind: Y(e) })}>
          ${[
			"release",
			"campaign",
			"other"
		].map((t) => v`<option value=${t} ?selected=${e.kind === t}>${ss[t]}</option>`)}</select></label>
        <label class="m3-field"><span>Start</span><input type="date" required .value=${e.start} @input=${(e) => t({ start: Y(e) })}></label>
        <label class="m3-field"><span>End (optional)</span><input type="date" .value=${e.end || ""} @input=${(e) => t({ end: Y(e) || null })}></label>
        <div class="m3-actions"><md-text-button type="button" @click=${() => {
			this.draft = null;
		}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
      </form></section>`;
	}
	editTargets(e) {
		this.targeting = {
			id: e.id,
			tasks: [...e.targets.tasks],
			pages: e.targets.pages.join(", ")
		};
	}
	async saveTargets() {
		let e = this.targeting;
		this.saving = !0;
		try {
			await ls("PUT", `/api/events/${encodeURIComponent(e.id)}/targets`, {
				tasks: e.tasks,
				pages: e.pages.split(/[,\s]+/).map((e) => e.trim()).filter(Boolean)
			}), this.targeting = null, await this.load(), window.uxaUI?.snackbar("Saved. The comparison now shows what it targets.");
		} catch (e) {
			J("Could not save what it targets", e);
		} finally {
			this.saving = !1;
		}
	}
	targetsForm() {
		let e = this.targeting, t = this.view.tasks, n = (t, n) => {
			this.targeting = {
				...e,
				tasks: n ? [...e.tasks, t] : e.tasks.filter((e) => e !== t)
			};
		};
		return v`<form class="m3-targets-form" @submit=${(e) => {
			e.preventDefault(), this.saveTargets();
		}}>
      <fieldset><legend>Tasks it should make easier</legend>
        <div class="m3-check-grid">${t.map((t) => v`<label class="m3-check"><md-checkbox touch-target="wrapper" ?checked=${e.tasks.includes(t.id)}
          @change=${(e) => n(t.id, e.target.checked)}></md-checkbox>${t.label}</label>`)}</div></fieldset>
      <label class="m3-field grow"><span>Pages it changed (addresses, separated by commas)</span>
        <input .value=${e.pages} placeholder="/shop/cart, /resources/tools/spectra-viewer" @input=${(t) => {
			this.targeting = {
				...e,
				pages: Y(t)
			};
		}}></label>
      <p class="m3-note">An address covers the pages under it: /shop/cart also covers /shop/cart/edit. Leave out the country part (such as /DE-en or /US-en).</p>
      <div class="m3-actions"><md-text-button type="button" @click=${() => {
			this.targeting = null;
		}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
    </form>`;
	}
	verdictChip(e) {
		let t = cs[e] || cs.no_clear_change;
		return v`<span class="m3-verdict tone-${t.tone}">${H(t.icon, "sm")}${t.label}</span>`;
	}
	metricRow(e) {
		let t = B(), n = (e) => e.rate == null ? `fewer than ${this.view.k_anonymity}` : t.pct(e.rate, 1), r = e.change_points == null ? "–" : `${e.change_points > 0 ? "+" : e.change_points < 0 ? "−" : "±"}${Math.abs(e.change_points * 100).toFixed(1)} pts`;
		return v`<tr>
      <th scope="row">${e.label}<span class="m3-hint">${t.num(e.before.n)} → ${t.num(e.after.n)} ${e.unit}</span></th>
      <td class="num">${n(e.before)}</td><td class="num">${n(e.after)}</td><td class="num">${r}</td>
      <td>${this.verdictChip(e.verdict)}</td></tr>`;
	}
	card(e) {
		let t = B(), n = z()?.can("editor"), r = this.events.find((t) => t.id === e.id), i = (e) => this.view.tasks.find((t) => t.id === e)?.label || e, a = [...e.targets.tasks.map((e) => v`<span class="m3-assist plain">${H("circle-check", "sm")}${i(e)}</span>`), ...e.targets.pages.map((e) => v`<span class="m3-assist plain">${H("web", "sm")}${e}</span>`)], o = this.targeting?.id === e.id;
		return v`<section class="m3-card m3-release" id=${`release-${e.id}`}>
      ${G(t.KIND_ICON[e.kind] || "flag", e.label, e.status === "ok" ? this.verdictChip(e.overall) : this.verdictChip(e.status))}
      <p class="m3-supporting">${ss[e.kind] || e.kind}, ${t.fmtDate(e.start)}${e.end ? ` to ${t.fmtDate(e.end)}` : " onward"}${r && !r.editable ? ", from the data source" : ""}.
        ${e.status === "ok" ? v`Compares ${t.fmtDate(e.windows.before[0])} to ${t.fmtDate(e.windows.before[1])} with ${t.fmtDate(e.windows.after[0])} to ${t.fmtDate(e.windows.after[1])} (${e.days} days each).` : e.status === "too_early" ? v`It needs at least 7 days of data after its start; ${e.days > 0 ? `there are ${e.days} so far` : "there are none yet"}.` : v`There isn't a week of data before it to compare with.`}</p>
      ${o ? this.targetsForm() : v`<div class="m3-targets">
        <span class="m3-targets-label">Meant to change</span>
        ${a.length ? v`<div class="m3-chips-inline">${a}</div>` : v`<span class="m3-supporting">Nothing chosen yet, so only the site-wide numbers are compared.</span>`}
        ${n ? v`<md-text-button @click=${() => this.editTargets(e)}><span slot="icon">${H("pencil")}</span>${a.length ? "Change" : "Choose tasks and pages"}</md-text-button>` : x}
      </div>`}
      ${e.status === "ok" ? v`<div class="m3-table-wrap"><table class="m3-table m3-impact-table">
        <thead><tr><th scope="col">Measure</th><th scope="col" class="num">Before</th><th scope="col" class="num">After</th><th scope="col" class="num">Change</th><th scope="col">Verdict</th></tr></thead>
        <tbody>${e.metrics.map((e) => this.metricRow(e))}</tbody></table></div>` : x}
      ${n && r?.editable ? v`<div class="m3-actions start">
        <md-text-button @click=${() => {
			this.draft = { ...r }, window.scrollTo(0, 0);
		}}><span slot="icon">${H("pencil")}</span>Change name or dates</md-text-button>
        <md-text-button @click=${() => this.removeEvent(r)}><span slot="icon">${H("delete")}</span>Remove</md-text-button></div>` : x}
    </section>`;
	}
	render() {
		if (!this.data) return x;
		let e = z()?.can("editor"), t = this.view, n = t?.releases || [], r = n.filter((e) => e.status === "ok"), i = (e) => r.filter((t) => t.overall === e).length;
		return v`
      ${W("Releases and campaigns", "Did it change what it was meant to change? Each release and campaign compares the same number of days before and after its start.", e && !this.draft ? v`<md-filled-tonal-button @click=${() => this.newDraft()}><span slot="icon">${H("add")}</span>Log an event</md-filled-tonal-button>` : void 0)}
      ${this.error ? v`<section class="m3-card m3-banner error">${H("circle-alert")}<p>${this.error}</p>
        <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>` : x}
      ${this.draftForm()}
      ${t ? v`
        ${K([
			{
				icon: "rocket",
				label: "Logged",
				value: n.length
			},
			{
				icon: "trending-up",
				label: "Better",
				value: i("better")
			},
			{
				icon: "trending-down",
				label: "Worse",
				value: i("worse")
			},
			{
				icon: "minus",
				label: "No clear change",
				value: i("no_clear_change") + i("mixed") + i("too_few")
			}
		])}
        <section class="m3-card m3-banner">${H("info")}<p><strong>How to read it.</strong> “Better” or “Worse” means the difference is
          unlikely to be chance (a two-proportion test, |z| ≥ 2, at least 30 visitors on each side). It happened at the same time as the event;
          other things may have changed too, so check the pages and recordings before calling it the cause.</p></section>
        ${n.length ? n.map((e) => this.card(e)) : v`<section class="m3-card"><p class="m3-supporting">No release or campaign logged yet.
          ${e ? "Log one to see what it changed." : "Editors and admins can log them."}</p></section>`}` : v`<p class="m3-supporting">Comparing before and after…</p>`}`;
	}
};
customElements.define("uxa-releases", us);
// node_modules/@material/web/textfield/internal/outlined-styles.cssresult.js
var ds = d`:host{--_caret-color: var(--md-outlined-text-field-caret-color, var(--md-sys-color-primary, #6750a4));--_disabled-input-text-color: var(--md-outlined-text-field-disabled-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-input-text-opacity: var(--md-outlined-text-field-disabled-input-text-opacity, 0.38);--_disabled-label-text-color: var(--md-outlined-text-field-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-outlined-text-field-disabled-label-text-opacity, 0.38);--_disabled-leading-icon-color: var(--md-outlined-text-field-disabled-leading-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-leading-icon-opacity: var(--md-outlined-text-field-disabled-leading-icon-opacity, 0.38);--_disabled-outline-color: var(--md-outlined-text-field-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-outline-opacity: var(--md-outlined-text-field-disabled-outline-opacity, 0.12);--_disabled-outline-width: var(--md-outlined-text-field-disabled-outline-width, 1px);--_disabled-supporting-text-color: var(--md-outlined-text-field-disabled-supporting-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-supporting-text-opacity: var(--md-outlined-text-field-disabled-supporting-text-opacity, 0.38);--_disabled-trailing-icon-color: var(--md-outlined-text-field-disabled-trailing-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-trailing-icon-opacity: var(--md-outlined-text-field-disabled-trailing-icon-opacity, 0.38);--_error-focus-caret-color: var(--md-outlined-text-field-error-focus-caret-color, var(--md-sys-color-error, #b3261e));--_error-focus-input-text-color: var(--md-outlined-text-field-error-focus-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_error-focus-label-text-color: var(--md-outlined-text-field-error-focus-label-text-color, var(--md-sys-color-error, #b3261e));--_error-focus-leading-icon-color: var(--md-outlined-text-field-error-focus-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_error-focus-outline-color: var(--md-outlined-text-field-error-focus-outline-color, var(--md-sys-color-error, #b3261e));--_error-focus-supporting-text-color: var(--md-outlined-text-field-error-focus-supporting-text-color, var(--md-sys-color-error, #b3261e));--_error-focus-trailing-icon-color: var(--md-outlined-text-field-error-focus-trailing-icon-color, var(--md-sys-color-error, #b3261e));--_error-hover-input-text-color: var(--md-outlined-text-field-error-hover-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_error-hover-label-text-color: var(--md-outlined-text-field-error-hover-label-text-color, var(--md-sys-color-on-error-container, #410e0b));--_error-hover-leading-icon-color: var(--md-outlined-text-field-error-hover-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_error-hover-outline-color: var(--md-outlined-text-field-error-hover-outline-color, var(--md-sys-color-on-error-container, #410e0b));--_error-hover-supporting-text-color: var(--md-outlined-text-field-error-hover-supporting-text-color, var(--md-sys-color-error, #b3261e));--_error-hover-trailing-icon-color: var(--md-outlined-text-field-error-hover-trailing-icon-color, var(--md-sys-color-on-error-container, #410e0b));--_error-input-text-color: var(--md-outlined-text-field-error-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_error-label-text-color: var(--md-outlined-text-field-error-label-text-color, var(--md-sys-color-error, #b3261e));--_error-leading-icon-color: var(--md-outlined-text-field-error-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_error-outline-color: var(--md-outlined-text-field-error-outline-color, var(--md-sys-color-error, #b3261e));--_error-supporting-text-color: var(--md-outlined-text-field-error-supporting-text-color, var(--md-sys-color-error, #b3261e));--_error-trailing-icon-color: var(--md-outlined-text-field-error-trailing-icon-color, var(--md-sys-color-error, #b3261e));--_focus-input-text-color: var(--md-outlined-text-field-focus-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_focus-label-text-color: var(--md-outlined-text-field-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_focus-leading-icon-color: var(--md-outlined-text-field-focus-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-outline-color: var(--md-outlined-text-field-focus-outline-color, var(--md-sys-color-primary, #6750a4));--_focus-outline-width: var(--md-outlined-text-field-focus-outline-width, 3px);--_focus-supporting-text-color: var(--md-outlined-text-field-focus-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-trailing-icon-color: var(--md-outlined-text-field-focus-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-input-text-color: var(--md-outlined-text-field-hover-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-outlined-text-field-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-leading-icon-color: var(--md-outlined-text-field-hover-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-outline-color: var(--md-outlined-text-field-hover-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-outline-width: var(--md-outlined-text-field-hover-outline-width, 1px);--_hover-supporting-text-color: var(--md-outlined-text-field-hover-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-trailing-icon-color: var(--md-outlined-text-field-hover-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_input-text-color: var(--md-outlined-text-field-input-text-color, var(--md-sys-color-on-surface, #1d1b20));--_input-text-font: var(--md-outlined-text-field-input-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));--_input-text-line-height: var(--md-outlined-text-field-input-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));--_input-text-placeholder-color: var(--md-outlined-text-field-input-text-placeholder-color, var(--md-sys-color-on-surface-variant, #49454f));--_input-text-prefix-color: var(--md-outlined-text-field-input-text-prefix-color, var(--md-sys-color-on-surface-variant, #49454f));--_input-text-size: var(--md-outlined-text-field-input-text-size, var(--md-sys-typescale-body-large-size, 1rem));--_input-text-suffix-color: var(--md-outlined-text-field-input-text-suffix-color, var(--md-sys-color-on-surface-variant, #49454f));--_input-text-weight: var(--md-outlined-text-field-input-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));--_label-text-color: var(--md-outlined-text-field-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_label-text-font: var(--md-outlined-text-field-label-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-outlined-text-field-label-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));--_label-text-populated-line-height: var(--md-outlined-text-field-label-text-populated-line-height, var(--md-sys-typescale-body-small-line-height, 1rem));--_label-text-populated-size: var(--md-outlined-text-field-label-text-populated-size, var(--md-sys-typescale-body-small-size, 0.75rem));--_label-text-size: var(--md-outlined-text-field-label-text-size, var(--md-sys-typescale-body-large-size, 1rem));--_label-text-weight: var(--md-outlined-text-field-label-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));--_leading-icon-color: var(--md-outlined-text-field-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_leading-icon-size: var(--md-outlined-text-field-leading-icon-size, 24px);--_outline-color: var(--md-outlined-text-field-outline-color, var(--md-sys-color-outline, #79747e));--_outline-width: var(--md-outlined-text-field-outline-width, 1px);--_supporting-text-color: var(--md-outlined-text-field-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_supporting-text-font: var(--md-outlined-text-field-supporting-text-font, var(--md-sys-typescale-body-small-font, var(--md-ref-typeface-plain, Roboto)));--_supporting-text-line-height: var(--md-outlined-text-field-supporting-text-line-height, var(--md-sys-typescale-body-small-line-height, 1rem));--_supporting-text-size: var(--md-outlined-text-field-supporting-text-size, var(--md-sys-typescale-body-small-size, 0.75rem));--_supporting-text-weight: var(--md-outlined-text-field-supporting-text-weight, var(--md-sys-typescale-body-small-weight, var(--md-ref-typeface-weight-regular, 400)));--_trailing-icon-color: var(--md-outlined-text-field-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_trailing-icon-size: var(--md-outlined-text-field-trailing-icon-size, 24px);--_container-shape-start-start: var(--md-outlined-text-field-container-shape-start-start, var(--md-outlined-text-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_container-shape-start-end: var(--md-outlined-text-field-container-shape-start-end, var(--md-outlined-text-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_container-shape-end-end: var(--md-outlined-text-field-container-shape-end-end, var(--md-outlined-text-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_container-shape-end-start: var(--md-outlined-text-field-container-shape-end-start, var(--md-outlined-text-field-container-shape, var(--md-sys-shape-corner-extra-small, 4px)));--_icon-input-space: var(--md-outlined-text-field-icon-input-space, 16px);--_leading-space: var(--md-outlined-text-field-leading-space, 16px);--_trailing-space: var(--md-outlined-text-field-trailing-space, 16px);--_top-space: var(--md-outlined-text-field-top-space, 16px);--_bottom-space: var(--md-outlined-text-field-bottom-space, 16px);--_input-text-prefix-trailing-space: var(--md-outlined-text-field-input-text-prefix-trailing-space, 2px);--_input-text-suffix-leading-space: var(--md-outlined-text-field-input-text-suffix-leading-space, 2px);--_focus-caret-color: var(--md-outlined-text-field-focus-caret-color, var(--md-sys-color-primary, #6750a4));--_with-leading-icon-leading-space: var(--md-outlined-text-field-with-leading-icon-leading-space, 12px);--_with-trailing-icon-trailing-space: var(--md-outlined-text-field-with-trailing-icon-trailing-space, 12px);--md-outlined-field-bottom-space: var(--_bottom-space);--md-outlined-field-container-shape-end-end: var(--_container-shape-end-end);--md-outlined-field-container-shape-end-start: var(--_container-shape-end-start);--md-outlined-field-container-shape-start-end: var(--_container-shape-start-end);--md-outlined-field-container-shape-start-start: var(--_container-shape-start-start);--md-outlined-field-content-color: var(--_input-text-color);--md-outlined-field-content-font: var(--_input-text-font);--md-outlined-field-content-line-height: var(--_input-text-line-height);--md-outlined-field-content-size: var(--_input-text-size);--md-outlined-field-content-space: var(--_icon-input-space);--md-outlined-field-content-weight: var(--_input-text-weight);--md-outlined-field-disabled-content-color: var(--_disabled-input-text-color);--md-outlined-field-disabled-content-opacity: var(--_disabled-input-text-opacity);--md-outlined-field-disabled-label-text-color: var(--_disabled-label-text-color);--md-outlined-field-disabled-label-text-opacity: var(--_disabled-label-text-opacity);--md-outlined-field-disabled-leading-content-color: var(--_disabled-leading-icon-color);--md-outlined-field-disabled-leading-content-opacity: var(--_disabled-leading-icon-opacity);--md-outlined-field-disabled-outline-color: var(--_disabled-outline-color);--md-outlined-field-disabled-outline-opacity: var(--_disabled-outline-opacity);--md-outlined-field-disabled-outline-width: var(--_disabled-outline-width);--md-outlined-field-disabled-supporting-text-color: var(--_disabled-supporting-text-color);--md-outlined-field-disabled-supporting-text-opacity: var(--_disabled-supporting-text-opacity);--md-outlined-field-disabled-trailing-content-color: var(--_disabled-trailing-icon-color);--md-outlined-field-disabled-trailing-content-opacity: var(--_disabled-trailing-icon-opacity);--md-outlined-field-error-content-color: var(--_error-input-text-color);--md-outlined-field-error-focus-content-color: var(--_error-focus-input-text-color);--md-outlined-field-error-focus-label-text-color: var(--_error-focus-label-text-color);--md-outlined-field-error-focus-leading-content-color: var(--_error-focus-leading-icon-color);--md-outlined-field-error-focus-outline-color: var(--_error-focus-outline-color);--md-outlined-field-error-focus-supporting-text-color: var(--_error-focus-supporting-text-color);--md-outlined-field-error-focus-trailing-content-color: var(--_error-focus-trailing-icon-color);--md-outlined-field-error-hover-content-color: var(--_error-hover-input-text-color);--md-outlined-field-error-hover-label-text-color: var(--_error-hover-label-text-color);--md-outlined-field-error-hover-leading-content-color: var(--_error-hover-leading-icon-color);--md-outlined-field-error-hover-outline-color: var(--_error-hover-outline-color);--md-outlined-field-error-hover-supporting-text-color: var(--_error-hover-supporting-text-color);--md-outlined-field-error-hover-trailing-content-color: var(--_error-hover-trailing-icon-color);--md-outlined-field-error-label-text-color: var(--_error-label-text-color);--md-outlined-field-error-leading-content-color: var(--_error-leading-icon-color);--md-outlined-field-error-outline-color: var(--_error-outline-color);--md-outlined-field-error-supporting-text-color: var(--_error-supporting-text-color);--md-outlined-field-error-trailing-content-color: var(--_error-trailing-icon-color);--md-outlined-field-focus-content-color: var(--_focus-input-text-color);--md-outlined-field-focus-label-text-color: var(--_focus-label-text-color);--md-outlined-field-focus-leading-content-color: var(--_focus-leading-icon-color);--md-outlined-field-focus-outline-color: var(--_focus-outline-color);--md-outlined-field-focus-outline-width: var(--_focus-outline-width);--md-outlined-field-focus-supporting-text-color: var(--_focus-supporting-text-color);--md-outlined-field-focus-trailing-content-color: var(--_focus-trailing-icon-color);--md-outlined-field-hover-content-color: var(--_hover-input-text-color);--md-outlined-field-hover-label-text-color: var(--_hover-label-text-color);--md-outlined-field-hover-leading-content-color: var(--_hover-leading-icon-color);--md-outlined-field-hover-outline-color: var(--_hover-outline-color);--md-outlined-field-hover-outline-width: var(--_hover-outline-width);--md-outlined-field-hover-supporting-text-color: var(--_hover-supporting-text-color);--md-outlined-field-hover-trailing-content-color: var(--_hover-trailing-icon-color);--md-outlined-field-label-text-color: var(--_label-text-color);--md-outlined-field-label-text-font: var(--_label-text-font);--md-outlined-field-label-text-line-height: var(--_label-text-line-height);--md-outlined-field-label-text-populated-line-height: var(--_label-text-populated-line-height);--md-outlined-field-label-text-populated-size: var(--_label-text-populated-size);--md-outlined-field-label-text-size: var(--_label-text-size);--md-outlined-field-label-text-weight: var(--_label-text-weight);--md-outlined-field-leading-content-color: var(--_leading-icon-color);--md-outlined-field-leading-space: var(--_leading-space);--md-outlined-field-outline-color: var(--_outline-color);--md-outlined-field-outline-width: var(--_outline-width);--md-outlined-field-supporting-text-color: var(--_supporting-text-color);--md-outlined-field-supporting-text-font: var(--_supporting-text-font);--md-outlined-field-supporting-text-line-height: var(--_supporting-text-line-height);--md-outlined-field-supporting-text-size: var(--_supporting-text-size);--md-outlined-field-supporting-text-weight: var(--_supporting-text-weight);--md-outlined-field-top-space: var(--_top-space);--md-outlined-field-trailing-content-color: var(--_trailing-icon-color);--md-outlined-field-trailing-space: var(--_trailing-space);--md-outlined-field-with-leading-content-leading-space: var(--_with-leading-icon-leading-space);--md-outlined-field-with-trailing-content-trailing-space: var(--_with-trailing-icon-trailing-space)}
`;
ds.styleSheet;
// node_modules/lit-html/directive-helpers.js
var { I: fs } = Ke, ps = (e) => e.strings === void 0, ms = {}, hs = (e, t = ms) => e._$AH = t, gs = Xe(class extends Ze {
	constructor(e) {
		if (super(e), e.type !== Ye.PROPERTY && e.type !== Ye.ATTRIBUTE && e.type !== Ye.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!ps(e)) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === b || t === x) return t;
		let n = e.element, r = e.name;
		if (e.type === Ye.PROPERTY) {
			if (t === n[r]) return b;
		} else if (e.type === Ye.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return b;
		} else if (e.type === Ye.ATTRIBUTE && n.getAttribute(r) === t + "") return b;
		return hs(e), t;
	}
}), _s = {
	fromAttribute(e) {
		return e ?? "";
	},
	toAttribute(e) {
		return e || null;
	}
}, vs = class extends Ia {
	computeValidity({ state: e, renderedControl: t }) {
		let n = t;
		ys(e) && !n ? (n = this.inputControl || document.createElement("input"), this.inputControl = n) : n || (n = this.textAreaControl || document.createElement("textarea"), this.textAreaControl = n);
		let r = ys(e) ? n : null;
		if (r && (r.type = e.type), n.value !== e.value && (n.value = e.value), n.required = e.required, r) {
			let t = e;
			t.pattern ? r.pattern = t.pattern : r.removeAttribute("pattern"), t.min ? r.min = t.min : r.removeAttribute("min"), t.max ? r.max = t.max : r.removeAttribute("max"), t.step ? r.step = t.step : r.removeAttribute("step");
		}
		return (e.minLength ?? -1) > -1 ? n.setAttribute("minlength", String(e.minLength)) : n.removeAttribute("minlength"), (e.maxLength ?? -1) > -1 ? n.setAttribute("maxlength", String(e.maxLength)) : n.removeAttribute("maxlength"), {
			validity: n.validity,
			validationMessage: n.validationMessage
		};
	}
	equals({ state: e }, { state: t }) {
		let n = e.type === t.type && e.value === t.value && e.required === t.required && e.minLength === t.minLength && e.maxLength === t.maxLength;
		return !ys(e) || !ys(t) ? n : n && e.pattern === t.pattern && e.min === t.min && e.max === t.max && e.step === t.step;
	}
	copy({ state: e }) {
		return {
			state: ys(e) ? this.copyInput(e) : this.copyTextArea(e),
			renderedControl: null
		};
	}
	copyInput(e) {
		let { type: t, pattern: n, min: r, max: i, step: a } = e;
		return {
			...this.copySharedState(e),
			type: t,
			pattern: n,
			min: r,
			max: i,
			step: a
		};
	}
	copyTextArea(e) {
		return {
			...this.copySharedState(e),
			type: e.type
		};
	}
	copySharedState({ value: e, required: t, minLength: n, maxLength: r }) {
		return {
			value: e,
			required: t,
			minLength: n,
			maxLength: r
		};
	}
};
function ys(e) {
	return e.type !== "textarea";
}
// node_modules/@material/web/textfield/internal/text-field.js
var bs = zt(ja(Ta(Qt(Yt(S))))), $ = class extends bs {
	constructor() {
		super(...arguments), this.error = !1, this.errorText = "", this.label = "", this.noAsterisk = !1, this.required = !1, this.value = "", this.prefixText = "", this.suffixText = "", this.hasLeadingIcon = !1, this.hasTrailingIcon = !1, this.supportingText = "", this.textDirection = "", this.rows = 2, this.cols = 20, this.inputMode = "", this.max = "", this.maxLength = -1, this.min = "", this.minLength = -1, this.noSpinner = !1, this.pattern = "", this.placeholder = "", this.readOnly = !1, this.multiple = !1, this.step = "", this.type = "text", this.autocomplete = "", this.dirty = !1, this.focused = !1, this.nativeError = !1, this.nativeErrorText = "";
	}
	get selectionDirection() {
		return this.getInputOrTextarea().selectionDirection;
	}
	set selectionDirection(e) {
		this.getInputOrTextarea().selectionDirection = e;
	}
	get selectionEnd() {
		return this.getInputOrTextarea().selectionEnd;
	}
	set selectionEnd(e) {
		this.getInputOrTextarea().selectionEnd = e;
	}
	get selectionStart() {
		return this.getInputOrTextarea().selectionStart;
	}
	set selectionStart(e) {
		this.getInputOrTextarea().selectionStart = e;
	}
	get valueAsNumber() {
		let e = this.getInput();
		return e ? e.valueAsNumber : NaN;
	}
	set valueAsNumber(e) {
		let t = this.getInput();
		t && (t.valueAsNumber = e, this.value = t.value);
	}
	get valueAsDate() {
		let e = this.getInput();
		return e ? e.valueAsDate : null;
	}
	set valueAsDate(e) {
		let t = this.getInput();
		t && (t.valueAsDate = e, this.value = t.value);
	}
	get hasError() {
		return this.error || this.nativeError;
	}
	select() {
		this.getInputOrTextarea().select();
	}
	setRangeText(...e) {
		this.getInputOrTextarea().setRangeText(...e), this.value = this.getInputOrTextarea().value;
	}
	setSelectionRange(e, t, n) {
		this.getInputOrTextarea().setSelectionRange(e, t, n);
	}
	showPicker() {
		let e = this.getInput();
		e && e.showPicker();
	}
	stepDown(e) {
		let t = this.getInput();
		t && (t.stepDown(e), this.value = t.value);
	}
	stepUp(e) {
		let t = this.getInput();
		t && (t.stepUp(e), this.value = t.value);
	}
	reset() {
		this.dirty = !1, this.value = this.getAttribute("value") ?? "", this.nativeError = !1, this.nativeErrorText = "";
	}
	attributeChangedCallback(e, t, n) {
		e === "value" && this.dirty || super.attributeChangedCallback(e, t, n);
	}
	render() {
		return v`
      <span class="text-field ${A({
			disabled: this.disabled,
			error: !this.disabled && this.hasError,
			textarea: this.type === "textarea",
			"no-spinner": this.noSpinner
		})}">
        ${this.renderField()}
      </span>
    `;
	}
	updated(e) {
		let t = this.getInputOrTextarea().value;
		this.value !== t && (this.value = t);
	}
	renderField() {
		return Nt`<${this.fieldTag}
      class="field"
      count=${this.value.length}
      ?disabled=${this.disabled}
      ?error=${this.hasError}
      error-text=${this.getErrorText()}
      ?focused=${this.focused}
      ?has-end=${this.hasTrailingIcon}
      ?has-start=${this.hasLeadingIcon}
      label=${this.label}
      ?no-asterisk=${this.noAsterisk}
      max=${this.maxLength}
      ?populated=${!!this.value}
      ?required=${this.required}
      ?resizable=${this.type === "textarea"}
      supporting-text=${this.supportingText}
    >
      ${this.renderLeadingIcon()}
      ${this.renderInputOrTextarea()}
      ${this.renderTrailingIcon()}
      <div id="description" slot="aria-describedby"></div>
      <slot name="container" slot="container"></slot>
    </${this.fieldTag}>`;
	}
	renderLeadingIcon() {
		return v`
      <span class="icon leading" slot="start">
        <slot name="leading-icon" @slotchange=${this.handleIconChange}></slot>
      </span>
    `;
	}
	renderTrailingIcon() {
		return v`
      <span class="icon trailing" slot="end">
        <slot name="trailing-icon" @slotchange=${this.handleIconChange}></slot>
      </span>
    `;
	}
	renderInputOrTextarea() {
		let e = { direction: this.textDirection }, t = this.ariaLabel || this.label || x, n = this.autocomplete, r = (this.maxLength ?? -1) > -1, i = (this.minLength ?? -1) > -1;
		if (this.type === "textarea") return v`
        <textarea
          class="input"
          style=${dn(e)}
          aria-describedby="description"
          aria-invalid=${this.hasError}
          aria-label=${t}
          autocomplete=${n || x}
          name=${this.name || x}
          ?disabled=${this.disabled}
          maxlength=${r ? this.maxLength : x}
          minlength=${i ? this.minLength : x}
          placeholder=${this.placeholder || x}
          ?readonly=${this.readOnly}
          ?required=${this.required}
          rows=${this.rows}
          cols=${this.cols}
          .value=${gs(this.value)}
          @change=${this.redispatchEvent}
          @focus=${this.handleFocusChange}
          @blur=${this.handleFocusChange}
          @input=${this.handleInput}
          @select=${this.redispatchEvent}></textarea>
      `;
		let a = this.renderPrefix(), o = this.renderSuffix(), s = this.inputMode;
		return v`
      <div class="input-wrapper">
        ${a}
        <input
          class="input"
          style=${dn(e)}
          aria-describedby="description"
          aria-invalid=${this.hasError}
          aria-label=${t}
          autocomplete=${n || x}
          name=${this.name || x}
          ?disabled=${this.disabled}
          inputmode=${s || x}
          max=${this.max || x}
          maxlength=${r ? this.maxLength : x}
          min=${this.min || x}
          minlength=${i ? this.minLength : x}
          pattern=${this.pattern || x}
          placeholder=${this.placeholder || x}
          ?readonly=${this.readOnly}
          ?required=${this.required}
          ?multiple=${this.multiple}
          step=${this.step || x}
          type=${this.type}
          .value=${gs(this.value)}
          @change=${this.redispatchEvent}
          @focus=${this.handleFocusChange}
          @blur=${this.handleFocusChange}
          @input=${this.handleInput}
          @select=${this.redispatchEvent} />
        ${o}
      </div>
    `;
	}
	renderPrefix() {
		return this.renderAffix(this.prefixText, !1);
	}
	renderSuffix() {
		return this.renderAffix(this.suffixText, !0);
	}
	renderAffix(e, t) {
		return e ? v`<span class="${A({
			suffix: t,
			prefix: !t
		})}">${e}</span>` : x;
	}
	getErrorText() {
		return this.error ? this.errorText : this.nativeErrorText;
	}
	handleFocusChange() {
		this.focused = this.inputOrTextarea?.matches(":focus") ?? !1;
	}
	handleInput(e) {
		this.dirty = !0, this.value = e.target.value;
	}
	redispatchEvent(e) {
		Zn(this, e);
	}
	getInputOrTextarea() {
		return this.inputOrTextarea || (this.connectedCallback(), this.scheduleUpdate()), this.isUpdatePending && this.scheduleUpdate(), this.inputOrTextarea;
	}
	getInput() {
		return this.type === "textarea" ? null : this.getInputOrTextarea();
	}
	handleIconChange() {
		this.hasLeadingIcon = this.leadingIcons.length > 0, this.hasTrailingIcon = this.trailingIcons.length > 0;
	}
	[Xt]() {
		return this.value;
	}
	formResetCallback() {
		this.reset();
	}
	formStateRestoreCallback(e) {
		this.value = e;
	}
	focus() {
		this.getInputOrTextarea().focus();
	}
	[ba]() {
		return new vs(() => ({
			state: this,
			renderedControl: this.inputOrTextarea
		}));
	}
	[xa]() {
		return this.inputOrTextarea;
	}
	[Ea](e) {
		e?.preventDefault();
		let t = this.getErrorText();
		this.nativeError = !!e, this.nativeErrorText = this.validationMessage, t === this.getErrorText() && this.field?.reannounceError();
	}
};
$.shadowRootOptions = {
	...S.shadowRootOptions,
	delegatesFocus: !0
}, w([E({
	type: Boolean,
	reflect: !0
})], $.prototype, "error", void 0), w([E({ attribute: "error-text" })], $.prototype, "errorText", void 0), w([E()], $.prototype, "label", void 0), w([E({
	type: Boolean,
	attribute: "no-asterisk"
})], $.prototype, "noAsterisk", void 0), w([E({
	type: Boolean,
	reflect: !0
})], $.prototype, "required", void 0), w([E()], $.prototype, "value", void 0), w([E({ attribute: "prefix-text" })], $.prototype, "prefixText", void 0), w([E({ attribute: "suffix-text" })], $.prototype, "suffixText", void 0), w([E({
	type: Boolean,
	attribute: "has-leading-icon"
})], $.prototype, "hasLeadingIcon", void 0), w([E({
	type: Boolean,
	attribute: "has-trailing-icon"
})], $.prototype, "hasTrailingIcon", void 0), w([E({ attribute: "supporting-text" })], $.prototype, "supportingText", void 0), w([E({ attribute: "text-direction" })], $.prototype, "textDirection", void 0), w([E({ type: Number })], $.prototype, "rows", void 0), w([E({ type: Number })], $.prototype, "cols", void 0), w([E({ reflect: !0 })], $.prototype, "inputMode", void 0), w([E()], $.prototype, "max", void 0), w([E({ type: Number })], $.prototype, "maxLength", void 0), w([E()], $.prototype, "min", void 0), w([E({ type: Number })], $.prototype, "minLength", void 0), w([E({
	type: Boolean,
	attribute: "no-spinner"
})], $.prototype, "noSpinner", void 0), w([E()], $.prototype, "pattern", void 0), w([E({
	reflect: !0,
	converter: _s
})], $.prototype, "placeholder", void 0), w([E({
	type: Boolean,
	reflect: !0
})], $.prototype, "readOnly", void 0), w([E({
	type: Boolean,
	reflect: !0
})], $.prototype, "multiple", void 0), w([E()], $.prototype, "step", void 0), w([E({ reflect: !0 })], $.prototype, "type", void 0), w([E({ reflect: !0 })], $.prototype, "autocomplete", void 0), w([D()], $.prototype, "dirty", void 0), w([D()], $.prototype, "focused", void 0), w([D()], $.prototype, "nativeError", void 0), w([D()], $.prototype, "nativeErrorText", void 0), w([O(".input")], $.prototype, "inputOrTextarea", void 0), w([O(".field")], $.prototype, "field", void 0), w([k({ slot: "leading-icon" })], $.prototype, "leadingIcons", void 0), w([k({ slot: "trailing-icon" })], $.prototype, "trailingIcons", void 0);
// node_modules/@material/web/textfield/internal/outlined-text-field.js
var xs = class extends $ {
	constructor() {
		super(...arguments), this.fieldTag = jt`md-outlined-field`;
	}
}, Ss = d`:host{display:inline-flex;outline:none;resize:both;text-align:start;-webkit-tap-highlight-color:rgba(0,0,0,0)}.text-field,.field{width:100%}.text-field{display:inline-flex}.field{cursor:text}.disabled .field{cursor:default}.text-field,.textarea .field{resize:inherit}slot[name=container]{border-radius:inherit}.icon{color:currentColor;display:flex;align-items:center;justify-content:center;fill:currentColor;position:relative}.icon ::slotted(*){display:flex;position:absolute}[has-start] .icon.leading{font-size:var(--_leading-icon-size);height:var(--_leading-icon-size);width:var(--_leading-icon-size)}[has-end] .icon.trailing{font-size:var(--_trailing-icon-size);height:var(--_trailing-icon-size);width:var(--_trailing-icon-size)}.input-wrapper{display:flex}.input-wrapper>*{all:inherit;padding:0}.input{caret-color:var(--_caret-color);overflow-x:hidden;text-align:inherit}.input::placeholder{color:currentColor;opacity:1}.input::-webkit-calendar-picker-indicator{display:none}.input::-webkit-search-decoration,.input::-webkit-search-cancel-button{display:none}@media(forced-colors: active){.input{background:none}}.no-spinner .input::-webkit-inner-spin-button,.no-spinner .input::-webkit-outer-spin-button{display:none}.no-spinner .input[type=number]{-moz-appearance:textfield}:focus-within .input{caret-color:var(--_focus-caret-color)}.error:focus-within .input{caret-color:var(--_error-focus-caret-color)}.text-field:not(.disabled) .prefix{color:var(--_input-text-prefix-color)}.text-field:not(.disabled) .suffix{color:var(--_input-text-suffix-color)}.text-field:not(.disabled) .input::placeholder{color:var(--_input-text-placeholder-color)}.prefix,.suffix{text-wrap:nowrap;width:min-content}.prefix{padding-inline-end:var(--_input-text-prefix-trailing-space)}.suffix{padding-inline-start:var(--_input-text-suffix-leading-space)}
`;
Ss.styleSheet;
// node_modules/@material/web/textfield/outlined-text-field.js
var Cs = class extends xs {
	constructor() {
		super(...arguments), this.fieldTag = jt`md-outlined-field`;
	}
};
Cs.styles = [Ss, ds], Cs = w([T("md-outlined-text-field")], Cs);
// src/views/backlog.ts
var ws = "all", Ts = {
	S: "Small (days)",
	M: "Medium (1–2 weeks)",
	L: "Large (more)"
};
function Es(e) {
	return [...e].sort((e, t) => (t.impact?.lost_conversions || 0) - (e.impact?.lost_conversions || 0) || t.severity - e.severity);
}
function Ds(e, t, n) {
	let r = e.impact?.lost_conversions, i = [
		e.statement,
		"",
		`Who: ${n.num(e.visitors)} visitors (${n.pct(e.share, 1)} of all) in ${t.period.label}.`,
		`Signal: ${e.signal_label}${e.basis === "derived" ? " (derived from behaviour)" : ""}.`,
		e.path ? `Page: ${e.path}` : "",
		r ? `Estimated cost: about ${r} key conversion${r === 1 ? "" : "s"} in this period (those with the pain converted at ${n.pct(e.impact.rate_with)}, those without at ${n.pct(e.impact.rate_without)}; an estimate, not proof).` : e.impact ? "Estimated cost: no conversion loss seen." : "",
		`Severity: ${e.severity} (share of visitors × signal weight).`,
		"",
		`Evidence in UX Analytics: ${location.origin}/backlog`
	].filter((e, t, n) => e !== "" || n[t - 1] !== "" && t > 0);
	return {
		title: e.statement.length > 110 ? `${e.statement.slice(0, 107).trimEnd()}…` : e.statement,
		body: i.join("\n")
	};
}
function Os(e, t, n) {
	if (!e || !e.tool || !e.url) return null;
	let r = encodeURIComponent;
	return e.tool === "jira" ? `${e.url}/secure/CreateIssueDetails!init.jspa?pid=${r(e.project)}&issuetype=${r(e.issue_type)}&summary=${r(t)}&description=${r(n)}` : e.tool === "azure" ? `${e.url}/${r(e.project)}/_workitems/create/${r(e.issue_type)}?[System.Title]=${r(t)}&[System.Description]=${r(n.replace(/\n/g, "<br>"))}` : null;
}
var ks = class extends U {
	constructor(...e) {
		super(...e), this.statuses = null, this.editing = null, this.tracker = null, this.status = ws, this.saving = !1;
	}
	static {
		this.properties = {
			...U.properties,
			statuses: { state: !0 },
			editing: { state: !0 },
			tracker: { state: !0 },
			status: { state: !0 },
			saving: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), q("/api/settings/tracker").then((e) => {
			this.tracker = e;
		}).catch(() => {
			this.tracker = { tool: "" };
		});
	}
	entry(e) {
		return (this.statuses || this.data.pain_status || {})[e] || { status: "open" };
	}
	async save() {
		let e = this.editing;
		this.saving = !0;
		try {
			let t = await fetch(`/api/pains/${e.id}/status`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					status: e.status,
					owner: e.owner,
					effort: e.effort,
					ticket: e.ticket
				})
			}), n = await t.json().catch(() => ({}));
			if (!t.ok) throw Error(n.detail || `Something went wrong on the server (${t.status}). Try again`);
			this.statuses = n.pain_status, this.data.pain_status = n.pain_status, this.editing = null, window.uxaUI?.snackbar("Saved");
		} catch (e) {
			J("Could not save", e);
		} finally {
			this.saving = !1;
		}
	}
	async copy(e) {
		let t = Ds(e, this.data, B());
		try {
			await navigator.clipboard.writeText(`${t.title}\n\n${t.body}`), window.uxaUI?.snackbar("Copied. Paste it into a new issue.");
		} catch {
			window.uxaUI?.alert("Could not copy", "Your browser didn't allow copying. Select the text of the pain and copy it by hand.");
		}
	}
	editor(e) {
		let t = this.editing, n = (e) => {
			this.editing = {
				...t,
				...e
			};
		}, r = (e) => e.target.value;
		return v`<form class="m3-backlog-edit" @submit=${(e) => {
			e.preventDefault(), this.save();
		}}>
      <md-outlined-select label="Status" .value=${t.status} @change=${(e) => n({ status: r(e) })}>
        ${Object.entries(eo).map(([e, n]) => v`<md-select-option value=${e} ?selected=${t.status === e}><div slot="headline">${n.label}</div></md-select-option>`)}
      </md-outlined-select>
      <md-outlined-select label="Effort" .value=${t.effort} @change=${(e) => n({ effort: r(e) })}>
        <md-select-option value="" ?selected=${!t.effort}><div slot="headline">Not estimated</div></md-select-option>
        ${Object.entries(Ts).map(([e, n]) => v`<md-select-option value=${e} ?selected=${t.effort === e}><div slot="headline">${n}</div></md-select-option>`)}
      </md-outlined-select>
      <md-outlined-text-field label="Owner" .value=${t.owner} maxlength="60" @input=${(e) => n({ owner: r(e) })}></md-outlined-text-field>
      <md-outlined-text-field class="grow" label="Ticket link" type="url" placeholder="https://…" .value=${t.ticket} @input=${(e) => n({ ticket: r(e) })}></md-outlined-text-field>
      <div class="m3-actions"><md-text-button type="button" @click=${() => {
			this.editing = null;
		}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
    </form>`;
	}
	row(e, t) {
		let n = B(), r = this.entry(e.id), i = z()?.can("editor"), a = e.impact, o = eo[r.status] || eo.open, s = Ds(e, this.data, n), c = Os(this.tracker, s.title, s.body), l = this.tracker?.tool === "jira" ? "Jira" : this.tracker?.tool === "azure" ? "Azure DevOps" : "";
		return v`<li class="m3-list-item m3-backlog-row">
      <span class="m3-backlog-rank" aria-label=${`Rank ${t}`}>${t}</span>
      <div class="m3-list-text">
        <div class="m3-list-headline wrap">${e.statement}</div>
        <div class="m3-list-supporting">${H(n.SIGNAL_ICON[e.signal] || "triangle-alert", "sm")} ${n.short(e.signal_label)}, ${n.num(e.visitors)} visitors (${n.pct(e.share, 1)}), severity ${e.severity}</div>
        <div class="m3-chips-inline m3-backlog-meta">
          <span class="m3-pain-status ${r.status}">${H(o.icon, "sm")}${o.label}</span>
          ${r.owner ? v`<span class="m3-assist plain">${H("user", "sm")}${r.owner}</span>` : x}
          ${r.effort ? v`<span class="m3-assist plain" title=${Ts[r.effort]}>Effort ${r.effort}</span>` : x}
          ${r.ticket ? v`<a class="m3-assist m3-link" href=${r.ticket} target="_blank" rel="noopener">${H("open-in-new", "sm")}Ticket</a>` : x}
        </div>
        ${this.editing?.id === e.id ? this.editor(e) : v`<div class="m3-actions start">
          ${i ? v`<md-text-button @click=${() => {
			this.editing = {
				id: e.id,
				status: r.status,
				owner: r.owner || "",
				effort: r.effort || "",
				ticket: r.ticket || ""
			};
		}}>
            <span slot="icon">${H("pencil")}</span>Edit</md-text-button>` : x}
          ${c && !r.ticket ? v`<md-text-button href=${c} target="_blank" rel="noopener"><span slot="icon">${H("bug")}</span>Create ${l} issue</md-text-button>` : x}
          <md-text-button @click=${() => this.copy(e)}><span slot="icon">${H("content-copy")}</span>Copy as issue text</md-text-button>
        </div>`}
      </div>
      <span class="m3-metric m3-backlog-impact">${a && a.lost_conversions > 0 ? v`<strong>≈ ${n.num(a.lost_conversions)}</strong><span class="m3-hint">conversions lost</span>` : v`<span class="m3-hint">${a ? "No conversion loss seen" : "Too few visitors to estimate"}</span>`}</span>
    </li>`;
	}
	render() {
		let e = this.data;
		if (!e) return x;
		let t = B(), n = Es(e.pains), r = n.filter((e) => this.status === "all" || this.entry(e.id).status === this.status), i = {};
		n.forEach((e) => {
			let t = this.entry(e.id).status;
			i[t] = (i[t] || 0) + 1;
		});
		let a = n.filter((e) => ["open", "in_progress"].includes(this.entry(e.id).status)).reduce((e, t) => e + (t.impact?.lost_conversions || 0), 0), o = z()?.can("admin");
		return v`
      ${W("Backlog", `${Hr(e, !1)}. Every pain, ranked by the key conversions it likely costs, then by severity. Give each an owner and an effort, and open it as an issue in your tracker.`, Ur(this, "pains"), Br(this, "backlog", v`<uxa-select-chip label="Status" icon="task-alt" .value=${this.status}
          .options=${Object.entries(eo).map(([e, t]) => ({
			value: e,
			label: t.label,
			count: i[e] || 0,
			icon: t.icon
		}))}
          @change=${(e) => {
			this.status = ws = e.detail;
		}}></uxa-select-chip>`))}
      ${K([
			{
				icon: "circle",
				label: "Open",
				value: i.open || 0
			},
			{
				icon: "construction",
				label: "In progress",
				value: i.in_progress || 0
			},
			{
				icon: "build",
				label: "Fixed, to verify",
				value: i.fixed || 0
			},
			{
				icon: "target",
				label: "Conversions at stake",
				value: `≈ ${t.num(a)}`,
				hint: "Open and in progress"
			}
		])}
      ${this.tracker && !this.tracker.tool ? v`<section class="m3-card m3-banner">${H("info")}<p>
        ${o ? "Connect Jira or Azure DevOps to open each pain as a pre-filled issue." : "An admin can connect Jira or Azure DevOps so each pain opens as a pre-filled issue."}
        Until then, “Copy as issue text” gives you the evidence to paste.</p>
        ${o ? v`<md-text-button @click=${() => this.go("tracker")}>Set up the issue tracker</md-text-button>` : x}</section>` : x}
      <section class="m3-card">${G("list-checks", "Ranked by impact", v`<span class="m3-hint">${r.length} of ${n.length}</span>`)}
        ${r.length ? v`<ol class="m3-list divided m3-backlog">${r.map((e) => this.row(e, n.indexOf(e) + 1))}</ol>` : v`<p class="m3-supporting">No pain has this status.</p>`}
        <p class="m3-note">Conversions lost: of the visitors who were there, those with the pain reached a key conversion less often than those without;
          the difference times the visitors affected. An estimate for this period, not proof that a fix wins them back.</p>
      </section>`;
	}
};
customElements.define("uxa-backlog", ks);
// node_modules/@material/web/labs/behaviors/validators/radio-validator.js
var As = class extends Ia {
	computeValidity(e) {
		this.radioElement || (this.radioElement = document.createElement("input"), this.radioElement.type = "radio", this.radioElement.name = "group");
		let t = !1, n = !1;
		for (let { checked: r, required: i } of e) i && (t = !0), r && (n = !0);
		return this.radioElement.checked = n, this.radioElement.required = t, {
			validity: { valueMissing: t && !n },
			validationMessage: this.radioElement.validationMessage
		};
	}
	equals(e, t) {
		if (e.length !== t.length) return !1;
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = t[n];
			if (r.checked !== i.checked || r.required !== i.required) return !1;
		}
		return !0;
	}
	copy(e) {
		return e.map(({ checked: e, required: t }) => ({
			checked: e,
			required: t
		}));
	}
}, js = class {
	get controls() {
		let e = this.host.getAttribute("name");
		return !e || !this.root || !this.host.isConnected ? [this.host] : Array.from(this.root.querySelectorAll(`[name="${e}"]`));
	}
	constructor(e) {
		this.host = e, this.focused = !1, this.root = null, this.handleFocusIn = () => {
			this.focused = !0, this.updateTabIndices();
		}, this.handleFocusOut = () => {
			this.focused = !1, this.updateTabIndices();
		}, this.handleKeyDown = (e) => {
			let t = e.key === "ArrowDown", n = e.key === "ArrowUp", r = e.key === "ArrowLeft", i = e.key === "ArrowRight";
			if (!r && !i && !t && !n) return;
			let a = this.controls;
			if (!a.length) return;
			e.preventDefault();
			let o = getComputedStyle(this.host).direction === "rtl" ? r || t : i || t, s = a.indexOf(this.host), c = o ? s + 1 : s - 1;
			for (; c !== s;) {
				c >= a.length ? c = 0 : c < 0 && (c = a.length - 1);
				let e = a[c];
				if (e.hasAttribute("disabled")) o ? c++ : c--;
				else {
					for (let t of a) t !== e && (t.checked = !1, t.tabIndex = -1, t.blur());
					e.checked = !0, e.tabIndex = 0, e.focus(), e.dispatchEvent(new Event("change", { bubbles: !0 }));
					break;
				}
			}
		};
	}
	hostConnected() {
		this.host.addEventListener("keydown", this.handleKeyDown), this.host.addEventListener("focusin", this.handleFocusIn), this.host.addEventListener("focusout", this.handleFocusOut), queueMicrotask(() => {
			this.root = this.host.getRootNode(), this.host.checked && this.uncheckSiblings(), this.updateTabIndices();
		});
	}
	hostDisconnected() {
		this.host.removeEventListener("keydown", this.handleKeyDown), this.host.removeEventListener("focusin", this.handleFocusIn), this.host.removeEventListener("focusout", this.handleFocusOut), queueMicrotask(() => {
			this.updateTabIndices(), this.root = null;
		});
	}
	handleCheckedChange() {
		this.host.checked && (this.uncheckSiblings(), this.updateTabIndices());
	}
	uncheckSiblings() {
		for (let e of this.controls) e !== this.host && (e.checked = !1);
	}
	updateTabIndices() {
		let e = this.controls, t = e.find((e) => e.checked);
		if (t || this.focused) {
			let n = t || this.host;
			n.tabIndex = 0;
			for (let t of e) t !== n && (t.tabIndex = -1);
		} else for (let t of e) t.tabIndex = 0;
	}
}, Ms, Ns = Symbol("checked"), Ps = 0, Fs = Ta(Qt(Yt(oi(S)))), Is = class extends Fs {
	get checked() {
		return this[Ns];
	}
	set checked(e) {
		let t = this.checked;
		t !== e && (this[Ns] = e, this.requestUpdate("checked", t), this.selectionController.handleCheckedChange());
	}
	constructor() {
		super(), this.maskId = `cutout${++Ps}`, this[Ms] = !1, this.required = !1, this.value = "on", this.selectionController = new js(this), this.addController(this.selectionController), this[M].role = "radio", this.addEventListener("click", this.handleClick.bind(this)), this.addEventListener("keydown", this.handleKeydown.bind(this));
	}
	render() {
		return v`
      <div class="container ${A({ checked: this.checked })}" aria-hidden="true">
        <md-ripple
          part="ripple"
          .control=${this}
          ?disabled=${this.disabled}></md-ripple>
        <md-focus-ring part="focus-ring" .control=${this}></md-focus-ring>
        <svg class="icon" viewBox="0 0 20 20">
          <mask id="${this.maskId}">
            <rect width="100%" height="100%" fill="white" />
            <circle cx="10" cy="10" r="8" fill="black" />
          </mask>
          <circle
            class="outer circle"
            cx="10"
            cy="10"
            r="10"
            mask="url(#${this.maskId})" />
          <circle class="inner circle" cx="10" cy="10" r="5" />
        </svg>

        <div class="touch-target"></div>
      </div>
    `;
	}
	updated() {
		this[M].ariaChecked = String(this.checked);
	}
	async handleClick(e) {
		this.disabled || (await 0, e.defaultPrevented || (or(e) && this.focus(), this.checked = !0, this.dispatchEvent(new Event("change", { bubbles: !0 })), this.dispatchEvent(new InputEvent("input", {
			bubbles: !0,
			composed: !0
		}))));
	}
	async handleKeydown(e) {
		await 0, e.key !== " " || e.defaultPrevented || this.click();
	}
	[(Ms = Ns, Xt)]() {
		return this.checked ? this.value : null;
	}
	[Zt]() {
		return String(this.checked);
	}
	formResetCallback() {
		this.checked = this.hasAttribute("checked");
	}
	formStateRestoreCallback(e) {
		this.checked = e === "true";
	}
	[ba]() {
		return new As(() => this.selectionController ? this.selectionController.controls : [this]);
	}
	[xa]() {
		return this.container;
	}
};
w([E({ type: Boolean })], Is.prototype, "checked", null), w([E({ type: Boolean })], Is.prototype, "required", void 0), w([E()], Is.prototype, "value", void 0), w([O(".container")], Is.prototype, "container", void 0);
// node_modules/@material/web/radio/internal/radio-styles.cssresult.js
var Ls = d`@layer{:host{display:inline-flex;height:var(--md-radio-icon-size, 20px);outline:none;position:relative;vertical-align:top;width:var(--md-radio-icon-size, 20px);-webkit-tap-highlight-color:rgba(0,0,0,0);cursor:pointer;--md-ripple-hover-color: var(--md-radio-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-radio-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-radio-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-pressed-opacity: var(--md-radio-pressed-state-layer-opacity, 0.12)}:host([disabled]){cursor:default}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--md-radio-icon-size, 20px))/2)}.container{display:flex;height:100%;place-content:center;place-items:center;width:100%}md-focus-ring{height:44px;inset:unset;width:44px}.checked{--md-ripple-hover-color: var(--md-radio-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-hover-opacity: var(--md-radio-selected-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-radio-selected-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-opacity: var(--md-radio-selected-pressed-state-layer-opacity, 0.12)}.touch-target{height:48px;position:absolute;width:48px}:host([touch-target=none]) .touch-target{display:none}md-ripple{border-radius:50%;height:var(--md-radio-state-layer-size, 40px);inset:unset;width:var(--md-radio-state-layer-size, 40px)}.icon{fill:var(--md-radio-icon-color, var(--md-sys-color-on-surface-variant, #49454f));inset:0;position:absolute}.outer.circle{transition:fill 50ms linear}.inner.circle{opacity:0;transform-origin:center;transition:opacity 50ms linear}.checked .icon{fill:var(--md-radio-selected-icon-color, var(--md-sys-color-primary, #6750a4))}.checked .inner.circle{animation:inner-circle-grow 300ms cubic-bezier(0.05, 0.7, 0.1, 1);opacity:1}@keyframes inner-circle-grow{from{transform:scale(0)}to{transform:scale(1)}}:host([disabled]) .circle{animation-duration:0s;transition-duration:0s}:host(:hover) .icon{fill:var(--md-radio-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20))}:host(:focus-within) .icon{fill:var(--md-radio-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20))}:host(:active) .icon{fill:var(--md-radio-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20))}:host([disabled]) .icon{fill:var(--md-radio-disabled-unselected-icon-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-radio-disabled-unselected-icon-opacity, 0.38)}:host(:hover) .checked .icon{fill:var(--md-radio-selected-hover-icon-color, var(--md-sys-color-primary, #6750a4))}:host(:focus-within) .checked .icon{fill:var(--md-radio-selected-focus-icon-color, var(--md-sys-color-primary, #6750a4))}:host(:active) .checked .icon{fill:var(--md-radio-selected-pressed-icon-color, var(--md-sys-color-primary, #6750a4))}:host([disabled]) .checked .icon{fill:var(--md-radio-disabled-selected-icon-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-radio-disabled-selected-icon-opacity, 0.38)}}@layer hcm{@media(forced-colors: active){.icon{fill:CanvasText}:host([disabled]) .icon{fill:GrayText;opacity:1}}}
`;
Ls.styleSheet;
// node_modules/@material/web/radio/radio.js
var Rs = class extends Is {};
Rs.styles = [Ls], Rs = w([T("md-radio")], Rs);
// src/views/tracker.ts
var zs = [
	{
		id: "",
		label: "None"
	},
	{
		id: "jira",
		label: "Jira"
	},
	{
		id: "azure",
		label: "Azure DevOps"
	}
], Bs = class extends U {
	constructor(...e) {
		super(...e), this.saved = null, this.draft = null, this.saving = !1;
	}
	static {
		this.properties = {
			...U.properties,
			saved: { state: !0 },
			draft: { state: !0 },
			saving: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), q("/api/settings/tracker").then((e) => {
			this.saved = e, this.draft = {
				tool: "",
				url: "",
				project: "",
				issue_type: "",
				...e
			};
		}).catch((e) => J("Could not load the issue tracker", e));
	}
	async save() {
		this.saving = !0;
		try {
			let e = await fetch("/api/settings/tracker", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(this.draft)
			}), t = await e.json().catch(() => ({}));
			if (!e.ok) throw Error(t.detail || `Something went wrong on the server (${e.status}). Try again`);
			this.saved = t, this.draft = {
				tool: "",
				url: "",
				project: "",
				issue_type: "",
				...t
			}, window.uxaUI?.snackbar(t.tool ? "Saved. “Create issue” on the Backlog now opens your tracker." : "Saved. No tracker connected.");
		} catch (e) {
			J("Could not save the issue tracker", e);
		} finally {
			this.saving = !1;
		}
	}
	render() {
		let e = this.draft, t = (e) => {
			this.draft = {
				...this.draft,
				...e
			};
		}, n = (e) => e.target.value;
		return v`
      ${W("Issue tracker", "Where “Create issue” on the Backlog opens a pre-filled issue with the evidence. Nothing is sent from the server and no password or token is stored: the issue opens in the browser, signed in as whoever clicks.")}
      ${e ? v`<section class="m3-card">${G("bug", "Tracker")}
        <form class="m3-tracker-form" @submit=${(e) => {
			e.preventDefault(), this.save();
		}}>
          <div role="radiogroup" aria-label="Tracker" class="m3-radio-row">${zs.map((n) => v`<label class="m3-check">
            <md-radio name="tool" value=${n.id} ?checked=${e.tool === n.id} @change=${() => t({ tool: n.id })}></md-radio>${n.label}</label>`)}</div>
          ${e.tool === "jira" ? v`
            <md-outlined-text-field label="Jira address" placeholder="https://yourcompany.atlassian.net" .value=${e.url} @input=${(e) => t({ url: n(e) })}></md-outlined-text-field>
            <md-outlined-text-field label="Project ID" .value=${e.project} @input=${(e) => t({ project: n(e) })}
              supporting-text="A number. In Jira: Project settings › Details, the number after pid= in the address."></md-outlined-text-field>
            <md-outlined-text-field label="Issue type ID" .value=${e.issue_type} @input=${(e) => t({ issue_type: n(e) })}
              supporting-text="A number, such as the ID of Bug or Story. In Jira: Settings › Issues › Issue types, open one and read the id in the address."></md-outlined-text-field>` : e.tool === "azure" ? v`
            <md-outlined-text-field label="Azure DevOps address" placeholder="https://dev.azure.com/yourorg" .value=${e.url} @input=${(e) => t({ url: n(e) })}></md-outlined-text-field>
            <md-outlined-text-field label="Project" .value=${e.project} @input=${(e) => t({ project: n(e) })} supporting-text="The project's name as it appears in the address."></md-outlined-text-field>
            <md-outlined-text-field label="Work item type" .value=${e.issue_type} placeholder="Bug" @input=${(e) => t({ issue_type: n(e) })}
              supporting-text="Bug, User Story, Product Backlog Item or Task, as your process names it."></md-outlined-text-field>` : v`<p class="m3-supporting">${H("info", "sm")} Without a tracker, the Backlog offers “Copy as issue text” to paste into any tool.</p>`}
          <div class="m3-actions start"><md-filled-button type="submit" ?disabled=${this.saving}>Save</md-filled-button></div>
        </form></section>` : v`<p class="m3-supporting">Loading…</p>`}
      ${this.saved?.tool ? v`<p class="m3-note">Connected: ${this.saved.tool === "jira" ? "Jira" : "Azure DevOps"} at ${this.saved.url}.</p>` : x}`;
	}
};
customElements.define("uxa-tracker", Bs);
// src/views/sites.ts
function Vs(e, t = "overview") {
	document.cookie = `uxa_site=${encodeURIComponent(e)}; path=/; max-age=34560000; samesite=lax`, location.assign(`/${t === "overview" ? "" : t}`);
}
async function Hs(e, t, n) {
	let r = await fetch(t, {
		method: e,
		headers: { "Content-Type": "application/json" },
		body: n ? JSON.stringify(n) : void 0
	}), i = await r.json().catch(() => ({}));
	if (!r.ok) {
		let e = Error(typeof i.detail == "string" ? i.detail : i.detail?.message || `Something went wrong on the server (${r.status}). Try again`);
		throw e.check = i.detail?.check, e;
	}
	return i;
}
function Us(e) {
	let t = document.createElement("a");
	t.href = e, t.download = "", document.body.append(t), t.click(), t.remove();
}
function Ws(e, t) {
	let n = URL.createObjectURL(new Blob([e], { type: "text/plain;charset=utf-8" })), r = document.createElement("a");
	r.href = n, r.download = t, document.body.append(r), r.click(), r.remove(), URL.revokeObjectURL(n);
}
async function Gs(e, t) {
	try {
		await navigator.clipboard.writeText(e), window.uxaUI?.snackbar(t);
	} catch {
		window.uxaUI?.alert("Could not copy", "Your browser didn't allow copying. Download the prompt as a file instead.");
	}
}
var Ks = (e) => e == null ? "–" : `${Math.round(e * 100)}%`;
function qs(e, t, n, r, i) {
	return v`<section class="m3-card m3-step ${n}" aria-label=${`Step ${e}: ${t}`}>
    <div class="m3-card-head"><span class="m3-step-num" aria-hidden="true">${n === "done" ? H("check") : e}</span><h2>${t}</h2></div>
    ${n === "open" ? r : n === "done" && i ? v`<div class="m3-step-summary">${i}</div>` : x}
  </section>`;
}
var Js = class extends U {
	constructor(...e) {
		super(...e), this.live = null, this.draft = null, this.error = "", this.site = null, this.form = {
			name: "",
			domain: "",
			sitemap: "",
			sitemapEdited: !1
		}, this.busy = "", this.answer = "", this.result = null, this.pasting = !1, this.followup = null, this.uploadOpen = !1, this.loadedFor = "";
	}
	static {
		this.properties = {
			...U.properties,
			live: { state: !0 },
			draft: { state: !0 },
			error: { state: !0 },
			site: { state: !0 },
			form: { state: !0 },
			busy: { state: !0 },
			answer: { state: !0 },
			result: { state: !0 },
			pasting: { state: !0 },
			followup: { state: !0 },
			uploadOpen: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.load();
	}
	updated() {
		(this.item || "") !== this.loadedFor && this.load();
	}
	async load() {
		this.loadedFor = this.item || "", this.error = "", this.result = null, this.answer = "", this.followup = null, this.uploadOpen = !1;
		try {
			this.item ? this.item !== "new" && (this.site = await q(`/api/sites/${encodeURIComponent(this.item)}`), this.site.status === "active" && (this.followup = await q(`/api/sites/${encodeURIComponent(this.item)}/followup`).catch(() => null))) : (this.live = await q("/api/sites/live"), this.draft = { ...this.live.ids });
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	get sites() {
		return z()?.me()?.sites || [];
	}
	siteRow(e) {
		let t = e.status === "active" ? e.demo ? "demo data" : "own data" : "setup not finished";
		return v`<li class="m3-list-item">
      <span class="m3-lead">${H("web")}</span>
      <div class="m3-list-text"><div class="m3-list-headline">${e.name}${e.current ? ", shown now" : ""}</div>
        <div class="m3-list-supporting">${[
			e.domain,
			t,
			e.builtin ? "ships with the app" : ""
		].filter(Boolean).join(" · ")}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${() => this.go("sites", "all", null, e.id)}>${e.status === "active" ? "Setup file" : "Continue setup"}</md-text-button>
        ${e.current || e.status !== "active" ? x : v`<md-text-button @click=${() => Vs(e.id)}>Open</md-text-button>`}
      </span>
    </li>`;
	}
	listPage() {
		return v`${W("Sites", "Every website this app analyses. Switch between them with the site name in the top bar.", v`<md-filled-button @click=${() => this.go("sites", "all", null, "new")}><span slot="icon">${H("add")}</span>Add site</md-filled-button>`)}
      <section class="m3-card">${G("web", "Sites")}
        <ul class="m3-list divided">${this.sites.map((e) => this.siteRow(e))}</ul>
        <p class="m3-note">Each site keeps its own visits, goals, page mapping, tasks, personas and audit log. Accounts are shared:
          under Users you can limit an account to some sites, with a role per site.</p></section>
      ${this.liveCard()}`;
	}
	liveCard() {
		let e = this.sites.find((e) => e.current);
		if (this.error) return this.errorCard();
		let t = this.live, n = this.draft;
		if (!t || !n) return v`<p class="m3-supporting">Loading…</p>`;
		let r = JSON.stringify(n) !== JSON.stringify(t.ids), i = (e, t, r, i) => v`<label class="m3-field"><span>${t}</span>
      <input .value=${n[e] || ""} placeholder=${r || ""} spellcheck="false" autocomplete="off" @input=${(t) => {
			this.draft = {
				...this.draft,
				[e]: Y(t)
			};
		}}>
      <span class="m3-field-hint">${r && !n[e] ? `From the server variables: ${r}` : i}</span></label>`, a = t.mouseflow, o = t.ga4;
		return v`<section class="m3-card">${G("link", `Live sources for ${e?.name || "this site"}`)}
      <p class="m3-body">Which Mouseflow website and which GA4 BigQuery export belong to this site. The accounts behind them (the Mouseflow e-mail
        and API key, the Google credentials) stay in the server variables and are shared by all sites.</p>
      <div class="m3-grid-3 m3-live-ids">
        ${i("mouseflow_website", "Mouseflow website (id or domain)", a.from_server ? a.website : "", "As listed in Mouseflow, such as www.example.com")}
        ${i("ga4_project", "GA4 BigQuery project", o.project && !t.ids.ga4_project ? o.project : "", "Leave empty to use GA4_BQ_PROJECT")}
        ${i("ga4_dataset", "GA4 BigQuery dataset", o.from_server ? o.dataset : "", "Such as analytics_123456789")}
      </div>
      <ul class="m3-list dense">
        <li class="m3-list-item"><span class="m3-lead ${a.configured ? "tone-positive" : ""}">${H(a.configured ? "circle-check" : "info")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">Mouseflow ${a.configured ? "is set up for this site" : "is not set up for this site"}</div>
          ${a.credentials ? x : v`<div class="m3-list-supporting">The server has no MOUSEFLOW_EMAIL and MOUSEFLOW_API_KEY yet.</div>`}</div></li>
        <li class="m3-list-item"><span class="m3-lead ${o.configured ? "tone-positive" : ""}">${H(o.configured ? "circle-check" : "info")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">GA4 BigQuery ${o.configured ? "is set up for this site" : "is not set up for this site"}</div></div></li>
      </ul>
      ${r ? v`<div class="m3-actions"><md-text-button @click=${() => {
			this.draft = { ...t.ids };
		}}>Discard</md-text-button>
        <md-filled-button @click=${() => this.saveLive()}>Save</md-filled-button></div>` : x}
    </section>`;
	}
	async saveLive() {
		try {
			let e = await Hs("PUT", "/api/sites/live", this.draft);
			this.live = e, this.draft = { ...e.ids }, window.uxaUI?.snackbar("Saved. The next sync uses these sources.");
		} catch (e) {
			J("Could not save the live sources", e);
		}
	}
	errorCard() {
		return v`<section class="m3-card m3-banner error">${H("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
	}
	newPage() {
		let e = this.form, t = (e) => {
			this.form = {
				...this.form,
				...e
			};
		};
		return v`${W("Add a site", "The app reads the site's page list, then gives you a template and a prompt for any AI assistant to fill it in.", v`<md-text-button @click=${() => this.go("sites", "all")}><span slot="icon">${H("arrow-back")}</span>All sites</md-text-button>`)}
      ${qs(1, "Name and address", "open", v`<form class="m3-site-form" @submit=${(e) => {
			e.preventDefault(), this.create();
		}}>
        <div class="m3-grid-3">
          <label class="m3-field"><span>Name, as the app shows it</span><input required maxlength="80" .value=${e.name} placeholder="Kids book shop"
            @input=${(e) => t({ name: Y(e) })}></label>
          <label class="m3-field"><span>Domain</span><input required .value=${e.domain} placeholder="shop.example.com" spellcheck="false" autocomplete="off"
            @input=${(n) => {
			let r = Y(n).trim().replace(/^https?:\/\//, "").split("/")[0];
			t({
				domain: Y(n),
				...e.sitemapEdited ? {} : { sitemap: r ? `https://${r.startsWith("www.") || r.split(".").length > 2 ? r : `www.${r}`}/sitemap.xml` : "" }
			});
		}}><span class="m3-field-hint">Without https:// and without a path</span></label>
          <label class="m3-field"><span>Sitemap address</span><input type="url" .value=${e.sitemap} placeholder="https://www.example.com/sitemap.xml" spellcheck="false"
            @input=${(e) => t({
			sitemap: Y(e),
			sitemapEdited: !0
		})}><span class="m3-field-hint">Usually listed in the site's robots.txt. A sitemap index works too.</span></label>
        </div>
        <div class="m3-actions"><md-filled-button type="submit" ?disabled=${!!this.busy}>${this.busy || "Create site and read its pages"}</md-filled-button></div>
      </form>`)}
      ${qs(2, "Copy the prompt into an AI assistant", "later", x)}
      ${qs(3, "Upload the answer and check it", "later", x)}`;
	}
	async create() {
		this.busy = "Reading the sitemap…";
		try {
			let e = await Hs("POST", "/api/sites", {
				name: this.form.name,
				domain: this.form.domain,
				sitemap: this.form.sitemap
			});
			await z()?.refresh(""), this.form = {
				name: "",
				domain: "",
				sitemap: "",
				sitemapEdited: !1
			}, this.go("sites", "all", null, e.id), e.sitemap_error && window.uxaUI?.alert("The site was added, but its sitemap could not be read", `${e.sitemap_error} You can paste the page list in the next step.`);
		} catch (e) {
			J("Could not add the site", e);
		} finally {
			this.busy = "";
		}
	}
	pagesBody(e) {
		let t = e.pages;
		return v`
      ${t.count ? v`<p class="m3-body"><strong>${t.count.toLocaleString("en")} pages</strong> from ${t.source === "pasted list" ? "a pasted list" : v`<code>${t.source}</code>`}.
          The prompt lists them by section, so the AI writes rules for the pages that really exist.</p>
        <div class="m3-chips-inline tight">${t.sections.slice(0, 10).map(([e, t]) => v`<span class="m3-chip-static">${e} <span class="m3-count-sm">${t}</span></span>`)}</div>` : v`<p class="m3-body">No page list yet. Without it the AI has to guess the site's addresses, and fewer pages get a topic.</p>`}
      ${this.pasting === "list" ? v`<form class="m3-paste" @submit=${(e) => {
			e.preventDefault(), this.readPages(e.target.querySelector("textarea").value, "");
		}}>
          <label class="m3-field"><span>Paste the sitemap XML, or one page address per line</span><textarea rows="6" spellcheck="false"></textarea></label>
          <div class="m3-actions"><md-text-button type="button" @click=${() => {
			this.pasting = !1;
		}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Use this list</md-filled-tonal-button></div></form>` : this.pasting === "sitemap" ? v`<form class="m3-inline-form" @submit=${(e) => {
			e.preventDefault(), this.readPages("", e.target.querySelector("input").value);
		}}>
          <label class="m3-field grow"><span>Sitemap address</span><input type="url" required spellcheck="false"
            .value=${t.source?.startsWith("http") ? t.source : `https://${e.domain}/sitemap.xml`}></label>
          <md-text-button type="button" @click=${() => {
			this.pasting = !1;
		}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}>${this.busy ? "Reading…" : "Read it"}</md-filled-tonal-button></form>` : v`<div class="m3-actions start">
          <md-text-button @click=${() => {
			this.pasting = "sitemap";
		}}>Read ${t.count ? "another" : "a"} sitemap</md-text-button>
          <md-text-button @click=${() => {
			this.pasting = "list";
		}}>Paste a page list</md-text-button></div>`}`;
	}
	async readPages(e, t) {
		this.busy = "Reading the pages…";
		try {
			this.site = await Hs("POST", `/api/sites/${this.site.id}/pages`, {
				pages: e,
				sitemap: t
			}), this.pasting = !1, window.uxaUI?.snackbar(`${this.site.pages.count} pages read`);
		} catch (e) {
			J("Could not read the page list", e);
		} finally {
			this.busy = "";
		}
	}
	promptBody(e) {
		return v`<p class="m3-body">Copy the prompt and paste it into Claude, Gemini or ChatGPT (one that can browse the web gives better results).
        It holds the template and the site's page list. The AI answers with the filled-in file. Nothing is sent to an AI from here.</p>
      <div class="m3-actions start">
        <md-filled-button @click=${() => this.copyPrompt(e)}><span slot="icon">${H("content-copy")}</span>Copy the prompt</md-filled-button>
        <md-outlined-button @click=${() => this.copyPrompt(e, !0)}><span slot="icon">${H("download")}</span>Download the prompt</md-outlined-button>
        <md-text-button @click=${() => Us("/api/sites/template")}>Download the empty template</md-text-button>
      </div>
      <p class="m3-note">Tip: you can also fill in the template yourself, or change the AI's answer before you upload it.</p>`;
	}
	async copyPrompt(e, t = !1) {
		try {
			let { prompt: n } = await q(`/api/sites/${e.id}/prompt`);
			t ? Ws(n, `${e.id}-setup-prompt.txt`) : await Gs(n, "Prompt copied. Paste it into your AI assistant.");
		} catch (e) {
			J("Could not make the prompt", e);
		}
	}
	uploadBody(e) {
		return v`<p class="m3-body">Paste the AI's whole answer (the code block is found by itself) or upload the file. The app checks it first and
        explains any mistake; you can then ask the AI to fix them, or fix them here.</p>
      <label class="m3-field"><span>The filled-in setup file</span>
        <textarea class="m3-yaml" rows="12" spellcheck="false" .value=${this.answer} @input=${(e) => {
			this.answer = Y(e), this.result = null;
		}}
          placeholder="site:&#10;  name: …"></textarea></label>
      <div class="m3-actions start">
        <md-filled-tonal-button ?disabled=${!this.answer.trim() || !!this.busy} @click=${() => this.check()}>${this.busy === "check" ? "Checking…" : "Check the file"}</md-filled-tonal-button>
        <span class="m3-file"><md-text-button @click=${(e) => e.currentTarget.parentElement.querySelector("input[type=file]").click()}><span slot="icon">${H("upload")}</span>Upload a file</md-text-button>
          <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" accept=".yaml,.yml,.txt,.md,text/plain"
            @change=${async (e) => {
			let t = e.target.files?.[0];
			t && (this.answer = await t.text(), this.result = null, this.check());
		}}></span>
        ${this.result?.ok ? v`<md-filled-button ?disabled=${!!this.busy} @click=${() => this.activate()}>${this.busy === "use" ? "Saving…" : e.status === "active" ? "Use this version" : "Use it and start the site"}</md-filled-button>` : x}
      </div>
      ${this.result ? this.resultView(this.result) : x}`;
	}
	async check() {
		this.busy = "check";
		try {
			this.result = await Hs("POST", `/api/sites/${this.site.id}/check`, { content: this.answer });
		} catch (e) {
			J("Could not check the file", e);
		} finally {
			this.busy = "";
		}
	}
	async activate() {
		this.busy = "use";
		try {
			let e = await Hs("POST", `/api/sites/${this.site.id}/setup`, {
				content: this.answer,
				note: this.site.status === "active" ? "Uploaded" : "First version"
			}), t = this.site.status !== "active";
			this.site = e.site, this.answer = "", this.result = null, this.uploadOpen = !1, await z()?.refresh("Rebuilding the analysis with the new setup…"), this.followup = await q(`/api/sites/${this.site.id}/followup`).catch(() => null), window.uxaUI?.snackbar(t ? `${this.site.name} is ready. Switch to it in the top bar.` : `Version ${e.version.n} is in use`, t ? {
				action: "Open",
				onAction: () => Vs(this.site.id)
			} : void 0);
		} catch (e) {
			e.check && (this.result = e.check), J("The file was not used", e);
		} finally {
			this.busy = "";
		}
	}
	resultView(e) {
		let t = e.stats || {}, n = Math.max(1, ...(e.topics || []).map((e) => e.pages));
		return v`<div class="m3-check-result" aria-live="polite">
      ${e.errors.length ? v`<div class="m3-banner m3-card error">${H("circle-alert")}<div><p><strong>${e.errors.length} ${e.errors.length === 1 ? "mistake" : "mistakes"} to fix before the file can be used</strong></p>
          <ul class="m3-msgs">${e.errors.map((e) => v`<li>${e}</li>`)}</ul>
          <md-text-button @click=${() => Gs(`Please fix these problems in the setup file and answer with the complete corrected file only:\n- ${e.errors.join("\n- ")}`, "Copied. Paste it into the same AI chat.")}>Copy as a request to the AI</md-text-button></div></div>` : v`<div class="m3-banner m3-card">${H("circle-check", "tone-positive")}<p><strong>The file can be used.</strong> ${t.roles} roles, ${t.topics} topics, ${t.tasks} tasks,
          ${t.personas} persona hypotheses${t.pages ? v`, and ${Ks(t.covered)} of the ${t.pages.toLocaleString("en")} pages in the page list get a topic` : ""}.</p></div>`}
      ${e.warnings?.length ? v`<div class="m3-banner m3-card">${H("info")}<div><p><strong>Worth a look</strong></p>
          <ul class="m3-msgs">${e.warnings.map((e) => v`<li>${e}</li>`)}</ul></div></div>` : x}
      ${e.topics?.length ? v`<h3 class="m3-subhead">Pages per topic</h3>
        <div class="m3-table-wrap"><table class="m3-table m3-topic-table"><thead><tr><th>Topic</th><th>Stage</th><th class="num">Pages</th><th>Example</th></tr></thead>
          <tbody>${e.topics.map((e) => v`<tr class=${e.pages ? "" : "muted"}><td>${e.topic}</td><td>${e.stage}</td>
            <td class="num"><span class="m3-bar-cell"><span class="m3-mini-bar" style=${`width:${Math.round(e.pages / n * 100)}%`}></span>${e.pages}</span></td>
            <td class="m3-path">${e.examples[0] || "–"}</td></tr>`)}
          ${e.unmatched?.count ? v`<tr class="m3-unmatched"><td><strong>No topic</strong></td><td>–</td><td class="num">${e.unmatched.count}</td>
            <td class="m3-path">${e.unmatched.examples.slice(0, 3).join(", ")}</td></tr>` : x}</tbody></table></div>` : x}
    </div>`;
	}
	versionsCard(e) {
		let t = B(), n = e.versions || [];
		return n.length ? v`<section class="m3-card">${G("history", "Versions")}
      <ul class="m3-list divided">${n.map((n, r) => v`<li class="m3-list-item">
        <span class="m3-lead">${r === 0 ? H("circle-check", "tone-positive") : H("history")}</span>
        <div class="m3-list-text"><div class="m3-list-headline">Version ${n.n}${r === 0 ? ", in use" : ""} · ${n.note}</div>
          <div class="m3-list-supporting">${t.fmtDateTime(n.at)} by ${n.by} · ${n.stats.topics} topics, ${n.stats.tasks} tasks, ${n.stats.personas} personas${n.stats.covered == null ? "" : `, ${Ks(n.stats.covered)} of pages covered`}</div></div>
        <span class="m3-row-actions">
          <md-text-button @click=${() => Us(`/api/sites/${e.id}/setup.yaml?v=${n.n}`)}>Download</md-text-button>
          ${r === 0 ? x : v`<md-text-button @click=${() => this.restore(n.n)}>Use again</md-text-button>`}</span>
      </li>`)}</ul></section>` : x;
	}
	async restore(e) {
		if (await window.uxaUI?.confirm({
			icon: "history",
			title: `Use version ${e} again?`,
			text: "It becomes a new version, and the analysis is rebuilt with it. Nothing is lost: the current version stays in the list.",
			confirm: "Use version " + e
		})) try {
			let t = await Hs("POST", `/api/sites/${this.site.id}/versions/${e}/restore`);
			this.site = t.site, await z()?.refresh("Rebuilding the analysis…"), window.uxaUI?.snackbar(`Version ${e} is in use again, as version ${t.version.n}`);
		} catch (e) {
			J("Could not use that version", e);
		}
	}
	followupCard(e) {
		let t = this.followup;
		if (!t) return x;
		let n = !t.visited_count && !t.sitemap_count;
		return v`<section class="m3-card">${G("search-x", "Pages without a topic")}
      ${n ? v`<p class="m3-body">${t.sitemap_pages ? "Every visited page and every page in the page list matches a rule." : "Every page visited in the last 30 days matches a rule."} Nothing to add.</p>` : v`<p class="m3-body">${t.visited_count ? v`<strong>${t.visited_count} visited ${t.visited_count === 1 ? "page" : "pages"}</strong> in the last 30 days` : ""}${t.visited_count && t.sitemap_count ? " and " : ""}${t.sitemap_count ? v`<strong>${t.sitemap_count} of ${t.sitemap_pages.toLocaleString("en")} pages</strong> in the page list` : ""} match no page rule,
          so the analysis can't tell what they are about. The follow-up prompt hands the current file and these pages to your AI assistant, which answers with an updated file to upload above.</p>
        <div class="m3-grid-2">
          ${t.visited.length ? v`<div><h3 class="m3-subhead">Most visited</h3><ul class="m3-path-list">${t.visited.slice(0, 8).map((e) => v`<li><span class="m3-path">${e.path}</span><span class="m3-hint">${e.visits} visits</span></li>`)}</ul></div>` : x}
          ${t.sitemap_unmatched.length ? v`<div><h3 class="m3-subhead">From the page list</h3><ul class="m3-path-list">${t.sitemap_unmatched.slice(0, 8).map((e) => v`<li><span class="m3-path">${e}</span></li>`)}</ul></div>` : x}
        </div>
        <div class="m3-actions start"><md-filled-tonal-button @click=${() => Gs(t.prompt, "Follow-up prompt copied. Paste it into your AI assistant.")}><span slot="icon">${H("content-copy")}</span>Copy the follow-up prompt</md-filled-tonal-button>
          <md-text-button @click=${() => Ws(t.prompt, `${e.id}-followup-prompt.txt`)}>Download it</md-text-button></div>`}
    </section>`;
	}
	async removeSite(e) {
		if (await window.uxaUI?.confirm({
			icon: "delete",
			title: `Remove ${e.name}?`,
			text: "The site disappears from the app for everyone. Its files and data are moved aside on the server, not deleted, so an admin can bring them back.",
			confirm: "Remove"
		})) try {
			await Hs("DELETE", `/api/sites/${e.id}`), await z()?.refresh(""), window.uxaUI?.snackbar(`${e.name} removed`), this.go("sites", "all");
		} catch (e) {
			J("Could not remove the site", e);
		}
	}
	sitePage() {
		let e = this.site, t = v`<md-text-button @click=${() => this.go("sites", "all")}><span slot="icon">${H("arrow-back")}</span>All sites</md-text-button>`;
		if (this.error) return v`${W("Site", void 0, t)}${this.errorCard()}`;
		if (!e || e.id !== this.item) return v`${W("Site", void 0, t)}<p class="m3-supporting">Loading…</p>`;
		let n = e.status === "active", r = e.persistent ? x : v`<section class="m3-card m3-banner">${H("circle-alert")}<p><strong>This server has no permanent storage.</strong>
      Sites added here and their setup files are lost at the next deploy. Attach a volume to the service to keep them.</p></section>`;
		if (!n) {
			let n = e.pages.count > 0;
			return v`${W(`Set up ${e.name}`, `${e.domain} · the site starts once its setup file passes the check.`, t)}${r}
        ${qs(1, "Name and address", "done", x, v`<p class="m3-body">${e.name} · ${e.domain}</p>`)}
        ${qs(2, "Page list", n ? "done" : "open", this.pagesBody(e), this.pagesBody(e))}
        ${qs(3, "Copy the prompt into an AI assistant", "open", this.promptBody(e))}
        ${qs(4, "Upload the answer and check it", "open", this.uploadBody(e))}
        <div class="m3-actions start"><md-text-button @click=${() => this.removeSite(e)}>Remove this site</md-text-button></div>`;
		}
		return v`${W(e.name, v`${e.domain}${e.builtin ? " · ships with the app" : ""}${e.overridden ? ", setup changed here" : ""}`, t)}${r}
      <section class="m3-card">${G("file-text", "Setup file", v`<span class="m3-head-actions">
          <md-outlined-button @click=${() => Us(`/api/sites/${e.id}/setup.yaml`)}><span slot="icon">${H("download")}</span>Download</md-outlined-button>
          ${this.uploadOpen ? x : v`<md-filled-tonal-button @click=${() => {
			this.uploadOpen = !0;
		}}><span slot="icon">${H("upload")}</span>Upload a new version</md-filled-tonal-button>`}</span>`)}
        <p class="m3-body">The topics, roles, tasks, goals and persona hypotheses of this site, in one file. Download it, change it (by hand or with an AI
          assistant) and upload it again. Changes made under Goals, Page mapping and Tasks stay on top of it.</p>
        ${this.uploadOpen ? v`<div class="m3-upload-area">${this.uploadBody(e)}
          <div class="m3-actions start"><md-text-button @click=${() => {
			this.uploadOpen = !1, this.answer = "", this.result = null;
		}}>Cancel</md-text-button></div></div>` : x}
      </section>
      ${this.followupCard(e)}
      ${this.versionsCard(e)}
      <section class="m3-card">${G("web", "Page list and first prompt")}
        ${this.pagesBody(e)}
        <div class="m3-actions start"><md-text-button @click=${() => this.copyPrompt(e)}>Copy the setup prompt again</md-text-button>
          <md-text-button @click=${() => Us("/api/sites/template")}>Download the empty template</md-text-button></div>
      </section>
      ${e.builtin ? x : v`<div class="m3-actions start"><md-text-button @click=${() => this.removeSite(e)}>Remove this site</md-text-button></div>`}`;
	}
	render() {
		return this.item === "new" ? this.newPage() : this.item ? this.sitePage() : this.listPage();
	}
};
// src/views/index.ts
customElements.define("uxa-sites", Js), window.uxaViews = {
	overview: "uxa-overview",
	personas: "uxa-personas",
	journeys: "uxa-journeys",
	jobs: "uxa-jobs",
	pains: "uxa-pains",
	trends: "uxa-trends",
	assumptions: "uxa-assumptions",
	orgs: "uxa-orgs",
	connectors: "uxa-connectors",
	privacy: "uxa-privacy",
	goals: "uxa-goals",
	"page-mapping": "uxa-page-mapping",
	"tasks-setup": "uxa-task-setup",
	conversions: "uxa-conversions",
	marketing: "uxa-marketing",
	users: "uxa-users",
	pages: "uxa-pages",
	alerts: "uxa-alerts",
	releases: "uxa-releases",
	backlog: "uxa-backlog",
	tracker: "uxa-tracker",
	sites: "uxa-sites"
};
var Ys = window.uxa;
if (Ys && Ys.data()) {
	let e = Ys.state();
	Ys.navigate(e.tab, e.scope);
}
// src/main.ts
i();
