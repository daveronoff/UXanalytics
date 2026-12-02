// src/themes.gen.ts
var e = [
	{
		id: "brand",
		label: "Brand",
		colors: ["#3c1192"]
	},
	{
		id: "blue",
		label: "Blue",
		colors: ["#4A96D2"]
	},
	{
		id: "teal",
		label: "Teal",
		colors: ["#4BBECF"]
	},
	{
		id: "magenta",
		label: "Magenta",
		colors: ["#DB5197"]
	},
	{
		id: "orange",
		label: "Orange",
		colors: ["#ff7d00"]
	},
	{
		id: "lime",
		label: "Lime",
		colors: ["#C8D400"]
	}
], t = (e, t) => {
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
})(e) : e, { is: m, defineProperty: h, getOwnPropertyDescriptor: ee, getOwnPropertyNames: te, getOwnPropertySymbols: ne, getPrototypeOf: re } = Object, ie = globalThis, ae = ie.trustedTypes, oe = ae ? ae.emptyScript : "", se = ie.reactiveElementPolyfillSupport, ce = (e, t) => e, le = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? oe : null;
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
}, ue = (e, t) => !m(e, t), de = {
	attribute: !0,
	type: String,
	converter: le,
	reflect: !1,
	useDefault: !1,
	hasChanged: ue
};
Symbol.metadata ??= Symbol("metadata"), ie.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var g = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = de) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && h(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = ee(this.prototype, e) ?? {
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
		return this.elementProperties.get(e) ?? de;
	}
	static _$Ei() {
		if (this.hasOwnProperty(ce("elementProperties"))) return;
		let e = re(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(ce("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ce("properties"))) {
			let e = this.properties, t = [...te(e), ...ne(e)];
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
			let i = (n.converter?.toAttribute === void 0 ? le : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? le : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ue)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
g.elementStyles = [], g.shadowRootOptions = { mode: "open" }, g[ce("elementProperties")] = /* @__PURE__ */ new Map(), g[ce("finalized")] = /* @__PURE__ */ new Map(), se?.({ ReactiveElement: g }), (ie.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var _ = globalThis, fe = (e) => e, pe = _.trustedTypes, me = pe ? pe.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, he = "$lit$", ge = `lit$${Math.random().toFixed(9).slice(2)}$`, _e = "?" + ge, ve = `<${_e}>`, ye = document, be = () => ye.createComment(""), xe = (e) => e === null || typeof e != "object" && typeof e != "function", Se = Array.isArray, Ce = (e) => Se(e) || typeof e?.[Symbol.iterator] == "function", we = "[ 	\n\f\r]", Te = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ee = /-->/g, De = />/g, Oe = RegExp(`>|${we}(?:([^\\s"'>=/]+)(${we}*=${we}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ke = /'/g, Ae = /"/g, je = /^(?:script|style|textarea|title)$/i, Me = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), v = Me(1), Ne = Me(2), y = Symbol.for("lit-noChange"), b = Symbol.for("lit-nothing"), Pe = /* @__PURE__ */ new WeakMap(), Fe = ye.createTreeWalker(ye, 129);
function Ie(e, t) {
	if (!Se(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return me === void 0 ? t : me.createHTML(t);
}
var Le = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = Te;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === Te ? c[1] === "!--" ? o = Ee : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = Oe) : (je.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = Oe) : o = De : o === Oe ? c[0] === ">" ? (o = i ?? Te, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? Oe : c[3] === "\"" ? Ae : ke) : o === Ae || o === ke ? o = Oe : o === Ee || o === De ? o = Te : (o = Oe, i = void 0);
		let d = o === Oe && e[t + 1].startsWith("/>") ? " " : "";
		a += o === Te ? n + ve : l >= 0 ? (r.push(s), n.slice(0, l) + he + n.slice(l) + ge + d) : n + ge + (l === -2 ? t : d);
	}
	return [Ie(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Re = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Le(t, n);
		if (this.el = e.createElement(l, r), Fe.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = Fe.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(he)) {
					let t = u[o++], n = i.getAttribute(e).split(ge), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ue : r[1] === "?" ? We : r[1] === "@" ? Ge : He
					}), i.removeAttribute(e);
				} else e.startsWith(ge) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (je.test(i.tagName)) {
					let e = i.textContent.split(ge), t = e.length - 1;
					if (t > 0) {
						i.textContent = pe ? pe.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], be()), Fe.nextNode(), c.push({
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
function ze(e, t, n = e, r) {
	if (t === y) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = xe(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = ze(e, i._$AS(e, t.values), i, r)), t;
}
var Be = class {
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
		Fe.currentNode = r;
		let i = Fe.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Ve(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ke(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = Fe.nextNode(), a++);
		}
		return Fe.currentNode = ye, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Ve = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = b, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = ze(this, e, t), xe(e) ? e === b || e == null || e === "" ? (this._$AH !== b && this._$AR(), this._$AH = b) : e !== this._$AH && e !== y && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? Ce(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== b && xe(this._$AH) ? this._$AA.nextSibling.data = e : this.T(ye.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Re.createElement(Ie(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Be(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Pe.get(e.strings);
		return t === void 0 && Pe.set(e.strings, t = new Re(e)), t;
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
}, He = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = b, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = b;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = ze(this, e, t, 0), a = !xe(e) || e !== this._$AH && e !== y, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = ze(this, r[n + o], t, o), s === y && (s = this._$AH[o]), a ||= !xe(s) || s !== this._$AH[o], s === b ? e = b : e !== b && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === b ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ue = class extends He {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === b ? void 0 : e;
	}
}, We = class extends He {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== b);
	}
}, Ge = class extends He {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = ze(this, e, t, 0) ?? b) === y) return;
		let n = this._$AH, r = e === b && n !== b || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== b && (n === b || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ke = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		ze(this, e);
	}
};
(0, _.litHtmlPolyfillSupport)?.(Re, Ve), (_.litHtmlVersions ??= []).push("3.3.3");
var qe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Ve(t.insertBefore(be(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Je = globalThis, x = class extends g {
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
		return y;
	}
};
x._$litElement$ = !0, x.finalized = !0, Je.litElementHydrateSupport?.({ LitElement: x }), (0, Je.litElementPolyfillSupport)?.({ LitElement: x }), (Je.litElementVersions ??= []).push("4.2.2");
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
		if (super(e), this.it = b, e.type !== Ye.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === b || e == null) return this._t = void 0, this.it = e;
		if (e === y) return e;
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
var S = Xe(Qe);
// node_modules/tslib/tslib.es6.mjs
function C(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// node_modules/@lit/reactive-element/decorators/custom-element.js
var w = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, $e = {
	attribute: !0,
	type: String,
	converter: le,
	reflect: !1,
	hasChanged: ue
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
function T(e) {
	return (t, n) => typeof n == "object" ? et(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function E(e) {
	return T({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var tt = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function D(e, t) {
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
function it(e) {
	return (t, n) => {
		let { slot: r, selector: i } = e ?? {}, a = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return tt(t, n, { get() {
			let t = (this.renderRoot?.querySelector(a))?.assignedElements(e) ?? [];
			return i === void 0 ? t : t.filter((e) => e.matches(i));
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-assigned-nodes.js
function at(e) {
	return (t, n) => {
		let { slot: r } = e ?? {}, i = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return tt(t, n, { get() {
			return (this.renderRoot?.querySelector(i))?.assignedNodes(e) ?? [];
		} });
	};
}
// node_modules/@material/web/internal/controller/attachable-controller.js
var ot = Symbol("attachableController"), st = new MutationObserver((e) => {
	for (let t of e) t.target[ot]?.hostConnected();
}), ct = class {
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
		this.host = e, this.onControlChange = t, this.currentControl = null, e.addController(this), e[ot] = this, st?.observe(e, { attributeFilter: ["for"] });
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
}, lt = [
	"focusin",
	"focusout",
	"pointerdown"
], ut = class extends x {
	constructor() {
		super(...arguments), this.visible = !1, this.inward = !1, this.attachableController = new ct(this, this.onControlChange.bind(this));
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
		if (!e[dt]) {
			switch (e.type) {
				default: return;
				case "focusin":
					this.visible = this.control?.matches(":focus-visible") ?? !1;
					break;
				case "focusout":
				case "pointerdown": this.visible = !1;
			}
			e[dt] = !0;
		}
	}
	onControlChange(e, t) {
		for (let n of lt) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
	update(e) {
		e.has("visible") && this.dispatchEvent(new Event("visibility-changed")), super.update(e);
	}
};
C([T({
	type: Boolean,
	reflect: !0
})], ut.prototype, "visible", void 0), C([T({
	type: Boolean,
	reflect: !0
})], ut.prototype, "inward", void 0);
var dt = Symbol("handledByFocusRing"), ft = d`:host{animation-delay:0s,calc(var(--md-focus-ring-duration, 600ms)*.25);animation-duration:calc(var(--md-focus-ring-duration, 600ms)*.25),calc(var(--md-focus-ring-duration, 600ms)*.75);animation-timing-function:cubic-bezier(0.2, 0, 0, 1);box-sizing:border-box;color:var(--md-focus-ring-color, var(--md-sys-color-secondary, #625b71));display:none;pointer-events:none;position:absolute}:host([visible]){display:flex}:host(:not([inward])){animation-name:outward-grow,outward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));inset:calc(-1*var(--md-focus-ring-outward-offset, 2px));outline:var(--md-focus-ring-width, 3px) solid currentColor}:host([inward]){animation-name:inward-grow,inward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border:var(--md-focus-ring-width, 3px) solid currentColor;inset:var(--md-focus-ring-inward-offset, 0px)}@keyframes outward-grow{from{outline-width:0}to{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes outward-shrink{from{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-grow{from{border-width:0}to{border-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-shrink{from{border-width:var(--md-focus-ring-active-width, 8px)}}@media(prefers-reduced-motion){:host{animation:none}}
`;
ft.styleSheet;
// node_modules/@material/web/focus/md-focus-ring.js
var pt = class extends ut {};
pt.styles = [ft], pt = C([w("md-focus-ring")], pt);
// node_modules/lit-html/directives/class-map.js
var O = Xe(class extends Ze {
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
		return y;
	}
}), k = {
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
var ht = 450, gt = 225, _t = .2, vt = 10, yt = 75, bt = .35, xt = "::after", St = "forwards", A;
(function(e) {
	e[e.INACTIVE = 0] = "INACTIVE", e[e.TOUCH_DELAY = 1] = "TOUCH_DELAY", e[e.HOLDING = 2] = "HOLDING", e[e.WAITING_FOR_CLICK = 3] = "WAITING_FOR_CLICK";
})(A ||= {});
var Ct = [
	"click",
	"contextmenu",
	"pointercancel",
	"pointerdown",
	"pointerenter",
	"pointerleave",
	"pointerup"
], wt = 150, Tt = window.matchMedia("(forced-colors: active)"), Et = class extends x {
	constructor() {
		super(...arguments), this.disabled = !1, this.hovered = !1, this.pressed = !1, this.rippleSize = "", this.rippleScale = "", this.initialSize = 0, this.state = A.INACTIVE, this.attachableController = new ct(this, this.onControlChange.bind(this));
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
		return v`<div class="surface ${O({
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
		this.shouldReactToEvent(e) && (this.hovered = !1, this.state !== A.INACTIVE && this.endPressAnimation());
	}
	handlePointerup(e) {
		this.shouldReactToEvent(e) && (this.state === A.HOLDING ? this.state = A.WAITING_FOR_CLICK : this.state === A.TOUCH_DELAY && (this.state = A.WAITING_FOR_CLICK, this.startPressAnimation(this.rippleStartEvent)));
	}
	async handlePointerdown(e) {
		this.shouldReactToEvent(e) && (this.rippleStartEvent = e, this.isTouch(e) ? (this.state = A.TOUCH_DELAY, await new Promise((e) => {
			setTimeout(e, wt);
		}), this.state === A.TOUCH_DELAY && (this.state = A.HOLDING, this.startPressAnimation(e))) : (this.state = A.WAITING_FOR_CLICK, this.startPressAnimation(e)));
	}
	handleClick() {
		this.disabled || (this.state === A.WAITING_FOR_CLICK ? this.endPressAnimation() : this.state === A.INACTIVE && (this.startPressAnimation(), this.endPressAnimation()));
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
			easing: k.STANDARD,
			fill: St
		});
	}
	async endPressAnimation() {
		this.rippleStartEvent = void 0, this.state = A.INACTIVE;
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
C([T({
	type: Boolean,
	reflect: !0
})], Et.prototype, "disabled", void 0), C([E()], Et.prototype, "hovered", void 0), C([E()], Et.prototype, "pressed", void 0), C([D(".surface")], Et.prototype, "mdRoot", void 0);
// node_modules/@material/web/ripple/internal/ripple-styles.cssresult.js
var Dt = d`:host{display:flex;margin:auto;pointer-events:none}:host([disabled]){display:none}@media(forced-colors: active){:host{display:none}}:host,.surface{border-radius:inherit;position:absolute;inset:0;overflow:hidden}.surface{-webkit-tap-highlight-color:rgba(0,0,0,0)}.surface::before,.surface::after{content:"";opacity:0;position:absolute}.surface::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));inset:0;transition:opacity 15ms linear,background-color 15ms linear}.surface::after{background:radial-gradient(closest-side, var(--md-ripple-pressed-color, var(--md-sys-color-on-surface, #1d1b20)) max(100% - 70px, 65%), transparent 100%);transform-origin:center center;transition:opacity 375ms linear}.hovered::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-ripple-hover-opacity, 0.08)}.pressed::after{opacity:var(--md-ripple-pressed-opacity, 0.12);transition-duration:105ms}
`;
Dt.styleSheet;
// node_modules/@material/web/ripple/ripple.js
var Ot = class extends Et {};
Ot.styles = [Dt], Ot = C([w("md-ripple")], Ot);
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
var j = Symbol("internals"), Jt = Symbol("privateInternals");
function Yt(e) {
	class t extends e {
		get [j]() {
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
			return this[j].form;
		}
		get labels() {
			return this[j].labels;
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
			super.requestUpdate(e, t, n), this[j].setFormValue(this[Xt](), this[Zt]());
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
	return t.formAssociated = !0, C([T({ noAccessor: !0 })], t.prototype, "name", null), C([T({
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
				let t = this.type === "reset", n = this.type === "submit", r = this[j], { form: i } = r;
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
	return C([T()], t.prototype, "type", void 0), C([T({ reflect: !0 })], t.prototype, "value", void 0), t;
}
// node_modules/@material/web/iconbutton/internal/icon-button.js
var en = zt($t(Qt(Yt(x)))), M = class extends en {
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
		let e = this.href ? jt`div` : jt`button`, { ariaLabel: t, ariaHasPopup: n, ariaExpanded: r } = this, i = t && this.ariaLabelSelected, a = this.toggle ? this.selected : b, o = b;
		return this.href || (o = i && this.selected ? this.ariaLabelSelected : t), Nt`<${e}
        class="icon-button ${O(this.getRenderClasses())}"
        id="button"
        aria-label="${o || b}"
        aria-haspopup="${!this.href && n || b}"
        aria-expanded="${!this.href && r || b}"
        aria-pressed="${a}"
        aria-disabled=${!this.href && this.softDisabled || b}
        ?disabled="${!this.href && this.disabled}">
        ${this.renderFocusRing()}
        ${this.renderRipple()}
        ${this.selected ? b : this.renderIcon()}
        ${this.selected ? this.renderSelectedIcon() : b}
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
        download="${this.download || b}"
        target="${this.target || b}"
        aria-label="${e || b}">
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
      for=${this.href ? "link" : b}
      ?disabled="${e}"></md-ripple>`;
	}
	connectedCallback() {
		this.flipIcon = Ut(this, this.flipIconInRtl), super.connectedCallback();
	}
};
M.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, C([T({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], M.prototype, "softDisabled", void 0), C([T({
	type: Boolean,
	attribute: "flip-icon-in-rtl"
})], M.prototype, "flipIconInRtl", void 0), C([T()], M.prototype, "href", void 0), C([T()], M.prototype, "download", void 0), C([T()], M.prototype, "target", void 0), C([T({ attribute: "aria-label-selected" })], M.prototype, "ariaLabelSelected", void 0), C([T({ type: Boolean })], M.prototype, "toggle", void 0), C([T({
	type: Boolean,
	reflect: !0
})], M.prototype, "selected", void 0), C([E()], M.prototype, "flipIcon", void 0);
// node_modules/@material/web/iconbutton/internal/shared-styles.cssresult.js
var tn = d`:host{display:inline-flex;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0);height:var(--_container-height);width:var(--_container-width);justify-content:center}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) max(0px,(48px - var(--_container-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){pointer-events:none}.icon-button{place-items:center;background:none;border:none;box-sizing:border-box;cursor:pointer;display:flex;place-content:center;outline:none;padding:0;position:relative;text-decoration:none;user-select:none;z-index:0;flex:1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.icon ::slotted(*){font-size:var(--_icon-size);height:var(--_icon-size);width:var(--_icon-size);font-weight:inherit}md-ripple{z-index:-1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.flip-icon .icon{transform:scaleX(-1)}.icon{display:inline-flex}.link{display:grid;height:100%;outline:none;place-items:center;position:absolute;width:100%}.touch{position:absolute;height:max(48px,100%);width:max(48px,100%)}:host([touch-target=none]) .touch{display:none}@media(forced-colors: active){:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1}}
`;
tn.styleSheet;
// node_modules/@material/web/iconbutton/internal/standard-styles.cssresult.js
var nn = d`:host{--_disabled-icon-color: var(--md-icon-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-icon-button-disabled-icon-opacity, 0.38);--_icon-size: var(--md-icon-button-icon-size, 24px);--_selected-focus-icon-color: var(--md-icon-button-selected-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-icon-color: var(--md-icon-button-selected-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-color: var(--md-icon-button-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-opacity: var(--md-icon-button-selected-hover-state-layer-opacity, 0.08);--_selected-icon-color: var(--md-icon-button-selected-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-icon-color: var(--md-icon-button-selected-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-color: var(--md-icon-button-selected-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-opacity: var(--md-icon-button-selected-pressed-state-layer-opacity, 0.12);--_state-layer-height: var(--md-icon-button-state-layer-height, 40px);--_state-layer-shape: var(--md-icon-button-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));--_state-layer-width: var(--md-icon-button-state-layer-width, 40px);--_focus-icon-color: var(--md-icon-button-focus-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-icon-color: var(--md-icon-button-hover-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-color: var(--md-icon-button-hover-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-opacity: var(--md-icon-button-hover-state-layer-opacity, 0.08);--_icon-color: var(--md-icon-button-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-icon-button-pressed-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-color: var(--md-icon-button-pressed-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-opacity: var(--md-icon-button-pressed-state-layer-opacity, 0.12);--_container-shape-start-start: 0;--_container-shape-start-end: 0;--_container-shape-end-end: 0;--_container-shape-end-start: 0;--_container-height: 0;--_container-width: 0;height:var(--_state-layer-height);width:var(--_state-layer-width)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_state-layer-height))/2) max(0px,(48px - var(--_state-layer-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_state-layer-shape);--md-focus-ring-shape-start-end: var(--_state-layer-shape);--md-focus-ring-shape-end-end: var(--_state-layer-shape);--md-focus-ring-shape-end-start: var(--_state-layer-shape)}.standard{background-color:rgba(0,0,0,0);color:var(--_icon-color);--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}.standard:hover{color:var(--_hover-icon-color)}.standard:focus{color:var(--_focus-icon-color)}.standard:active{color:var(--_pressed-icon-color)}.standard:is(:disabled,[aria-disabled=true]){color:var(--_disabled-icon-color)}md-ripple{border-radius:var(--_state-layer-shape)}.standard:is(:disabled,[aria-disabled=true]){opacity:var(--_disabled-icon-opacity)}.selected:not(:disabled,[aria-disabled=true]){color:var(--_selected-icon-color)}.selected:not(:disabled,[aria-disabled=true]):hover{color:var(--_selected-hover-icon-color)}.selected:not(:disabled,[aria-disabled=true]):focus{color:var(--_selected-focus-icon-color)}.selected:not(:disabled,[aria-disabled=true]):active{color:var(--_selected-pressed-icon-color)}.selected{--md-ripple-hover-color: var(--_selected-hover-state-layer-color);--md-ripple-hover-opacity: var(--_selected-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_selected-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_selected-pressed-state-layer-opacity)}
`;
nn.styleSheet;
// node_modules/@material/web/iconbutton/icon-button.js
var rn = class extends M {
	getRenderClasses() {
		return {
			...super.getRenderClasses(),
			standard: !0
		};
	}
};
rn.styles = [tn, nn], rn = C([w("md-icon-button")], rn);
// node_modules/@material/web/elevation/internal/elevation.js
var an = class extends x {
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	render() {
		return v`<span class="shadow"></span>`;
	}
}, on = d`:host,.shadow,.shadow::before,.shadow::after{border-radius:inherit;inset:0;position:absolute;transition-duration:inherit;transition-property:inherit;transition-timing-function:inherit}:host{display:flex;pointer-events:none;transition-property:box-shadow,opacity}.shadow::before,.shadow::after{content:"";transition-property:box-shadow,opacity;--_level: var(--md-elevation-level, 0);--_shadow-color: var(--md-elevation-shadow-color, var(--md-sys-color-shadow, #000))}.shadow::before{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 3,1) + 2*clamp(0,var(--_level) - 4,1))) calc(1px*(2*clamp(0,var(--_level),1) + clamp(0,var(--_level) - 2,1) + clamp(0,var(--_level) - 4,1))) 0px var(--_shadow-color);opacity:.3}.shadow::after{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 1,1) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(3*clamp(0,var(--_level),2) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(clamp(0,var(--_level),4) + 2*clamp(0,var(--_level) - 4,1))) var(--_shadow-color);opacity:.15}
`;
on.styleSheet;
// node_modules/@material/web/elevation/elevation.js
var sn = class extends an {};
sn.styles = [on], sn = C([w("md-elevation")], sn);
// node_modules/lit-html/directives/style-map.js
var cn = "important", ln = " !" + cn, un = Xe(class extends Ze {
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
				let t = typeof r == "string" && r.endsWith(ln);
				e.includes("-") || t ? n.setProperty(e, t ? r.slice(0, -11) : r, t ? cn : "") : n[e] = r;
			}
		}
		return y;
	}
});
// node_modules/@material/web/list/internal/list-navigation-helpers.js
function dn(e, t = N) {
	let n = mn(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function fn(e, t = N) {
	let n = hn(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function pn(e, t = N) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (r.tabIndex === 0 && t(r)) return {
			item: r,
			index: n
		};
	}
	return null;
}
function mn(e, t = N) {
	for (let n of e) if (t(n)) return n;
	return null;
}
function hn(e, t = N) {
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		if (t(r)) return r;
	}
	return null;
}
function gn(e, t, n = N, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (i + t) % e.length;
		if (a < t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function _n(e, t, n = N, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (t - i + e.length) % e.length;
		if (a > t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function vn(e, t, n = N, r = !0) {
	if (t) {
		let i = gn(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return dn(e, n);
}
function yn(e, t, n = N, r = !0) {
	if (t) {
		let i = _n(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return fn(e, n);
}
function N(e) {
	return !e.disabled;
}
// node_modules/@material/web/list/internal/list-controller.js
var P = {
	ArrowDown: "ArrowDown",
	ArrowLeft: "ArrowLeft",
	ArrowUp: "ArrowUp",
	ArrowRight: "ArrowRight",
	Home: "Home",
	End: "End"
}, bn = class {
	constructor(e) {
		this.handleKeydown = (e) => {
			let t = e.key;
			if (e.defaultPrevented || !this.isNavigableKey(t)) return;
			let n = this.items;
			if (!n.length) return;
			let r = pn(n, this.isActivatable);
			e.preventDefault();
			let i = this.isRtl(), a = i ? P.ArrowRight : P.ArrowLeft, o = i ? P.ArrowLeft : P.ArrowRight, s = null;
			switch (t) {
				case P.ArrowDown:
				case o:
					s = vn(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case P.ArrowUp:
				case a:
					s = yn(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case P.Home:
					s = dn(n, this.isActivatable);
					break;
				case P.End: s = fn(n, this.isActivatable);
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
			let n = mn(e, this.isActivatable);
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
		let e = this.items, t = pn(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), vn(e, t, this.isActivatable, this.wrapNavigation());
	}
	activatePreviousItem() {
		let e = this.items, t = pn(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), yn(e, t, this.isActivatable, this.wrapNavigation());
	}
};
// node_modules/@material/web/menu/internal/controllers/shared.js
function xn(e, t) {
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
var Sn = xn, Cn = {
	SPACE: "Space",
	ENTER: "Enter"
}, wn = {
	CLICK_SELECTION: "click-selection",
	KEYDOWN: "keydown"
}, Tn = {
	ESCAPE: "Escape",
	SPACE: Cn.SPACE,
	ENTER: Cn.ENTER
};
function En(e) {
	return Object.values(Tn).some((t) => t === e);
}
function Dn(e, t) {
	let n = new Event("md-contains", {
		bubbles: !0,
		composed: !0
	}), r = [], i = (e) => {
		r = e.composedPath();
	};
	return t.addEventListener("md-contains", i), e.dispatchEvent(n), t.removeEventListener("md-contains", i), r.length > 0;
}
var On = {
	NONE: "none",
	LIST_ROOT: "list-root",
	FIRST_ITEM: "first-item",
	LAST_ITEM: "last-item"
}, kn = {
	END_START: "end-start",
	END_END: "end-end",
	START_START: "start-start",
	START_END: "start-end"
}, An = class {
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
		let ee = window.innerHeight - h.bottom, te = window.innerWidth - h.right;
		this.surfaceStylesInternal = {
			display: "block",
			opacity: "0"
		}, this.host.requestUpdate(), await this.host.updateComplete, e.popover && e.isConnected && e.showPopover();
		let ne = e.getSurfacePositionClientRect ? e.getSurfacePositionClientRect() : e.getBoundingClientRect(), re = t.getSurfacePositionClientRect ? t.getSurfacePositionClientRect() : t.getBoundingClientRect(), [ie, ae] = d.split("-"), [oe, se] = u.split("-"), ce = getComputedStyle(e).direction === "ltr", { blockInset: le, blockOutOfBoundsCorrection: ue, surfaceBlockProperty: de } = this.calculateBlock({
			surfaceRect: ne,
			anchorRect: re,
			anchorBlock: oe,
			surfaceBlock: ie,
			yOffset: o,
			positioning: i,
			windowInnerHeight: p,
			blockScrollbarHeight: ee
		});
		if (ue && !s) {
			let e = ie === "start" ? "end" : "start", t = oe === "start" ? "end" : "start", n = this.calculateBlock({
				surfaceRect: ne,
				anchorRect: re,
				anchorBlock: t,
				surfaceBlock: e,
				yOffset: o,
				positioning: i,
				windowInnerHeight: p,
				blockScrollbarHeight: ee
			});
			ue > n.blockOutOfBoundsCorrection && (le = n.blockInset, ue = n.blockOutOfBoundsCorrection, de = n.surfaceBlockProperty);
		}
		let { inlineInset: g, inlineOutOfBoundsCorrection: _, surfaceInlineProperty: fe } = this.calculateInline({
			surfaceRect: ne,
			anchorRect: re,
			anchorInline: se,
			surfaceInline: ae,
			xOffset: a,
			positioning: i,
			isLTR: ce,
			windowInnerWidth: f,
			inlineScrollbarWidth: te
		});
		if (_ && !c) {
			let e = ae === "start" ? "end" : "start", t = se === "start" ? "end" : "start", n = this.calculateInline({
				surfaceRect: ne,
				anchorRect: re,
				anchorInline: t,
				surfaceInline: e,
				xOffset: a,
				positioning: i,
				isLTR: ce,
				windowInnerWidth: f,
				inlineScrollbarWidth: te
			});
			Math.abs(_) > Math.abs(n.inlineOutOfBoundsCorrection) && (g = n.inlineInset, _ = n.inlineOutOfBoundsCorrection, fe = n.surfaceInlineProperty);
		}
		l === "move" && (le -= ue, g -= _), this.surfaceStylesInternal = {
			display: "block",
			opacity: "1",
			[de]: `${le}px`,
			[fe]: `${g}px`
		}, l === "resize" && (ue && (this.surfaceStylesInternal.height = `${ne.height - ue}px`), _ && (this.surfaceStylesInternal.width = `${ne.width - _}px`)), this.host.requestUpdate();
	}
	calculateBlock(e) {
		let { surfaceRect: t, anchorRect: n, anchorBlock: r, surfaceBlock: i, yOffset: a, positioning: o, windowInnerHeight: s, blockScrollbarHeight: c } = e, l = +(o === "fixed" || o === "document"), u = +(o === "document"), d = +(i === "start"), f = +(i === "end"), p = (r === i ? 0 : 1) * n.height + a, m = d * n.top + f * (s - n.bottom - c), h = d * window.scrollY - f * window.scrollY, ee = Math.abs(Math.min(0, s - m - p - t.height));
		return {
			blockInset: l * m + u * h + p,
			blockOutOfBoundsCorrection: ee,
			surfaceBlockProperty: i === "start" ? "inset-block-start" : "inset-block-end"
		};
	}
	calculateInline(e) {
		let { isLTR: t, surfaceInline: n, anchorInline: r, anchorRect: i, surfaceRect: a, xOffset: o, positioning: s, windowInnerWidth: c, inlineScrollbarWidth: l } = e, u = +(s === "fixed" || s === "document"), d = +(s === "document"), f = +!!t, p = +!t, m = +(n === "start"), h = +(n === "end"), ee = (r === n ? 0 : 1) * i.width + o, te = m * i.left + h * (c - i.right - l), ne = m * (c - i.right - l) + h * i.left, re = f * te + p * ne, ie = m * window.scrollX - h * window.scrollX, ae = h * window.scrollX - m * window.scrollX, oe = f * ie + p * ae, se = Math.abs(Math.min(0, c - re - ee - a.width)), ce = u * re + ee + d * oe, le = n === "start" ? "inset-inline-start" : "inset-inline-end";
		return (s === "document" || s === "fixed") && (le = n === "start" && t || n === "end" && !t ? "left" : "right"), {
			inlineInset: ce,
			inlineOutOfBoundsCorrection: se,
			surfaceInlineProperty: le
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
}, F = {
	INDEX: 0,
	ITEM: 1,
	TEXT: 2
}, jn = class {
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
		]), this.lastActiveRecord = this.typeaheadRecords.find((e) => e[F.ITEM].tabIndex === 0) ?? null, this.lastActiveRecord && (this.lastActiveRecord[F.ITEM].tabIndex = -1), this.typeahead(e)));
	}
	typeahead(e) {
		if (e.defaultPrevented) return;
		if (clearTimeout(this.cancelTypeaheadTimeout), e.code === "Enter" || e.code.startsWith("Arrow") || e.code === "Escape") {
			this.endTypeahead(), this.lastActiveRecord && (this.lastActiveRecord[F.ITEM].tabIndex = -1);
			return;
		}
		e.code === "Space" && e.preventDefault(), this.cancelTypeaheadTimeout = setTimeout(this.endTypeahead, this.getProperties().typeaheadBufferTime), this.typaheadBuffer += e.key.toLowerCase();
		let t = this.lastActiveRecord ? this.lastActiveRecord[F.INDEX] : -1, n = this.typeaheadRecords.length, r = (e) => (e[F.INDEX] + n - t) % n, i = this.typeaheadRecords.filter((e) => !e[F.ITEM].disabled && e[F.TEXT].startsWith(this.typaheadBuffer)).sort((e, t) => r(e) - r(t));
		if (i.length === 0) {
			clearTimeout(this.cancelTypeaheadTimeout), this.lastActiveRecord && (this.lastActiveRecord[F.ITEM].tabIndex = -1), this.endTypeahead();
			return;
		}
		let a = this.typaheadBuffer.length === 1, o;
		o = this.lastActiveRecord === i[0] && a ? i[1] ?? i[0] : i[0], this.lastActiveRecord && (this.lastActiveRecord[F.ITEM].tabIndex = -1), this.lastActiveRecord = o, o[F.ITEM].tabIndex = 0, o[F.ITEM].focus();
	}
}, Mn = /* @__PURE__ */ new Set([
	P.ArrowDown,
	P.ArrowUp,
	P.Home,
	P.End
]), Nn = /* @__PURE__ */ new Set([
	P.ArrowLeft,
	P.ArrowRight,
	...Mn
]);
function Pn(e = document) {
	let t = e.activeElement;
	for (; t && t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
var I = class extends x {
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
		super(), this.anchor = "", this.positioning = "absolute", this.quick = !1, this.hasOverflow = !1, this.open = !1, this.xOffset = 0, this.yOffset = 0, this.noHorizontalFlip = !1, this.noVerticalFlip = !1, this.typeaheadDelay = 200, this.anchorCorner = kn.END_START, this.menuCorner = kn.START_START, this.stayOpenOnOutsideClick = !1, this.stayOpenOnFocusout = !1, this.skipRestoreFocus = !1, this.defaultFocus = On.FIRST_ITEM, this.noNavigationWrap = !1, this.typeaheadActive = !0, this.isSubmenu = !1, this.pointerPath = [], this.isRepositioning = !1, this.openCloseAnimationSignal = mt(), this.listController = new bn({
			isItem: (e) => e.hasAttribute("md-menu-item"),
			getPossibleItems: () => this.slotItems,
			isRtl: () => getComputedStyle(this).direction === "rtl",
			deactivateItem: (e) => {
				e.selected = !1, e.tabIndex = -1;
			},
			activateItem: (e) => {
				e.selected = !0, e.tabIndex = 0;
			},
			isNavigableKey: (e) => this.isSubmenu ? e === (getComputedStyle(this).direction === "rtl" ? P.ArrowLeft : P.ArrowRight) || Mn.has(e) : Nn.has(e),
			wrapNavigation: () => !this.noNavigationWrap
		}), this.lastFocusedElement = null, this.typeaheadController = new jn(() => ({
			getItems: () => this.items,
			typeaheadBufferTime: this.typeaheadDelay,
			active: this.typeaheadActive
		})), this.currentAnchorElement = null, this.internals = this.attachInternals(), this.menuPositionController = new An(this, () => ({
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
				if (Dn(e.relatedTarget, this) || this.pointerPath.length !== 0 && Dn(e.relatedTarget, t)) return;
			} else if (this.pointerPath.includes(this)) return;
			let n = this.skipRestoreFocus;
			this.skipRestoreFocus = !0, this.close(), await this.updateComplete, this.skipRestoreFocus = n;
		}, this.onOpened = async () => {
			this.lastFocusedElement = Pn();
			let e = this.items, t = pn(e);
			t && this.defaultFocus !== On.NONE && (t.item.tabIndex = -1);
			let n = !this.quick;
			switch (this.quick ? this.dispatchEvent(new Event("opening")) : n = !!await this.animateOpen(), this.defaultFocus) {
				case On.FIRST_ITEM:
					let t = mn(e);
					t && (t.tabIndex = 0, t.focus(), await t.updateComplete);
					break;
				case On.LAST_ITEM:
					let n = hn(e);
					n && (n.tabIndex = 0, n.focus(), await n.updateComplete);
					break;
				case On.LIST_ROOT:
					this.focus();
					break;
				default:
				case On.NONE:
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
        class="menu ${O(this.getSurfaceClasses())}"
        style=${un(this.menuPositionController.surfaceStyles)}
        popover=${this.positioning === "popover" ? "manual" : b}>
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
		e.target === this && !e.defaultPrevented && En(e.code) && (e.preventDefault(), this.close()), this.typeaheadController.onKeydown(e);
	}
	async animateOpen() {
		let e = this.surfaceEl, t = this.slotEl;
		if (!e || !t) return !0;
		let n = this.openDirection;
		this.dispatchEvent(new Event("opening")), e.classList.toggle("animating", !0);
		let r = this.openCloseAnimationSignal.start(), i = e.offsetHeight, a = n === "UP", o = this.items, s = 250 / o.length, c = e.animate([{ height: "0px" }, { height: `${i}px` }], {
			duration: 500,
			easing: k.EMPHASIZED
		}), l = t.animate([{ transform: a ? `translateY(-${i}px)` : "" }, { transform: "" }], {
			duration: 500,
			easing: k.EMPHASIZED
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
			easing: k.EMPHASIZED_ACCELERATE
		}), u = r.animate([{ transform: "" }, { transform: i ? `translateY(-${o * .65}px)` : "" }], {
			duration: 150,
			easing: k.EMPHASIZED_ACCELERATE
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
C([D(".menu")], I.prototype, "surfaceEl", void 0), C([D("slot")], I.prototype, "slotEl", void 0), C([T()], I.prototype, "anchor", void 0), C([T()], I.prototype, "positioning", void 0), C([T({ type: Boolean })], I.prototype, "quick", void 0), C([T({
	type: Boolean,
	attribute: "has-overflow"
})], I.prototype, "hasOverflow", void 0), C([T({
	type: Boolean,
	reflect: !0
})], I.prototype, "open", void 0), C([T({
	type: Number,
	attribute: "x-offset"
})], I.prototype, "xOffset", void 0), C([T({
	type: Number,
	attribute: "y-offset"
})], I.prototype, "yOffset", void 0), C([T({
	type: Boolean,
	attribute: "no-horizontal-flip"
})], I.prototype, "noHorizontalFlip", void 0), C([T({
	type: Boolean,
	attribute: "no-vertical-flip"
})], I.prototype, "noVerticalFlip", void 0), C([T({
	type: Number,
	attribute: "typeahead-delay"
})], I.prototype, "typeaheadDelay", void 0), C([T({ attribute: "anchor-corner" })], I.prototype, "anchorCorner", void 0), C([T({ attribute: "menu-corner" })], I.prototype, "menuCorner", void 0), C([T({
	type: Boolean,
	attribute: "stay-open-on-outside-click"
})], I.prototype, "stayOpenOnOutsideClick", void 0), C([T({
	type: Boolean,
	attribute: "stay-open-on-focusout"
})], I.prototype, "stayOpenOnFocusout", void 0), C([T({
	type: Boolean,
	attribute: "skip-restore-focus"
})], I.prototype, "skipRestoreFocus", void 0), C([T({ attribute: "default-focus" })], I.prototype, "defaultFocus", void 0), C([T({
	type: Boolean,
	attribute: "no-navigation-wrap"
})], I.prototype, "noNavigationWrap", void 0), C([it({ flatten: !0 })], I.prototype, "slotItems", void 0), C([E()], I.prototype, "typeaheadActive", void 0);
// node_modules/@material/web/menu/internal/menu-styles.cssresult.js
var Fn = d`:host{--md-elevation-level: var(--md-menu-container-elevation, 2);--md-elevation-shadow-color: var(--md-menu-container-shadow-color, var(--md-sys-color-shadow, #000));min-width:112px;color:unset;display:contents}md-focus-ring{--md-focus-ring-shape: var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px))}.menu{border-radius:var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px));display:none;inset:auto;border:none;padding:0px;overflow:visible;background-color:rgba(0,0,0,0);color:inherit;opacity:0;z-index:20;position:absolute;user-select:none;max-height:inherit;height:inherit;min-width:inherit;max-width:inherit;scrollbar-width:inherit}.menu::backdrop{display:none}.fixed{position:fixed}.items{display:block;list-style-type:none;margin:0;outline:none;box-sizing:border-box;background-color:var(--md-menu-container-color, var(--md-sys-color-surface-container, #f3edf7));height:inherit;max-height:inherit;overflow:auto;min-width:inherit;max-width:inherit;border-radius:inherit;scrollbar-width:inherit}.item-padding{padding-block:var(--md-menu-top-space, 8px) var(--md-menu-bottom-space, 8px)}.has-overflow:not([popover]) .items{overflow:visible}.has-overflow.animating .items,.animating .items{overflow:hidden}.has-overflow.animating .items{pointer-events:none}.animating ::slotted(.md-menu-hidden){opacity:0}slot{display:block;height:inherit;max-height:inherit}::slotted(:is(md-divider,[role=separator])){margin:8px 0}@media(forced-colors: active){.menu{border-style:solid;border-color:CanvasText;border-width:1px}}
`;
Fn.styleSheet;
// node_modules/@material/web/menu/menu.js
var In = class extends I {};
In.styles = [Fn], In = C([w("md-menu")], In);
// node_modules/@material/web/labs/item/internal/item.js
var Ln = class extends x {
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
		for (let n of this.textSlots) if (Rn(n) && (t += 1), t > 1) {
			e = !0;
			break;
		}
		this.multiline = e;
	}
};
C([T({
	type: Boolean,
	reflect: !0
})], Ln.prototype, "multiline", void 0), C([rt(".text slot")], Ln.prototype, "textSlots", void 0);
function Rn(e) {
	for (let t of e.assignedNodes({ flatten: !0 })) {
		let e = t.nodeType === Node.ELEMENT_NODE, n = t.nodeType === Node.TEXT_NODE && t.textContent?.match(/\S/);
		if (e || n) return !0;
	}
	return !1;
}
// node_modules/@material/web/labs/item/internal/item-styles.cssresult.js
var zn = d`:host{color:var(--md-sys-color-on-surface, #1d1b20);font-family:var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-large-size, 1rem);font-weight:var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-large-line-height, 1.5rem);align-items:center;box-sizing:border-box;display:flex;gap:16px;min-height:56px;overflow:hidden;padding:12px 16px;position:relative;text-overflow:ellipsis}:host([multiline]){min-height:72px}[name=overline]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-medium-size, 0.875rem);font-weight:var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-medium-line-height, 1.25rem)}[name=trailing-supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=container]::slotted(*){inset:0;position:absolute}.default-slot{display:inline}.default-slot,.text ::slotted(*){overflow:hidden;text-overflow:ellipsis}.text{display:flex;flex:1;flex-direction:column;overflow:hidden}
`;
zn.styleSheet;
// node_modules/@material/web/labs/item/item.js
var Bn = class extends Ln {};
Bn.styles = [zn], Bn = C([w("md-item")], Bn);
// node_modules/@material/web/menu/internal/controllers/menuItemController.js
var Vn = class {
	constructor(e, t) {
		this.host = e, this.internalTypeaheadText = null, this.onClick = () => {
			this.host.keepOpen || this.host.dispatchEvent(Sn(this.host, { kind: wn.CLICK_SELECTION }));
		}, this.onKeydown = (e) => {
			if (this.host.href && e.code === "Enter") {
				let e = this.getInteractiveElement();
				e instanceof HTMLAnchorElement && e.click();
			}
			if (e.defaultPrevented) return;
			let t = e.code;
			this.host.keepOpen && t !== "Escape" || En(t) && (e.preventDefault(), this.host.dispatchEvent(Sn(this.host, {
				kind: wn.KEYDOWN,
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
}, Hn = zt(x), L = class extends Hn {
	constructor() {
		super(...arguments), this.disabled = !1, this.type = "menuitem", this.href = "", this.target = "", this.keepOpen = !1, this.selected = !1, this.menuItemController = new Vn(this, {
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
		let r = t && this.target ? this.target : b;
		return Nt`
      <${n}
        id="item"
        tabindex=${this.disabled && !t ? -1 : 0}
        role=${this.menuItemController.role}
        aria-label=${this.ariaLabel || b}
        aria-selected=${this.ariaSelected || b}
        aria-checked=${this.ariaChecked || b}
        aria-expanded=${this.ariaExpanded || b}
        aria-haspopup=${this.ariaHasPopup || b}
        class="list-item ${O(this.getRenderClasses())}"
        href=${this.href || b}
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
L.shadowRootOptions = {
	...x.shadowRootOptions,
	delegatesFocus: !0
}, C([T({
	type: Boolean,
	reflect: !0
})], L.prototype, "disabled", void 0), C([T()], L.prototype, "type", void 0), C([T()], L.prototype, "href", void 0), C([T()], L.prototype, "target", void 0), C([T({
	type: Boolean,
	attribute: "keep-open"
})], L.prototype, "keepOpen", void 0), C([T({ type: Boolean })], L.prototype, "selected", void 0), C([D(".list-item")], L.prototype, "listItemRoot", void 0), C([it({ slot: "headline" })], L.prototype, "headlineElements", void 0), C([it({ slot: "supporting-text" })], L.prototype, "supportingTextElements", void 0), C([at({ slot: "" })], L.prototype, "defaultElements", void 0), C([T({ attribute: "typeahead-text" })], L.prototype, "typeaheadText", null);
// node_modules/@material/web/menu/internal/menuitem/menu-item-styles.cssresult.js
var Un = d`:host{display:flex;gap:16px;--md-ripple-hover-color: var(--md-menu-item-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-menu-item-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-menu-item-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-opacity: var(--md-menu-item-pressed-state-layer-opacity, 0.12)}:host([disabled]){opacity:var(--md-menu-item-disabled-opacity, 0.3);pointer-events:none}md-focus-ring{z-index:1;--md-focus-ring-shape: 8px}a,button,li{background:none;border:none;padding:0;margin:0;text-align:unset;text-decoration:none}.list-item{border-radius:inherit;display:flex;flex:1;gap:inherit;max-width:inherit;min-width:inherit;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0)}.list-item:not(.disabled){cursor:pointer}[slot=container]{pointer-events:none}md-ripple{border-radius:inherit}md-item{border-radius:inherit;flex:1;color:var(--md-menu-item-label-text-color, var(--md-sys-color-on-surface, #1d1b20));font-family:var(--md-menu-item-label-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-label-text-size, var(--md-sys-typescale-body-large-size, 1rem));line-height:var(--md-menu-item-label-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));font-weight:var(--md-menu-item-label-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));min-height:var(--md-menu-item-one-line-container-height, 56px);padding-top:var(--md-menu-item-top-space, 12px);padding-bottom:var(--md-menu-item-bottom-space, 12px);padding-inline-start:var(--md-menu-item-leading-space, 16px);padding-inline-end:var(--md-menu-item-trailing-space, 16px);gap:inherit}md-item[multiline]{min-height:var(--md-menu-item-two-line-container-height, 72px)}[slot=supporting-text]{color:var(--md-menu-item-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-supporting-text-font, var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-supporting-text-size, var(--md-sys-typescale-body-medium-size, 0.875rem));line-height:var(--md-menu-item-supporting-text-line-height, var(--md-sys-typescale-body-medium-line-height, 1.25rem));font-weight:var(--md-menu-item-supporting-text-weight, var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400)))}[slot=trailing-supporting-text]{color:var(--md-menu-item-trailing-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-trailing-supporting-text-font, var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-trailing-supporting-text-size, var(--md-sys-typescale-label-small-size, 0.6875rem));line-height:var(--md-menu-item-trailing-supporting-text-line-height, var(--md-sys-typescale-label-small-line-height, 1rem));font-weight:var(--md-menu-item-trailing-supporting-text-weight, var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500)))}:is([slot=start],[slot=end])::slotted(*){fill:currentColor}[slot=start]{color:var(--md-menu-item-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}[slot=end]{color:var(--md-menu-item-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}.list-item{background-color:var(--md-menu-item-container-color, transparent)}.list-item.selected{background-color:var(--md-menu-item-selected-container-color, var(--md-sys-color-secondary-container, #e8def8))}.selected:not(.disabled) ::slotted(*){color:var(--md-menu-item-selected-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b))}@media(forced-colors: active){:host([disabled]),:host([disabled]) slot{color:GrayText;opacity:1}.list-item{position:relative}.list-item.selected::before{content:"";position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;pointer-events:none;border:3px double CanvasText}}
`;
Un.styleSheet;
// node_modules/@material/web/menu/menu-item.js
var Wn = class extends L {};
Wn.styles = [Un], Wn = C([w("md-menu-item")], Wn);
// node_modules/@material/web/divider/internal/divider.js
var Gn = class extends x {
	constructor() {
		super(...arguments), this.inset = !1, this.insetStart = !1, this.insetEnd = !1;
	}
};
C([T({
	type: Boolean,
	reflect: !0
})], Gn.prototype, "inset", void 0), C([T({
	type: Boolean,
	reflect: !0,
	attribute: "inset-start"
})], Gn.prototype, "insetStart", void 0), C([T({
	type: Boolean,
	reflect: !0,
	attribute: "inset-end"
})], Gn.prototype, "insetEnd", void 0);
// node_modules/@material/web/divider/internal/divider-styles.cssresult.js
var Kn = d`:host{box-sizing:border-box;color:var(--md-divider-color, var(--md-sys-color-outline-variant, #cac4d0));display:flex;height:var(--md-divider-thickness, 1px);width:100%}:host([inset]),:host([inset-start]){padding-inline-start:16px}:host([inset]),:host([inset-end]){padding-inline-end:16px}:host::before{background:currentColor;content:"";height:100%;width:100%}@media(forced-colors: active){:host::before{background:CanvasText}}
`;
Kn.styleSheet;
// node_modules/@material/web/divider/divider.js
var qn = class extends Gn {};
qn.styles = [Kn], qn = C([w("md-divider")], qn);
// node_modules/@material/web/internal/events/redispatch-event.js
function Jn(e, t) {
	t.bubbles && (!e.shadowRoot || t.composed) && t.stopPropagation();
	let n = Reflect.construct(t.constructor, [t.type, t]), r = e.dispatchEvent(n);
	return r || t.preventDefault(), r;
}
// node_modules/@material/web/dialog/internal/animations.js
var Yn = {
	dialog: [[[{ transform: "translateY(-50px)" }, { transform: "translateY(0)" }], {
		duration: 500,
		easing: k.EMPHASIZED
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
		easing: k.EMPHASIZED,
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
}, Xn = {
	dialog: [[[{ transform: "translateY(0)" }, { transform: "translateY(-50px)" }], {
		duration: 150,
		easing: k.EMPHASIZED_ACCELERATE
	}]],
	scrim: [[[{ opacity: .32 }, { opacity: 0 }], {
		duration: 150,
		easing: "linear"
	}]],
	container: [[[{ height: "100%" }, { height: "35%" }], {
		duration: 150,
		easing: k.EMPHASIZED_ACCELERATE,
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
}, Zn = zt(x), R = class extends Zn {
	get open() {
		return this.isOpen;
	}
	set open(e) {
		e !== this.isOpen && (this.isOpen = e, e ? (this.setAttribute("open", ""), this.show()) : (this.removeAttribute("open"), this.close()));
	}
	constructor() {
		super(), this.quick = !1, this.returnValue = "", this.noFocusTrap = !1, this.getOpenAnimation = () => Yn, this.getCloseAnimation = () => Xn, this.isOpen = !1, this.isOpening = !1, this.isConnectedPromise = this.getIsConnectedPromise(), this.isAtScrollTop = !1, this.isAtScrollBottom = !1, this.nextClickIsFromContent = !1, this.hasHeadline = !1, this.hasActions = !1, this.hasIcon = !1, this.escapePressedWithoutCancel = !1, this.treewalker = document.createTreeWalker(this, NodeFilter.SHOW_ELEMENT), this.addEventListener("submit", this.handleSubmit);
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
        class=${O(t)}
        aria-label=${i || b}
        aria-labelledby=${this.hasHeadline ? "headline" : b}
        role=${this.type === "alert" ? "alertdialog" : b}
        @cancel=${this.handleCancel}
        @click=${this.handleDialogClick}
        @close=${this.handleClose}
        @keydown=${this.handleKeydown}
        .returnValue=${this.returnValue || b}>
        ${n ? r : b}
        <div class="container" @click=${this.handleContentClick}>
          <div class="headline">
            <div class="icon" aria-hidden="true">
              <slot name="icon" @slotchange=${this.handleIconChange}></slot>
            </div>
            <h2 id="headline" aria-hidden=${!this.hasHeadline || b}>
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
        ${n ? r : b}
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
		let t = !Jn(this, e);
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
			Qn(n) && (e ||= n, t = n);
		}
		return [e, t];
	}
};
C([T({ type: Boolean })], R.prototype, "open", null), C([T({ type: Boolean })], R.prototype, "quick", void 0), C([T({ attribute: !1 })], R.prototype, "returnValue", void 0), C([T()], R.prototype, "type", void 0), C([T({
	type: Boolean,
	attribute: "no-focus-trap"
})], R.prototype, "noFocusTrap", void 0), C([D("dialog")], R.prototype, "dialog", void 0), C([D(".scrim")], R.prototype, "scrim", void 0), C([D(".container")], R.prototype, "container", void 0), C([D(".headline")], R.prototype, "headline", void 0), C([D(".content")], R.prototype, "content", void 0), C([D(".actions")], R.prototype, "actions", void 0), C([E()], R.prototype, "isAtScrollTop", void 0), C([E()], R.prototype, "isAtScrollBottom", void 0), C([D(".scroller")], R.prototype, "scroller", void 0), C([D(".top.anchor")], R.prototype, "topAnchor", void 0), C([D(".bottom.anchor")], R.prototype, "bottomAnchor", void 0), C([D(".focus-trap")], R.prototype, "firstFocusTrap", void 0), C([E()], R.prototype, "hasHeadline", void 0), C([E()], R.prototype, "hasActions", void 0), C([E()], R.prototype, "hasIcon", void 0);
function Qn(e) {
	let t = ":not(:disabled,[disabled])";
	return e.matches(":is(button,input,select,textarea,object,:is(a,area)[href],[tabindex],[contenteditable=true])" + t + ":not([tabindex^=\"-\"])") ? !0 : !e.localName.includes("-") || !e.matches(t) ? !1 : e.shadowRoot?.delegatesFocus ?? !1;
}
// node_modules/@material/web/dialog/internal/dialog-styles.cssresult.js
var $n = d`:host{border-start-start-radius:var(--md-dialog-container-shape-start-start, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-start-end-radius:var(--md-dialog-container-shape-start-end, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-end-end-radius:var(--md-dialog-container-shape-end-end, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-end-start-radius:var(--md-dialog-container-shape-end-start, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));display:contents;margin:auto;max-height:min(560px,100% - 48px);max-width:min(560px,100% - 48px);min-height:140px;min-width:280px;position:fixed;height:fit-content;width:fit-content}dialog{background:rgba(0,0,0,0);border:none;border-radius:inherit;flex-direction:column;height:inherit;margin:inherit;max-height:inherit;max-width:inherit;min-height:inherit;min-width:inherit;outline:none;overflow:visible;padding:0;width:inherit}dialog[open]{display:flex}::backdrop{background:none}.scrim{background:var(--md-sys-color-scrim, #000);display:none;inset:0;opacity:32%;pointer-events:none;position:fixed;z-index:1}:host([open]) .scrim{display:flex}h2{all:unset;align-self:stretch}.headline{align-items:center;color:var(--md-dialog-headline-color, var(--md-sys-color-on-surface, #1d1b20));display:flex;flex-direction:column;font-family:var(--md-dialog-headline-font, var(--md-sys-typescale-headline-small-font, var(--md-ref-typeface-brand, Roboto)));font-size:var(--md-dialog-headline-size, var(--md-sys-typescale-headline-small-size, 1.5rem));line-height:var(--md-dialog-headline-line-height, var(--md-sys-typescale-headline-small-line-height, 2rem));font-weight:var(--md-dialog-headline-weight, var(--md-sys-typescale-headline-small-weight, var(--md-ref-typeface-weight-regular, 400)));position:relative}slot[name=headline]::slotted(*){align-items:center;align-self:stretch;box-sizing:border-box;display:flex;gap:8px;padding:24px 24px 0}.icon{display:flex}slot[name=icon]::slotted(*){color:var(--md-dialog-icon-color, var(--md-sys-color-secondary, #625b71));fill:currentColor;font-size:var(--md-dialog-icon-size, 24px);margin-top:24px;height:var(--md-dialog-icon-size, 24px);width:var(--md-dialog-icon-size, 24px)}.has-icon slot[name=headline]::slotted(*){justify-content:center;padding-top:16px}.scrollable slot[name=headline]::slotted(*){padding-bottom:16px}.scrollable.has-headline slot[name=content]::slotted(*){padding-top:8px}.container{border-radius:inherit;display:flex;flex-direction:column;flex-grow:1;overflow:hidden;position:relative;transform-origin:top}.container::before{background:var(--md-dialog-container-color, var(--md-sys-color-surface-container-high, #ece6f0));border-radius:inherit;content:"";inset:0;position:absolute}.scroller{display:flex;flex:1;flex-direction:column;overflow:hidden;z-index:1}.scrollable .scroller{overflow-y:scroll}.content{color:var(--md-dialog-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-dialog-supporting-text-font, var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-dialog-supporting-text-size, var(--md-sys-typescale-body-medium-size, 0.875rem));line-height:var(--md-dialog-supporting-text-line-height, var(--md-sys-typescale-body-medium-line-height, 1.25rem));flex:1;font-weight:var(--md-dialog-supporting-text-weight, var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400)));height:min-content;position:relative}slot[name=content]::slotted(*){box-sizing:border-box;padding:24px}.anchor{position:absolute}.top.anchor{top:0}.bottom.anchor{bottom:0}.actions{position:relative}slot[name=actions]::slotted(*){box-sizing:border-box;display:flex;gap:8px;justify-content:flex-end;padding:16px 24px 24px}.has-actions slot[name=content]::slotted(*){padding-bottom:8px}md-divider{display:none;position:absolute}.has-headline.show-top-divider .headline md-divider,.has-actions.show-bottom-divider .actions md-divider{display:flex}.headline md-divider{bottom:0}.actions md-divider{top:0}@media(forced-colors: active){dialog{outline:2px solid WindowText}}
`;
$n.styleSheet;
// node_modules/@material/web/dialog/dialog.js
var er = class extends R {};
er.styles = [$n], er = C([w("md-dialog")], er);
// node_modules/@material/web/button/internal/shared-styles.cssresult.js
var tr = d`:host{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end);box-sizing:border-box;cursor:pointer;display:inline-flex;gap:8px;min-height:var(--_container-height);outline:none;padding-block:calc((var(--_container-height) - max(var(--_label-text-line-height),var(--_icon-size)))/2);padding-inline-start:var(--_leading-space);padding-inline-end:var(--_trailing-space);place-content:center;place-items:center;position:relative;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);text-overflow:ellipsis;text-wrap:nowrap;user-select:none;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:top;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){cursor:default;pointer-events:none}.button{border-radius:inherit;cursor:inherit;display:inline-flex;align-items:center;justify-content:center;border:none;outline:none;-webkit-appearance:none;vertical-align:middle;background:rgba(0,0,0,0);text-decoration:none;min-width:calc(64px - var(--_leading-space) - var(--_trailing-space));width:100%;z-index:0;height:100%;font:inherit;color:var(--_label-text-color);padding:0;gap:inherit;text-transform:inherit}.button::-moz-focus-inner{padding:0;border:0}:host(:hover) .button{color:var(--_hover-label-text-color)}:host(:focus-within) .button{color:var(--_focus-label-text-color)}:host(:active) .button{color:var(--_pressed-label-text-color)}.background{background:var(--_container-color);border-radius:inherit;inset:0;position:absolute}.label{overflow:hidden}:is(.button,.label,.label slot),.label ::slotted(*){text-overflow:inherit}:host(:is([disabled],[soft-disabled])) .label{color:var(--_disabled-label-text-color);opacity:var(--_disabled-label-text-opacity)}:host(:is([disabled],[soft-disabled])) .background{background:var(--_disabled-container-color);opacity:var(--_disabled-container-opacity)}@media(forced-colors: active){.background{border:1px solid CanvasText}:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1;--_disabled-container-opacity: 1;--_disabled-label-text-color: GrayText;--_disabled-label-text-opacity: 1}}:host([has-icon]:not([trailing-icon])){padding-inline-start:var(--_with-leading-icon-leading-space);padding-inline-end:var(--_with-leading-icon-trailing-space)}:host([has-icon][trailing-icon]){padding-inline-start:var(--_with-trailing-icon-leading-space);padding-inline-end:var(--_with-trailing-icon-trailing-space)}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;flex-shrink:0;color:var(--_icon-color);font-size:var(--_icon-size);inline-size:var(--_icon-size);block-size:var(--_icon-size)}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus-within) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host(:is([disabled],[soft-disabled])) ::slotted([slot=icon]){color:var(--_disabled-icon-color);opacity:var(--_disabled-icon-opacity)}.touch{position:absolute;top:50%;height:max(48px,100%);left:0;right:0;transform:translateY(-50%)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) 0}:host([touch-target=none]) .touch{display:none}
`;
tr.styleSheet;
// node_modules/@material/web/internal/events/form-label-activation.js
function nr(e) {
	let t = new MouseEvent("click", { bubbles: !0 });
	return e.dispatchEvent(t), t;
}
function rr(e) {
	return e.currentTarget !== e.target || e.composedPath()[0] !== e.target || e.target.disabled ? !1 : !ir(e);
}
function ir(e) {
	let t = ar;
	return t && (e.preventDefault(), e.stopImmediatePropagation()), or(), t;
}
var ar = !1;
async function or() {
	ar = !0, await null, ar = !1;
}
// node_modules/@material/web/button/internal/button.js
var sr = zt($t(Qt(Yt(x)))), z = class extends sr {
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
      aria-disabled=${this.softDisabled || b}
      aria-label="${e || b}"
      aria-haspopup="${t || b}"
      aria-expanded="${n || b}">
      ${this.renderContent()}
    </button>`;
	}
	renderLink() {
		let { ariaLabel: e, ariaHasPopup: t, ariaExpanded: n } = this;
		return v`<a
      id="link"
      class="button"
      aria-label="${e || b}"
      aria-haspopup="${t || b}"
      aria-expanded="${n || b}"
      aria-disabled=${this.disabled || this.softDisabled || b}
      tabindex="${this.disabled && !this.softDisabled ? -1 : b}"
      href=${this.href}
      download=${this.download || b}
      target=${this.target || b}
      >${this.renderContent()}
    </a>`;
	}
	renderContent() {
		let e = v`<slot
      name="icon"
      @slotchange="${this.handleSlotChange}"></slot>`;
		return v`
      <span class="touch"></span>
      ${this.trailingIcon ? b : e}
      <span class="label"><slot></slot></span>
      ${this.trailingIcon ? e : b}
    `;
	}
	handleClick(e) {
		this.softDisabled || this.disabled && this.href ? (e.stopImmediatePropagation(), e.preventDefault()) : rr(e) && this.buttonElement && (this.focus(), nr(this.buttonElement));
	}
	handleSlotChange() {
		this.hasIcon = this.assignedIcons.length > 0;
	}
};
z.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, C([T({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], z.prototype, "softDisabled", void 0), C([T()], z.prototype, "href", void 0), C([T()], z.prototype, "download", void 0), C([T()], z.prototype, "target", void 0), C([T({
	type: Boolean,
	attribute: "trailing-icon",
	reflect: !0
})], z.prototype, "trailingIcon", void 0), C([T({
	type: Boolean,
	attribute: "has-icon",
	reflect: !0
})], z.prototype, "hasIcon", void 0), C([D(".button")], z.prototype, "buttonElement", void 0), C([it({
	slot: "icon",
	flatten: !0
})], z.prototype, "assignedIcons", void 0);
// node_modules/@material/web/button/internal/text-button.js
var cr = class extends z {}, lr = d`:host{--_container-height: var(--md-text-button-container-height, 40px);--_disabled-label-text-color: var(--md-text-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-text-button-disabled-label-text-opacity, 0.38);--_focus-label-text-color: var(--md-text-button-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-label-text-color: var(--md-text-button-hover-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-color: var(--md-text-button-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-opacity: var(--md-text-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-text-button-label-text-color, var(--md-sys-color-primary, #6750a4));--_label-text-font: var(--md-text-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-text-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-text-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-text-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-text-button-pressed-label-text-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-color: var(--md-text-button-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-opacity: var(--md-text-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-text-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-text-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-text-button-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-icon-color: var(--md-text-button-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-color: var(--md-text-button-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-size: var(--md-text-button-icon-size, 18px);--_pressed-icon-color: var(--md-text-button-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_container-shape-start-start: var(--md-text-button-container-shape-start-start, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-text-button-container-shape-start-end, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-text-button-container-shape-end-end, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-text-button-container-shape-end-start, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-text-button-leading-space, 12px);--_trailing-space: var(--md-text-button-trailing-space, 12px);--_with-leading-icon-leading-space: var(--md-text-button-with-leading-icon-leading-space, 12px);--_with-leading-icon-trailing-space: var(--md-text-button-with-leading-icon-trailing-space, 16px);--_with-trailing-icon-leading-space: var(--md-text-button-with-trailing-icon-leading-space, 16px);--_with-trailing-icon-trailing-space: var(--md-text-button-with-trailing-icon-trailing-space, 12px);--_container-color: none;--_disabled-container-color: none;--_disabled-container-opacity: 0}
`;
lr.styleSheet;
// node_modules/@material/web/button/text-button.js
var ur = class extends cr {};
ur.styles = [tr, lr], ur = C([w("md-text-button")], ur);
// src/nav.ts
function dr(e) {
	return [{
		label: "Insights",
		items: [
			{
				id: "overview",
				label: "Overview",
				icon: "gauge"
			},
			{
				id: "personas",
				label: "Personas",
				icon: "users"
			},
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
			},
			{
				id: "trends",
				label: "Trends",
				icon: "trending-up"
			},
			{
				id: "marketing",
				label: "Marketing",
				icon: "megaphone"
			},
			{
				id: "pages",
				label: "Pages",
				icon: "web"
			}
		]
	}, {
		label: "Evidence",
		items: [{
			id: "assumptions",
			label: "Assumptions",
			icon: "lightbulb"
		}, ...e ? [{
			id: "orgs",
			label: "Organisations",
			icon: "building-2"
		}] : []]
	}];
}
function fr(e = "admin") {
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
				id: "users",
				label: "Users",
				icon: "user-cog"
			}]
		}] : []
	];
}
var pr = new Set(fr().flatMap((e) => e.items.map((e) => e.id))), mr = {
	jobs: "Jobs",
	pains: "Pains",
	orgs: "Orgs",
	"page-mapping": "Mapping",
	"tasks-setup": "Tasks",
	marketing: "Marketing",
	pages: "Pages"
}, hr = d`
  .ico { width: 24px; height: 24px; flex: none; display: block; fill: currentColor; }
  md-icon-button svg { width: 24px; height: 24px; fill: currentColor; }
`, gr = class extends x {
	constructor(...e) {
		super(...e), this.sections = [], this.active = "", this.mode = "expanded", this.open = !1, this.canExpand = !1, this.brand = "UX Analytics", this.back = "";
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
		let e = this.mode !== "collapsed", t = v`<div class="header">
      ${this.mode === "modal" || this.canExpand ? v`<md-icon-button @click=${this.mode === "modal" ? this.close : this.toggle}
          aria-label=${this.mode === "collapsed" ? "Expand navigation" : this.mode === "modal" ? "Close navigation" : "Collapse navigation"}>
          ${S(ICON(this.mode === "collapsed" ? "menu" : "menu-open"))}</md-icon-button>` : b}
      ${e ? v`<span class="brand">${this.brand}</span>` : b}
    </div>`, n = this.sections.map((t, n) => v`
      ${e ? v`<h2 class="section">${t.label}</h2>` : n ? v`<div class="gap"></div>` : b}
      ${t.items.map((t) => {
			let n = t.id === this.active;
			return v`<a href=${t.id === "overview" ? "/" : `/${t.id}`} class="item" aria-current=${n ? "page" : b}
            @click=${(e) => this.go(e, t.id)}>
          <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
            ${S(ICON(t.icon, "", n))}${e ? v`<span class="label">${t.label}</span>` : b}</span>
          ${e ? b : v`<span class="label">${mr[t.id] || t.label}</span>`}
        </a>`;
		})}`), r = this.back ? v`<a href="/" class="item back" @click=${(e) => this.leave(e)}>
        <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
          ${S(ICON("arrow-back"))}${e ? v`<span class="label">${this.back}</span>` : b}</span>
        ${e ? b : v`<span class="label">Back</span>`}</a>` : b, i = v`<nav class="rail" aria-label=${this.back ? "Setup sections" : "Sections"}>${t}<div class="items">${r}${n}</div></nav>`;
		return this.mode === "modal" ? v`<div class="scrim" @click=${this.close}></div>
          <div class="modal" role="dialog" aria-modal="true" aria-label="Navigation" @keydown=${(e) => e.key === "Escape" && this.close()}>${i}</div>` : i;
	}
	static {
		this.styles = [hr, d`
    :host { display: block; }
    .rail { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; padding: 12px 0 24px; overflow-y: auto; scrollbar-width: thin; }
    .header { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 20px; margin-bottom: 8px; }
    :host([mode="collapsed"]) .header { justify-content: center; padding: 0; }
    .brand { font: var(--md-sys-typescale-title-large-weight) var(--md-sys-typescale-title-large-size) / var(--md-sys-typescale-title-large-line-height) var(--md-ref-typeface-brand);
      font-weight: var(--md-sys-typescale-emphasized-title-large-weight); font-stretch: 95%; color: var(--md-sys-color-on-surface); white-space: nowrap; }
    .items { display: flex; flex-direction: column; }
    .section { margin: 16px 0 4px; padding: 0 36px; color: var(--md-sys-color-on-surface-variant);
      font: var(--md-sys-typescale-title-small-weight) var(--md-sys-typescale-title-small-size) / var(--md-sys-typescale-title-small-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-title-small-tracking); }
    .section:first-of-type { margin-top: 0; }
    .gap { height: 12px; }
    .back { margin-bottom: 8px; }
    a { text-decoration: none; color: var(--md-sys-color-on-surface-variant); outline: none; -webkit-tap-highlight-color: transparent; }
    .indicator { position: relative; display: flex; align-items: center; justify-content: center; border-radius: var(--md-sys-shape-corner-full);
      --md-focus-ring-shape: var(--md-sys-shape-corner-full);
      transition: background-color var(--md-sys-motion-spring-effects-fast-duration) var(--md-sys-motion-spring-effects-fast); }
    .ico { width: 24px; height: 24px; }
    .label { font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); }
    [aria-current="page"] { color: var(--md-sys-color-on-surface); }
    [aria-current="page"] .indicator { background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); }
    [aria-current="page"] .label { font-weight: var(--md-sys-typescale-emphasized-label-large-weight); }

    /* collapsed: 56x32 indicator, label-medium underneath, 4dp between them */
    :host([mode="collapsed"]) .item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 0; }
    :host([mode="collapsed"]) .indicator { width: 56px; height: 32px; }
    :host([mode="collapsed"]) .label { font-size: var(--md-sys-typescale-label-medium-size); line-height: var(--md-sys-typescale-label-medium-line-height);
      letter-spacing: var(--md-sys-typescale-label-medium-tracking); text-align: center; max-width: 88px; }
    :host([mode="collapsed"]) [aria-current="page"] .indicator { animation: grow var(--md-sys-motion-spring-spatial-fast-duration) var(--md-sys-motion-spring-spatial-fast); }
    @keyframes grow { from { transform: scaleX(.5); } }

    /* expanded: full-width 56dp indicator holding icon and label */
    :host(:not([mode="collapsed"])) .item { display: block; padding: 0 20px; }
    :host(:not([mode="collapsed"])) .indicator { justify-content: flex-start; gap: 12px; height: 56px; padding: 0 16px; }

    /* modal: expanded rail over a scrim */
    :host([mode="modal"]) { position: fixed; inset: 0; z-index: 40; pointer-events: none; }
    :host([mode="modal"][open]) { pointer-events: auto; }
    .scrim { position: absolute; inset: 0; background: var(--md-sys-color-scrim); opacity: 0;
      transition: opacity var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    :host([open]) .scrim { opacity: .32; }
    .modal { position: absolute; inset: 0 auto 0 0; width: min(320px, 85vw); background: var(--md-sys-color-surface-container);
      border-radius: 0 var(--md-sys-shape-corner-large) var(--md-sys-shape-corner-large) 0; box-shadow: var(--md-sys-elevation-level1);
      transform: translateX(-105%); transition: transform var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    :host([open]) .modal { transform: none; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  `];
	}
};
customElements.define("uxa-nav-rail", gr);
// src/legacy.ts
var B = () => window.uxa;
function _r(e = location) {
	let [, t = "", n = ""] = e.pathname.match(/^\/([a-z-]*)\/?([\w-]*)/) || [], r = new URLSearchParams(e.search), i = r.get("persona");
	return {
		tab: t || "overview",
		scope: t === "personas" && n || i || "all",
		item: t === "personas" ? "" : n,
		period: r.get("period") || ""
	};
}
function vr({ tab: e, scope: t, item: n, period: r }) {
	let i = new URLSearchParams(), a;
	e === "personas" && t && t !== "all" ? a = `/personas/${encodeURIComponent(t)}` : (a = e === "overview" && !n ? "/" : n ? `/${e}/${encodeURIComponent(n)}` : `/${e}`, t && t !== "all" && i.set("persona", t)), r && i.set("period", r);
	let o = i.toString();
	return o ? `${a}?${o}` : a;
}
// src/components/app-shell.ts
var yr = [
	["large", "(min-width: 1200px)"],
	["expanded", "(min-width: 840px)"],
	["medium", "(min-width: 600px)"]
], br = {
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
}, xr = class extends x {
	constructor(...e) {
		super(...e), this.pwError = "", this.size = "large", this.view = _r(), this.data = null, this.navOpen = !1, this.railExpanded = br.get("uxa-rail", "expanded") === "expanded", this.scrolled = !1, this.themeMode = r.mode(), this.contrast = r.contrast(), this.palette = r.palette(), this.firstRender = !0, this.lastInsight = "overview", this.lastScope = "all", this.lastSetup = "connectors", this.lastItem = "", this.popping = !1;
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
			this.size = yr.find(([, e]) => matchMedia(e).matches)?.[0] ?? "compact", this.size !== "compact" && (this.navOpen = !1);
		};
		yr.forEach(([, t]) => matchMedia(t).addEventListener("change", e)), e(), window.addEventListener("uxa:data", (e) => {
			this.data = e.detail;
		}), window.addEventListener("uxa:render", (e) => this.onRender(e.detail)), window.addEventListener("popstate", () => {
			let e = _r();
			this.popping = !0, B()?.navigate(e.tab, e.scope, e.item, e.period || ""), this.popping = !1;
		}), window.addEventListener("scroll", () => {
			this.scrolled = window.scrollY > 4;
		}, { passive: !0 });
		let t = B();
		t?.data() && (this.data = t.data(), this.onRender(t.state()));
	}
	onRender(e) {
		this.view = e, pr.has(e.tab) ? this.lastSetup = e.tab : (this.lastInsight = e.tab, this.lastScope = e.scope, this.lastItem = e.item || "");
		let t = B(), n = vr({
			tab: e.tab,
			item: e.item,
			period: pr.has(e.tab) ? "" : e.period,
			scope: e.scope === "all" || !t ? e.scope : t.slug(e.scope)
		});
		n !== location.pathname + location.search && (this.firstRender || this.popping ? history.replaceState(null, "", n) : history.pushState(null, "", n)), this.firstRender = !1;
		let r = [...dr(!!this.data?.available.organizations), ...fr()].flatMap((e) => e.items).find((t) => t.id === e.tab), i = e.tab === "conversions" ? "Key conversions" : r ? r.label : "UX Analytics";
		document.title = `${i} · UX Analytics`;
	}
	firstSetup() {
		let e = fr(this.accountRole).flatMap((e) => e.items.map((e) => e.id));
		return e.includes(this.lastSetup) ? this.lastSetup : e[0];
	}
	get railMode() {
		return this.size === "compact" ? "modal" : this.size === "large" && this.railExpanded ? "expanded" : "collapsed";
	}
	navigate(e, t = this.view.scope, n = "") {
		this.navOpen = !1, B()?.navigate(e, t, n), window.scrollTo(0, 0);
	}
	toggleRail() {
		this.size === "large" && (this.railExpanded = !this.railExpanded, br.set("uxa-rail", this.railExpanded ? "expanded" : "collapsed"));
	}
	openMenu(e) {
		let t = this.renderRoot.querySelector(`#${e}`);
		t && (t.open = !t.open);
	}
	get accountRole() {
		return this.data?.me?.user?.role || "admin";
	}
	accountMenu() {
		let e = this.data?.me;
		if (!e?.enabled || !e.user) return b;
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
        ${t.id === "api-token" ? b : v`<md-menu-item @click=${() => this.openPassword()}><span slot="start">${S(ICON("key"))}</span>
          <div slot="headline">Change password</div></md-menu-item>`}
        <md-menu-item @click=${() => this.signOut()}><span slot="start">${S(ICON("log-out"))}</span><div slot="headline">Sign out</div></md-menu-item>
      </md-menu>
      <md-dialog id="pw-dialog" aria-label="Change your password">
        <div slot="headline">Change your password</div>
        <form slot="content" id="pw-form" method="dialog" @submit=${(e) => this.savePassword(e)}>
          <label>Current password<input name="current" type="password" autocomplete="current-password" required></label>
          <label>New password, at least 10 characters<input name="new" type="password" autocomplete="new-password" minlength="10" required></label>
          <label>New password again<input name="again" type="password" autocomplete="new-password" required></label>
          ${this.pwError ? v`<p class="error" role="alert">${this.pwError}</p>` : b}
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
		n.ok ? (this.renderRoot.querySelector("#pw-dialog").open = !1, location.assign("/login")) : this.pwError = r.detail || `The server answered ${n.status}`;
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
		], i = (e) => e ? v`<span slot="end" class="check">${S(ICON("check"))}</span>` : b, a = t.find(([e]) => e === this.themeMode)[2];
		return v`<span class="anchor">
      <md-icon-button id="theme-anchor" aria-label="Theme and contrast" aria-haspopup="menu" @click=${() => this.openMenu("theme-menu")}>${S(ICON(a))}</md-icon-button>
      <md-menu id="theme-menu" anchor="theme-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        ${e.length > 1 ? v`<div class="menu-label" role="presentation">Color theme</div>
        ${e.map((e) => v`<md-menu-item ?selected=${e.id === this.palette} @click=${() => {
			r.setPalette(e.id), this.palette = e.id;
		}}>
          <span slot="start" class="swatch" style=${`--a:${e.colors[0]};--b:${e.colors[1] || e.colors[0]};--c:${e.colors[1] || e.colors[0]}`}></span>
          <div slot="headline">${e.label}</div>${e.id === this.palette ? v`<span slot="end" class="check">${S(ICON("check"))}</span>` : b}</md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>` : b}
        <div class="menu-label" role="presentation">Appearance</div>
        ${t.map(([e, t]) => v`<md-menu-item ?selected=${e === this.themeMode} @click=${() => {
			r.setMode(e), this.themeMode = e;
		}}>
          ${i(e === this.themeMode)}<div slot="headline">${t}</div></md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${n.map(([e, t]) => v`<md-menu-item ?selected=${e === this.contrast} @click=${() => {
			r.setContrast(e), this.contrast = e;
		}}>
          ${i(e === this.contrast)}<div slot="headline">${t}</div></md-menu-item>`)}
      </md-menu></span>`;
	}
	render() {
		let e = this.railMode, t = this.data?.site.name, n = pr.has(this.view.tab);
		return v`
      <uxa-nav-rail class="nav" .sections=${n ? fr(this.accountRole) : dr(!!this.data?.available.organizations)}
        .active=${this.view.tab === "conversions" ? "overview" : this.view.tab} .mode=${e}
        .brand=${n ? "Setup" : "UX Analytics"} .back=${n ? "Back to insights" : ""}
        ?open=${this.navOpen} ?can-expand=${this.size === "large"}
        @navigate=${(e) => this.navigate(e.detail)} @back=${() => this.navigate(this.lastInsight, this.lastScope, this.lastItem)}
        @toggle=${this.toggleRail} @close=${() => {
			this.navOpen = !1;
		}}></uxa-nav-rail>
      <div class="body" data-rail=${e}>
        <header class="bar ${this.scrolled ? "scrolled" : ""}">
          ${e === "modal" ? v`<md-icon-button aria-label="Open navigation" @click=${() => {
			this.navOpen = !0;
		}}>${S(ICON("menu"))}</md-icon-button>` : b}
          <div class="title">${e === "modal" ? n ? "Setup" : "UX Analytics" : t || "UX Analytics"}</div>
          <slot name="legend" class=${this.size === "large" && !n ? "" : "hide"}></slot>
          ${fr(this.accountRole).length ? v`<md-icon-button toggle ?selected=${n} aria-label=${n ? "Close setup" : "Setup: data sources, measurement and access"}
            title=${n ? "Close setup" : "Setup"} @click=${() => n ? this.navigate(this.lastInsight, this.lastScope, this.lastItem) : this.navigate(this.firstSetup(), "all")}>
            ${S(ICON("settings"))}<span slot="selected">${S(ICON("close"))}</span></md-icon-button>` : b}
          ${this.themeMenu()}
          ${this.accountMenu()}
        </header>
        <slot name="content"></slot>
      </div>`;
	}
	static {
		this.styles = [hr, d`
    :host { display: block; min-height: 100vh; }
    .nav { position: fixed; inset: 0 auto 0 0; z-index: 7; width: 256px;
      transition: width var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .nav[mode="collapsed"] { width: 96px; }
    .nav[mode="modal"] { right: 0; width: auto; z-index: 40; }
    .body { margin-left: 256px; transition: margin-left var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .body[data-rail="collapsed"] { margin-left: 96px; }
    .body[data-rail="modal"] { margin-left: 0; }

    /* small top app bar: 64dp, surface; takes surface-container-high once content scrolls under it */
    .bar { position: sticky; top: 0; z-index: 6; display: flex; align-items: center; gap: 8px; height: 64px; padding: 0 16px 0 24px;
      background: var(--page, var(--md-sys-color-surface)); color: var(--md-sys-color-on-surface);
      transition: background-color var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    .body[data-rail="modal"] .bar { padding: 0 8px 0 4px; }
    .bar.scrolled { background: var(--md-sys-color-surface-container-high); }
    .title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font: var(--md-sys-typescale-title-large-weight) var(--md-sys-typescale-title-large-size) / var(--md-sys-typescale-title-large-line-height) var(--md-ref-typeface-brand); }
    .body:not([data-rail="modal"]) .title { font-size: var(--md-sys-typescale-title-medium-size); line-height: var(--md-sys-typescale-title-medium-line-height);
      font-weight: var(--md-sys-typescale-title-medium-weight); letter-spacing: var(--md-sys-typescale-title-medium-tracking); color: var(--md-sys-color-on-surface-variant); }
    slot.hide { display: none !important; }
    slot[name="legend"] { display: contents; }
    .anchor { position: relative; display: inline-flex; }

    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 240px; }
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
    @media print { .nav, .bar { display: none !important; } .body { margin-left: 0 !important; } }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  `];
	}
};
customElements.define("uxa-app-shell", xr);
// src/components/feedback.ts
var Sr = class extends x {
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
		this.styles = [hr, d`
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
      ${e ? v`<md-dialog type=${e.alert ? "alert" : b} @closed=${this.closed}>
        ${e.icon ? v`<span slot="icon">${S(ICON(e.icon))}</span>` : b}
        <div slot="headline">${e.title}</div>
        <form slot="content" id="f" method="dialog"><p>${e.text}</p></form>
        <div slot="actions">
          ${e.alert ? b : v`<md-text-button form="f" value="cancel" autofocus>${e.cancel || "Cancel"}</md-text-button>`}
          <md-text-button form="f" value="ok" ?autofocus=${!!e.alert}>${e.confirm || "OK"}</md-text-button>
        </div>
      </md-dialog>` : b}
      <div role="status" aria-live="polite">${t ? v`<div class="snackbar" @mouseenter=${() => clearTimeout(this.timer)}
          @mouseleave=${() => {
			this.timer = window.setTimeout(() => this.dismiss(), 3e3);
		}}>
        <span class="text">${t.text}</span>
        ${t.action ? v`<md-text-button @click=${() => {
			this.dismiss(), t.onAction?.();
		}}>${t.action}</md-text-button>` : b}
        <md-icon-button aria-label="Close" @click=${() => this.dismiss()}>${S(ICON("close"))}</md-icon-button>
      </div>` : b}</div>`;
	}
};
customElements.define("uxa-feedback", Sr), document.body.append(document.createElement("uxa-feedback"));
// node_modules/@material/web/button/internal/filled-button.js
var Cr = class extends z {
	renderElevationOrOutline() {
		return v`<md-elevation part="elevation"></md-elevation>`;
	}
}, wr = d`:host{--_container-color: var(--md-filled-button-container-color, var(--md-sys-color-primary, #6750a4));--_container-elevation: var(--md-filled-button-container-elevation, 0);--_container-height: var(--md-filled-button-container-height, 40px);--_container-shadow-color: var(--md-filled-button-container-shadow-color, var(--md-sys-color-shadow, #000));--_disabled-container-color: var(--md-filled-button-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-container-elevation: var(--md-filled-button-disabled-container-elevation, 0);--_disabled-container-opacity: var(--md-filled-button-disabled-container-opacity, 0.12);--_disabled-label-text-color: var(--md-filled-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filled-button-disabled-label-text-opacity, 0.38);--_focus-container-elevation: var(--md-filled-button-focus-container-elevation, 0);--_focus-label-text-color: var(--md-filled-button-focus-label-text-color, var(--md-sys-color-on-primary, #fff));--_hover-container-elevation: var(--md-filled-button-hover-container-elevation, 1);--_hover-label-text-color: var(--md-filled-button-hover-label-text-color, var(--md-sys-color-on-primary, #fff));--_hover-state-layer-color: var(--md-filled-button-hover-state-layer-color, var(--md-sys-color-on-primary, #fff));--_hover-state-layer-opacity: var(--md-filled-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filled-button-label-text-color, var(--md-sys-color-on-primary, #fff));--_label-text-font: var(--md-filled-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filled-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filled-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filled-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-container-elevation: var(--md-filled-button-pressed-container-elevation, 0);--_pressed-label-text-color: var(--md-filled-button-pressed-label-text-color, var(--md-sys-color-on-primary, #fff));--_pressed-state-layer-color: var(--md-filled-button-pressed-state-layer-color, var(--md-sys-color-on-primary, #fff));--_pressed-state-layer-opacity: var(--md-filled-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-filled-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-filled-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-filled-button-focus-icon-color, var(--md-sys-color-on-primary, #fff));--_hover-icon-color: var(--md-filled-button-hover-icon-color, var(--md-sys-color-on-primary, #fff));--_icon-color: var(--md-filled-button-icon-color, var(--md-sys-color-on-primary, #fff));--_icon-size: var(--md-filled-button-icon-size, 18px);--_pressed-icon-color: var(--md-filled-button-pressed-icon-color, var(--md-sys-color-on-primary, #fff));--_container-shape-start-start: var(--md-filled-button-container-shape-start-start, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-filled-button-container-shape-start-end, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-filled-button-container-shape-end-end, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-filled-button-container-shape-end-start, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-filled-button-leading-space, 24px);--_trailing-space: var(--md-filled-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-filled-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-filled-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-filled-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-filled-button-with-trailing-icon-trailing-space, 16px)}
`;
wr.styleSheet;
// node_modules/@material/web/button/internal/shared-elevation-styles.cssresult.js
var Tr = d`md-elevation{transition-duration:280ms}:host(:is([disabled],[soft-disabled])) md-elevation{transition:none}md-elevation{--md-elevation-level: var(--_container-elevation);--md-elevation-shadow-color: var(--_container-shadow-color)}:host(:focus-within) md-elevation{--md-elevation-level: var(--_focus-container-elevation)}:host(:hover) md-elevation{--md-elevation-level: var(--_hover-container-elevation)}:host(:active) md-elevation{--md-elevation-level: var(--_pressed-container-elevation)}:host(:is([disabled],[soft-disabled])) md-elevation{--md-elevation-level: var(--_disabled-container-elevation)}
`;
Tr.styleSheet;
// node_modules/@material/web/button/filled-button.js
var Er = class extends Cr {};
Er.styles = [
	tr,
	Tr,
	wr
], Er = C([w("md-filled-button")], Er);
// src/motion.ts
var Dr = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function Or(e, t, n) {
	let r = document;
	if (!(e instanceof HTMLElement) || !r.startViewTransition || Dr()) {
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
var kr = d`
    :host { display: inline-flex; }
    .anchor { position: relative; display: inline-flex; align-items: center; }
    /* M3 filter chip: 32dp high (48dp touch target from the row's padding), small corners, outlined */
    .chip { position: relative; display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px; margin: 0;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-small); background: transparent;
      color: var(--md-sys-color-on-surface-variant); cursor: pointer; outline: none; --md-focus-ring-shape: var(--md-sys-shape-corner-small);
      font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); }
    .chip::after { content: ""; position: absolute; inset: -8px 0; }   /* 48dp touch target */
    .chip .ico { width: 18px; height: 18px; }
    .chip.selected { background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); border-color: transparent;
      padding: 0 12px 0 4px; border-radius: var(--md-sys-shape-corner-small) 0 0 var(--md-sys-shape-corner-small); }
    .label { max-width: 40ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (max-width: 599px) { .title { display: none; } }
    .clear { position: relative; display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; cursor: pointer; outline: none;
      background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); margin-left: 1px;
      border-radius: 0 var(--md-sys-shape-corner-small) var(--md-sys-shape-corner-small) 0; --md-focus-ring-shape: var(--md-sys-shape-corner-small); }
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
`, Ar = class extends x {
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
		B()?.navigate(this.tab, e, B()?.state().item);
	}
	render() {
		let e = B(), t = this.data;
		if (!e || !t) return b;
		let n = t.personas.find((e) => e.id === this.scope), r = (t) => v`<md-menu-item ?selected=${t.id === this.scope} @click=${() => this.pick(t.id)}>
        <span slot="start" class="av">${S(e.avatar(t, 32))}</span>
        <div slot="headline">${t.alias}</div><div slot="supporting-text">${t.title}, ${Math.round(100 * t.share)}%</div>
      </md-menu-item>`, i = t.groups || [];
		return v`<span class="anchor">
      <button id="anchor" class="chip ${n ? "selected" : ""}" style=${n ? `--gc: var(--g${n.group.color})` : ""} aria-haspopup="menu"
          aria-label=${n ? `Persona: ${n.alias}, ${n.title}. Change` : "Persona: all visitors. Choose a persona"}
          @click=${() => {
			let e = this.renderRoot.querySelector("md-menu");
			e && (e.open = !e.open);
		}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${n ? v`<span class="av">${S(e.avatar(n, 24))}</span>` : S(ICON("users"))}
        <span class="label">${n ? v`${n.alias}<span class="title">, ${n.title}</span>` : "Persona"}</span>
        ${n ? b : S(ICON("arrow-drop-down"))}
      </button>
      ${n ? v`<button class="clear" aria-label="Show all visitors" @click=${() => this.pick("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${S(ICON("close"))}</button>` : b}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope === "all"} @click=${() => this.pick("all")}>
          <span slot="start" class="av">${S(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${i.length ? i.map((e) => v`<md-divider role="separator" tabindex="-1"></md-divider>
            <div class="group" role="presentation" style="--gc:var(--g${e.color});--gs:var(--md-shape-${{
			1: "cookie-9",
			2: "clover-4",
			3: "triangle",
			4: "pentagon"
		}[e.color] || "circle"})"><span class="gav">${S(ICON(e.icon))}</span>${e.label}
              <span class="share">· ${Math.round(100 * e.share)}% of engaged visitors</span></div>
            ${e.personas.map((e) => t.personas.find((t) => t.id === e)).filter(Boolean).map(r)}`) : t.personas.map(r)}
      </md-menu></span>`;
	}
	static {
		this.styles = [hr, kr];
	}
};
customElements.define("uxa-persona-filter", Ar);
// src/components/period-filter.ts
var jr = (e) => `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
function Mr(e, t = /* @__PURE__ */ new Date()) {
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
var Nr = class extends x {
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
		let t = B()?.state();
		B()?.navigate(this.tab, t?.scope, t?.item, e);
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
		if (!e) return b;
		let t = !!this.period && !/^(\d+d|month(:\d{4}-\d{2})?)$/.test(this.period), n = !!this.period && this.period !== "30d", r = [
			["7d", "Last 7 days"],
			["", "Last 30 days"],
			["90d", "Last 90 days"],
			["month", "This month"]
		], i = (e, t) => v`<md-menu-item ?selected=${(this.period || "") === e}
        @click=${() => this.pick(e)}><div slot="headline">${t}</div></md-menu-item>`, a = jr(/* @__PURE__ */ new Date());
		return v`<span class="anchor">
      <button id="anchor" class="chip ${n ? "selected" : ""}" aria-haspopup="menu"
          aria-label=${`Period: ${e.name}, ${e.label}. Change`} title=${`${e.label}, compared with ${e.previous.label}`}
          @click=${() => {
			let e = this.renderRoot.querySelector("md-menu");
			e && (e.open = !e.open);
		}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${S(ICON("calendar"))}<span class="label">${e.name}</span>
        ${n ? b : S(ICON("arrow-drop-down"))}
      </button>
      ${n ? v`<button class="clear" aria-label="Back to the last 30 days" @click=${() => this.pick("")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${S(ICON("close"))}</button>` : b}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        ${r.map(([e, t]) => i(e, t))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${Mr(e.data_from).map((e) => i(e.token, e.label))}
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
          ${this.error ? v`<p class="error" role="alert">${this.error}</p>` : b}
          ${e.data_from ? v`<p class="note">Data is stored from ${e.data_from}.</p>` : b}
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
			hr,
			kr,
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
customElements.define("uxa-period-filter", Nr);
// src/views/ui.ts
var V = () => B().h, H = (e) => e ? S(e) : b, U = (e, t = "", n = !1) => S(ICON(e, t, n)), W = class extends x {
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
		Or(n, () => {
			B()?.navigate(e, t, r), window.scrollTo(0, 0);
		}, ".m3-detail .m3-hero");
	}
};
function G(e, t, n, r) {
	return v`<header class="m3-page-head">
    <div class="m3-page-title"><h1 class="m3-headline">${e}</h1>${n ? v`<div class="m3-page-trailing">${n}</div>` : b}</div>
    ${r ?? b}
    ${t ? v`<p class="m3-supporting">${t}</p>` : b}
  </header>`;
}
function K(e, t, n) {
	return v`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${e.data} .scope=${e.scope} tab=${t}></uxa-persona-filter>
    <uxa-period-filter .data=${e.data} period=${B()?.state().period || ""} tab=${t}></uxa-period-filter>
    ${n ? v`<span class="m3-filter-divider" aria-hidden="true"></span>${n}` : b}
  </div>`;
}
function Pr(e, t) {
	return v`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-period-filter .data=${e.data} period=${B()?.state().period || ""} tab=${t}></uxa-period-filter></div>`;
}
function Fr(e, t = !0) {
	let n = e?.period;
	return n ? t ? `${n.label}, compared with ${n.previous.label}` : n.label : "";
}
function Ir(e, t, n = "Print or save as PDF") {
	let r = `export-${t}`;
	return v`<span class="m3-anchor m3-no-print">
    <md-icon-button id=${r} aria-label="Download or print" aria-haspopup="menu" title="Download or print"
      @click=${(e) => {
		let t = e.currentTarget.parentElement.querySelector("md-menu");
		t && (t.open = !t.open);
	}}>${U("download")}</md-icon-button>
    <md-menu anchor=${r} positioning="popover" anchor-corner="end-end" menu-corner="start-end">
      <md-menu-item @click=${() => {
		let n = B(), r = new URLSearchParams(n?.periodQuery?.() || "");
		e.scope && e.scope !== "all" && r.set("persona", e.scope), (navigator.language || "").toLowerCase().startsWith("de") && r.set("sep", ";");
		let i = r.toString();
		location.assign(`/api/export/${t}.csv${i ? `?${i}` : ""}`);
	}}><span slot="start">${U("table")}</span><div slot="headline">Download as CSV</div>
        <div slot="supporting-text">The tables on this page, for this period</div></md-menu-item>
      <md-menu-item @click=${() => setTimeout(() => window.print(), 50)}><span slot="start">${U("printer")}</span><div slot="headline">${n}</div>
        <div slot="supporting-text">This page as it looks, without the navigation</div></md-menu-item>
    </md-menu></span>`;
}
function q(e, t, n) {
	return v`<div class="m3-card-head"><span class="m3-icon-box">${U(e)}</span><h2>${t}</h2>${n ?? b}</div>`;
}
function Lr(e, t = "") {
	return v`<div class="m3-stats ${t}">${e.map((e) => {
		let t = v`<div class="m3-stat-label">${U(e.icon)}<span>${e.label}</span>${e.open ? U("arrow-right", "sm m3-stat-go") : b}</div>
      <div class="m3-stat-value">${e.value}</div>${H(e.delta)}`;
		return e.open ? v`<button class="m3-stat interactive" @click=${e.open} aria-label=${`${e.label}: ${e.value}. ${e.hint || "Show details"}`}>${t}</button>` : v`<div class="m3-stat">${t}</div>`;
	})}</div>`;
}
// src/views/overview.ts
function Rr(e, t) {
	let n = e.trends.periods, r = V();
	if (!n || !n.current) return b;
	let i = n.current, a = n.previous, o = (e, t, n) => e == null || t == null ? r.delta(null) : r.delta(e - t, n, { points: !0 });
	return Lr([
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
function zr(e) {
	let t = V();
	return e.groups.map((n) => {
		let r = e.items.filter((e) => e.group === n.id);
		return r.length ? v`<section class="m3-card">${q(n.icon, n.label)}
      <ul class="m3-list">${r.map((e) => v`<li class="m3-list-item">
        <span class="m3-lead tone-${e.tone}">${U(t.TONE_ICON[e.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
          <div class="m3-list-supporting">${e.text} ${e.basis === "measured" ? b : H(t.ev({
			basis: e.basis,
			confidence: e.confidence,
			why: ""
		}, { compact: !0 }))}</div></div>
      </li>`)}</ul></section>` : b;
	});
}
var Br = class extends W {
	groupsPane(e) {
		let t = V(), n = window.uxa;
		return v`<section class="m3-card m3-pane">
      ${q("users", "Persona groups")}
      <p class="m3-supporting">Choose a persona to focus every section on it.</p>
      <div class="m3-pgroups">
      ${e.groups.map((r) => v`<section class="m3-pgroup" aria-labelledby=${`og-${r.id}`}>
        <h3 class="m3-pgroup-head" id=${`og-${r.id}`} style="--gc:${t.gc(r)};--gshape:var(--md-shape-${t.gshape(r)})">
          <span class="m3-swatch sm">${U(r.icon)}</span><span class="m3-pgroup-name">${r.label}</span>
          <span class="m3-pgroup-share">${t.pct(r.share)} of engaged visitors</span></h3>
        <ul class="m3-list dense m3-pgroup-list">${r.personas.map((r) => {
			let i = e.personas.find((e) => e.id === r);
			return v`<li><button class="m3-list-item interactive" data-scope=${i.id} style="--gc:${t.gc(i.group)}">
            <span class="m3-lead">${H(n.avatar(i, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}</span><span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`;
		})}</ul></section>`)}
      </div>
    </section>`;
	}
	personaBanner(e) {
		let t = V(), n = window.uxa;
		return v`<section class="m3-card m3-hero" style="--gc:${t.gc(e.group)}">
      ${H(n.avatar(e, 72))}
      <div class="m3-hero-text"><h2 class="m3-title-large">${e.alias}, ${e.title} ${H(t.ev(e.claims.identity))}</h2>
        <p class="m3-supporting">${U(e.group.icon, "sm")} ${e.group.label}, ${t.num(e.visitors)} visitors, ${t.pct(e.share)} of engaged visitors</p>
        <p>${e.summary}</p>
        <div class="m3-actions"><md-filled-button @click=${() => this.go("personas")}>Open persona</md-filled-button>
          <md-text-button @click=${() => this.go("overview", "all")}>Show all visitors</md-text-button></div></div>
    </section>`;
	}
	render() {
		let e = this.data;
		if (!e) return b;
		let t = e._persona;
		return v`
      ${G("Overview", Fr(e), Ir(this, "overview", "Print the report or save it as PDF"), K(this, "overview"))}
      ${t ? this.personaBanner(t) : b}
      ${Rr(e, (e) => this.go(e))}
      <div class="m3-feed ${t ? "single" : ""}">
        <div class="m3-feed-main">${zr(e.insights)}</div>
        ${t ? b : v`<aside class="m3-feed-side" aria-label="Persona groups">${this.groupsPane(e)}</aside>`}
      </div>
      <h2 class="m3-section-title">Who they are</h2>
      ${H(V().whoCards(e, t))}`;
	}
};
customElements.define("uxa-overview", Br);
// node_modules/@material/web/labs/behaviors/focusable.js
var Vr = Symbol("isFocusable"), Hr = Symbol("privateIsFocusable"), Ur = Symbol("externalTabIndex"), Wr = Symbol("isUpdatingTabIndex"), Gr = Symbol("updateTabIndex");
function Kr(e) {
	var t, n, r;
	class i extends e {
		constructor() {
			super(...arguments), this[t] = !0, this[n] = null, this[r] = !1;
		}
		get [Vr]() {
			return this[Hr];
		}
		set [Vr](e) {
			this[Vr] !== e && (this[Hr] = e, this[Gr]());
		}
		connectedCallback() {
			super.connectedCallback(), this[Gr]();
		}
		attributeChangedCallback(e, t, n) {
			e === "tabindex" ? (this.requestUpdate("tabIndex", Number(t ?? -1)), this[Wr] || (this.hasAttribute("tabindex") ? this[Ur] = this.tabIndex : (this[Ur] = null, this[Gr]()))) : super.attributeChangedCallback(e, t, n);
		}
		[(t = Hr, n = Ur, r = Wr, Gr)]() {
			let e = this[Vr] ? 0 : -1, t = this[Ur] ?? e;
			this[Wr] = !0, this.tabIndex = t, this[Wr] = !1;
		}
	}
	return C([T({ noAccessor: !0 })], i.prototype, "tabIndex", void 0), i;
}
// node_modules/@material/web/tabs/internal/tab.js
var qr = Symbol("animateIndicator"), Jr = Kr(x), J = class extends Jr {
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
        class="content ${O(this.getContentClasses())}"
        role="presentation">
        <slot name="icon" @slotchange=${this.handleIconSlotChange}></slot>
        <slot @slotchange=${this.handleSlotChange}></slot>
        ${this.fullWidthIndicator ? b : e}
      </div>
      ${this.fullWidthIndicator ? e : b}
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
	[qr](e) {
		if (!this.indicator) return;
		this.indicator.getAnimations().forEach((e) => {
			e.cancel();
		});
		let t = this.getKeyframes(e);
		t !== null && this.indicator.animate(t, {
			duration: 250,
			easing: k.EMPHASIZED
		});
	}
	getKeyframes(e) {
		let t = Yr();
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
C([T({
	type: Boolean,
	reflect: !0,
	attribute: "md-tab"
})], J.prototype, "isTab", void 0), C([T({
	type: Boolean,
	reflect: !0
})], J.prototype, "active", void 0), C([T({ type: Boolean })], J.prototype, "selected", null), C([T({
	type: Boolean,
	attribute: "has-icon"
})], J.prototype, "hasIcon", void 0), C([T({
	type: Boolean,
	attribute: "icon-only"
})], J.prototype, "iconOnly", void 0), C([D(".indicator")], J.prototype, "indicator", void 0), C([E()], J.prototype, "fullWidthIndicator", void 0), C([at({ flatten: !0 })], J.prototype, "assignedDefaultNodes", void 0), C([it({
	slot: "icon",
	flatten: !0
})], J.prototype, "assignedIcons", void 0);
function Yr() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
// node_modules/@material/web/tabs/internal/tabs.js
var Xr = class extends x {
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
		await 0, e.defaultPrevented || !Zr(t) || t.active || this.activateTab(t);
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
				e[qr](n);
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
C([it({
	flatten: !0,
	selector: "[md-tab]"
})], Xr.prototype, "tabs", void 0), C([T({
	type: Number,
	attribute: "active-tab-index"
})], Xr.prototype, "activeTabIndex", null), C([T({
	type: Boolean,
	attribute: "auto-activate"
})], Xr.prototype, "autoActivate", void 0), C([D(".tabs")], Xr.prototype, "tabsScrollerElement", void 0), C([D("slot")], Xr.prototype, "slotElement", void 0);
function Zr(e) {
	return e instanceof HTMLElement && e.hasAttribute("md-tab");
}
// node_modules/@material/web/tabs/internal/tabs-styles.cssresult.js
var Qr = d`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;
Qr.styleSheet;
// node_modules/@material/web/tabs/tabs.js
var $r = class extends Xr {};
$r.styles = [Qr], $r = C([w("md-tabs")], $r);
// node_modules/@material/web/tabs/internal/secondary-tab.js
var ei = class extends J {
	constructor() {
		super(...arguments), this.fullWidthIndicator = !0;
	}
}, ti = d`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;
ti.styleSheet;
// node_modules/@material/web/tabs/internal/tab-styles.cssresult.js
var ni = d`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;
ni.styleSheet;
// node_modules/@material/web/tabs/secondary-tab.js
var ri = class extends ei {};
ri.styles = [ni, ti], ri = C([w("md-secondary-tab")], ri);
// src/views/fit.ts
var ii = .3, ai = .45, oi = .6, si = (e) => `${Math.round(100 * e)}%`, ci = (e) => e >= oi ? "Strong match" : e >= ai ? "Moderate match" : e >= ii ? "Weak match" : "No match", li = (e) => `Content mix ${si(e.topic)} · Role ${si(e.role)} · Tasks ${si(e.tasks)}`, ui = () => v`<details class="m3-expand"><summary>${U("info", "sm")}<span>How is the match calculated?</span>${U("arrow-drop-down", "m3-chevron")}</summary>
  <p class="m3-body">The match says how well a persona's description agrees with what one group of real visitors actually does on the website.
    It combines three comparisons:</p>
  <ul class="m3-bullets">
    <li><strong>Content mix (45%)</strong>: are the topics the persona should read the ones this group reads?</li>
    <li><strong>Role (40%)</strong>: what share of the group behaves like the persona's role, for example a researcher?</li>
    <li><strong>Tasks (15%)</strong>: does the group attempt the tasks the persona is expected to do?</li>
  </ul>
  <p class="m3-note">Below 30%: no match. 30 to 44%: weak, worth checking. 45 to 59%: moderate. 60% and up: strong.
    Each group is matched to at most one persona, best matches first. Behaviour alone can't prove who someone is, so even a strong match is a lead, not proof.</p>
</details>`, di = [
	"Profile",
	"Jobs and pains",
	"Journey",
	"Evidence"
], fi = class extends W {
	constructor(...e) {
		super(...e), this.tab = 0;
	}
	static {
		this.properties = {
			...W.properties,
			tab: { state: !0 }
		};
	}
	list(e) {
		let t = V(), n = window.uxa;
		return v`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${e.groups.map((r) => v`<section class="m3-pgroup" aria-labelledby=${`pg-${r.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${r.id}`} style="--gc:${t.gc(r)};--gshape:var(--md-shape-${t.gshape(r)})">
          <span class="m3-swatch sm">${U(r.icon)}</span><span class="m3-pgroup-name">${r.label}</span>
          <span class="m3-pgroup-share">${t.pct(r.share)} of engaged visitors</span></h2>
        <ul class="m3-list m3-pgroup-list">${r.personas.map((r) => {
			let i = e.personas.find((e) => e.id === r), a = r === this.scope;
			return v`<li><button class="m3-list-item interactive ${a ? "selected" : ""}" aria-current=${a ? "true" : "false"}
              style="--gc:${t.gc(i.group)}" @click=${(e) => {
				this.tab = 0, this.go("personas", a ? "all" : i.id, a ? null : e.currentTarget);
			}}>
            <span class="m3-lead">${H(n.avatar(i, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}
              ${i.continuity && i.continuity.emerging ? v`<span class="m3-badge-new">New</span>` : b}</span>
              <span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`;
		})}</ul></section>`)}
    </nav>`;
	}
	empty(e) {
		let t = V();
		return v`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${U("users", "lg")}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p></section>
      ${e.unsupported_hypotheses.length ? v`<section class="m3-card outlined">${q("circle-x", "Hypotheses the data does not support")}
        <ul class="m3-list">${e.unsupported_hypotheses.map((e) => v`<li class="m3-list-item"><span class="m3-lead tone-neutral">${U("user")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title} ${H(t.ev({
			basis: "assumption",
			confidence: "low",
			why: e.rationale,
			validate: e.validate
		}))}</div>
          <div class="m3-list-supporting">${e.summary || ""} ${e.overlaps_with ? `Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.` : "No behaviour group fits it."}</div></div></li>`)}</ul></section>` : b}
      ${H(t.continuityCard(e))}
      <p class="m3-supporting">${U("id-card", "sm")} Upload your team's own persona sedcards in
        <a href="/connectors" data-tab-link="connectors" data-anchor="sedcards">Connectors</a>.</p>
    </div>`;
	}
	detail(e, t) {
		let n = V(), r = window.uxa, i = n.gc(t.group), a = t.trend && t.trend.change, o = t.identity_source === "team" ? ", named from your sedcard" : t.identity_source === "unexplained" ? ", not explained by any hypothesis" : "";
		return v`<article class="m3-detail" aria-label=${`Persona ${t.alias}`} style="--gc:${i};--gshape:var(--md-shape-${n.gshape(t.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${() => this.go("personas", "all")}>${U("arrow-back")}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${H(r.avatar(t, 88))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.alias}, ${t.title} ${H(n.ev(t.claims.identity))}</h2>
          <p class="m3-supporting">${U(t.group.icon, "sm")} ${t.group.label}, ${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors${o}</p>
          <p class="m3-body-large">${t.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${() => this.go("journeys")}>Journey map</md-filled-button>
            <md-text-button @click=${() => this.go("personas", "all")}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${Lr([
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
				value: t.metrics.friction_per_session
			},
			{
				icon: "gauge",
				label: "Intent, 0 to 100",
				value: t.metrics.avg_intent
			},
			{
				icon: "trending-up",
				label: "Change, 30 days",
				value: a == null ? "–" : `${a > 0 ? "+" : ""}${Math.round(100 * a)}%`
			}
		], "compact")}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${(e) => {
			this.tab = e.target.activeTabIndex;
		}}>
        ${di.map((e) => v`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${di[this.tab]}>${this.panel(e, t)}</div>
    </article>`;
	}
	panel(e, t) {
		let n = V(), r = n.gc(t.group);
		switch (this.tab) {
			case 0: return H(n.whoCards(e, t));
			case 1: return v`<div class="m3-grid-2">
        <section class="m3-card">${q("target", "Jobs to be done", H(n.ev(t.claims.jobs)))}${t.jobs.length ? v`<ol class="m3-numbered">${t.jobs.map((e) => v`<li>${e}</li>`)}</ol>` : v`<p class="m3-supporting">No task fits this role yet or reaches 10% of this persona.</p>`}
          ${pi(t.jobs_also_seen, n)}</section>
        <section class="m3-card">${q("list-checks", "Tasks and how well they go", t.tasks[0] ? H(n.ev(t.tasks[0].claims.success)) : b)}
          ${H(n.bars(t.goals, {
				label: "task",
				value: "success_rate",
				fmt: (e) => n.pct(e),
				max: 1,
				color: r,
				tip: (e) => `${e.task}: ${n.pct(e.success_rate)} success across ${n.num(e.visitors)} visitors`
			}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${q("triangle-alert", "Pains")}
          ${t.pains.length ? v`<ul class="m3-list">${t.pains.slice(0, 5).map((e) => v`<li class="m3-list-item"><span class="m3-lead tone-negative">${U(n.SIGNAL_ICON[e.signal] || "triangle-alert")}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${n.pct(e.share)} of this persona ${H(n.ev(e.claims.cause, { compact: !0 }))}</div></div></li>`)}</ul>` : v`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${q("book-open", "Needs", H(n.ev(t.claims.needs)))}${H(n.bars(t.needs.content_needs.filter((e) => e.core !== !1).slice(0, 6), {
				value: "share",
				fmt: (e) => n.pct(e),
				max: 1,
				color: r
			}))}
          ${pi(t.needs.content_needs.filter((e) => e.core === !1).slice(0, 3), n)}
          ${t.needs.content_gaps.length ? v`<p class="m3-note">${U("search-x", "sm")} Searches that don't find anything: ${t.needs.content_gaps.slice(0, 4).map((e) => `“${e.query}”`).join(", ")}</p>` : b}</section>
      </div>`;
			case 2: return v`<section class="m3-card">${q("route", "Journey at a glance")}
        <ol class="m3-stage-chain">${t.journey_map.stages.map((e) => v`<li class="m3-stage">
          <span class="m3-stage-icon">${U(n.STAGE_ICON[e.stage] || "flag")}</span>
          <span class="m3-list-headline">${n.cap(e.stage)}</span>
          <span class="m3-list-supporting">${n.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${U(n.FEEL_ICON[e.feeling], "sm")} ${n.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${() => this.go("journeys")}>Open ${t.alias}'s journey map</md-filled-button></div></section>`;
			default: return v`<div class="m3-stack">
        ${t.hypothesis ? v`<section class="m3-card">${q("lightbulb", t.identity_source === "team" ? `Original hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}` : `Our hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}`)}
          ${t.identity_source === "team" ? v`<p class="m3-supporting">Your sedcard's name is used instead.</p>` : b}
          <p>${t.hypothesis.summary || ""}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${t.hypothesis.rationale || ""}</dd>
            <dt>How to check</dt><dd>${t.hypothesis.validate || ""}</dd>
            <dt>Match with the data</dt><dd>${si(t.hypothesis.fit.score)}, ${ci(t.hypothesis.fit.score).toLowerCase()} (${li(t.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${t.hypothesis.origin || ""}</dd></dl>
          <div class="m3-expanders">${ui()}</div>
          ${String(t.hypothesis.id).startsWith("draft_") ? v`<div class="m3-actions"><md-text-button data-remove-hyp=${t.hypothesis.id}>Remove this accepted draft</md-text-button></div>` : b}
        </section>` : b}
        ${t.draft ? H(n.draftPanel(t)) : b}
        ${H(n.teamCardPanel(t))}
        <section class="m3-card">${H(n.historyPanel(t))}</section>
      </div>`;
		}
	}
	render() {
		let e = this.data;
		if (!e) return b;
		if (!e.personas.length) return v`${G("Personas", Fr(e, !1), void 0, Pr(this, "personas"))}<p class="m3-supporting">Not enough active personas in this period.</p>`;
		let t = e._persona;
		return v`
      ${G("Personas", `${Fr(e, !1)}. ${e.personas.length} personas in ${e.groups.length} groups, from behaviour tested against our hypotheses.` + (e.inactive_personas?.length ? ` Not active in this period: ${e.inactive_personas.map((e) => e.alias).join(", ")}.` : ""), Ir(this, "personas", t ? `Print ${t.alias}'s brief or save it as PDF` : "Print or save as PDF"), Pr(this, "personas"))}
      <div class="m3-list-detail ${t ? "has-detail" : ""}">
        ${this.list(e)}
        <div class="m3-detail-pane">${t ? this.detail(e, t) : this.empty(e)}</div>
      </div>`;
	}
};
customElements.define("uxa-personas", fi);
function pi(e, t) {
	return e?.length ? v`<p class="m3-note">Also seen, but not typical for this persona: ${e.map((e) => `${e.label} (${t.pct(e.share)})`).join("; ")}</p>` : b;
}
// src/views/journey-map.ts
var mi = {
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
}, Y = mi.get("uxa-emo", "aggregated") === "individual", hi = (e) => Math.abs(e) < .05 ? "0.0" : e > 0 ? `+${e.toFixed(1)}` : e.toFixed(1), gi = {
	positive: "positive",
	neutral: "neutral",
	frustrated: "negative"
}, _i = (e) => {
	let t = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(e || "");
	return t ? [t[2], t[1]] : [e, ""];
}, vi = (e) => {
	let t = e.split("/").filter(Boolean);
	return t.length > 1 ? `…/${t[t.length - 1]}` : e;
}, yi = (e) => e.struggle_share == null ? `${e.friction_rate.toFixed(2)} friction signals per page` : `${Math.round(100 * e.struggle_share)}% struggled`;
function bi(e) {
	let t = e.feeling_settings || {
		band: 1.25,
		floor: .02
	};
	return `A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click (a dead click counts 0.6, a quick exit 0.3). Across the site, ${Math.round(100 * (e.struggle_baseline || 0))}% of visitors struggle per stage. Frustrated: at least ${Math.round(100 * (t.band - 1))}% more struggle here than that. Positive: at least ${Math.round(100 * (1 - 1 / t.band))}% fewer, or under ${Math.round(100 * t.floor)}% overall. Neutral: in between.`;
}
function xi(e, t) {
	let n = window.uxa?.data(), r = V(), i = (e, t, n, r, i = !1) => ({
		id: e,
		name: t,
		color: r,
		ref: i,
		values: Object.fromEntries((n && n.stages || []).map((e) => [e.stage, e]))
	}), a = t !== "all" && e._persona;
	return a ? [i("all", "All visitors", n.journey_map, "var(--md-sys-color-outline)", !0), i(a.id, a.alias, e.journey_map, r.gc(a.group))] : Y ? n.personas.map((e, t) => i(e.id, e.alias, e.journey_map, `var(--emo-${t % 10 + 1})`)) : [i("all", "All visitors", e.journey_map, "var(--series-1)")];
}
function Si(e) {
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
function Ci(e, t, n, r) {
	let i = xi(e, t), a = n.length, o = 100 * a, s = (e) => (2 - Math.max(-2, Math.min(2, e))) / 4 * 100, c = (e) => n.map((t, n) => {
		let r = e.values[t.stage];
		return r && r.emotion != null ? [100 * n + 50, s(r.emotion)] : null;
	}), l = c(i[i.length - 1]).filter(Boolean), u = l.length > 1 ? `${Si(l)} L${l[l.length - 1][0]},50 L${l[0][0]},50 Z` : "", d = V();
	return v`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${o} ${100}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${o} height="50"/></clipPath><clipPath id="jm-down"><rect x="0" y="50" width=${o} height="50"/></clipPath></defs>
      ${[
		0,
		25,
		75,
		100
	].map((e) => Ne`<line class="grid" x1="0" x2=${o} y1=${e} y2=${e}/>`)}
      <line class="zero" x1="0" x2=${o} y1="50" y2="50"/>
      ${i.length <= 2 && u ? Ne`<path class="area up" d=${u} clip-path="url(#jm-up)"/><path class="area down" d=${u} clip-path="url(#jm-down)"/>` : b}
      ${i.map((e) => Ne`<path class="line ${e.ref ? "ref" : ""} ${i.length > 2 ? "thin" : ""}" d=${Si(c(e))} stroke=${e.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${i.flatMap((e) => n.map((t, n) => {
		let r = e.values[t.stage];
		if (!r || r.emotion == null) return b;
		let o = `${e.name}, ${t.stage}: mood ${hi(r.emotion)} (${r.feeling}), ${yi(r)}, ${d.num(r.visitors)} visitors`, c = i.length <= 2 && !e.ref;
		return v`<span class="jm-dot ${c ? `big tone-${gi[r.feeling] || "neutral"}` : ""} ${e.ref ? "ref" : ""}" tabindex="0" role="img" aria-label=${o} data-tip=${o}
        style="left:${100 * (n + .5) / a}%;top:${s(r.emotion)}%;--c:${e.color}">${c ? U(d.FEEL_ICON[r.feeling] || "meh", "sm") : b}</span>`;
	}))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${t === "all" ? v`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!Y)} @click=${() => {
		Y && (Y = !1, mi.set("uxa-emo", "aggregated"), r());
	}}>${Y ? b : U("check", "sm")}All visitors</button>
          <button aria-pressed=${String(Y)} @click=${() => {
		Y || (Y = !0, mi.set("uxa-emo", "individual"), r());
	}}>${Y ? U("check", "sm") : b}Compare personas</button></div>` : b}
      ${i.length > 1 ? i.map((e) => e.id !== "all" && e.id !== t ? v`<button class="jm-key" data-scope=${e.id} style="--c:${e.color}" data-tip=${`Focus on ${e.name}`}><i></i>${e.name}</button>` : v`<span class="jm-key ${e.ref ? "ref" : ""}" style="--c:${e.color}"><i></i>${e.name}</span>`) : b}
    </div>
  </div>`;
}
function wi(e, t, n) {
	let r = V(), i = e.journey_map, a = i.stages || [];
	if (!a.length) return v`<p class="m3-supporting">Not enough data for a journey map.</p>`;
	let o = a[0].claims, s = a.length, c = Math.max(...a.map((e) => e.share), .01), l = (e, t, n, i) => v`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${U(e, "sm")}${t}${n ? H(r.ev(n, { compact: !0 })) : b}</span>${i ? v`<span class="jm-rowh-s">${i}</span>` : b}</div>`, u = (e, t) => v`<div class="jm-stage" style="--i:${t}">
    <span class="jm-step">${t + 1}</span><span class="jm-stage-icon">${U(r.STAGE_ICON[e.stage] || "flag")}</span>
    <h3 class="jm-stage-name">${r.cap(e.stage)}</h3></div>`, d = (e) => v`<div class="jm-reach" data-tip=${`${r.num(e.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${100 * e.share / c}%"></span></div>
    <div class="jm-reach-n"><strong>${r.pct(e.share)}</strong><span>${r.num(e.visitors)} visitors</span></div></div>`, f = (e) => v`<div class="jm-feel">
    <span class="jm-feel-chip tone-${gi[e.feeling] || "neutral"}" tabindex="0" data-tip=${bi(i)}>${U(r.FEEL_ICON[e.feeling] || "meh", "sm")}${r.cap(e.feeling)}${e.emotion == null ? b : v`<b>${hi(e.emotion)}</b>`}</span>
    <span class="jm-sub">${yi(e)}${i.struggle_baseline == null ? b : v`<br>site average ${r.pct(i.struggle_baseline)}`}${e.median_seconds_per_page ? v`<br>${e.median_seconds_per_page} s per page` : b}</span></div>`, p = (e) => e.doing.length ? v`<ul class="jm-bars">${e.doing.map((e) => v`<li>
      <span class="jm-bar-label">${e.topic}</span><span class="jm-bar-val">${r.pct(e.share)}</span>
      <span class="jm-bar"><span style="width:${100 * e.share}%"></span></span></li>`)}</ul>` : v`<span class="jm-sub">–</span>`, m = (e) => {
		if (!e.pain) return v`<span class="jm-sub">No problem clears the threshold</span>`;
		let [t, n] = _i(e.pain.where);
		return v`<div class="jm-pain" data-tip=${e.pain.statement}>
      <span class="jm-pain-signal">${U(r.SIGNAL_ICON[e.pain.signal] || "triangle-alert", "sm")}${r.short(e.pain.signal_label)}</span>
      <span class="jm-pain-where">${r.cap(t)}</span>${n ? v`<span class="jm-pain-path" title=${n}>${vi(n)}</span>` : b}
      <span class="jm-pain-n">${r.num(e.pain.visitors)} visitors</span></div>`;
	}, h = (e) => v`<ul class="jm-next">${e.next.map((e) => {
		let t = e.to === "converted" ? "conv" : e.to === "left the site" ? "left" : "";
		return v`<li class=${t}>${U(t === "conv" ? "circle-check" : t === "left" ? "log-out" : r.STAGE_ICON[e.to] || "arrow-right", "sm")}<span class="jm-next-to">${r.cap(e.to)}</span><span class="jm-next-v">${r.pct(e.share)}</span>
        <span class="jm-bar"><span style="width:${100 * e.share}%"></span></span></li>`;
	})}</ul>
    <div class="jm-later">${U("target", "sm")}<span><strong>${r.pct(e.converted_later)}</strong> convert later</span></div>`, ee = [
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
      <div class="jm-row" role="row">${ee[0][0]}${a.map((e) => v`<div class="jm-cell" role="cell">${ee[0][1](e)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${l("heart", "Emotion", o.feeling, "+2 smooth, −2 frustrating")}
        <div class="jm-emo-cell" role="cell">${Ci(e, t, a, n)}</div></div>
      ${ee.slice(1).map(([e, t]) => v`<div class="jm-row" role="row">${e}${a.map((e) => v`<div class="jm-cell" role="cell">${t(e)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${a.map((e, t) => v`<article class="jm-card">
      ${u(e, t)}${d(e)}
      <h4 class="jm-card-h">How it feels</h4>${f(e)}
      <h4 class="jm-card-h">What they do</h4>${p(e)}
      <h4 class="jm-card-h">Main problem</h4>${m(e)}
      <h4 class="jm-card-h">Where they go next</h4>${h(e)}</article>`)}</div>`;
}
// src/views/journeys.ts
var Ti = class extends W {
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = e.journeys, r = (n.top_paths || [])[0];
		return v`
      ${G("Journeys", `${Fr(e, !1)}. Each column is a stage, from first contact to using the product and getting support.`, Ir(this, "journeys"), K(this, "journeys"))}
      ${Lr([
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
        ${q("route", "Journey map", v`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${wi(e, this.scope, () => this.requestUpdate())}
      </section>
      <section class="m3-card">${q("workflow", "Most common stage sequences")}
        ${(n.top_paths || []).length ? v`<ul class="m3-list">${n.top_paths.map((e) => v`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${e.path.replace(" ↺", "").split(" → ").map((e, n) => v`${n ? U("arrow-right", "sm") : b}
            <span class="m3-assist">${U(t.STAGE_ICON[e] || "circle", "sm")}${t.cap(e)}</span>`)}
            ${e.path.endsWith("↺") ? v`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${U("repeat", "sm")} back and forth</span>` : b}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${t.pct(e.share)}><span style="width:${Math.min(100, 100 * e.share / (r.share || 1))}%"></span></div>
          <span class="m3-trailing">${t.pct(e.share)}</span></li>`)}</ul>` : v`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${e.k_anonymity} visitors are shown.</p>
      </section>`;
	}
};
customElements.define("uxa-journeys", Ti);
// src/views/jtbd-map.ts
var Ei = {
	functional: "var(--g1)",
	emotional: "var(--g2)",
	social: "var(--g3)"
}, Di = {
	functional: "Getting something done",
	emotional: "How it makes them feel",
	social: "How it makes them look to others"
}, Oi = (e) => e.satisfaction > e.importance ? "overserved" : e.opportunity > 10 ? "underserved" : "served", ki = {
	underserved: "Underserved",
	served: "Appropriately served",
	overserved: "Overserved"
}, Ai = () => window.matchMedia("(max-width: 599px)").matches;
function ji(e, t, n, r) {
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
function Mi(e, t, n) {
	let r = V();
	if (!e.length) return v`<p class="m3-supporting">No jobs found in this data.</p>`;
	let i = Ai(), a = i ? 260 : 640, o = i ? 300 : 340, s = ji(e, a, o, i ? .75 : 1), c = (e, t) => `${100 * e / t}%`, l = [...new Set(e.map((e) => e.job_dimension))], u = [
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
		d[Oi(e)] += 1;
	}), v`<div class="jt" @pointerleave=${() => n(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${u.map((e) => v`<span style="bottom:${c(e, 10)}">${e}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${e.length} jobs. ${d.underserved} underserved, ${d.served} appropriately served, ${d.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${Ne`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${u.map((e) => Ne`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${U("target", "sm")}Underserved <b>${d.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${d.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${d.overserved}</b></span>
      ${s.filter((e) => Math.hypot(e.x - e.px, e.y - e.py) > 3).map((e) => v`<span class="jt-pin" aria-hidden="true"
          style="left:${c(e.px, a)};top:${c(e.py, o)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${a} ${o}" preserveAspectRatio="none" aria-hidden="true">
        ${s.filter((e) => Math.hypot(e.x - e.px, e.y - e.py) > 3).map((e) => Ne`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...s].sort((e, t) => t.r - e.r).map((e) => {
		let i = e.t, s = `${e.n}. ${i.label}\n${r.cap(i.job_dimension)} job, ${ki[Oi(i)].toLowerCase()}\nImportance ${i.importance}, satisfaction ${i.satisfaction}, opportunity ${i.opportunity}\n${r.num(i.visitors)} visitors`;
		return v`<span class="jt-bubble ${t === i.id ? "hl" : ""} ${t && t !== i.id ? "dim" : ""}" tabindex="0" role="img"
          aria-label=${s.replace(/\n/g, ". ")} data-tip=${s}
          style="left:${c(e.x, a)};top:${c(e.y, o)};--r:${e.r}px;--c:${Ei[i.job_dimension] || "var(--series-1)"}"
          @pointerenter=${() => n(i.id)} @focus=${() => n(i.id)} @blur=${() => n(null)}>${e.n}</span>`;
	})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${u.map((e) => v`<span style="left:${c(e, 10)}">${e}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${l.map((e) => v`<span class="jt-key" title=${Di[e] || ""}><i style="--c:${Ei[e] || "var(--series-1)"}"></i>${r.cap(e)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${d.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${d.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${d.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${U("hash", "sm")}Number: rank in the list below</span>
  </div>`;
}
// node_modules/@material/web/button/internal/outlined-button.js
var Ni = class extends z {
	renderElevationOrOutline() {
		return v`<div class="outline"></div>`;
	}
}, Pi = d`:host{--_container-height: var(--md-outlined-button-container-height, 40px);--_disabled-label-text-color: var(--md-outlined-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-outlined-button-disabled-label-text-opacity, 0.38);--_disabled-outline-color: var(--md-outlined-button-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-outline-opacity: var(--md-outlined-button-disabled-outline-opacity, 0.12);--_focus-label-text-color: var(--md-outlined-button-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-label-text-color: var(--md-outlined-button-hover-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-color: var(--md-outlined-button-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-opacity: var(--md-outlined-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-outlined-button-label-text-color, var(--md-sys-color-primary, #6750a4));--_label-text-font: var(--md-outlined-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-outlined-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-outlined-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-outlined-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_outline-color: var(--md-outlined-button-outline-color, var(--md-sys-color-outline, #79747e));--_outline-width: var(--md-outlined-button-outline-width, 1px);--_pressed-label-text-color: var(--md-outlined-button-pressed-label-text-color, var(--md-sys-color-primary, #6750a4));--_pressed-outline-color: var(--md-outlined-button-pressed-outline-color, var(--md-sys-color-outline, #79747e));--_pressed-state-layer-color: var(--md-outlined-button-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-opacity: var(--md-outlined-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-outlined-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-outlined-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-outlined-button-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-icon-color: var(--md-outlined-button-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-color: var(--md-outlined-button-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-size: var(--md-outlined-button-icon-size, 18px);--_pressed-icon-color: var(--md-outlined-button-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_container-shape-start-start: var(--md-outlined-button-container-shape-start-start, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-outlined-button-container-shape-start-end, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-outlined-button-container-shape-end-end, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-outlined-button-container-shape-end-start, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-outlined-button-leading-space, 24px);--_trailing-space: var(--md-outlined-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-outlined-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-outlined-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-outlined-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-outlined-button-with-trailing-icon-trailing-space, 16px);--_container-color: none;--_disabled-container-color: none;--_disabled-container-opacity: 0}.outline{inset:0;border-style:solid;position:absolute;box-sizing:border-box;border-color:var(--_outline-color);border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}:host(:active) .outline{border-color:var(--_pressed-outline-color)}:host(:is([disabled],[soft-disabled])) .outline{border-color:var(--_disabled-outline-color);opacity:var(--_disabled-outline-opacity)}@media(forced-colors: active){:host(:is([disabled],[soft-disabled])) .background{border-color:GrayText}:host(:is([disabled],[soft-disabled])) .outline{opacity:1}}.outline,md-ripple{border-width:var(--_outline-width)}md-ripple{inline-size:calc(100% - 2*var(--_outline-width));block-size:calc(100% - 2*var(--_outline-width));border-style:solid;border-color:rgba(0,0,0,0)}
`;
Pi.styleSheet;
// node_modules/@material/web/button/outlined-button.js
var Fi = class extends Ni {};
Fi.styles = [tr, Pi], Fi = C([w("md-outlined-button")], Fi);
// src/views/settings-ui.ts
async function X(e) {
	let t = await fetch(e);
	if (!t.ok) throw Error(`The server answered ${t.status}`);
	return t.json();
}
async function Ii(e, t, n, r) {
	let i = await fetch(e, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(t)
	});
	if (!i.ok) {
		let e = `The server answered ${i.status}`;
		try {
			e = (await i.json()).detail || e;
		} catch {}
		throw Error(e);
	}
	let a = await i.json();
	return await B()?.refresh(n), window.uxaUI?.snackbar(r), a;
}
var Z = (e, t) => window.uxaUI?.alert(e, t instanceof Error ? t.message : String(t)), Li = class extends W {
	constructor(...e) {
		super(...e), this.loaded = null, this.draft = null, this.error = "", this.url = "";
	}
	static {
		this.properties = {
			...W.properties,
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
			this.loaded = await X(this.url), this.draft = this.toDraft(this.loaded), this.error = "";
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
      ${U("info", "sm")}<span>Unsaved changes. Saving rebuilds the analysis, which takes about 30 seconds.</span>
      <md-text-button @click=${() => {
			this.draft = this.toDraft(this.loaded);
		}}>Discard</md-text-button>
      <md-filled-button @click=${e}>Save</md-filled-button></div>` : b;
	}
	loading() {
		return this.error ? v`<section class="m3-card m3-banner error">${U("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.reload()}>Try again</md-text-button></section>` : v`<p class="m3-supporting">Loading…</p>`;
	}
}, Q = (e) => e.target.value, Ri = (e) => e == null ? "–" : e < 90 ? `${Math.round(e)} s` : `${(e / 60).toFixed(1)} min`, zi = class extends W {
	constructor(...e) {
		super(...e), this.detail = null, this.error = "", this.loadedFor = "";
	}
	static {
		this.properties = {
			...W.properties,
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
			this.detail = await X(`/api/tasks/${encodeURIComponent(this.item)}${t}`), this.error = "";
		} catch (e) {
			this.detail = null, this.error = e instanceof Error ? e.message : String(e);
		}
	}
	render() {
		let e = (this.data?.tasks)?.find((e) => e.id === this.item), t = this.detail?.label || e?.label || "Task", n = v`<md-text-button class="m3-back" @click=${() => this.go("jobs")}><span slot="icon">${U("arrow-back")}</span>Jobs to be done</md-text-button>`, r = G(t, e?.job?.text, void 0, K(this, "jobs"));
		if (this.error) return v`${n}${r}<section class="m3-card m3-banner error">${U("circle-alert")}<p>Could not load this task: ${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
		let i = this.detail;
		return i ? v`${n}${r}
      ${i.enough ? this.stats(i) : b}
      ${this.measured(i)}
      ${i.enough ? v`${this.funnel(i)}${this.who(i)}${this.pages(i)}${this.routes(i)}${this.exits(i)}` : v`<section class="m3-card m3-banner">${U("info")}<p>Fewer than ${i.k} visitors ${this.scope === "all" ? "" : "in this persona "}started this task,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}` : v`${n}${r}<p class="m3-supporting">Loading…</p>`;
	}
	stats(e) {
		let t = V();
		return Lr([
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
				value: Ri(e.median_seconds)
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
      ${q("target", "How it's measured", t.source === "site" ? b : v`<span class="m3-hint">Changed in Setup</span>`)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> A visit starts the task on its first page matching:
          <div class="m3-code-list">${t.start.map((e) => v`<code>${e}</code>`)}</div></li>
        ${t.steps.length ? v`<li><strong>Steps.</strong> The pages in between, in this order:
          <div class="m3-code-list">${t.steps.map((e, t) => v`<span>${t + 1}. ${e.label} <code>${e.pattern}</code></span>`)}</div></li>` : b}
        <li><strong>Success.</strong> ${t.text.success}</li>
        <li><strong>Counting.</strong> ${t.text.count}</li>
      </ol>
      ${n.length ? v`<p class="m3-note">${U("info", "sm")} No such goal in Setup > Goals: ${n.map((e) => `“${e}”`).join(", ")}. Add it there or change the task.</p>` : b}
      <div class="m3-actions">
        <md-outlined-button @click=${() => this.go("tasks-setup", void 0, null, e.id)}><span slot="icon">${U("settings")}</span>Change how this task is measured</md-outlined-button>
        <md-text-button @click=${() => this.go("goals")}>Goals</md-text-button>
      </div>
    </section>`;
	}
	mf(e, t) {
		return e.mouseflow ? v`<md-text-button class="m3-mf" href=${e.mouseflow} target="_blank" rel="noopener"
      title=${t ? `Opens your Mouseflow recordings. Filter them by the visited page ${t}.` : "Opens your Mouseflow recordings"}>
      <span slot="icon">${U("scan-eye")}</span>Recordings</md-text-button>` : b;
	}
	funnel(e) {
		let t = V(), n = e.funnel;
		return v`<section class="m3-card">
      ${q("route", "Steps from start to success")}
      <ol class="m3-funnel">${n.map((r, i) => {
			let a = i === n.length - 1;
			return v`<li class="m3-funnel-step ${a ? "success" : ""}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${a ? U("circle-check", "sm") : i + 1}</span>
            <span class="m3-funnel-name">${r.step}</span>
            <span class="m3-trailing">${r.visitors == null ? `fewer than ${e.k}` : `${t.num(r.visitors)} visitors`}, ${t.pct(r.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${r.step}: ${t.pct(r.share)} of the visitors who started`}><span style="width:${Math.max(1, r.share * 100)}%"></span></div>
          ${r.pattern ? v`<code class="m3-path-code">${r.pattern}</code>` : b}
          ${r.struggled != null || r.signals.length ? v`<div class="m3-chips-inline">
            ${r.struggled == null ? b : v`<span class="m3-assist plain">${U("triangle-alert", "sm")}${t.pct(r.struggled)} had friction here</span>`}
            ${r.signals.map((e) => v`<span class="m3-assist plain" data-tip=${e.label}>${U(t.SIGNAL_ICON[e.signal] || "triangle-alert", "sm")}${t.short ? t.short(e.label) : e.label} (${e.count})</span>`)}
            ${a ? b : this.mf(e, r.pattern)}
          </div>` : b}
          ${!a && r.dropped ? v`<div class="m3-funnel-drop">${U("log-out", "sm")}<span><strong>${t.num(r.dropped)}</strong> stopped here
            (${t.pct(r.drop_share)} of those who got this far)</span></div>` : b}
          ${!a && r.dropped == null ? v`<div class="m3-funnel-drop muted">Fewer than ${e.k} stopped here.</div>` : b}
        </li>`;
		})}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${n.length <= 2 ? v`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do;
        add steps in <a href="/tasks-setup" data-tab-link="tasks-setup" data-item=${e.id}>Setup › Tasks</a>.` : b}</p>
    </section>`;
	}
	who(e) {
		let t = V(), n = window.uxa, r = e.personas;
		return v`<section class="m3-card">
      ${q("users", "Who does it")}
      ${r.length ? v`<ul class="m3-list dense">${r.map((e) => {
			let r = t.persona(e.id);
			return v`<li><button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${t.gc(e.group || {})}">
          <span class="m3-lead">${r ? H(n.avatar(r, 40)) : U("user")}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${e.alias}, ${e.title}</span>
            <span class="m3-list-supporting">${t.pct(e.share_of_task)} of the people doing this task · ${t.pct(e.share_of_persona)} of this persona try it
              ${e.fits_role ? v` · <span class="m3-tag">${U("badge-check", "sm")}Their own job</span>` : b}</span></span>
          <span class="m3-trailing">${H(t.statusFor(e.success_rate))}</span></button></li>`;
		})}</ul>` : v`<p class="m3-supporting">No persona has at least ${e.k} visitors doing this task.</p>`}
      ${e.no_persona ? v`<p class="m3-note">${t.num(e.no_persona)} visitors doing it belong to no persona.</p>` : b}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the task through its eyes.</p>
    </section>`;
	}
	pages(e) {
		let t = V(), n = e.pages;
		return n.length ? v`<section class="m3-card">
      ${q("file-text", "Pages people use for it")}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${n.map((n) => v`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline"><code class="m3-path-code">${n.path}</code></div>
          <div class="m3-list-supporting">${[n.step ? n.step === "Start" ? "Start page" : `Step: ${n.step}` : null, n.topic].filter(Boolean).join(" · ")}</div>
          ${n.signals.length ? v`<div class="m3-chips-inline">${n.signals.map((e) => v`<span class="m3-assist plain" data-tip=${e.label}>${U(t.SIGNAL_ICON[e.signal] || "triangle-alert", "sm")}${t.short ? t.short(e.label) : e.label} (${e.count})</span>`)}${this.mf(e, n.path)}</div>` : b}</div>
        <span class="m3-metric" data-label="Visitors">${t.num(n.visitors)}</span>
        <span class="m3-metric" data-label="Success">${H(t.statusFor(n.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${n.struggled == null ? "–" : t.pct(n.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${e.k} visitors are left out.</p>
    </section>` : b;
	}
	routes(e) {
		let t = V(), n = e.paths;
		return n.length ? v`<section class="m3-card">
      ${q("workflow", "Most common routes")}
      <ul class="m3-list divided">${n.map((e) => v`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${e.pages.map((e, t) => v`${t ? U("arrow-right", "sm") : b}<span>${e}</span>`)}</div>
          <div class="m3-list-supporting">${t.num(e.visitors)} visitors, ${t.pct(e.share)}</div></div>
        <span class="m3-trailing">${H(t.statusFor(e.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>` : b;
	}
	exits(e) {
		let t = V(), n = e.exits;
		return n.length ? v`<section class="m3-card">
      ${q("log-out", "Where unsuccessful visits ended")}
      <ul class="m3-list dense">${n.map((n) => v`<li class="m3-list-item">
        <span class="m3-lead">${U("log-out", "sm")}</span>
        <div class="m3-list-text"><code class="m3-path-code">${n.path}</code></div>
        <span class="m3-trailing m3-row-actions">${t.num(n.visitors)} visitors${this.mf(e, n.path)}</span></li>`)}</ul>
    </section>` : b;
	}
};
customElements.define("uxa-task-detail", zi);
// src/views/jobs.ts
var Bi = class extends W {
	constructor(...e) {
		super(...e), this.hl = null;
	}
	static {
		this.properties = {
			...W.properties,
			hl: { state: !0 }
		};
	}
	render() {
		let e = this.data;
		if (!e) return b;
		if (this.item) return v`<uxa-task-detail .data=${e} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;
		let t = V(), n = e.tasks[0] && e.tasks[0].claims, r = Object.fromEntries(e.trends.tasks.map((e) => [e.id, e])), i = e.tasks.filter((e) => e.importance_source !== "team");
		return v`
      ${G("Jobs to be done", `${Fr(e, !1)}. Choose a job to see its steps, how it is measured and who does it.`, Ir(this, "jobs"), K(this, "jobs"))}
      ${i.length ? v`<section class="m3-card m3-banner">${U("info")}<p>${i.length === e.tasks.length ? "No job has" : `${i.length} of ${e.tasks.length} jobs have`} an importance
        rating yet, so they sit in the middle of the scale. Rate them in Setup › Tasks.</p>
        <md-text-button @click=${() => this.go("tasks-setup", "all")}>Rate the jobs</md-text-button></section>` : b}
      <section class="m3-card">${q("chart-line", "Opportunity landscape", v`${n ? H(t.ev(n.importance)) : b}`)}
        ${Mi(e.tasks, this.hl, (e) => {
			this.hl = e;
		})}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team in Setup › Tasks (an assumption until a survey confirms it).
          Satisfaction: observed task success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${q("list-checks", "Jobs, most opportunity first", n ? H(t.ev(n.success, { compact: !0 })) : b)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${e.tasks.map((e, n) => v`<li class="m3-list-item m3-job ${this.hl === e.id ? "hl" : ""}"
          @pointerenter=${() => {
			this.hl = e.id;
		}} @pointerleave=${() => {
			this.hl = null;
		}}>
          <span class="m3-lead jt-num" style="--c:${Ei[e.job_dimension] || "var(--series-1)"}" aria-label=${`Rank ${n + 1}`}>${n + 1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a></div>
            <div class="m3-list-supporting">${e.job.text} ${H(t.ev(e.claims.job, { compact: !0 }))}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${U(t.DIM_ICON[e.job_dimension] || "wrench", "sm")}${t.cap(e.job_dimension)}</span>
              <span class="m3-assist plain zone-${Oi(e)}">${U(Oi(e) === "underserved" ? "target" : Oi(e) === "overserved" ? "trending-down" : "circle-check", "sm")}${ki[Oi(e)]}</span>
              ${e.success_drivers.length ? v`<span class="m3-assist plain" data-tip=${`Success more likely after: ${e.success_drivers.map((e) => e.topic).join(", ")}`}>${U("lightbulb", "sm")}Success after ${e.success_drivers[0].topic}${e.success_drivers.length > 1 ? ` +${e.success_drivers.length - 1}` : ""}</span>` : b}
              ${e.top_exit_pages.length ? v`<span class="m3-assist plain" data-tip=${`Drop-off at: ${e.top_exit_pages.slice(0, 3).map((e) => e.url).join(", ")}`}>${U("log-out", "sm")}Drop-off at ${e.top_exit_pages[0].url}</span>` : b}
              ${e.failing_visitors ? v`<span class="m3-assist plain" data-tip="Visitors who started the job and didn't succeed in this period. Visitors who reached another goal instead, such as an order, are counted here too but are not a drop-off.">${U("users", "sm")}${t.num(e.failing_visitors)} don't succeed</span>` : b}
              <span class="m3-assist plain" data-tip=${e.importance_source === "team" ? "Importance rated by your team in Setup › Tasks" : "Not rated yet: counts as 5 of 10"}>${U("star", "sm")}Importance ${e.importance}${e.importance_source === "team" ? "" : " (not rated)"}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${t.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Success">${H(t.statusFor(e.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${r[e.id] ? H(t.delta(r[e.id].change_points, !0, { points: !0 })) : "–"}</span>
          <span class="m3-metric strong" data-label="Opportunity">${e.opportunity}</span>
        </li>`)}</ul></section>`;
	}
};
customElements.define("uxa-jobs", Bi);
// src/components/select-chip.ts
var Vi = class extends x {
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
        ${e && e.icon ? S(ICON(e.icon)) : this.icon ? S(ICON(this.icon)) : b}
        <span class="label">${e ? e.label : this.label}</span>${e ? b : S(ICON("arrow-drop-down"))}
      </button>
      ${e ? v`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${() => this.choose("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${S(ICON("close"))}</button>` : b}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!e} @click=${() => this.choose("all")}><div slot="headline">All</div></md-menu-item>
        ${this.options.map((e) => v`<md-menu-item ?selected=${e.value === this.value} @click=${() => this.choose(e.value)}>
          ${e.icon ? v`<span slot="start">${S(ICON(e.icon))}</span>` : b}
          <div slot="headline">${e.label}</div>${e.count == null ? b : v`<span slot="end" class="count">${e.count}</span>`}</md-menu-item>`)}
      </md-menu></span>`;
	}
	static {
		this.styles = [hr, kr];
	}
};
customElements.define("uxa-select-chip", Vi);
// src/views/pains.ts
var Hi = "all", Ui = "all", Wi = {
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
}, Gi = class extends W {
	constructor(...e) {
		super(...e), this.filter = Hi, this.status = Ui, this.why = {}, this.statuses = null;
	}
	static {
		this.properties = {
			...W.properties,
			filter: { state: !0 },
			status: { state: !0 },
			why: { state: !0 },
			statuses: { state: !0 }
		};
	}
	setFilter(e) {
		this.filter = Hi = e;
	}
	setStatus(e) {
		this.status = Ui = e;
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
			if (!n.ok) throw Error(r.detail || `The server answered ${n.status}`);
			this.statuses = r.pain_status, this.data.pain_status = r.pain_status, window.uxaUI?.snackbar(`Marked as ${Wi[t].label.toLowerCase()}`);
		} catch (e) {
			Z("Could not change the status", e);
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
				let t = B()?.periodQuery() || "";
				this.why = {
					...this.why,
					[e.id]: await X(`/api/pains/${e.id}/recordings${t ? `?${t}` : ""}`)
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
		let t = this.why[e.id], n = V();
		if (!t) return b;
		if (t === "loading") return v`<div class="m3-why" aria-live="polite"><p class="m3-supporting">Looking for recordings in Mouseflow…</p></div>`;
		if (t.error) return v`<div class="m3-why"><p class="m3-supporting">${t.error}</p></div>`;
		if (!t.configured) return v`<div class="m3-why"><p class="m3-supporting">Connect Mouseflow's live API to watch recordings of this pain.
      <a href="/connectors" data-tab-link="connectors">See connectors</a></p></div>`;
		if (t.note) return v`<div class="m3-why"><p class="m3-supporting">${t.note}</p></div>`;
		let r = t.recordings || [];
		return v`<div class="m3-why">
      <p class="m3-supporting">${r.length ? v`Recordings from the last days that show this on <code>${t.path}</code>. They open in Mouseflow.` : v`No recording of the last days shows this on <code>${t.path}</code>. Mouseflow records a sample of visits, so try again later or look in Mouseflow.`}</p>
      ${r.length ? v`<ul class="m3-why-list">${r.map((e) => v`<li><a href=${e.url} target="_blank" rel="noopener">${U("play", "sm")}
        <span>${n.fmtDate(e.day)}${e.seconds ? `, ${Math.max(1, Math.round(e.seconds / 60))} min` : ""}${e.pages ? `, ${e.pages} pages` : ""}${e.device ? `, ${e.device}` : ""}</span></a></li>`)}</ul>` : b}
      ${t.list ? v`<a class="m3-link-out" href=${t.list} target="_blank" rel="noopener">All recordings in Mouseflow ${U("open-in-new", "sm")}</a>` : b}
    </div>`;
	}
	impactLine(e) {
		let t = e.impact, n = V();
		return t && t.lost_conversions > 0 ? v`<span class="m3-impact" title=${`Of the ${n.num(t.exposed)} visitors who were there, ${n.pct(t.rate_with)} of those with this pain reached a key conversion, ${n.pct(t.rate_without)} of those without. An estimate, not proof.`}>
          ≈ ${n.num(t.lost_conversions)} conversion${t.lost_conversions === 1 ? "" : "s"} lost</span>` : b;
	}
	statusControl(e) {
		let t = this.statusOf(e.id), n = V(), r = B()?.can("editor"), i = t.since ? `since ${n.fmtDate(t.since)}${t.by ? `, ${t.by}` : ""}` : "";
		return r ? v`<label class="m3-field bare m3-status-pick" title=${i}><span class="sr-only">Status of this pain</span>
      <select @change=${(t) => this.changeStatus(e, Q(t))}>
        ${Object.entries(Wi).map(([e, n]) => v`<option value=${e} ?selected=${t.status === e}>${n.label}</option>`)}</select></label>` : t.status === "open" ? b : v`<span class="m3-pain-status ${t.status}" title=${i}>${U(Wi[t.status].icon, "sm")}${Wi[t.status].label}</span>`;
	}
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = e.needs, r = {};
		e.pains.forEach((e) => {
			(r[e.signal] = r[e.signal] || []).push(e);
		}), this.filter !== "all" && !r[this.filter] && (this.filter = "all");
		let i = Object.fromEntries(e.trends.pains.map((e) => [e.signal + e.where, e])), a = Object.entries(r).filter(([e]) => this.filter === "all" || e === this.filter), o = (e) => this.status === "all" || this.statusOf(e.id).status === this.status, s = a.map(([e, t]) => [e, t.filter(o)]).filter(([, e]) => e.length), c = e.pains.reduce((e, t) => e + (t.impact?.lost_conversions || 0), 0), l = {};
		return e.pains.forEach((e) => {
			let t = this.statusOf(e.id).status;
			l[t] = (l[t] || 0) + 1;
		}), v`
      ${G("Pains and needs", `${Fr(e, !1)}. Severity = share of visitors affected × signal weight.${c ? ` Together these pains likely cost about ${t.num(c)} key conversions.` : ""}`, Ir(this, "pains"), K(this, "pains", v`
        ${Object.keys(r).length > 1 ? v`<uxa-select-chip label="Signal" icon="triangle-alert" .value=${this.filter}
          .options=${Object.entries(r).map(([e, n]) => ({
			value: e,
			label: t.short(n[0].signal_label),
			count: n.length,
			icon: t.SIGNAL_ICON[e] || "triangle-alert"
		}))}
          @change=${(e) => this.setFilter(e.detail)}></uxa-select-chip>` : b}
        <uxa-select-chip label="Status" icon="task-alt" .value=${this.status}
          .options=${Object.entries(Wi).map(([e, t]) => ({
			value: e,
			label: t.label,
			count: l[e] || 0,
			icon: t.icon
		}))}
          @change=${(e) => this.setStatus(e.detail)}></uxa-select-chip>`))}
      ${e.available.click_signals ? b : v`<section class="m3-card m3-banner">${U("info")}<p>Only Google Analytics is connected, so frustration is read from behaviour:
        going straight back, forms started but not sent or started twice, reworded searches, 404 pages and very short visits. Rage clicks, dead clicks and errors need a session analytics tool.</p>
        <md-text-button @click=${() => this.go("connectors")}>See connectors</md-text-button></section>`}
      ${s.length ? b : v`<p class="m3-supporting">No pain has this status.</p>`}
      <div class="m3-grid-2">${s.map(([e, n]) => v`<section class="m3-card">
        ${q(t.SIGNAL_ICON[e] || "triangle-alert", t.short(n[0].signal_label), H(t.ev(n[0].claims.signal)))}
        <ul class="m3-list divided">${n.map((e) => {
			let n = i[e.signal + e.where];
			return v`<li class="m3-list-item m3-pain-row">
          <span class="m3-lead tone-negative">${U("triangle-alert")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement} ${H(t.ev(e.claims.cause, { compact: !0 }))}</div>
            <div class="m3-list-supporting">${t.num(e.visitors)} visitors (${t.pct(e.share, 1)}) ${n ? H(t.delta(n.change, !1, { note: "vs the period before" })) : b}</div>
            <div class="m3-pain-meta">${this.impactLine(e)}${this.statusControl(e)}
              ${e.path ? v`<md-text-button class="m3-why-btn" @click=${() => this.lookWhy(e)} aria-expanded=${this.why[e.id] ? "true" : "false"}>
                <span slot="icon">${U("play")}</span>Why? See recordings</md-text-button>` : b}</div>
            ${this.whyPanel(e)}</div>
          <span class="m3-metric strong" title="Severity">${e.severity}</span></li>`;
		})}</ul></section>`)}</div>
      <h2 class="m3-section-title">Needs</h2>
      <div class="m3-grid-3">
        <section class="m3-card">${q("book-open", "What people read up on", H(t.ev({
			basis: "assumption",
			confidence: "medium",
			why: "Needs are attached to pages in taxonomy.yaml; reading a page suggests the need."
		})))}${H(t.bars(n.content_needs, { icon: () => "book-open" }))}</section>
        <section class="m3-card">${q("search-x", "Searches that don't find anything", H(t.ev(n.claim)))}${H(t.bars(n.content_gaps, {
			label: "query",
			icon: () => "search-x",
			color: "var(--bad)",
			tip: (e) => `${e.query}: ${t.num(e.visitors)} visitors${e.struggle_rate ? `, ${t.pct(e.struggle_rate)} of those who searched it reworded or left` : ""}`
		}))}</section>
        <section class="m3-card">${q("search", "Top search terms")}${H(t.bars(n.search_terms, {
			label: "term",
			icon: () => "search"
		}))}</section>
      </div>`;
	}
};
customElements.define("uxa-pains", Gi);
// src/views/trends.ts
var Ki = class extends W {
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = e.trends, r = n.weeks, i = n.annotations, a = (e) => r.map((t) => t[e]), o = (e, n, a) => H(t.lineChart({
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
      ${G("Trends", `${Fr(e)}. The weekly charts show all ${r.length} stored weeks; a dashed line is the week in progress.`, Ir(this, "trends"), K(this, "trends"))}
      ${Rr(e, (e) => this.go(e))}
      ${i.length ? v`<section class="m3-card">${q("flag", "Logged events", v`<span class="m3-hint">Marked on every chart</span>`)}
        <div class="m3-chips-inline">${i.map((e) => v`<span class="m3-assist">${U(t.KIND_ICON[e.kind] || "flag", "sm")}
          <strong>${e.label}</strong>&nbsp;${t.fmtDate(e.start)}${e.end ? ` to ${t.fmtDate(e.end)}` : " onward"}</span>`)}</div></section>` : b}
      <div class="m3-charts">
        <section class="m3-card">${q("users", "Visitors per week")}${o("Visitors per week", [{
			name: "Active visitors",
			values: a("visitors"),
			color: "var(--series-1)"
		}, {
			name: "New visitors",
			values: a("new_visitors"),
			color: "var(--series-2)"
		}])}</section>
        <section class="m3-card">${q("target", "Key conversion rate", v`<md-text-button class="m3-head-action" @click=${() => this.go("conversions")}>How it's counted</md-text-button>`)}${o("Conversion rate per week", [{
			name: "Conversion rate",
			values: a("conversion_rate"),
			color: "var(--series-1)"
		}], (e) => t.pct(e))}</section>
        <section class="m3-card">${q("circle-check", "Task success rate", e.tasks[0] ? H(t.ev(e.tasks[0].claims.success)) : b)}${o("Task success per week", [{
			name: "Task success",
			values: a("task_success_rate"),
			color: "var(--series-1)"
		}], (e) => t.pct(e))}</section>
        <section class="m3-card">${q("triangle-alert", "Friction signals per visit", H(t.ev(c)))}${o("Friction per visit per week", [{
			name: "Friction per visit",
			values: a("friction_per_session"),
			color: "var(--series-1)"
		}], (e) => e.toFixed(2))}</section>
      </div>
      <div class="m3-grid-2">
        ${e._persona ? b : v`<section class="m3-card">${q("users", "How each persona develops", v`<span class="m3-hint">Active visitors in this period against the ${n.periods.days} days before</span>`)}
          <ul class="m3-list sparks">${e.personas.map((e) => {
			let r = n.personas.find((t) => t.id === e.id) || {};
			return v`<li>
            <button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${t.gc(e.group)}">
              <span class="m3-lead">${H(B().avatar(e, 40))}</span>
              <div class="m3-list-text"><div class="m3-list-headline">${e.alias}</div><div class="m3-list-supporting">${e.title}</div></div>
              <span class="m3-spark">${H(t.sparkline(r.weekly || [], t.gc(e.group)))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${t.num(r.current)}</strong>${H(t.delta(r.change, null))}</span></button></li>`;
		})}</ul></section>`}
        <section class="m3-card">${q("activity", "Pains on the move", v`<span class="m3-hint">Share of visitors on that page who hit it</span>`)}
          ${s.length ? v`<ul class="m3-list divided sparks">${s.map((e) => {
			let n = ["rising", "new"].includes(e.direction), r = ["falling", "resolved"].includes(e.direction), i = n ? "negative" : r ? "positive" : "neutral", a = e.linked_event && Math.min(e.exposed_visitors.current, e.exposed_visitors.previous) >= 40 ? e.linked_event : null;
			return v`<li class="m3-list-item">
              <span class="m3-lead tone-${i}">${U(n ? "trending-up" : r ? "trending-down" : "minus")}</span>
              <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div>
                <div class="m3-list-supporting">${U(t.SIGNAL_ICON[e.signal] || "triangle-alert", "sm")} ${t.short(e.signal_label || e.signal)}</div>
                ${a ? v`<div class="m3-chips-inline"><span class="m3-assist plain">${U(t.KIND_ICON[a.kind] || "flag", "sm")}Changed around “${a.label}”, ${t.fmtDate(a.start)} ${H(t.ev(a.claim, { compact: !0 }))}</span></div>` : b}</div>
              <span class="m3-spark">${H(t.sparkline(e.weekly, n ? "var(--bad)" : r ? "var(--good)" : "var(--ink-3)"))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current_share)}</strong><span class="m3-hint">was ${t.pct(e.previous_share)}</span></span></li>`;
		})}</ul>` : v`<p class="m3-supporting">No significant changes.</p>`}</section>
      </div>
      <div class="m3-grid-3">
        <section class="m3-card">${q("search", "Searches gaining ground")}
          ${H(t.bars(t.dedupeTerms(n.searches).slice(0, 8).map((e) => ({
			...e,
			label: e.term
		})), {
			value: "current",
			icon: () => "search",
			tip: (e) => `${e.term}: ${e.current} visitors in this period (was ${e.previous})`
		}))}
          <p class="m3-note">Visitors who searched for it in this period, sorted by growth.</p></section>
        <section class="m3-card">${q("share-2", "Channel mix")}
          <ul class="m3-list dense">${n.channels.map((e) => v`<li class="m3-list-item">
            <span class="m3-lead">${U(t.CHANNEL_ICON[e.channel] || "link")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t.cap(e.channel)}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current_share)}</strong>${H(t.delta(e.change, null))}</span></li>`)}</ul>
          <p class="m3-note">Share of visitors arriving through each channel at least once in this period, so the shares add up to more than 100%.</p></section>
        <section class="m3-card">${q("list-checks", "Task success change", v`<span class="m3-hint">Against the ${n.periods.days} days before</span>`)}
          <ul class="m3-list dense no-lead">${n.tasks.map((e) => v`<li class="m3-list-item">
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.label}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current)}</strong>${H(t.delta(e.change_points, !0, { points: !0 }))}</span></li>`)}</ul></section>
      </div>`;
	}
};
customElements.define("uxa-trends", Ki);
// node_modules/@material/web/chips/internal/chip.js
var qi = zt(x), Ji = class extends qi {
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
      <div class="container ${O(this.getContainerClasses())}">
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
Ji.shadowRootOptions = {
	...x.shadowRootOptions,
	delegatesFocus: !0
}, C([T({
	type: Boolean,
	reflect: !0
})], Ji.prototype, "disabled", void 0), C([T({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], Ji.prototype, "softDisabled", void 0), C([T({
	type: Boolean,
	attribute: "always-focusable"
})], Ji.prototype, "alwaysFocusable", void 0), C([T()], Ji.prototype, "label", void 0), C([T({
	type: Boolean,
	reflect: !0,
	attribute: "has-icon"
})], Ji.prototype, "hasIcon", void 0);
// node_modules/@material/web/chips/internal/chip-set.js
var Yi = class extends x {
	get chips() {
		return this.childElements.filter((e) => e instanceof Ji);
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
C([it()], Yi.prototype, "childElements", void 0);
// node_modules/@material/web/chips/internal/chip-set-styles.cssresult.js
var Xi = d`:host{display:flex;flex-wrap:wrap;gap:8px}
`;
Xi.styleSheet;
// node_modules/@material/web/chips/chip-set.js
var Zi = class extends Yi {};
Zi.styles = [Xi], Zi = C([w("md-chip-set")], Zi);
// node_modules/@material/web/chips/internal/elevated-styles.cssresult.js
var Qi = d`.elevated{--md-elevation-level: var(--_elevated-container-elevation);--md-elevation-shadow-color: var(--_elevated-container-shadow-color)}.elevated::before{background:var(--_elevated-container-color)}.elevated:hover{--md-elevation-level: var(--_elevated-hover-container-elevation)}.elevated:focus-within{--md-elevation-level: var(--_elevated-focus-container-elevation)}.elevated:active{--md-elevation-level: var(--_elevated-pressed-container-elevation)}.elevated.disabled{--md-elevation-level: var(--_elevated-disabled-container-elevation)}.elevated.disabled::before{background:var(--_elevated-disabled-container-color);opacity:var(--_elevated-disabled-container-opacity)}@media(forced-colors: active){.elevated md-elevation{border:1px solid CanvasText}.elevated.disabled md-elevation{border-color:GrayText}}
`;
Qi.styleSheet;
// node_modules/@material/web/chips/internal/multi-action-chip.js
var $i = "aria-label-remove", ea = class extends Ji {
	get ariaLabelRemove() {
		if (this.hasAttribute($i)) return this.getAttribute($i);
		let { ariaLabel: e } = this;
		return e || this.label ? `Remove ${e || this.label}` : null;
	}
	set ariaLabelRemove(e) {
		e !== this.ariaLabelRemove && (e === null ? this.removeAttribute($i) : this.setAttribute($i, e), this.requestUpdate());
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
function ta({ ariaLabel: e, disabled: t, focusListener: n, tabbable: r = !1 }) {
	return v`
    <span id="remove-label" hidden aria-hidden="true">Remove</span>
    <button
      class="trailing action"
      aria-label=${e || b}
      aria-labelledby=${e ? b : "remove-label label"}
      tabindex=${r ? b : -1}
      @click=${na}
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
function na(e) {
	this.disabled || this.softDisabled || (e.stopPropagation(), this.dispatchEvent(new Event("remove", { cancelable: !0 })) && this.remove());
}
// node_modules/@material/web/chips/internal/filter-chip.js
var ra = class extends ea {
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
        aria-label=${t || b}
        aria-pressed=${this.selected}
        aria-disabled=${this.softDisabled || b}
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
		return this.removable ? ta({
			focusListener: e,
			ariaLabel: this.ariaLabelRemove,
			disabled: this.disabled || this.softDisabled
		}) : b;
	}
	renderOutline() {
		return this.elevated ? v`<md-elevation part="elevation"></md-elevation>` : super.renderOutline();
	}
	handleClickOnChild(e) {
		if (this.disabled || this.softDisabled) return;
		let t = this.selected;
		this.selected = !this.selected, Jn(this, e) || (this.selected = t);
	}
};
C([T({ type: Boolean })], ra.prototype, "elevated", void 0), C([T({ type: Boolean })], ra.prototype, "removable", void 0), C([T({
	type: Boolean,
	reflect: !0
})], ra.prototype, "selected", void 0), C([T({
	type: Boolean,
	reflect: !0,
	attribute: "has-selected-icon"
})], ra.prototype, "hasSelectedIcon", void 0), C([D(".primary.action")], ra.prototype, "primaryAction", void 0), C([D(".trailing.action")], ra.prototype, "trailingAction", void 0);
// node_modules/@material/web/chips/internal/filter-styles.cssresult.js
var ia = d`:host{--_container-height: var(--md-filter-chip-container-height, 32px);--_disabled-label-text-color: var(--md-filter-chip-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filter-chip-disabled-label-text-opacity, 0.38);--_elevated-container-elevation: var(--md-filter-chip-elevated-container-elevation, 1);--_elevated-container-shadow-color: var(--md-filter-chip-elevated-container-shadow-color, var(--md-sys-color-shadow, #000));--_elevated-disabled-container-color: var(--md-filter-chip-elevated-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_elevated-disabled-container-elevation: var(--md-filter-chip-elevated-disabled-container-elevation, 0);--_elevated-disabled-container-opacity: var(--md-filter-chip-elevated-disabled-container-opacity, 0.12);--_elevated-focus-container-elevation: var(--md-filter-chip-elevated-focus-container-elevation, 1);--_elevated-hover-container-elevation: var(--md-filter-chip-elevated-hover-container-elevation, 2);--_elevated-pressed-container-elevation: var(--md-filter-chip-elevated-pressed-container-elevation, 1);--_elevated-selected-container-color: var(--md-filter-chip-elevated-selected-container-color, var(--md-sys-color-secondary-container, #e8def8));--_label-text-font: var(--md-filter-chip-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filter-chip-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filter-chip-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filter-chip-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_selected-focus-label-text-color: var(--md-filter-chip-selected-focus-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-label-text-color: var(--md-filter-chip-selected-hover-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-state-layer-color: var(--md-filter-chip-selected-hover-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-state-layer-opacity: var(--md-filter-chip-selected-hover-state-layer-opacity, 0.08);--_selected-label-text-color: var(--md-filter-chip-selected-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-label-text-color: var(--md-filter-chip-selected-pressed-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-state-layer-color: var(--md-filter-chip-selected-pressed-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_selected-pressed-state-layer-opacity: var(--md-filter-chip-selected-pressed-state-layer-opacity, 0.12);--_elevated-container-color: var(--md-filter-chip-elevated-container-color, var(--md-sys-color-surface-container-low, #f7f2fa));--_disabled-outline-color: var(--md-filter-chip-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-outline-opacity: var(--md-filter-chip-disabled-outline-opacity, 0.12);--_disabled-selected-container-color: var(--md-filter-chip-disabled-selected-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-selected-container-opacity: var(--md-filter-chip-disabled-selected-container-opacity, 0.12);--_focus-outline-color: var(--md-filter-chip-focus-outline-color, var(--md-sys-color-on-surface-variant, #49454f));--_outline-color: var(--md-filter-chip-outline-color, var(--md-sys-color-outline, #79747e));--_outline-width: var(--md-filter-chip-outline-width, 1px);--_selected-container-color: var(--md-filter-chip-selected-container-color, var(--md-sys-color-secondary-container, #e8def8));--_selected-outline-width: var(--md-filter-chip-selected-outline-width, 0px);--_focus-label-text-color: var(--md-filter-chip-focus-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-label-text-color: var(--md-filter-chip-hover-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-color: var(--md-filter-chip-hover-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-opacity: var(--md-filter-chip-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filter-chip-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-label-text-color: var(--md-filter-chip-pressed-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-color: var(--md-filter-chip-pressed-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-opacity: var(--md-filter-chip-pressed-state-layer-opacity, 0.12);--_icon-size: var(--md-filter-chip-icon-size, 18px);--_disabled-leading-icon-color: var(--md-filter-chip-disabled-leading-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-leading-icon-opacity: var(--md-filter-chip-disabled-leading-icon-opacity, 0.38);--_selected-focus-leading-icon-color: var(--md-filter-chip-selected-focus-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-leading-icon-color: var(--md-filter-chip-selected-hover-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-leading-icon-color: var(--md-filter-chip-selected-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-leading-icon-color: var(--md-filter-chip-selected-pressed-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_focus-leading-icon-color: var(--md-filter-chip-focus-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-leading-icon-color: var(--md-filter-chip-hover-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_leading-icon-color: var(--md-filter-chip-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_pressed-leading-icon-color: var(--md-filter-chip-pressed-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_disabled-trailing-icon-color: var(--md-filter-chip-disabled-trailing-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-trailing-icon-opacity: var(--md-filter-chip-disabled-trailing-icon-opacity, 0.38);--_selected-focus-trailing-icon-color: var(--md-filter-chip-selected-focus-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-trailing-icon-color: var(--md-filter-chip-selected-hover-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-trailing-icon-color: var(--md-filter-chip-selected-pressed-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-trailing-icon-color: var(--md-filter-chip-selected-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_focus-trailing-icon-color: var(--md-filter-chip-focus-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-trailing-icon-color: var(--md-filter-chip-hover-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-trailing-icon-color: var(--md-filter-chip-pressed-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_trailing-icon-color: var(--md-filter-chip-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_container-shape-start-start: var(--md-filter-chip-container-shape-start-start, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-start-end: var(--md-filter-chip-container-shape-start-end, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-end-end: var(--md-filter-chip-container-shape-end-end, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-end-start: var(--md-filter-chip-container-shape-end-start, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_leading-space: var(--md-filter-chip-leading-space, 16px);--_trailing-space: var(--md-filter-chip-trailing-space, 16px);--_icon-label-space: var(--md-filter-chip-icon-label-space, 8px);--_with-leading-icon-leading-space: var(--md-filter-chip-with-leading-icon-leading-space, 8px);--_with-trailing-icon-trailing-space: var(--md-filter-chip-with-trailing-icon-trailing-space, 8px)}.selected.elevated::before{background:var(--_elevated-selected-container-color)}.checkmark{height:var(--_icon-size);width:var(--_icon-size)}.disabled .checkmark{opacity:var(--_disabled-leading-icon-opacity)}@media(forced-colors: active){.disabled .checkmark{opacity:1}}
`;
ia.styleSheet;
// node_modules/@material/web/chips/internal/selectable-styles.cssresult.js
var aa = d`.selected{--md-ripple-hover-color: var(--_selected-hover-state-layer-color);--md-ripple-hover-opacity: var(--_selected-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_selected-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_selected-pressed-state-layer-opacity)}:where(.selected)::before{background:var(--_selected-container-color)}:where(.selected) .outline{border-width:var(--_selected-outline-width)}:where(.selected.disabled)::before{background:var(--_disabled-selected-container-color);opacity:var(--_disabled-selected-container-opacity)}:where(.selected) .label{color:var(--_selected-label-text-color)}:where(.selected:hover) .label{color:var(--_selected-hover-label-text-color)}:where(.selected:focus) .label{color:var(--_selected-focus-label-text-color)}:where(.selected:active) .label{color:var(--_selected-pressed-label-text-color)}:where(.selected) .leading.icon{color:var(--_selected-leading-icon-color)}:where(.selected:hover) .leading.icon{color:var(--_selected-hover-leading-icon-color)}:where(.selected:focus) .leading.icon{color:var(--_selected-focus-leading-icon-color)}:where(.selected:active) .leading.icon{color:var(--_selected-pressed-leading-icon-color)}@media(forced-colors: active){:where(.selected:not(.elevated))::before{border:1px solid CanvasText}:where(.selected) .outline{border-width:1px}}
`;
aa.styleSheet;
// node_modules/@material/web/chips/internal/shared-styles.cssresult.js
var oa = d`:host{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end);display:inline-flex;height:var(--_container-height);cursor:pointer;-webkit-tap-highlight-color:rgba(0,0,0,0);--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}:host(:is([disabled],[soft-disabled])){pointer-events:none}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) 0}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}.container{border-radius:inherit;box-sizing:border-box;display:flex;height:100%;position:relative;width:100%}.container::before{border-radius:inherit;content:"";inset:0;pointer-events:none;position:absolute}.container:not(.disabled){cursor:pointer}.container.disabled{pointer-events:none}.cell{display:flex}.action{align-items:baseline;appearance:none;background:none;border:none;border-radius:inherit;display:flex;outline:none;padding:0;position:relative;text-decoration:none}.primary.action{min-width:0;padding-inline-start:var(--_leading-space);padding-inline-end:var(--_trailing-space)}.has-icon .primary.action{padding-inline-start:var(--_with-leading-icon-leading-space)}.touch{height:48px;inset:50% 0 0;position:absolute;transform:translateY(-50%);width:100%}:host([touch-target=none]) .touch{display:none}.outline{border:var(--_outline-width) solid var(--_outline-color);border-radius:inherit;inset:0;pointer-events:none;position:absolute}:where(:focus) .outline{border-color:var(--_focus-outline-color)}:where(.disabled) .outline{border-color:var(--_disabled-outline-color);opacity:var(--_disabled-outline-opacity)}md-ripple{border-radius:inherit}.label,.icon,.touch{z-index:1}.label{align-items:center;color:var(--_label-text-color);display:flex;font-family:var(--_label-text-font);font-size:var(--_label-text-size);font-weight:var(--_label-text-weight);height:100%;line-height:var(--_label-text-line-height);overflow:hidden;user-select:none}.label-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}:where(:hover) .label{color:var(--_hover-label-text-color)}:where(:focus) .label{color:var(--_focus-label-text-color)}:where(:active) .label{color:var(--_pressed-label-text-color)}:where(.disabled) .label{color:var(--_disabled-label-text-color);opacity:var(--_disabled-label-text-opacity)}.icon{align-self:center;display:flex;fill:currentColor;position:relative}.icon ::slotted(:first-child){font-size:var(--_icon-size);height:var(--_icon-size);width:var(--_icon-size)}.leading.icon{color:var(--_leading-icon-color)}.leading.icon ::slotted(*),.leading.icon svg{margin-inline-end:var(--_icon-label-space)}:where(:hover) .leading.icon{color:var(--_hover-leading-icon-color)}:where(:focus) .leading.icon{color:var(--_focus-leading-icon-color)}:where(:active) .leading.icon{color:var(--_pressed-leading-icon-color)}:where(.disabled) .leading.icon{color:var(--_disabled-leading-icon-color);opacity:var(--_disabled-leading-icon-opacity)}@media(forced-colors: active){:where(.disabled) :is(.label,.outline,.leading.icon){color:GrayText;opacity:1}}a,button{text-transform:inherit}a,button:not(:disabled,[aria-disabled=true]){cursor:inherit}
`;
oa.styleSheet;
// node_modules/@material/web/chips/internal/trailing-icon-styles.cssresult.js
var sa = d`.trailing.action{align-items:center;justify-content:center;padding-inline-start:var(--_icon-label-space);padding-inline-end:var(--_with-trailing-icon-trailing-space)}.trailing.action :is(md-ripple,md-focus-ring){border-radius:50%;height:calc(1.3333333333*var(--_icon-size));width:calc(1.3333333333*var(--_icon-size))}.trailing.action md-focus-ring{inset:unset}.has-trailing .primary.action{padding-inline-end:0}.trailing.icon{color:var(--_trailing-icon-color);height:var(--_icon-size);width:var(--_icon-size)}:where(:hover) .trailing.icon{color:var(--_hover-trailing-icon-color)}:where(:focus) .trailing.icon{color:var(--_focus-trailing-icon-color)}:where(:active) .trailing.icon{color:var(--_pressed-trailing-icon-color)}:where(.disabled) .trailing.icon{color:var(--_disabled-trailing-icon-color);opacity:var(--_disabled-trailing-icon-opacity)}:where(.selected) .trailing.icon{color:var(--_selected-trailing-icon-color)}:where(.selected:hover) .trailing.icon{color:var(--_selected-hover-trailing-icon-color)}:where(.selected:focus) .trailing.icon{color:var(--_selected-focus-trailing-icon-color)}:where(.selected:active) .trailing.icon{color:var(--_selected-pressed-trailing-icon-color)}@media(forced-colors: active){.trailing.icon{color:ButtonText}:where(.disabled) .trailing.icon{color:GrayText;opacity:1}}
`;
sa.styleSheet;
// node_modules/@material/web/chips/filter-chip.js
var ca = class extends ra {};
ca.styles = [
	oa,
	Qi,
	sa,
	aa,
	ia
], ca = C([w("md-filter-chip")], ca);
// src/views/assumptions.ts
var la = {
	area: "all",
	confidence: "all"
}, ua = [
	"low",
	"medium",
	"high"
], da = class extends W {
	constructor(...e) {
		super(...e), this.area = la.area, this.confidence = la.confidence;
	}
	static {
		this.properties = {
			...W.properties,
			area: { state: !0 },
			confidence: { state: !0 }
		};
	}
	set(e, t) {
		let n = this[e] === t ? "all" : t;
		this[e] = la[e] = n;
	}
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = B(), r = (t) => e.personas.find((e) => e.id === t), i = e.assumptions;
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
		let u = (e) => t.AREA_LABEL[e] || t.cap(e);
		return v`
      ${G("Assumptions", "Everything interpreted rather than counted, least certain first", void 0, K(this, "assumptions", v`
        <uxa-select-chip label="Topic" icon="tag" .value=${this.area}
          .options=${s.map((e) => ({
			value: e,
			label: u(e),
			count: i.filter((t) => t.area === e).length
		}))}
          @change=${(e) => {
			this.area = la.area = e.detail;
		}}></uxa-select-chip>
        <md-chip-set class="m3-filters" aria-label="Filter by confidence">
          ${ua.map((e) => v`<md-filter-chip label=${`${t.cap(e)} confidence`} ?selected=${this.confidence === e} ?disabled=${!a[e]}
            @click=${() => this.set("confidence", e)}></md-filter-chip>`)}
        </md-chip-set>`))}
      <section class="m3-card">
        ${q("lightbulb", `${i.length} assumptions`, v`<span class="m3-hint">${a.low} low, ${a.medium} medium, ${a.high} high confidence</span>`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${a.low} low, ${a.medium} medium, ${a.high} high confidence`}>
          ${ua.map((e) => a[e] ? v`<span class="c-${e}" style="flex-grow:${a[e] / o}"></span>` : b)}</div>
        <p class="m3-note">Each one says why we believe it, how to check it with real people, and which connector would make it more certain.</p>
      </section>
      ${Object.keys(l).length ? Object.entries(l).map(([e, i]) => v`<section class="m3-card">
        ${q(t.AREA_ICON?.[e] || "lightbulb", u(e), v`<span class="m3-hint">${i.length} assumption${i.length > 1 ? "s" : ""}, ${i.filter((e) => e.confidence === "low").length} low confidence</span>`)}
        <ul class="m3-list divided">${i.map((e) => {
			let i = e.persona && r(e.persona);
			return v`<li class="m3-list-item m3-assumption">
          <span class="m3-lead conf-${e.confidence}" title=${`${t.cap(e.confidence)} confidence`}>${U(e.confidence === "high" ? "circle-check" : e.confidence === "medium" ? "circle-dot" : "circle-dashed")}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline wrap">${e.claim} ${H(t.ev(e, { compact: !0 }))}</div>
            ${e.why ? v`<div class="m3-list-supporting">${e.why}</div>` : b}
            ${e.validate ? v`<div class="m3-check">${U("flask-conical", "sm")}<span><strong>How to check:</strong> ${e.validate}</span></div>` : b}
            <div class="m3-chips-inline">
              ${i ? v`<button class="m3-assist" data-scope=${i.id} style="--gc:${t.gc(i.group)}">${H(n.avatar(i, 20))}${i.alias}</button>` : e.subject ? v`<span class="m3-assist plain">${U("tag", "sm")}${e.subject}</span>` : b}
              ${(e.improve_with || []).map((e) => v`<button class="m3-assist" data-tab-link="connectors">${U("link", "sm")}${t.connectorName(e)}</button>`)}
            </div>
          </div>
          <span class="m3-trailing m3-conf-label conf-${e.confidence}">${t.cap(e.confidence)}</span>
        </li>`;
		})}</ul></section>`) : v`<section class="m3-card m3-empty">${U("filter-x")}<p>No assumptions match these filters.</p>
          <md-text-button @click=${() => {
			this.area = la.area = "all", this.confidence = la.confidence = "all";
		}}>Show all</md-text-button></section>`}`;
	}
};
customElements.define("uxa-assumptions", da);
// src/views/orgs.ts
var fa = class extends W {
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = e.organizations;
		return v`
      ${G("Organisations", `${t.pct(n.coverage)} of visitors on identifiable corporate networks`)}
      <section class="m3-card">${q("building-2", "Organisations, most visitors first")}
        ${n.organizations.length ? v`
        <div class="m3-cols-head m3-org" aria-hidden="true"><span>Organisation</span><span>Visitors</span><span>Roles</span><span>Intent</span></div>
        <ul class="m3-list divided">${n.organizations.map((e) => v`<li class="m3-list-item m3-org">
          <span class="m3-lead">${U("building-2")}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.name}${e.converted ? v`<span class="m3-status connected">${U("circle-check", "sm")}Converted</span>` : b}</div>
            <div class="m3-list-supporting">${e.industry} · ${e.size_band}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${U(t.STAGE_ICON[e.furthest_stage] || "flag", "sm")}Furthest: ${t.cap(e.furthest_stage)}</span>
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
customElements.define("uxa-orgs", fa);
// node_modules/@material/web/button/internal/filled-tonal-button.js
var pa = class extends z {
	renderElevationOrOutline() {
		return v`<md-elevation part="elevation"></md-elevation>`;
	}
}, ma = d`:host{--_container-color: var(--md-filled-tonal-button-container-color, var(--md-sys-color-secondary-container, #e8def8));--_container-elevation: var(--md-filled-tonal-button-container-elevation, 0);--_container-height: var(--md-filled-tonal-button-container-height, 40px);--_container-shadow-color: var(--md-filled-tonal-button-container-shadow-color, var(--md-sys-color-shadow, #000));--_disabled-container-color: var(--md-filled-tonal-button-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-container-elevation: var(--md-filled-tonal-button-disabled-container-elevation, 0);--_disabled-container-opacity: var(--md-filled-tonal-button-disabled-container-opacity, 0.12);--_disabled-label-text-color: var(--md-filled-tonal-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filled-tonal-button-disabled-label-text-opacity, 0.38);--_focus-container-elevation: var(--md-filled-tonal-button-focus-container-elevation, 0);--_focus-label-text-color: var(--md-filled-tonal-button-focus-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-container-elevation: var(--md-filled-tonal-button-hover-container-elevation, 1);--_hover-label-text-color: var(--md-filled-tonal-button-hover-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-state-layer-color: var(--md-filled-tonal-button-hover-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-state-layer-opacity: var(--md-filled-tonal-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filled-tonal-button-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_label-text-font: var(--md-filled-tonal-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filled-tonal-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filled-tonal-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filled-tonal-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-container-elevation: var(--md-filled-tonal-button-pressed-container-elevation, 0);--_pressed-label-text-color: var(--md-filled-tonal-button-pressed-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-color: var(--md-filled-tonal-button-pressed-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-opacity: var(--md-filled-tonal-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-filled-tonal-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-filled-tonal-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-filled-tonal-button-focus-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-icon-color: var(--md-filled-tonal-button-hover-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_icon-color: var(--md-filled-tonal-button-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_icon-size: var(--md-filled-tonal-button-icon-size, 18px);--_pressed-icon-color: var(--md-filled-tonal-button-pressed-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_container-shape-start-start: var(--md-filled-tonal-button-container-shape-start-start, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-filled-tonal-button-container-shape-start-end, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-filled-tonal-button-container-shape-end-end, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-filled-tonal-button-container-shape-end-start, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-filled-tonal-button-leading-space, 24px);--_trailing-space: var(--md-filled-tonal-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-filled-tonal-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-filled-tonal-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-filled-tonal-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-filled-tonal-button-with-trailing-icon-trailing-space, 16px)}
`;
ma.styleSheet;
// node_modules/@material/web/button/filled-tonal-button.js
var ha = class extends pa {};
ha.styles = [
	tr,
	Tr,
	ma
], ha = C([w("md-filled-tonal-button")], ha);
// src/views/connectors.ts
var ga = {
	connected: "circle-check",
	available: "circle",
	planned: "clock"
}, _a = [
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
], va = "<script>\n(function () {\n  var tries = 0;\n  (function setGaClientId() {\n    var m = document.cookie.match(/(?:^|; )_ga=([^;]+)/);\n    if (m) {\n      window._mfq = window._mfq || [];\n      window._mfq.push([\"setVariable\", \"ga_client_id\", decodeURIComponent(m[1])]);\n    } else if (tries++ < 20) {\n      setTimeout(setGaClientId, 500);   // GA may set the cookie a moment later\n    }\n  })();\n})();\n<\/script>", ya = (e) => e.currentTarget.parentElement.querySelector("input[type=file]").click(), ba = class extends W {
	render() {
		let e = this.data;
		if (!e) return b;
		let t = e.connectors, n = e.data_mode === "uploaded";
		return v`
      ${G("Connectors", `${t.filter((e) => e.status === "connected").length} of ${t.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${n ? v`<section class="m3-card m3-banner tonal">${U("database")}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>` : v`<section class="m3-card m3-banner">${U("info")}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${this.sedcards(e)}
      ${_a.map(([e, r, i]) => {
			let a = t.filter((t) => t.status === e);
			return a.length ? v`<section class="m3-conn-section" aria-labelledby=${`sec-${e}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${e}`}>${r} <span class="m3-count">${a.length}</span></h2><p class="m3-supporting">${i}</p></div>
          <div class="m3-conn-grid">${a.map((e) => this.card(e, n))}</div></section>` : b;
		})}`;
	}
	sedcards(e) {
		let t = V(), n = B(), r = e.cards, i = r.unmatched || [], a = (r.suggested_new || []).map((e) => t.persona(e)).filter(Boolean), o = (e, r = "") => v`<button class="m3-assist" data-scope=${e.id} style="--gc:${t.gc(e.group)}">${H(n.avatar(e, 20))}${e.alias}${r}</button>`;
		return v`<section class="m3-card" id="sedcards">
      ${q("id-card", "Check your own persona sedcards", r.uploaded ? v`<span class="m3-hint">${r.uploaded} uploaded</span>` : b)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML. Each card is matched to a behaviour group, every field is checked against the data,
        and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${ya}><span slot="icon">${U("upload", "", !1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${r.uploaded ? v`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>` : b}
      </div>
      ${r.uploaded ? v`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${r.matched.length ? v`<ul class="m3-list dense">${r.matched.map((e) => {
			let n = t.persona(e.persona);
			return n ? v`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${U("circle-check")}</span><div class="m3-list-text"><div class="m3-fit-line">${o(n)}<span class="m3-fit" title="Match score ${e.fit.toFixed(2)} on a 0 to 1 scale"><strong>${si(e.fit)}</strong> ${ci(e.fit)}</span></div>
            ${e.topic == null ? b : v`<div class="m3-list-supporting">${li(e)}</div>`}</div></li>` : b;
		})}</ul>` : v`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${i.length ? v`<ul class="m3-list dense">${i.map((e) => v`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${U("circle-x")}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${e.name}</strong>${e.title ? `, ${e.title}` : ""}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${si(e.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div></li>`)}</ul>` : v`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${ui()}</div>
        ${a.length ? v`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${a.map((e) => o(e, `, ${e.title}, ${t.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>` : b}
      </div>` : b}
    </section>`;
	}
	card(e, t) {
		let n = V(), r = e.uploads || [], i = r[0], a = e.demo_source && !e.required && !t && !r.length, o = e.export ? v`<span class="m3-file">
        ${r.length ? v`<md-outlined-button @click=${ya}><span slot="icon">${U("upload")}</span>Upload another file</md-outlined-button>` : v`<md-filled-button @click=${ya}><span slot="icon">${U("upload")}</span>Upload export</md-filled-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${e.id} accept=${e.export.accept}></span>` : b, s = a ? e.status === "connected" ? v`<md-text-button data-demo=${e.demo_source} data-enable="false">Disconnect demo data</md-text-button>` : e.export ? v`<md-filled-tonal-button data-demo=${e.demo_source} data-enable="true"><span slot="icon">${U("sparkles")}</span>Try with demo data</md-filled-tonal-button>` : v`<md-filled-button data-demo=${e.demo_source} data-enable="true"><span slot="icon">${U("sparkles")}</span>Try with demo data</md-filled-button>` : b, c = e.upload ? v`<md-filled-tonal-button data-tab-link="connectors" data-anchor="sedcards"><span slot="icon">${U("id-card")}</span>${e.status === "connected" ? "Review sedcards" : "Upload sedcards"}</md-filled-tonal-button>` : b, l = !!(e.export || a || e.upload);
		return v`<article class="m3-card m3-conn ${e.status}" id=${`conn-${e.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${U(e.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${e.name}</h3><div class="m3-list-supporting">${e.category}</div></div>
        <span class="m3-status ${e.status}">${U(ga[e.status], "sm")}${n.cap(e.status)}${e.mode ? `, ${e.mode}` : ""}</span></header>
      <div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${e.provides.map((e) => v`<li>${e}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${e.helps.map((e) => v`<li>${e}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${e.improves_labels.map((e) => v`<span class="m3-assist plain">${e}</span>`)}</div></div>
      ${i ? v`<div class="m3-upload-log">${U("file-check")}<div class="m3-list-text"><div class="m3-list-headline">${i.file}<span class="m3-hint">${n.fmtDateTime(i.at)}</span></div>
        <div class="m3-list-supporting">${n.uploadSummary(e.id, i.summary)}${r.length > 1 ? v`<br>${r.length - 1} earlier upload${r.length > 2 ? "s" : ""}` : b}</div></div></div>` : b}
      ${e.sync ? this.sync(e.sync) : b}
      ${e.live ? this.live(e.live) : b}
      ${e.no_export ? v`<p class="m3-note m3-inline-note">${U("ban", "sm")}<span>${e.no_export}</span></p>` : b}
      <div class="m3-expanders">
        <details class="m3-expand"><summary>${U("shield-check", "sm")}<span>Setup and privacy</span>${U("arrow-drop-down", "m3-chevron")}</summary>
          <ul class="m3-bullets">${e.setup.map((e) => v`<li>${e}</li>`)}</ul><p class="m3-note">${e.privacy}</p></details>
        ${e.export ? v`<details class="m3-expand"><summary>${U("download", "sm")}<span>How to export</span>${U("arrow-drop-down", "m3-chevron")}</summary>
          <ul class="m3-bullets">${e.export.how.map((e) => v`<li>${e}</li>`)}</ul>
          <p class="m3-note">Files: ${e.export.accept.replace(/\./g, "").replace(/,/g, ", ").toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p></details>` : b}
      </div>
      ${l ? v`<div class="m3-actions">${o}${s}${c}</div>` : b}
    </article>`;
	}
	live(e) {
		let t = V(), n = e.last;
		if (!e.configured) return v`<section class="m3-live">
      <div class="m3-live-head"><h4 class="m3-live-title">Live API</h4><span class="m3-status">${U("circle", "sm")}Not set up</span></div>
      <p class="m3-supporting">Add the Mouseflow credentials on the server to pull recordings every night. See Setup and privacy below.</p>
      ${this.gaLink(null)}</section>`;
		let r = !e.running && n && !n.ok, i = e.running ? v`<span class="m3-status available">${U("cloud-sync", "sm")}Pulling…</span>` : r ? v`<span class="m3-status error">${U("circle-alert", "sm")}Needs attention</span>` : n ? v`<span class="m3-status connected">${U("circle-check", "sm")}Connected</span>` : v`<span class="m3-status">${U("circle", "sm")}Not pulled yet</span>`, a = e.website?.name || e.website?.domain || "Website not checked yet", o = Math.min(100, 100 * (e.calls_this_month || 0) / (e.monthly_quota || 1));
		return v`<section class="m3-live" aria-label="Mouseflow live API">
      <div class="m3-live-head"><h4 class="m3-live-title">Live API</h4>${i}</div>
      <dl class="m3-facts">
        <div><dt>Website</dt><dd>${a} <span class="m3-hint">${String(e.region).toUpperCase()}</span></dd></div>
        <div><dt>Last pull</dt><dd>${n ? v`${t.fmtDateTime(n.at)}${n.ok ? v` <span class="m3-hint">${t.num(n.recordings)} recordings</span>` : b}` : "Never"}</dd></div>
        <div><dt>API calls this month</dt><dd>${t.num(e.calls_this_month)} <span class="m3-hint">of ${t.num(e.monthly_quota)}</span>
          <div class="m3-progress thin" role="progressbar" aria-label="API calls used this month" aria-valuenow=${Math.round(o)} aria-valuemin="0" aria-valuemax="100"><span style="width:${o}%"></span></div></dd></div>
      </dl>
      ${this.gaLink(n)}
      ${e.running ? this.pulling(e.progress) : b}
      ${r ? v`<div class="m3-live-error">${U("circle-alert", "sm")}<div><p>${n.error}</p>
        ${n.detail ? v`<details class="m3-live-detail"><summary>Details</summary><pre>${n.detail}</pre></details>` : b}</div></div>` : b}
      <div class="m3-actions">
        <md-outlined-button data-mf-test>Test connection</md-outlined-button>
        <md-filled-tonal-button data-mf-sync ?disabled=${e.running}><span slot="icon">${U("cloud-sync", "", !1)}</span>Pull now</md-filled-tonal-button>
      </div></section>`;
	}
	gaLink(e) {
		let t = V(), n = e?.ok && e.recordings || 0, r = e?.with_ga_client_id || 0, i = e?.joined_to_ga4_visits || 0, a = n ? r === 0 ? "missing" : i === 0 ? "nomatch" : "ok" : "unknown";
		return v`<div class="m3-ga-link">
      <div class="m3-live-head"><h4 class="m3-live-title">Link with Google Analytics</h4>
        ${a === "ok" ? v`<span class="m3-status connected">${U("circle-check", "sm")}Linked</span>` : a === "unknown" ? v`<span class="m3-status">${U("circle", "sm")}Shows after the next pull</span>` : v`<span class="m3-status error">${U("circle-alert", "sm")}Not linked yet</span>`}</div>
      <p class="m3-supporting">${n ? v`In the last pull, <strong>${t.num(r)} of ${t.num(n)}</strong> recordings carried the GA client id
          and <strong>${t.num(i)}</strong> were joined to their Google Analytics visit.` : b}
        ${a === "nomatch" ? " The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export." : ""}
        Linked, a recording's rage clicks and errors count for the same visit, persona and task as its Google Analytics data, instead of as a separate visit.</p>
      ${a === "ok" ? b : v`<details class="m3-expand"><summary>${U("code", "sm")}<span>How to link them</span>${U("arrow-drop-down", "m3-chevron")}</summary>
        <ol class="m3-bullets">
          <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
            with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
          <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
          <li>New recordings carry it from then on. After the next pull, this box shows how many were linked.</li>
        </ol>
        <pre class="m3-code">${va}</pre>
        <div class="m3-actions"><md-outlined-button @click=${() => navigator.clipboard.writeText(va).then(() => window.uxaUI?.snackbar("Code copied"))}>
          <span slot="icon">${U("content-copy")}</span>Copy the code</md-outlined-button></div>
        <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
          keyed pseudonym as the visit and never stores it as it is.</p></details>`}
    </div>`;
	}
	pulling(e) {
		let t = V(), n = e && e.days ? Math.round(100 * e.days_done / e.days) : 0, r = e ? e.step === "analysing" ? `Adding ${t.num(e.recordings)} recordings to the analysis…` : `Day ${e.days_done} of ${e.days} · ${t.num(e.recordings)} recordings so far` : "Starting…";
		return v`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${n} aria-valuemin="0" aria-valuemax="100">
      <span style="width:${Math.max(n, 2)}%"></span></div><p class="m3-supporting" aria-live="polite">${r}</p></div>`;
	}
	sync(e) {
		let t = V(), n = e.last;
		return v`<div class="m3-sync">${U("cloud-sync")}<div class="m3-list-text">
      <div class="m3-list-headline">Daily sync ${e.enabled ? `at ${e.schedule}` : "is off"}</div>
      <div class="m3-list-supporting">${n ? `Last run ${t.fmtDateTime(n.at)}: ${n.ok ? `${n.mode}, ${t.num(n.stored)} visits stored in ${n.seconds} s` : `failed (${n.error})`}.` : "Not run yet."}
        ${e.enabled ? `Next run ${t.fmtDateTime(e.next)}.` : v`Turn it on with <code>UXA_DAILY_SYNC=1</code>, or run <code>python -m uxa sync --source ga4</code> from cron.`}</div></div>
      <md-text-button data-sync-now>Sync now</md-text-button></div>`;
	}
};
customElements.define("uxa-connectors", ba);
// src/views/privacy.ts
var xa = class extends W {
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = e.privacy, r = n.ingest, i = [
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
      ${G("Privacy and compliance", "How visits are filtered, pseudonymised and aggregated before anything is shown.")}
      ${n.using_dev_secret ? v`<section class="m3-card m3-banner error">${U("triangle-alert")}<p><strong>Development secret in use.</strong>
        Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</p></section>` : b}
      ${Lr([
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
        <section class="m3-card">${q("shield-check", "Safeguards active")}
          <ul class="m3-list divided">${i.map(([e, t, n]) => v`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${U(e)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t}</div><div class="m3-list-supporting">${n}</div></div><span></span></li>`)}</ul>
          <div class="m3-actions"><md-text-button href="/api/privacy/ropa" target="_blank"><span slot="icon">${U("file-text")}</span>Open the record of processing (JSON)</md-text-button></div>
        </section>
        <section class="m3-card">${q("eye", "Hidden cells by dimension", v`<span class="m3-hint">Fewer than ${n.k_anonymity} visitors</span>`)}
          ${H(t.bars(a))}
          <p class="m3-note">Connected sources: ${n.sources.map((e) => t.connectorName(e)).join(", ")}.</p></section>
      </div>`;
	}
};
customElements.define("uxa-privacy", xa);
// node_modules/@material/web/labs/behaviors/constraint-validation.js
var Sa = Symbol("createValidator"), Ca = Symbol("getValidityAnchor"), wa = Symbol("privateValidator"), Ta = Symbol("privateSyncValidity"), Ea = Symbol("privateCustomValidationMessage");
function Da(e) {
	var t;
	class n extends e {
		constructor() {
			super(...arguments), this[t] = "";
		}
		get validity() {
			return this[Ta](), this[j].validity;
		}
		get validationMessage() {
			return this[Ta](), this[j].validationMessage;
		}
		get willValidate() {
			return this[Ta](), this[j].willValidate;
		}
		checkValidity() {
			return this[Ta](), this[j].checkValidity();
		}
		reportValidity() {
			return this[Ta](), this[j].reportValidity();
		}
		setCustomValidity(e) {
			this[Ea] = e, this[Ta]();
		}
		requestUpdate(e, t, n) {
			super.requestUpdate(e, t, n), this[Ta]();
		}
		firstUpdated(e) {
			super.firstUpdated(e), this[Ta]();
		}
		[(t = Ea, Ta)]() {
			this[wa] || (this[wa] = this[Sa]());
			let { validity: e, validationMessage: t } = this[wa].getValidity(), n = !!this[Ea], r = this[Ea] || t;
			this[j].setValidity({
				...e,
				customError: n
			}, r, this[Ca]() ?? void 0);
		}
		[Sa]() {
			throw Error("Implement [createValidator]");
		}
		[Ca]() {
			throw Error("Implement [getValidityAnchor]");
		}
	}
	return n;
}
// node_modules/@material/web/labs/behaviors/validators/validator.js
var Oa = class {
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
}, ka = class extends Oa {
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
}, Aa = zt(Da(Qt(Yt(x)))), $ = class extends Aa {
	constructor() {
		super(), this.checked = !1, this.indeterminate = !1, this.required = !1, this.value = "on", this.prevChecked = !1, this.prevDisabled = !1, this.prevIndeterminate = !1, this.addEventListener("click", (e) => {
			rr(e) && this.input && (this.focus(), nr(this.input));
		});
	}
	update(e) {
		(e.has("checked") || e.has("disabled") || e.has("indeterminate")) && (this.prevChecked = e.get("checked") ?? this.checked, this.prevDisabled = e.get("disabled") ?? this.disabled, this.prevIndeterminate = e.get("indeterminate") ?? this.indeterminate), super.update(e);
	}
	render() {
		let e = !this.prevChecked && !this.prevIndeterminate, t = this.prevChecked && !this.prevIndeterminate, n = this.prevIndeterminate, r = this.checked && !this.indeterminate, i = this.indeterminate, a = O({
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
          aria-checked=${i ? "mixed" : b}
          aria-label=${o || b}
          aria-invalid=${s || b}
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
		Jn(this, e);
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
	[Sa]() {
		return new ka(() => this);
	}
	[Ca]() {
		return this.input;
	}
};
$.shadowRootOptions = {
	...x.shadowRootOptions,
	delegatesFocus: !0
}, C([T({ type: Boolean })], $.prototype, "checked", void 0), C([T({ type: Boolean })], $.prototype, "indeterminate", void 0), C([T({ type: Boolean })], $.prototype, "required", void 0), C([T()], $.prototype, "value", void 0), C([E()], $.prototype, "prevChecked", void 0), C([E()], $.prototype, "prevDisabled", void 0), C([E()], $.prototype, "prevIndeterminate", void 0), C([D("input")], $.prototype, "input", void 0);
// node_modules/@material/web/checkbox/internal/checkbox-styles.cssresult.js
var ja = d`:host{border-start-start-radius:var(--md-checkbox-container-shape-start-start, var(--md-checkbox-container-shape, 2px));border-start-end-radius:var(--md-checkbox-container-shape-start-end, var(--md-checkbox-container-shape, 2px));border-end-end-radius:var(--md-checkbox-container-shape-end-end, var(--md-checkbox-container-shape, 2px));border-end-start-radius:var(--md-checkbox-container-shape-end-start, var(--md-checkbox-container-shape, 2px));display:inline-flex;height:var(--md-checkbox-container-size, 18px);position:relative;vertical-align:top;width:var(--md-checkbox-container-size, 18px);-webkit-tap-highlight-color:rgba(0,0,0,0);cursor:pointer}:host([disabled]){cursor:default}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--md-checkbox-container-size, 18px))/2)}md-focus-ring{height:44px;inset:unset;width:44px}input{appearance:none;height:48px;margin:0;opacity:0;outline:none;position:absolute;width:48px;z-index:1;cursor:inherit}:host([touch-target=none]) input{height:100%;width:100%}.container{border-radius:inherit;display:flex;height:100%;place-content:center;place-items:center;position:relative;width:100%}.outline,.background,.icon{inset:0;position:absolute}.outline,.background{border-radius:inherit}.outline{border-color:var(--md-checkbox-outline-color, var(--md-sys-color-on-surface-variant, #49454f));border-style:solid;border-width:var(--md-checkbox-outline-width, 2px);box-sizing:border-box}.background{background-color:var(--md-checkbox-selected-container-color, var(--md-sys-color-primary, #6750a4))}.background,.icon{opacity:0;transition-duration:150ms,50ms;transition-property:transform,opacity;transition-timing-function:cubic-bezier(0.3, 0, 0.8, 0.15),linear;transform:scale(0.6)}:where(.selected) :is(.background,.icon){opacity:1;transition-duration:350ms,50ms;transition-timing-function:cubic-bezier(0.05, 0.7, 0.1, 1),linear;transform:scale(1)}md-ripple{border-radius:var(--md-checkbox-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));height:var(--md-checkbox-state-layer-size, 40px);inset:unset;width:var(--md-checkbox-state-layer-size, 40px);--md-ripple-hover-color: var(--md-checkbox-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-checkbox-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-checkbox-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-pressed-opacity: var(--md-checkbox-pressed-state-layer-opacity, 0.12)}.selected md-ripple{--md-ripple-hover-color: var(--md-checkbox-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-hover-opacity: var(--md-checkbox-selected-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-checkbox-selected-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-opacity: var(--md-checkbox-selected-pressed-state-layer-opacity, 0.12)}.icon{fill:var(--md-checkbox-selected-icon-color, var(--md-sys-color-on-primary, #fff));height:var(--md-checkbox-icon-size, 18px);width:var(--md-checkbox-icon-size, 18px)}.mark.short{height:2px;transition-property:transform,height;width:2px}.mark.long{height:2px;transition-property:transform,width;width:10px}.mark{animation-duration:150ms;animation-timing-function:cubic-bezier(0.3, 0, 0.8, 0.15);transition-duration:150ms;transition-timing-function:cubic-bezier(0.3, 0, 0.8, 0.15)}.selected .mark{animation-duration:350ms;animation-timing-function:cubic-bezier(0.05, 0.7, 0.1, 1);transition-duration:350ms;transition-timing-function:cubic-bezier(0.05, 0.7, 0.1, 1)}.checked .mark,.prev-checked.unselected .mark{transform:scaleY(-1) translate(7px, -14px) rotate(45deg)}.checked .mark.short,.prev-checked.unselected .mark.short{height:5.6568542495px}.checked .mark.long,.prev-checked.unselected .mark.long{width:11.313708499px}.indeterminate .mark,.prev-indeterminate.unselected .mark{transform:scaleY(-1) translate(4px, -10px) rotate(0deg)}.prev-unselected .mark{transition-property:none}.prev-unselected.checked .mark.long{animation-name:prev-unselected-to-checked}@keyframes prev-unselected-to-checked{from{width:0}}:where(:hover) .outline{border-color:var(--md-checkbox-hover-outline-color, var(--md-sys-color-on-surface, #1d1b20));border-width:var(--md-checkbox-hover-outline-width, 2px)}:where(:hover) .background{background:var(--md-checkbox-selected-hover-container-color, var(--md-sys-color-primary, #6750a4))}:where(:hover) .icon{fill:var(--md-checkbox-selected-hover-icon-color, var(--md-sys-color-on-primary, #fff))}:where(:focus-within) .outline{border-color:var(--md-checkbox-focus-outline-color, var(--md-sys-color-on-surface, #1d1b20));border-width:var(--md-checkbox-focus-outline-width, 2px)}:where(:focus-within) .background{background:var(--md-checkbox-selected-focus-container-color, var(--md-sys-color-primary, #6750a4))}:where(:focus-within) .icon{fill:var(--md-checkbox-selected-focus-icon-color, var(--md-sys-color-on-primary, #fff))}:where(:active) .outline{border-color:var(--md-checkbox-pressed-outline-color, var(--md-sys-color-on-surface, #1d1b20));border-width:var(--md-checkbox-pressed-outline-width, 2px)}:where(:active) .background{background:var(--md-checkbox-selected-pressed-container-color, var(--md-sys-color-primary, #6750a4))}:where(:active) .icon{fill:var(--md-checkbox-selected-pressed-icon-color, var(--md-sys-color-on-primary, #fff))}:where(.disabled,.prev-disabled) :is(.background,.icon,.mark){animation-duration:0s;transition-duration:0s}:where(.disabled) .outline{border-color:var(--md-checkbox-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));border-width:var(--md-checkbox-disabled-outline-width, 2px);opacity:var(--md-checkbox-disabled-container-opacity, 0.38)}:where(.selected.disabled) .outline{visibility:hidden}:where(.selected.disabled) .background{background:var(--md-checkbox-selected-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-checkbox-selected-disabled-container-opacity, 0.38)}:where(.disabled) .icon{fill:var(--md-checkbox-selected-disabled-icon-color, var(--md-sys-color-surface, #fef7ff))}@media(forced-colors: active){.background{background-color:CanvasText}.selected.disabled .background{background-color:GrayText;opacity:1}.outline{border-color:CanvasText}.disabled .outline{border-color:GrayText;opacity:1}.icon{fill:Canvas}}
`;
ja.styleSheet;
// node_modules/@material/web/checkbox/checkbox.js
var Ma = class extends $ {};
Ma.styles = [ja], Ma = C([w("md-checkbox")], Ma);
// src/views/goals.ts
var Na = class extends Li {
	constructor(...e) {
		super(...e), this.newEvent = "", this.url = "/api/settings/goals";
	}
	static {
		this.properties = {
			...Li.properties,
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
		if (!this.loaded || !this.draft) return v`${G("Goals")}${this.loading()}`;
		let e = this.loaded, t = this.draft;
		return v`
      ${G("Goals", "What counts as a conversion. Conversion rates, “convert later” in the journey map and the trends all use these goals.")}
      ${this.events(e, t)}
      ${this.pages(e, t)}
      ${e.customised ? v`<section class="m3-card m3-banner">${U("info")}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : b}
      ${this.saveBar(() => this.save())}`;
	}
	events(e, t) {
		let n = V(), r = new Set(t.events), i = [...e.events.map((e) => e.name), ...t.events.filter((t) => !e.events.some((e) => e.name === t))], a = (t) => e.events.find((e) => e.name === t), o = (e, n) => this.set({ events: n ? [...r, e].sort() : t.events.filter((t) => t !== e) }), s = () => {
			let e = this.newEvent.trim();
			e && !r.has(e) && this.set({ events: [...r, e].sort() }), this.newEvent = "";
		};
		return v`<section class="m3-card">
      ${q("target", "Events that count as a goal")}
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
			this.newEvent = Q(e);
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
		let n = V(), r = t.goal_pages, i = (e, t) => this.set({ goal_pages: r.map((n, r) => r === e ? {
			...n,
			...t
		} : n) }), a = (t) => e.goal_pages.find((e) => e.pattern === t.pattern && e.label === t.label);
		return v`<section class="m3-card">
      ${q("flag", "Pages that count as a goal")}
      <p class="m3-body">Reaching one of these pages counts as converting, for example a thank-you page after a form.
        This works with any source, including Mouseflow on its own.</p>
      ${r.length ? v`<div class="m3-rule-table goals" role="table" aria-label="Page goals">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Goal name</span><span role="columnheader">Address contains or matches</span><span role="columnheader">Visitors</span><span></span></div>
        ${r.map((t, o) => {
			let s = a(t);
			return v`<div class="m3-rule-row" role="row">
            <label class="m3-field bare" role="cell"><span class="sr-only">Goal name</span><input .value=${t.label} placeholder="Form sent" @input=${(e) => i(o, { label: Q(e) })}></label>
            <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${t.pattern} placeholder="thank-you" spellcheck="false" @input=${(e) => i(o, { pattern: Q(e) })}></label>
            <span class="m3-trailing" role="cell">${s ? s.visitors == null ? `<${e.k}` : n.num(s.visitors) : "–"}</span>
            <md-icon-button role="cell" aria-label=${`Remove ${t.label || "page goal"}`} @click=${() => this.set({ goal_pages: r.filter((e, t) => t !== o) })}>${U("close")}</md-icon-button>
          </div>`;
		})}</div>` : v`<p class="m3-supporting">No page goals yet.</p>`}
      <div class="m3-actions"><md-text-button @click=${() => this.set({ goal_pages: [...r, {
			label: "",
			pattern: ""
		}] })}>
        <span slot="icon">${U("add")}</span>Add a page goal</md-text-button></div>
      <p class="m3-note">The pattern is matched against the page path without the country prefix (/DE-en). Plain text such as
        <code>thank-you</code> matches anywhere; <code>^/shop/checkout/done</code> matches the start.</p>
    </section>`;
	}
	async save() {
		let e = this.draft;
		try {
			this.loaded = await Ii(this.url, {
				key_conversions: e.events,
				goal_pages: e.goal_pages.filter((e) => e.pattern.trim())
			}, "Saving the goals and rebuilding the analysis…", "Goals saved"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			Z("Could not save the goals", e);
		}
	}
	async reset() {
		if (await window.uxaUI?.confirm({
			icon: "flag",
			title: "Go back to the goals from the site file?",
			text: "Your changes to the goals are removed.",
			confirm: "Reset"
		})) try {
			this.loaded = await Ii(this.url, {
				key_conversions: null,
				goal_pages: null
			}, "Resetting the goals and rebuilding the analysis…", "Goals reset"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			Z("Could not reset the goals", e);
		}
	}
};
customElements.define("uxa-goals", Na);
// src/views/page-mapping.ts
var Pa = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), Fa = class extends Li {
	constructor(...e) {
		super(...e), this.testUrl = "", this.tested = null, this.filter = "", this.url = "/api/settings/pages";
	}
	static {
		this.properties = {
			...Li.properties,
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
		if (!this.loaded || !this.draft) return v`${G("Page mapping")}${this.loading()}`;
		let e = this.loaded, t = V(), n = e.rules.filter((e) => e.source === "site");
		return v`
      ${G("Page mapping", "Which journey stage each page belongs to. The journey map, the emotion curve and the personas' content mix all build on this.")}
      ${Lr([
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
		let e = this.tested, t = V(), n = async () => {
			if (this.testUrl.trim()) try {
				this.tested = await X(`/api/settings/pages/test?url=${encodeURIComponent(this.testUrl)}`);
			} catch (e) {
				Z("Could not test the address", e);
			}
		};
		return v`<section class="m3-card">
      ${q("search", "Test an address")}
      <div class="m3-inline-form">
        <label class="m3-field grow"><span>Page address</span>
          <input type="url" .value=${this.testUrl} @input=${(e) => {
			this.testUrl = Q(e);
		}} @keydown=${(e) => {
			e.key === "Enter" && n();
		}}
            placeholder="https://www.miltenyibiotec.com/DE-en/products/…" spellcheck="false" autocomplete="off"></label>
        <md-outlined-button @click=${n} ?disabled=${!this.testUrl.trim()}>Test</md-outlined-button>
      </div>
      ${e ? v`<div class="m3-test-result" aria-live="polite">
        ${e.rule ? v`${U("circle-check", "sm")}<span><strong>${t.cap(e.rule.stage)}</strong>, topic “${e.rule.topic}”.
            Matched by ${e.rule.source === "custom" ? "your rule" : "the site file's rule"} <code>${e.rule.pattern}</code>.</span>` : v`${U("circle-alert", "sm")}<span>No rule matches <code>${e.path}</code>, so these views are left out of the journey map.
            <md-text-button @click=${() => this.addRule(e.path)}>Add a rule for it</md-text-button></span>`}
        ${e.goal ? v`<span class="m3-test-goal">${U("flag", "sm")}Counts as the goal “${e.goal}”.</span>` : b}
      </div>` : b}
    </section>`;
	}
	custom(e) {
		let t = this.draft.custom, n = (e, n) => this.set({ custom: t.map((t, r) => r === e ? {
			...t,
			...n
		} : t) });
		return v`<section class="m3-card" id="custom-rules">
      ${q("workflow", "Your rules")}
      <p class="m3-body">Your rules are checked before the site file's rules, so they win when both match. The first matching rule decides.</p>
      ${t.length ? v`<div class="m3-rule-table" role="table" aria-label="Your page rules">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
        ${t.map((r, i) => v`<div class="m3-rule-row" role="row">
          <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${r.pattern} spellcheck="false" placeholder="^/company/" @input=${(e) => n(i, { pattern: Q(e) })}></label>
          <label class="m3-field bare" role="cell"><span class="sr-only">Topic</span><input .value=${r.topic} list="uxa-topics" placeholder="product page" @input=${(e) => n(i, { topic: Q(e) })}></label>
          <label class="m3-field bare" role="cell"><span class="sr-only">Stage</span><select .value=${r.stage} @change=${(e) => n(i, { stage: Q(e) })}>
            ${e.stages.map((e) => v`<option value=${e} ?selected=${e === r.stage}>${V().cap(e)}</option>`)}</select></label>
          <md-icon-button role="cell" aria-label="Remove this rule" @click=${() => this.set({ custom: t.filter((e, t) => t !== i) })}>${U("close")}</md-icon-button>
        </div>`)}</div>` : v`<p class="m3-supporting">No rules of your own yet. Every page is mapped by the site file.</p>`}
      <datalist id="uxa-topics">${e.topics.map((e) => v`<option value=${e}></option>`)}</datalist>
      <div class="m3-actions"><md-text-button @click=${() => this.addRule("")}><span slot="icon">${U("add")}</span>Add a rule</md-text-button></div>
      <p class="m3-note">Patterns are matched against the page path without the country prefix (/DE-en). <code>^/company/</code> matches every
        page under /company; <code>thank-you</code> matches the text anywhere.</p>
    </section>`;
	}
	unmapped(e) {
		let t = V(), n = e.unmapped;
		return v`<section class="m3-card">
      ${q("file-x", "Most visited pages without a stage")}
      ${n.length ? v`<ul class="m3-list dense">${n.map((e) => v`<li class="m3-list-item">
          <span class="m3-lead">${U("file", "sm")}</span>
          <div class="m3-list-text"><code class="m3-path-code">${e.path}</code></div>
          <span class="m3-trailing m3-row-actions">${t.num(e.visitors)} visitors<md-text-button @click=${() => this.addRule(e.path)}>Map</md-text-button></span></li>`)}</ul>
          <p class="m3-note">Pages seen by fewer than ${e.k} visitors are not listed.</p>` : v`<p class="m3-supporting">Every page with at least ${e.k} visitors has a stage.</p>`}
    </section>`;
	}
	feeling(e) {
		let t = this.draft.feeling, n = (e) => Number(Q(e));
		return v`<section class="m3-card">
      ${q("smile", "How it feels", e.feeling_customised ? v`<span class="m3-hint">Changed in the app</span>` : b)}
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
      ${e.feeling_customised ? v`<div class="m3-actions"><md-text-button @click=${() => this.resetFeeling()}>Reset to the defaults</md-text-button></div>` : b}
    </section>`;
	}
	siteRules(e) {
		let t = V(), n = this.filter.trim().toLowerCase(), r = n ? e.filter((e) => `${e.pattern} ${e.topic} ${e.stage}`.toLowerCase().includes(n)) : e;
		return v`<section class="m3-card">
      <details class="m3-expand">
        <summary>${U("file-text", "sm")}<span>Rules from the site file (${e.length})</span>${U("arrow-drop-down", "m3-chevron")}</summary>
        <p class="m3-supporting">From <code>taxonomy.yaml</code>. To change one, add a rule of your own with the same pattern: yours comes first.</p>
        <label class="m3-field"><span>Filter</span><input .value=${this.filter} @input=${(e) => {
			this.filter = Q(e);
		}} placeholder="product, decision, /shop…"></label>
        <div class="m3-rule-table readonly" role="table" aria-label="Rules from the site file">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span></div>
          ${r.map((e) => v`<div class="m3-rule-row" role="row"><code role="cell">${e.pattern}</code><span role="cell">${e.topic}</span><span role="cell">${t.cap(e.stage)}</span></div>`)}
        </div>
      </details>
    </section>`;
	}
	addRule(e) {
		let t = e ? `^${Pa(e)}$` : "";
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
			JSON.stringify(e.feeling) !== JSON.stringify(this.loaded.feeling) && (t.feeling = e.feeling), this.loaded = await Ii(this.url, t, "Saving the page mapping and rebuilding the analysis…", "Page mapping saved"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			Z("Could not save the page mapping", e);
		}
	}
	async resetFeeling() {
		try {
			this.loaded = await Ii(this.url, { feeling: null }, "Resetting “How it feels” and rebuilding the analysis…", "“How it feels” reset"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			Z("Could not reset", e);
		}
	}
};
customElements.define("uxa-page-mapping", Fa);
// src/views/conversions.ts
var Ia = class extends W {
	constructor(...e) {
		super(...e), this.tasks = [];
	}
	static {
		this.properties = {
			...W.properties,
			tasks: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), X("/api/settings/tasks").then((e) => {
			this.tasks = e.tasks;
		}).catch(() => {
			this.tasks = [];
		});
	}
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = e.trends.periods.current || {}, r = e.trends.weeks, i = n.goals || [], a = i.filter((e) => e.visitors), o = i.filter((e) => e.kind === "page").length;
		return v`
      <md-text-button class="m3-back" @click=${() => this.go("overview")}><span slot="icon">${U("arrow-back")}</span>Overview</md-text-button>
      ${G("Key conversion rate", Fr(e), void 0, K(this, "conversions"))}
      ${Lr([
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
        ${q("info", "How it's defined")}
        <p class="m3-body-large">The share of visitors who reached <strong>at least one goal</strong> in any of their visits during the period.</p>
        <ul class="m3-rules-explained">
          <li><strong>Goals</strong> are set in Setup › Goals. A goal is either a page, such as a thank-you or order confirmation page,
            or a conversion event from your analytics, such as <code>purchase</code> in Google Analytics.</li>
          <li><strong>Mouseflow</strong> sends no conversion events. With Mouseflow data alone, only page goals count${o ? "" : v`, and <strong>no page goal is set yet</strong>, so the rate stays at 0%`}.</li>
          <li>Each visitor counts once, however many goals they reach. A visitor who reaches several goals appears in each goal below, so the goals can add up to more than the rate.</li>
          <li>The weekly chart uses the same rule per week: visitors that week who reached a goal ÷ visitors that week.</li>
        </ul>
        <div class="m3-actions"><md-outlined-button @click=${() => this.go("goals")}><span slot="icon">${U("settings")}</span>Change the goals</md-outlined-button></div>
      </section>
      ${n.visitors && !a.length ? v`<section class="m3-card m3-banner">${U("circle-alert")}<p>No visitor reached a goal in this period.
        Check that the page goals match your confirmation pages, for example by testing an address in Page mapping.</p>
        <md-text-button @click=${() => this.go("page-mapping")}>Test an address</md-text-button></section>` : b}
      <section class="m3-card">
        ${q("flag", "Goals that make up the rate")}
        ${i.length ? v`<div class="m3-cols-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Share of visitors</span></div>
        <ul class="m3-list divided">${i.map((n) => {
			let r = this.tasks.filter((e) => (e.success_goals || []).includes(n.goal) || (e.success_events || []).includes(`conversion:${n.goal}`));
			return v`<li class="m3-list-item m3-goal-row">
            <span class="m3-lead">${U(n.kind === "page" ? "file-check" : "target")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${n.goal}</div>
              <div class="m3-list-supporting">${n.kind === "page" ? v`Page goal: address matches <code>${n.pattern}</code>` : v`Conversion event <code>${n.goal}</code>`}</div>
              ${r.length ? v`<div class="m3-chips-inline">${r.map((e) => v`<a class="m3-link m3-assist plain" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${U("list-checks", "sm")}Completes “${e.label}”</a>`)}</div>` : b}
            </div>
            <span class="m3-metric" data-label="Visitors">${n.visitors == null ? `<${e.k_anonymity}` : t.num(n.visitors)}</span>
            <span class="m3-metric m3-share" data-label="Share">${n.share == null ? "–" : v`<span class="m3-mini-bar"><span style="width:${Math.min(100, n.share / Math.max(1e-4, ...i.map((e) => e.share || 0)) * 100)}%"></span></span>${t.pct(n.share, 1)}`}</span>
          </li>`;
		})}</ul>` : v`<p class="m3-supporting">No goals are set. Add page goals or events in Setup › Goals.</p>`}
        <p class="m3-note">Goals reached by fewer than ${e.k_anonymity} visitors show no exact number.</p>
      </section>
      <section class="m3-card">${q("chart-line", "Per week")}${H(t.lineChart({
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
customElements.define("uxa-conversions", Ia);
// src/views/task-setup.ts
var La = (e) => Q(e).split("\n"), Ra = class extends Li {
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
		if (!this.loaded || !this.draft) return v`${G("Tasks")}${this.loading()}`;
		let e = this.loaded, t = this.draft;
		return v`
      ${G("Tasks", "How each task is measured: where it starts, what counts as success, and the steps in between. Jobs to be done, the personas and the task pages all use these rules.")}
      <section class="m3-card m3-banner">${U("info")}<p>A task starts on the first page of a visit that matches a start pattern. It succeeds when the
        <strong>same visit</strong> reaches one of its goals, events or success pages. Goals come from <a href="/goals" data-tab-link="goals">Setup › Goals</a>,
        so a page goal such as an order confirmation also works with Mouseflow alone.</p></section>
      <div class="m3-stack">${t.map((t, n) => this.task(t, n, e))}</div>
      <div class="m3-actions"><md-text-button @click=${() => this.add()}><span slot="icon">${U("add")}</span>Add a task</md-text-button></div>
      ${e.customised ? v`<section class="m3-card m3-banner">${U("info")}<p>Tasks were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : b}
      ${this.saveBar(() => this.save())}`;
	}
	task(e, t, n) {
		let r = V(), i = this.draft, a = n.tasks.find((t) => t.id === e.id), o = (e) => this.set(i.map((n, r) => r === t ? {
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
        <summary>${U("list-checks", "sm")}<span>${e.label || "New task"}</span><span class="m3-hint">${d}</span>${U("arrow-drop-down", "m3-chevron")}</summary>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input .value=${e.label} placeholder="Order through procurement" @input=${(e) => o({ label: Q(e) })}></label>
          <label class="m3-field"><span>Start pages, one pattern per line</span>
            <textarea rows="2" spellcheck="false" .value=${e.start.join("\n")} placeholder="^/support/ordering/purchase-order-upload" @input=${(e) => o({ start: La(e) })}></textarea>
            <small>The task starts on the first page of a visit that matches one of these.</small></label>

          <fieldset class="m3-fieldset"><legend>Succeeds when the same visit reaches</legend>
            ${s.length ? v`<ul class="m3-list dense m3-check-list">${s.map((t) => v`<li class="m3-list-item"><label class="m3-check-row">
              <md-checkbox touch-target="wrapper" ?checked=${e.success_goals.includes(t)} @change=${(e) => c(t, e.target.checked)}></md-checkbox>
              <span>The goal “${t}”</span></label>${n.goals.includes(t) ? b : v`<span class="m3-trailing">Not in Setup › Goals</span>`}</li>`)}</ul>` : v`<p class="m3-supporting">No goals yet. Add page goals in <a href="/goals" data-tab-link="goals">Setup › Goals</a>.</p>`}
            <label class="m3-field"><span>Or a page, one pattern per line</span>
              <textarea rows="1" spellcheck="false" .value=${e.success_pages.join("\n")} placeholder="purchase-order-confirmation" @input=${(e) => o({ success_pages: La(e) })}></textarea></label>
            <label class="m3-field"><span>Or an event, one per line</span>
              <textarea rows="1" spellcheck="false" .value=${e.success_events.join("\n")} placeholder="conversion:po_upload" @input=${(e) => o({ success_events: La(e) })}></textarea>
              <small><code>conversion:po_upload</code> is the analytics conversion po_upload; <code>download</code> is any download.</small></label>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>Steps in between (optional, in order)</legend>
            ${e.steps.length ? v`<div class="m3-rule-table steps" role="table" aria-label="Steps">
              <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Address pattern</span><span></span></div>
              ${e.steps.map((t, n) => v`<div class="m3-rule-row" role="row">
                <label class="m3-field bare" role="cell"><span class="sr-only">Step name</span><input .value=${t.label} placeholder="Upload form" @input=${(e) => l(n, { label: Q(e) })}></label>
                <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${t.pattern} spellcheck="false" placeholder="^/support/ordering/purchase-order-upload" @input=${(e) => l(n, { pattern: Q(e) })}></label>
                <span role="cell" class="m3-row-actions">
                  <md-icon-button aria-label="Move up" ?disabled=${n === 0} @click=${() => u(n, -1)}>${U("chevron-up")}</md-icon-button>
                  <md-icon-button aria-label="Move down" ?disabled=${n === e.steps.length - 1} @click=${() => u(n, 1)}>${U("chevron-down")}</md-icon-button>
                  <md-icon-button aria-label=${`Remove step ${t.label || n + 1}`} @click=${() => o({ steps: e.steps.filter((e, t) => t !== n) })}>${U("close")}</md-icon-button></span>
              </div>`)}</div>` : v`<p class="m3-supporting">No steps. The task page then shows only start and success, plus the routes people actually take.</p>`}
            <div class="m3-actions"><md-text-button @click=${() => o({ steps: [...e.steps, {
			label: "",
			pattern: ""
		}] })}><span slot="icon">${U("add")}</span>Add a step</md-text-button></div>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>The job behind it</legend>
            <label class="m3-field"><span>How much it matters to the people who do it, 1 to 10</span>
              <input type="number" min="1" max="10" step="1" inputmode="numeric" .value=${e.importance == null ? "" : String(e.importance)} placeholder="Not rated (counts as 5)"
                @input=${(e) => o({ importance: Q(e) === "" ? null : Number(Q(e)) })}>
              <small>Your team's rating, an assumption until people confirm it. It sets the job's importance in the opportunity landscape; how many people try it does not.</small></label>
            <div class="m3-job-fields">
              <label class="m3-field"><span>When …</span><input .value=${e.job.situation || ""} placeholder="a lab has asked me to buy products"
                @input=${(t) => o({ job: {
			...e.job,
			situation: Q(t)
		} })}></label>
              <label class="m3-field"><span>I want to …</span><input .value=${e.job.motivation || ""} placeholder="place orders through our purchasing system"
                @input=${(t) => o({ job: {
			...e.job,
			motivation: Q(t)
		} })}></label>
              <label class="m3-field"><span>so I can …</span><input .value=${e.job.outcome || ""} placeholder="stay compliant with our procurement rules"
                @input=${(t) => o({ job: {
			...e.job,
			outcome: Q(t)
		} })}></label>
            </div>
          </fieldset>

          <div class="m3-actions">
            ${e.id && a ? v`<md-text-button @click=${() => this.go("jobs", "all", null, e.id)}>Open the task page</md-text-button>` : b}
            ${e.in_file ? b : v`<md-text-button @click=${() => this.set(i.filter((e, n) => n !== t))}>Remove this task</md-text-button>`}
          </div>
          <p class="m3-note">Patterns are matched against the page path without the country prefix (/DE-en). Plain text matches anywhere; <code>^</code> matches the start.</p>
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
			this.loaded = await Ii(this.url, { tasks: t }, "Saving the tasks and rebuilding the analysis…", "Tasks saved"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			Z("Could not save the tasks", e);
		}
	}
	async reset() {
		if (await window.uxaUI?.confirm({
			icon: "list-checks",
			title: "Go back to the tasks from the site file?",
			text: "Your changes to the tasks are removed, and tasks you added are deleted.",
			confirm: "Reset"
		})) try {
			this.loaded = await Ii(this.url, { tasks: null }, "Resetting the tasks and rebuilding the analysis…", "Tasks reset"), this.draft = this.toDraft(this.loaded);
		} catch (e) {
			Z("Could not reset the tasks", e);
		}
	}
};
customElements.define("uxa-task-setup", Ra);
// src/views/marketing.ts
var za = {
	campaign: "Campaign",
	release: "Release",
	other: "Other",
	season: "Season"
}, Ba = 10, Va = class extends W {
	constructor(...e) {
		super(...e), this.events = null, this.draft = null, this.more = {}, this.saving = !1;
	}
	static {
		this.properties = {
			...W.properties,
			events: { state: !0 },
			draft: { state: !0 },
			more: { state: !0 },
			saving: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.loadEvents();
	}
	async loadEvents() {
		try {
			this.events = (await X("/api/events")).events;
		} catch {
			this.events = [];
		}
	}
	row(e, t, n, r, i) {
		let a = V();
		return v`<li class="m3-list-item m3-mkt-row">
      <span class="m3-lead">${U(t)}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${n}</div>
        ${r ? v`<div class="m3-list-supporting">${r}</div>` : b}
        ${e.personas.length ? v`<div class="m3-chips-inline">${e.personas.map((e) => {
			let t = this.data.personas.find((t) => t.id === e.id);
			return v`<button class="m3-assist m3-link interactive" data-scope=${e.id} style=${t ? `--gc:${a.gc(t.group)}` : ""}
            aria-label=${`${e.alias}: ${a.pct(e.share)} of these visitors. Focus on ${e.alias}`}>${U("user", "sm")}${e.alias} ${a.pct(e.share)}</button>`;
		})}</div>` : b}
      </div>
      <span class="m3-metric" data-label="Visitors"><strong>${a.num(e.visitors)}</strong><span class="m3-hint">${a.pct(e.share)}</span></span>
      <span class="m3-metric m3-share" data-label="Converted">
        <span class="m3-mini-bar"><span style="width:${Math.min(100, 100 * e.conversion_rate / Math.max(1e-4, i))}%"></span></span>${a.pct(e.conversion_rate, 1)}</span>
      <span class="m3-metric" data-label="Single page">${a.pct(e.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${e.pages_per_visit}</span>
    </li>`;
	}
	table(e, t, n, r, i, a, o, s, c) {
		let l = this.more[e] ? r : r.slice(0, Ba), u = Math.max(0, ...r.map((e) => e.conversion_rate));
		return v`<section class="m3-card">${q(n, t)}
      ${r.length ? v`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${t}</span><span>Visitors</span><span>Converted</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${l.map((e) => this.row(e, o(e), i(e), a(e), u))}</ul>
        ${r.length > Ba ? v`<md-text-button @click=${() => {
			this.more = {
				...this.more,
				[e]: !this.more[e]
			};
		}}>
          <span slot="icon">${U(this.more[e] ? "chevron-up" : "chevron-down")}</span>${this.more[e] ? "Show less" : `Show all ${r.length}`}</md-text-button>` : b}` : v`<p class="m3-supporting">${s}</p>`}
      ${c ? v`<p class="m3-note">${c}</p>` : b}
    </section>`;
	}
	eventsCard() {
		let e = V(), t = B()?.can("editor"), n = this.events, r = this.draft, i = (e) => {
			this.draft = {
				...this.draft,
				...e
			};
		};
		return v`<section class="m3-card" id="events">${q("event-note", "Campaigns and releases", t && !r ? v`<md-filled-tonal-button class="m3-head-action" @click=${() => {
			this.draft = {
				label: "",
				kind: "campaign",
				start: this.data.period.from,
				end: null
			};
		}}>
          <span slot="icon">${U("add")}</span>Log an event</md-filled-tonal-button>` : b)}
      <p class="m3-supporting">Logged events are marked on every trend chart. When a pain changes clearly around one, the app links the two.</p>
      ${r ? v`<form class="m3-event-form" @submit=${(e) => {
			e.preventDefault(), this.saveDraft();
		}}>
          <label class="m3-field grow"><span>Name</span><input required .value=${r.label} placeholder="Spring promotion for cell separation" @input=${(e) => i({ label: Q(e) })}></label>
          <label class="m3-field"><span>Kind</span><select .value=${r.kind} @change=${(e) => i({ kind: Q(e) })}>
            ${[
			"campaign",
			"release",
			"other"
		].map((e) => v`<option value=${e} ?selected=${r.kind === e}>${za[e]}</option>`)}</select></label>
          <label class="m3-field"><span>Start</span><input type="date" required .value=${r.start} @input=${(e) => i({ start: Q(e) })}></label>
          <label class="m3-field"><span>End (optional)</span><input type="date" .value=${r.end || ""} @input=${(e) => i({ end: Q(e) || null })}></label>
          <div class="m3-actions"><md-text-button type="button" @click=${() => {
			this.draft = null;
		}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
        </form>` : b}
      ${n === null ? v`<p class="m3-supporting">Loading…</p>` : n.length ? v`<ul class="m3-list divided">${n.map((n) => v`<li class="m3-list-item">
          <span class="m3-lead">${U(e.KIND_ICON[n.kind] || "flag")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${n.label}</div>
            <div class="m3-list-supporting">${za[n.kind] || n.kind}, ${e.fmtDate(n.start)}${n.end ? ` to ${e.fmtDate(n.end)}` : " onward"}${n.editable ? "" : ", from the data source"}</div></div>
          ${t && n.editable ? v`<span class="m3-row-actions">
            <md-icon-button aria-label=${`Change ${n.label}`} @click=${() => {
			this.draft = { ...n };
		}}>${U("pencil")}</md-icon-button>
            <md-icon-button aria-label=${`Remove ${n.label}`} @click=${() => this.removeEvent(n)}>${U("delete")}</md-icon-button></span>` : b}
        </li>`)}</ul>` : v`<p class="m3-supporting">No events logged yet.</p>`}
      ${t ? b : v`<p class="m3-note">Editors and admins can log campaigns and releases.</p>`}
    </section>`;
	}
	async put(e, t) {
		this.saving = !0;
		try {
			let n = await fetch("/api/events", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ events: e.filter((e) => e.editable !== !1).map(({ editable: e, ...t }) => t) })
			}), r = await n.json().catch(() => ({}));
			if (!n.ok) throw Error(r.detail || `The server answered ${n.status}`);
			this.events = r.events, this.draft = null, await B()?.refresh("Updating the trends with the logged events…"), window.uxaUI?.snackbar(t);
		} catch (e) {
			Z("Could not save the event", e);
		} finally {
			this.saving = !1;
		}
	}
	saveDraft() {
		let e = this.draft, t = (this.events || []).filter((e) => e.editable), n = e.id ? t.map((t) => t.id === e.id ? {
			...e,
			editable: !0
		} : t) : [...t, {
			...e,
			editable: !0
		}];
		this.put(n, e.id ? "Event changed" : "Event logged");
	}
	async removeEvent(e) {
		await window.uxaUI?.confirm({
			icon: "delete",
			title: `Remove “${e.label}”?`,
			text: "It disappears from the charts. Its data stays.",
			confirm: "Remove"
		}) && this.put((this.events || []).filter((t) => t.editable && t.id !== e.id), "Event removed");
	}
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = e.marketing || {
			channels: [],
			campaigns: [],
			landing_pages: [],
			sources: []
		}, r = (e) => t.cap(String(e).replace(/_/g, " ")).replace(/^Ai /, "AI ");
		return v`
      ${G("Marketing", `${Fr(e, !1)}. Which channels, campaigns and landing pages bring which people, and whether those visits reach a goal.`, Ir(this, "marketing"), K(this, "marketing"))}
      ${Lr([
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
      <section class="m3-card m3-banner">${U("info")}<p><strong>How it's counted.</strong> A visit counts for the channel, referring site, campaign and
        landing page it arrived with. <strong>Converted</strong> is the share of those visitors who reached a goal in that same visit.
        <strong>Single page</strong> is the share of visits that saw one page only. Personas show who makes up at least ${e.k_anonymity} of the visitors.</p></section>
      ${this.table("channels", "Channels", "share-2", n.channels, (e) => r(e.key), (e) => e.top_goal ? `Most reached goal: ${e.top_goal}` : "", (e) => t.CHANNEL_ICON[e.key] || "link", "No channel reaches enough visitors in this period.")}
      ${this.table("campaigns", "Campaigns", "megaphone", n.campaigns, (e) => e.key, (e) => v`${t.fmtDate(e.first_day)} to ${t.fmtDate(e.last_day)}, mostly ${r(e.channel)}${e.landing_page ? v`, lands on <code>${e.landing_page}</code>` : b}`, () => "megaphone", "No visits with a campaign tag (utm_campaign) reach enough visitors in this period.", "From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.")}
      ${this.table("landing", "Landing pages", "web", n.landing_pages, (e) => v`<code>${e.key}</code>`, (e) => [
			e.topic ? t.cap(e.topic) : "",
			e.stage ? `${t.cap(e.stage)} stage` : "",
			`mostly ${r(e.channel)}`
		].filter(Boolean).join(", "), () => "web", "No landing page reaches enough visitors in this period.", "The first page of each visit.")}
      ${this.table("sources", "Referring sites", "link", n.sources, (e) => e.key, (e) => e.top_goal ? `Most reached goal: ${e.top_goal}` : "", () => "link", "No referring site reaches enough visitors in this period.")}
      ${this.eventsCard()}`;
	}
};
customElements.define("uxa-marketing", Va);
// src/views/users.ts
var Ha = {
	viewer: "Viewer",
	editor: "Editor",
	admin: "Admin"
};
async function Ua(e, t, n) {
	let r = await fetch(t, {
		method: e,
		headers: { "Content-Type": "application/json" },
		body: n ? JSON.stringify(n) : void 0
	}), i = await r.json().catch(() => ({}));
	if (!r.ok) throw Error(i.detail || `The server answered ${r.status}`);
	return i;
}
var Wa = class extends W {
	constructor(...e) {
		super(...e), this.list = null, this.error = "", this.adding = null, this.reset = null;
	}
	static {
		this.properties = {
			...W.properties,
			list: { state: !0 },
			error: { state: !0 },
			adding: { state: !0 },
			reset: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.load();
	}
	async load() {
		try {
			this.list = await X("/api/users"), this.error = "";
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	async act(e, t, n) {
		try {
			return await e(), await this.load(), window.uxaUI?.snackbar(t), !0;
		} catch (e) {
			return Z(n, e), !1;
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
			t.preventDefault(), this.act(() => Ua("POST", "/api/users", e), `${e.email} can sign in now`, "Could not add the account").then((e) => {
				e && (this.adding = null);
			});
		}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${e.email} @input=${(e) => t({ email: Q(e) })}></label>
      <label class="m3-field"><span>Name</span><input .value=${e.name} autocomplete="off" @input=${(e) => t({ name: Q(e) })}></label>
      <label class="m3-field"><span>Role</span><select .value=${e.role} @change=${(e) => t({ role: Q(e) })}>
        ${Object.entries(Ha).map(([t, n]) => v`<option value=${t} ?selected=${e.role === t}>${n}</option>`)}</select></label>
      <label class="m3-field"><span>First password, at least 10 characters</span><input type="text" required minlength="10" autocomplete="off" spellcheck="false"
        .value=${e.password} @input=${(e) => t({ password: Q(e) })}></label>
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${() => {
			this.adding = null;
		}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`;
	}
	user(e, t, n) {
		let r = V(), i = t?.id === e.id, a = (t, n) => this.act(() => Ua("PATCH", `/api/users/${e.id}`, t), n, "Could not change the account");
		return v`<li class="m3-list-item m3-user-row ${e.active ? "" : "off"}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(e.name || e.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${e.name}${i ? " (you)" : ""}${e.active ? "" : ", turned off"}</div>
        <div class="m3-list-supporting">${e.email}${e.email === n ? ", set on the server" : ""} · ${e.last_login ? `last signed in ${r.fmtDateTime(e.last_login)}` : "never signed in"}</div>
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
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>` : b}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${e.email}</span>
        <select ?disabled=${i} @change=${(t) => a({ role: Q(t) }, `${e.email} is now ${Ha[Q(t)].toLowerCase()}`)}>
          ${Object.entries(Ha).map(([t, n]) => v`<option value=${t} ?selected=${e.role === t}>${n}</option>`)}</select></label>
      <span class="m3-row-actions">
        <md-icon-button aria-label=${`Set a new password for ${e.email}`} title="Set a new password" @click=${() => {
			this.reset = e.id;
		}}>${U("key")}</md-icon-button>
        ${i ? b : v`<md-icon-button aria-label=${e.active ? `Turn off ${e.email}` : `Turn on ${e.email}`} title=${e.active ? "Turn off" : "Turn on"}
          @click=${() => a({ active: !e.active }, e.active ? `${e.email} can't sign in any more` : `${e.email} can sign in again`)}>${U(e.active ? "ban" : "check")}</md-icon-button>
        <md-icon-button aria-label=${`Remove ${e.email}`} title="Remove" @click=${async () => {
			await window.uxaUI?.confirm({
				icon: "delete",
				title: `Remove ${e.email}?`,
				text: "The account is deleted and signed out everywhere. What it changed stays.",
				confirm: "Remove"
			}) && this.act(() => Ua("DELETE", `/api/users/${e.id}`), `${e.email} removed`, "Could not remove the account");
		}}>${U("delete")}</md-icon-button>`}
      </span>
    </li>`;
	}
	keepCard(e) {
		let t = e.env_up_to_date;
		return v`<section class="m3-card m3-banner">${U(t ? "info" : "circle-alert")}
      <p>${t ? v`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.` : v`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${() => this.copyEnv()}><span slot="icon">${U("key")}</span>Copy accounts</md-filled-tonal-button>
    </section>`;
	}
	async copyEnv() {
		try {
			let { value: e } = await X("/api/users/env");
			await navigator.clipboard.writeText(e), window.uxaUI?.snackbar("Copied. Paste it as the value of UXA_USERS in Railway.");
		} catch (e) {
			Z("Could not copy the accounts", e);
		}
	}
	render() {
		let e = G("Users", "Who can sign in, and what each role may do.");
		if (this.error) return v`${e}<section class="m3-card m3-banner error">${U("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
		let t = this.list, n = B()?.me();
		return t ? n?.enabled ? v`${e}
      ${t.persistent ? b : this.keepCard(t)}
      <section class="m3-card">${q("user-cog", "Accounts", this.adding ? b : v`<md-filled-tonal-button class="m3-head-action"
          @click=${() => {
			this.adding = {
				email: "",
				name: "",
				role: "viewer",
				password: ""
			};
		}}><span slot="icon">${U("user-plus")}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding ? this.addForm() : b}
        <ul class="m3-list divided">${t.users.map((e) => this.user(e, n.user, t.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${q("shield-check", "Roles")}
        <ul class="m3-list dense">${Object.entries(t.roles).map(([e, t]) => v`<li class="m3-list-item">
          <span class="m3-lead">${U(e === "admin" ? "user-cog" : e === "editor" ? "pencil" : "scan-eye")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${Ha[e]}</div><div class="m3-list-supporting">${t}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>` : v`${e}<section class="m3-card m3-banner">${U("info")}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>` : v`${e}<p class="m3-supporting">Loading…</p>`;
	}
};
customElements.define("uxa-users", Wa);
// src/views/pages.ts
var Ga = [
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
], Ka = 50, qa = {}, Ja = class extends W {
	constructor(...e) {
		super(...e), this.pages = null, this.segment = { ...qa }, this.sort = "visitors", this.desc = !0, this.query = "", this.all = !1, this.error = "", this.loadedFor = "";
	}
	static {
		this.properties = {
			...W.properties,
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
			B()?.periodQuery() || "",
			this.scope,
			JSON.stringify(this.segment)
		].join("|");
	}
	updated() {
		this.data && this.key() !== this.loadedFor && this.load();
	}
	async load() {
		let e = this.loadedFor = this.key(), t = new URLSearchParams(B()?.periodQuery() || "");
		this.scope && this.scope !== "all" && t.set("persona", this.scope), Object.entries(this.segment).forEach(([e, n]) => {
			n && n !== "all" && t.set(e, n);
		});
		try {
			let n = await X(`/api/pages?${t}`);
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
		t === "all" && delete n[e], this.segment = qa = n, this.all = !1;
	}
	sortBy(e) {
		this.sort === e ? this.desc = !this.desc : (this.sort = e, this.desc = e !== "path");
	}
	render() {
		let e = this.data;
		if (!e) return b;
		let t = V(), n = this.pages, r = [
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
			{
				key: "converted_rate",
				label: "Reached a goal",
				num: !0,
				fmt: (e) => t.pct(e.converted_rate)
			}
		], i = this.query.trim().toLowerCase(), a = (n?.pages || []).filter((e) => !i || e.path.toLowerCase().includes(i) || (e.topic || "").toLowerCase().includes(i)), o = this.desc ? -1 : 1;
		a.sort((e, t) => {
			let n = e[this.sort], r = t[this.sort];
			return n == null ? 1 : r == null ? -1 : (typeof n == "string" ? n.localeCompare(r) : n - r) * o;
		});
		let s = this.all ? a : a.slice(0, Ka), c = n?.options || {}, l = Ga.map((e) => (c[e.key] || []).length > 1 || this.segment[e.key] ? v`<uxa-select-chip label=${e.label} icon=${e.icon}
        .value=${this.segment[e.key] || "all"}
        .options=${(c[e.key] || []).map((n) => ({
			value: n.value,
			label: e.name ? e.name(n.value) : e.key === "channel" ? t.cap(n.value.replace(/_/g, " ")) : e.key === "device" ? t.cap(n.value) : n.value,
			count: n.visitors
		}))}
        @change=${(t) => this.setSegment(e.key, t.detail)}></uxa-select-chip>` : b), u = Object.entries(this.segment).map(([e, t]) => {
			let n = Ga.find((t) => t.key === e);
			return n?.name ? n.name(t) : t;
		}).join(", ");
		return v`
      ${G("Pages", `${e.period.label}${u ? `, ${u}` : ""}. How each page does: who arrives, how long they stay, whether they struggle and whether they reach a goal afterwards.`, void 0, K(this, "pages", l))}
      ${this.error ? v`<section class="m3-card m3-banner error">${U("circle-alert")}<p>${this.error}</p>
        <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>` : b}
      ${n ? v`
      ${Lr([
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
      <section class="m3-card">${q("web", "All pages", v`<label class="m3-field bare m3-page-search"><span class="sr-only">Find a page</span>
          <input type="search" placeholder="Find a page or topic" .value=${this.query} @input=${(e) => {
			this.query = Q(e);
		}}></label>`)}
        ${n.visitors == null ? v`<p class="m3-supporting">Fewer than ${n.k_anonymity} visitors match this segment, so nothing is shown. Choose a wider segment.</p>` : a.length ? v`<div class="m3-table-wrap"><table class="m3-table m3-pages-table">
            <thead><tr><th scope="col" aria-sort=${this.sortState("path")}>${this.head("path", "Page")}</th>${r.map((e) => v`<th scope="col" class="num" aria-sort=${this.sortState(e.key)}>${this.head(e.key, e.label)}</th>`)}</tr></thead>
            <tbody>${s.map((e) => v`<tr>
              <th scope="row"><code>${e.path}</code>${e.topic || e.stage ? v`<span class="m3-hint">${[e.topic ? t.cap(e.topic) : "", e.stage ? `${t.cap(e.stage)} stage` : ""].filter(Boolean).join(", ")}</span>` : b}</th>
              ${r.map((t) => v`<td class="num">${t.fmt(e)}${t.key === "struggle_rate" && e.top_signal_label ? v`<span class="m3-hint">${e.top_signal_label}</span>` : b}</td>`)}
            </tr>`)}</tbody></table></div>
            ${a.length > Ka ? v`<md-text-button @click=${() => {
			this.all = !this.all;
		}}><span slot="icon">${U(this.all ? "chevron-up" : "chevron-down")}</span>
              ${this.all ? "Show fewer" : `Show all ${a.length}`}</md-text-button>` : b}` : v`<p class="m3-supporting">No page matches “${this.query}”.</p>`}
        <p class="m3-note">Struggled: visitors with a frustration signal on the page (the most common one is named). Reached a goal: visitors who reached a goal later in the same visit.
          Time on page is the median until the next page. Pages with fewer than ${n.k_anonymity} visitors are left out.</p>
      </section>` : v`<p class="m3-supporting">Loading…</p>`}`;
	}
	sortState(e) {
		return this.sort === e ? this.desc ? "descending" : "ascending" : "none";
	}
	head(e, t) {
		let n = this.sort === e;
		return v`<button class="m3-sort ${n ? "on" : ""}" @click=${() => this.sortBy(e)} aria-label=${`Sort by ${t.toLowerCase()}`}>
      ${t}${n ? U(this.desc ? "arrow-drop-down" : "arrow-drop-up", "sm") : b}</button>`;
	}
};
customElements.define("uxa-pages", Ja);
// node_modules/@material/web/switch/internal/switch.js
var Ya = zt(Da(Qt(Yt(x)))), Xa = class extends Ya {
	constructor() {
		super(), this.selected = !1, this.icons = !1, this.showOnlySelectedIcon = !1, this.required = !1, this.value = "on", this.addEventListener("click", (e) => {
			rr(e) && this.input && (this.focus(), nr(this.input));
		}), qt(this, "keydown"), this.addEventListener("keydown", (e) => {
			Gt(e, () => {
				e.defaultPrevented || e.key !== "Enter" || this.disabled || !this.input || this.input.click();
			});
		});
	}
	render() {
		return v`
      <div class="switch ${O(this.getRenderClasses())}">
        <input
          id="switch"
          class="touch"
          type="checkbox"
          role="switch"
          aria-label=${this.ariaLabel || b}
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
        <span class="handle ${O(e)}">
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
		Jn(this, e);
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
	[Sa]() {
		return new ka(() => ({
			checked: this.selected,
			required: this.required
		}));
	}
	[Ca]() {
		return this.input;
	}
};
Xa.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, C([T({ type: Boolean })], Xa.prototype, "selected", void 0), C([T({ type: Boolean })], Xa.prototype, "icons", void 0), C([T({
	type: Boolean,
	attribute: "show-only-selected-icon"
})], Xa.prototype, "showOnlySelectedIcon", void 0), C([T({ type: Boolean })], Xa.prototype, "required", void 0), C([T()], Xa.prototype, "value", void 0), C([D("input")], Xa.prototype, "input", void 0);
// node_modules/@material/web/switch/internal/switch-styles.cssresult.js
var Za = d`@layer styles, hcm;@layer styles{:host{display:inline-flex;outline:none;vertical-align:top;-webkit-tap-highlight-color:rgba(0,0,0,0);cursor:pointer}:host([disabled]){cursor:default}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--md-switch-track-height, 32px))/2) 0px}md-focus-ring{--md-focus-ring-shape-start-start: var(--md-switch-track-shape-start-start, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));--md-focus-ring-shape-start-end: var(--md-switch-track-shape-start-end, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));--md-focus-ring-shape-end-end: var(--md-switch-track-shape-end-end, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));--md-focus-ring-shape-end-start: var(--md-switch-track-shape-end-start, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)))}.switch{align-items:center;display:inline-flex;flex-shrink:0;position:relative;width:var(--md-switch-track-width, 52px);height:var(--md-switch-track-height, 32px);border-start-start-radius:var(--md-switch-track-shape-start-start, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));border-start-end-radius:var(--md-switch-track-shape-start-end, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));border-end-end-radius:var(--md-switch-track-shape-end-end, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)));border-end-start-radius:var(--md-switch-track-shape-end-start, var(--md-switch-track-shape, var(--md-sys-shape-corner-full, 9999px)))}input{appearance:none;background:none;height:max(100%,var(--md-switch-touch-target-size, 48px));outline:none;margin:0;position:absolute;width:max(100%,var(--md-switch-touch-target-size, 48px));z-index:1;cursor:inherit;top:50%;left:50%;transform:translate(-50%, -50%)}:host([touch-target=none]) input{display:none}}@layer styles{.track{position:absolute;width:100%;height:100%;box-sizing:border-box;border-radius:inherit;display:flex;justify-content:center;align-items:center}.track::before{content:"";display:flex;position:absolute;height:100%;width:100%;border-radius:inherit;box-sizing:border-box;transition-property:opacity,background-color;transition-timing-function:linear;transition-duration:67ms}.disabled .track{background-color:rgba(0,0,0,0);border-color:rgba(0,0,0,0)}.disabled .track::before,.disabled .track::after{transition:none;opacity:var(--md-switch-disabled-track-opacity, 0.12)}.disabled .track::before{background-clip:content-box}.selected .track::before{background-color:var(--md-switch-selected-track-color, var(--md-sys-color-primary, #6750a4))}.selected:hover .track::before{background-color:var(--md-switch-selected-hover-track-color, var(--md-sys-color-primary, #6750a4))}.selected:focus-within .track::before{background-color:var(--md-switch-selected-focus-track-color, var(--md-sys-color-primary, #6750a4))}.selected:active .track::before{background-color:var(--md-switch-selected-pressed-track-color, var(--md-sys-color-primary, #6750a4))}.selected.disabled .track{background-clip:border-box}.selected.disabled .track::before{background-color:var(--md-switch-disabled-selected-track-color, var(--md-sys-color-on-surface, #1d1b20))}.unselected .track::before{background-color:var(--md-switch-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-track-outline-color, var(--md-sys-color-outline, #79747e));border-style:solid;border-width:var(--md-switch-track-outline-width, 2px)}.unselected:hover .track::before{background-color:var(--md-switch-hover-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-hover-track-outline-color, var(--md-sys-color-outline, #79747e))}.unselected:focus-visible .track::before{background-color:var(--md-switch-focus-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-focus-track-outline-color, var(--md-sys-color-outline, #79747e))}.unselected:active .track::before{background-color:var(--md-switch-pressed-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-pressed-track-outline-color, var(--md-sys-color-outline, #79747e))}.unselected.disabled .track::before{background-color:var(--md-switch-disabled-track-color, var(--md-sys-color-surface-container-highest, #e6e0e9));border-color:var(--md-switch-disabled-track-outline-color, var(--md-sys-color-on-surface, #1d1b20))}}@layer hcm{@media(forced-colors: active){.selected .track::before{background:ButtonText;border-color:ButtonText}.disabled .track::before{border-color:GrayText;opacity:1}.disabled.selected .track::before{background:GrayText}}}@layer styles{.handle-container{display:flex;place-content:center;place-items:center;position:relative;transition:margin 300ms cubic-bezier(0.175, 0.885, 0.32, 1.275)}.selected .handle-container{margin-inline-start:calc(var(--md-switch-track-width, 52px) - var(--md-switch-track-height, 32px))}.unselected .handle-container{margin-inline-end:calc(var(--md-switch-track-width, 52px) - var(--md-switch-track-height, 32px))}.disabled .handle-container{transition:none}.handle{border-start-start-radius:var(--md-switch-handle-shape-start-start, var(--md-switch-handle-shape, var(--md-sys-shape-corner-full, 9999px)));border-start-end-radius:var(--md-switch-handle-shape-start-end, var(--md-switch-handle-shape, var(--md-sys-shape-corner-full, 9999px)));border-end-end-radius:var(--md-switch-handle-shape-end-end, var(--md-switch-handle-shape, var(--md-sys-shape-corner-full, 9999px)));border-end-start-radius:var(--md-switch-handle-shape-end-start, var(--md-switch-handle-shape, var(--md-sys-shape-corner-full, 9999px)));height:var(--md-switch-handle-height, 16px);width:var(--md-switch-handle-width, 16px);transform-origin:center;transition-property:height,width;transition-duration:250ms,250ms;transition-timing-function:cubic-bezier(0.2, 0, 0, 1),cubic-bezier(0.2, 0, 0, 1);z-index:0}.handle::before{content:"";display:flex;inset:0;position:absolute;border-radius:inherit;box-sizing:border-box;transition:background-color 67ms linear}.disabled .handle,.disabled .handle::before{transition:none}.selected .handle{height:var(--md-switch-selected-handle-height, 24px);width:var(--md-switch-selected-handle-width, 24px)}.handle.with-icon{height:var(--md-switch-with-icon-handle-height, 24px);width:var(--md-switch-with-icon-handle-width, 24px)}.selected:not(.disabled):active .handle,.unselected:not(.disabled):active .handle{height:var(--md-switch-pressed-handle-height, 28px);width:var(--md-switch-pressed-handle-width, 28px);transition-timing-function:linear;transition-duration:100ms}.selected .handle::before{background-color:var(--md-switch-selected-handle-color, var(--md-sys-color-on-primary, #fff))}.selected:hover .handle::before{background-color:var(--md-switch-selected-hover-handle-color, var(--md-sys-color-primary-container, #eaddff))}.selected:focus-within .handle::before{background-color:var(--md-switch-selected-focus-handle-color, var(--md-sys-color-primary-container, #eaddff))}.selected:active .handle::before{background-color:var(--md-switch-selected-pressed-handle-color, var(--md-sys-color-primary-container, #eaddff))}.selected.disabled .handle::before{background-color:var(--md-switch-disabled-selected-handle-color, var(--md-sys-color-surface, #fef7ff));opacity:var(--md-switch-disabled-selected-handle-opacity, 1)}.unselected .handle::before{background-color:var(--md-switch-handle-color, var(--md-sys-color-outline, #79747e))}.unselected:hover .handle::before{background-color:var(--md-switch-hover-handle-color, var(--md-sys-color-on-surface-variant, #49454f))}.unselected:focus-within .handle::before{background-color:var(--md-switch-focus-handle-color, var(--md-sys-color-on-surface-variant, #49454f))}.unselected:active .handle::before{background-color:var(--md-switch-pressed-handle-color, var(--md-sys-color-on-surface-variant, #49454f))}.unselected.disabled .handle::before{background-color:var(--md-switch-disabled-handle-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-switch-disabled-handle-opacity, 0.38)}md-ripple{border-radius:var(--md-switch-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));height:var(--md-switch-state-layer-size, 40px);inset:unset;width:var(--md-switch-state-layer-size, 40px)}.selected md-ripple{--md-ripple-hover-color: var(--md-switch-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-pressed-color: var(--md-switch-selected-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--md-ripple-hover-opacity: var(--md-switch-selected-hover-state-layer-opacity, 0.08);--md-ripple-pressed-opacity: var(--md-switch-selected-pressed-state-layer-opacity, 0.12)}.unselected md-ripple{--md-ripple-hover-color: var(--md-switch-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-color: var(--md-switch-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-switch-hover-state-layer-opacity, 0.08);--md-ripple-pressed-opacity: var(--md-switch-pressed-state-layer-opacity, 0.12)}}@layer hcm{@media(forced-colors: active){.unselected .handle::before{background:ButtonText}.disabled .handle::before{opacity:1}.disabled.unselected .handle::before{background:GrayText}}}@layer styles{.icons{position:relative;height:100%;width:100%}.icon{position:absolute;inset:0;margin:auto;display:flex;align-items:center;justify-content:center;fill:currentColor;transition:fill 67ms linear,opacity 33ms linear,transform 167ms cubic-bezier(0.2, 0, 0, 1);opacity:0}.disabled .icon{transition:none}.selected .icon--on,.unselected .icon--off{opacity:1}.unselected .handle:not(.with-icon) .icon--on{transform:rotate(-45deg)}.icon--off{width:var(--md-switch-icon-size, 16px);height:var(--md-switch-icon-size, 16px);color:var(--md-switch-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9))}.unselected:hover .icon--off{color:var(--md-switch-hover-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9))}.unselected:focus-within .icon--off{color:var(--md-switch-focus-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9))}.unselected:active .icon--off{color:var(--md-switch-pressed-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9))}.unselected.disabled .icon--off{color:var(--md-switch-disabled-icon-color, var(--md-sys-color-surface-container-highest, #e6e0e9));opacity:var(--md-switch-disabled-icon-opacity, 0.38)}.icon--on{width:var(--md-switch-selected-icon-size, 16px);height:var(--md-switch-selected-icon-size, 16px);color:var(--md-switch-selected-icon-color, var(--md-sys-color-on-primary-container, #21005d))}.selected:hover .icon--on{color:var(--md-switch-selected-hover-icon-color, var(--md-sys-color-on-primary-container, #21005d))}.selected:focus-within .icon--on{color:var(--md-switch-selected-focus-icon-color, var(--md-sys-color-on-primary-container, #21005d))}.selected:active .icon--on{color:var(--md-switch-selected-pressed-icon-color, var(--md-sys-color-on-primary-container, #21005d))}.selected.disabled .icon--on{color:var(--md-switch-disabled-selected-icon-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-switch-disabled-selected-icon-opacity, 0.38)}}@layer hcm{@media(forced-colors: active){.icon--off{fill:Canvas}.icon--on{fill:ButtonText}.disabled.unselected .icon--off,.disabled.selected .icon--on{opacity:1}.disabled .icon--on{fill:GrayText}}}
`;
Za.styleSheet;
// node_modules/@material/web/switch/switch.js
var Qa = class extends Xa {};
Qa.styles = [Za], Qa = C([w("md-switch")], Qa);
// src/views/alerts.ts
async function $a(e, t, n) {
	let r = await fetch(t, {
		method: e,
		headers: { "Content-Type": "application/json" },
		body: n ? JSON.stringify(n) : void 0
	}), i = await r.json().catch(() => ({}));
	if (!r.ok) throw Error(i.detail || `The server answered ${r.status}`);
	return i;
}
var eo = {
	new_pain: "A pain with at least 5 visitors in the last 7 days that wasn't there the week before.",
	task_drop: "A task's success falls by at least the points below, with at least 20 visitors starting it.",
	broken_page: "Pages not found (404) or errors appear on a page, or at least double."
}, to = class extends W {
	constructor(...e) {
		super(...e), this.view = null, this.draft = null, this.busy = "", this.error = "";
	}
	static {
		this.properties = {
			...W.properties,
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
			this.take(await X("/api/alerts")), this.error = "";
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
			Z(`Could not ${e}`, t);
		} finally {
			this.busy = "";
		}
	}
	save() {
		return this.run("save the alerts", async () => {
			this.take(await $a("PUT", "/api/alerts", this.draft)), window.uxaUI?.snackbar(this.draft.enabled ? "Alerts saved. They run after every daily sync." : "Saved. Alerts are off.");
		});
	}
	test() {
		return this.run("send a test", async () => {
			let e = await $a("POST", "/api/alerts/test"), t = Object.entries(e.delivery).map(([e, t]) => `${e === "email" ? "E-mail" : "Teams"}: ${t === "sent" ? "sent" : t}`);
			window.uxaUI?.snackbar(t.join(". ") || "No channel to send to");
		});
	}
	check() {
		return this.run("check now", async () => {
			let e = await $a("POST", "/api/alerts/check");
			this.take(e);
			let t = e.new.length;
			window.uxaUI?.snackbar(t ? e.delivery && Object.keys(e.delivery).length ? `${t} found and sent` : `${t} found${e.enabled ? "" : ". Alerts are off, so nothing was sent"}` : "Nothing new to report");
		});
	}
	render() {
		let e = G("Alerts", "The app checks the last 7 days against the 7 days before after every daily sync, and tells your team when something needs a look.");
		if (this.error) return v`${e}<section class="m3-card m3-banner error">${U("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
		if (!this.view) return v`${e}<p class="m3-supporting">Loading…</p>`;
		let t = this.view, n = this.draft, r = t.channels, i = V();
		return v`${e}
      ${!r.email && !r.teams ? v`<section class="m3-card m3-banner">${U("info")}<p><strong>No channel is set up yet.</strong>
        Set the variables below on the server (in Railway: the service's Variables), then come back to send a test.</p></section>` : b}
      <section class="m3-card">${q("bell", "What to alert on", v`<label class="m3-switch-row"><span>${n.enabled ? "On" : "Off"}</span>
          <md-switch ?selected=${n.enabled} aria-label="Alerts on" @change=${(e) => this.set({ enabled: e.target.selected })}></md-switch></label>`)}
        <ul class="m3-list dense m3-check-list">${Object.entries(t.rules).map(([e, t]) => v`<li class="m3-list-item">
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${n.rules[e]}
            @change=${(t) => this.set({ rules: {
			...n.rules,
			[e]: t.target.checked
		} })}></md-checkbox>
          <span class="m3-list-text"><span class="m3-list-headline">${t}</span><span class="m3-list-supporting">${eo[e]}</span></span></label></li>`)}</ul>
        <div class="m3-inline-form">
          <label class="m3-field"><span>Task drop, in percentage points</span><input type="number" min="1" max="50" step="1" .value=${String(n.task_drop_points)}
            @input=${(e) => this.set({ task_drop_points: Number(Q(e)) })}></label>
        </div>
      </section>
      <section class="m3-card">${q("send", "Who gets them")}
        <div class="m3-channel ${r.email ? "on" : ""}">
          <div class="m3-live-head"><h3 class="m3-live-title">E-mail</h3>${r.email ? v`<span class="m3-status connected">${U("circle-check", "sm")}Set up</span>` : v`<span class="m3-status">${U("circle", "sm")}Not set up</span>`}</div>
          <label class="m3-field grow"><span>E-mail addresses, separated by commas</span><input type="text" autocomplete="off" spellcheck="false"
            placeholder="ux-team@example.com, marketing@example.com" .value=${n.recipients} @input=${(e) => this.set({ recipients: Q(e) })}></label>
          ${r.email ? b : v`<p class="m3-note">Set <code>UXA_SMTP_HOST</code>, <code>UXA_SMTP_FROM</code> and, if your mail server needs them,
            <code>UXA_SMTP_USER</code>, <code>UXA_SMTP_PASSWORD</code> and <code>UXA_SMTP_PORT</code> (587 by default) on the server.</p>`}
        </div>
        <div class="m3-channel ${r.teams ? "on" : ""}">
          <div class="m3-live-head"><h3 class="m3-live-title">Microsoft Teams</h3>${r.teams ? v`<span class="m3-status connected">${U("circle-check", "sm")}Set up</span>` : v`<span class="m3-status">${U("circle", "sm")}Not set up</span>`}</div>
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${n.teams} ?disabled=${!r.teams}
            @change=${(e) => this.set({ teams: e.target.checked })}></md-checkbox><span>Post alerts to the Teams channel</span></label>
          ${r.teams ? b : v`<p class="m3-note">In Teams, open the channel's <strong>Workflows</strong>, choose
            <strong>Post to a channel when a webhook request is received</strong>, and copy the address it shows. Set it as <code>UXA_TEAMS_WEBHOOK</code> on the server.</p>`}
        </div>
        <div class="m3-actions">
          <md-outlined-button ?disabled=${!!this.busy || !r.email && !r.teams} @click=${() => this.test()}><span slot="icon">${U("send")}</span>Send a test</md-outlined-button>
          <md-outlined-button ?disabled=${!!this.busy} @click=${() => this.check()}><span slot="icon">${U("refresh")}</span>Check now</md-outlined-button>
          <md-filled-button ?disabled=${!!this.busy || !this.dirty} @click=${() => this.save()}>Save</md-filled-button>
        </div>
        <p class="m3-note">Alerts run after the daily sync at ${t.schedule}. Each finding is sent once; the same one isn't repeated within 7 days.
          They carry the same cohort numbers as the app, never anything about one person.</p>
      </section>
      <section class="m3-card">${q("history", "Recent findings")}
        ${t.log.length ? v`<ul class="m3-list divided">${t.log.map((e) => v`<li class="m3-list-item">
            <span class="m3-lead">${U(e.rule === "task_drop" ? "target" : e.rule === "broken_page" ? "ban" : "triangle-alert")}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.tab ? v`<a href=${"/" + e.tab} data-tab-link=${e.tab.split("/")[0]} data-item=${e.tab.split("/")[1] || ""}>${e.title}</a>` : e.title}</div>
              <div class="m3-list-supporting">${e.text}</div>
              <div class="m3-list-supporting">${i.fmtDate(e.day)}, ${e.sent ? "sent" : "not sent"}${e.sent ? "" : e.delivery && Object.keys(e.delivery).length ? ` (${Object.values(e.delivery).join("; ")})` : " (alerts were off or no channel was set up)"}</div></div></li>`)}</ul>` : v`<p class="m3-supporting">Nothing found yet. Use Check now to run the rules on the last 7 days.</p>`}
      </section>`;
	}
};
// src/views/index.ts
customElements.define("uxa-alerts", to), window.uxaViews = {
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
	alerts: "uxa-alerts"
};
var no = window.uxa;
if (no && no.data()) {
	let e = no.state();
	no.navigate(e.tab, e.scope);
}
// src/main.ts
i();
