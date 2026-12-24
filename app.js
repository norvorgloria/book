{
const C = window.BOOK, $ = (id) => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)];
const NAMES = { ebook: "Ebook", both: "Ebook and printed book", print: "Printed book" };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem("dtbv_" + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("dtbv_" + k, JSON.stringify(v)); } catch {} },
};

/* The three parts of the book */
const TOC = [
  ["Dare to be visible", ["The Cost of Hiding", "The Stories That Keep Us Small", "You Have Something Worth Sharing", "Courage Before Confidence"]],
  ["Become known for value", ["Nothing Is Ever Wasted", "Not All Visibility Is Created Equal", "Position Yourself to Be Remembered", "Show Me the Proof", "Turn Content Into Trust"]],
  ["Make visibility work for you", ["From Attention to Conversations", "Build Distribution That Lasts", "Build Your AI Powered Visibility System", "Visibility Is Not Wealth"]],
];
let n = 0;
$("toc").innerHTML = TOC.map(([p, c]) => `<div class="eb"><h3>${p}</h3><ol>${c.map((t) => `<li><b>${++n}</b>${t}</li>`).join("")}</ol></div>`).join("");
$("tick").innerHTML = Array(6).fill(TOC.map(([p]) => `<span>${p}<i>★</i></span>`).join("")).join("");

/* The label writes itself as people type */
$("fk").oninput = () => ($("lfor").textContent = $("fk").value.trim() || "the thing I do well");
$("fn").oninput = () => ($("lname").textContent = $("fn").value.trim() || "Your name");

/* Pages inside this page: /affiliate, /coaching and /prompts, or the same words after a # */
const VIEWS = ["affiliate", "coaching", "prompts"];
let view = "";
function go(first) {
  const h = location.hash.slice(1), p = location.pathname.split("/").filter(Boolean).pop()?.replace(".html", "");
  if (h === "open" || h.startsWith("open=")) return;
  const v = VIEWS.includes(h) ? h : h ? "" : VIEWS.includes(p) ? p : "";
  const moved = v !== view; view = v;
  all("[data-view]").forEach((e) => (e.hidden = e.dataset.view !== v));
  all("[data-go]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.go === v));
  if (v || !h || h === "top") { if (moved || first) scrollTo({ top: 0, behavior: "instant" }); }
  else if (moved && $(h)) $(h).scrollIntoView({ behavior: "instant" });
}
addEventListener("hashchange", () => go());
all("[data-go]").forEach((b) => (b.onclick = () => { location.hash = b.dataset.go || "top"; }));

/* Prices and dates come from config.js */
const fill = (s, f) => all(s).forEach((e) => (e.textContent = f(e)));
fill("[data-p]", (e) => C.prices[e.dataset.p]);
fill("[data-ae]", (e) => { const x = (C.prices[e.dataset.ae] * C.affiliatePercent) / 100; return x % 1 ? x.toFixed(2) : x; });
fill("[data-aff]", () => C.affiliatePercent);
fill("[data-fee]", () => C.accraDelivery);
fill("[data-every]", () => C.freeCopyEvery);
fill("[data-coach]", () => C.coachingPrice.toLocaleString("en"));
fill("[data-launch]", () => C.launchDate);
fill("[data-print]", () => C.printPromise);
$("save").textContent = C.prices.ebook + C.prices.print - C.prices.both;
$("wa").href = "https://wa.me/" + C.whatsapp;
$("em").textContent = C.email; $("em").href = "mailto:" + C.email;

/* Launch or waitlist */
function mode(m) {
  document.body.dataset.mode = m;
  all("[data-mode]", $("demobar")).forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
}
mode(C.mode);
if (C.demo) {
  $("demobar").hidden = false;
  all("[data-mode]", $("demobar")).forEach((b) => (b.onclick = () => mode(b.dataset.mode)));
}
go(true);

/* Remember who sent this visitor */
const q = new URLSearchParams(location.search), DAY = 864e5;
if (q.get("ref")) store.set("ref", { c: q.get("ref").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 24), t: Date.now() });
if (q.get("utm_source") || q.get("from")) store.set("src", (q.get("utm_source") || q.get("from")).slice(0, 60));
const ref = () => { const r = store.get("ref"); return r && Date.now() - r.t < 30 * DAY ? r.c : ""; };
const src = () => { if (store.get("src")) return store.get("src"); try { return document.referrer && new URL(document.referrer).host !== location.host ? new URL(document.referrer).host : "Direct"; } catch { return "Direct"; } };

/* Server calls, with pretend answers in the preview */
async function api(name, body) {
  if (C.demo) {
    await new Promise((r) => setTimeout(r, 500));
    if (name === "lead") return body.type === "reader" ? { ok: true, prompts: await fetch("prompts.json").then((r) => r.json()) } : body.type === "affiliate" ? { ok: true, link: "https://book.glorianorvor.com/?ref=" + (body.name.split(" ")[0].toUpperCase().replace(/[^A-Z]/g, "") || "FRIEND") + "7K2Q" } : { ok: true };
    if (name === "book") { const c = (await chapterOne()).chapters; return { ok: true, owner: "you@example.com", demo: true, chapters: c }; }
    return { ok: true, product: body.product || "ebook", tokens: Array.from({ length: body.product === "print" || body.product === "coaching" ? 0 : (body.qty || 1) }, (_, i) => "preview" + i) };
  }
  if (name === "lead") return lead(body);
  const r = await fetch(C.api, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + C.apiKey }, body: JSON.stringify({ ...body, action: name }) });
  return r.json();
}
/* Plain text avoids a browser check that Google's web apps do not answer. */
const toSheet = (b) => fetch(C.sheet, { method: "POST", body: JSON.stringify(b) }).then((r) => r.json());
async function lead(b) {
  if (b.website) return { ok: true };
  const f = new FormData(); f.append("email_address", b.email); f.append("fields[first_name]", b.name.split(" ")[0]);
  const kit = C.kitForm && ["waitlist", "chapter", "reader"].includes(b.type) ? fetch("https://app.kit.com/forms/" + C.kitForm + "/subscriptions", { method: "POST", body: f, headers: { Accept: "application/json" } }).then((r) => r.ok) : Promise.resolve(false);
  const [s, k] = await Promise.allSettled([C.sheet ? toSheet(b) : Promise.reject(), kit]);
  if (s.status === "fulfilled") return s.value;
  if (k.value && (b.type === "waitlist" || b.type === "chapter")) return { ok: true };
  return { ok: false, error: "We could not save your details. Please try again in a minute, or message us on WhatsApp." };
}
const chapterOne = () => fetch("chapter1.json").then((r) => r.json());

/* Forms */
const phoneOk = (p) => p.replace(/\D/g, "").length >= 9, mailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const intl = (p) => { p = p.replace(/[^\d+]/g, ""); return p[0] === "0" ? "+233" + p.slice(1) : p; };
function problem(v, noPhone) {
  if (!v.name) return "Please add your name.";
  if (!mailOk(v.email)) return "Please check your email address.";
  if (!noPhone && !phoneOk(v.phone)) return "Please add your full WhatsApp number.";
  return "";
}
const check = (v, type) => problem(v, type === "reader") || (v.channel ? "" : type === "affiliate" ? "Please tell us where you will share the book." : type === "coaching" ? "Please tell Gloria what you are working on." : "");
async function send(form, type, done) {
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()])), err = form.querySelector(".err"), b = form.querySelector("[type=submit]");
  err.textContent = check(v, type);
  if (err.textContent) return;
  b.disabled = true;
  try {
    const r = await api("lead", { ...v, phone: intl(v.phone || ""), type, source: src(), affiliate: ref() });
    if (!r.ok) throw new Error(r.error);
    done(r, v);
  } catch (e) { err.textContent = (e && e.message && !/fetch|JSON/i.test(e.message) && e.message) || "That did not go through. Check your connection and try again."; }
  b.disabled = false;
}
$("freeForm").onsubmit = (e) => { e.preventDefault(); send(e.target, document.body.dataset.mode === "waitlist" ? "waitlist" : "chapter", (r, v) => { store.set("me", { name: v.name, email: v.email, phone: v.phone }); openFree(); }); };
$("affForm").onsubmit = (e) => {
  e.preventDefault();
  const f = e.target;
  send(f, "affiliate", (r, v) => {
    f.innerHTML = `<h3>Thank you, ${esc(v.name.split(" ")[0])}. We have your application.</h3><p>This is your personal link. It starts earning once we approve you, and we will tell you by email.</p><p class="link">${esc(r.link)}</p><button class="btn ink" type="button">Copy my link</button>`;
    f.querySelector("button").onclick = (x) => navigator.clipboard.writeText(r.link).then(() => (x.target.textContent = "Copied"), () => {});
  });
};

$("readForm").onsubmit = (e) => { e.preventDefault(); send(e.target, "reader", (r) => {
  const l = $("plist"); l.hidden = false;
  l.innerHTML = r.prompts.map((p, i) => `<article><h3>${esc(p.title)}</h3><p class="fine">${esc(p.where)}</p><p class="txt" tabindex="0">${esc(p.text)}</p><button class="btn small" type="button" data-i="${i}">Copy this prompt</button></article>`).join("");
  all("button", l).forEach((b) => (b.onclick = () => navigator.clipboard.writeText(r.prompts[b.dataset.i].text).then(() => { b.textContent = "Copied"; }, () => {})));
  l.scrollIntoView();
}); };

/* One to one: pay and book, or ask first */
$("coachForm").onsubmit = (e) => {
  e.preventDefault(); const f = e.target, err = f.querySelector(".err");
  if (e.submitter && e.submitter.value === "ask") return send(f, "coaching", (r, v) => { f.innerHTML = `<h3>Thank you, ${esc(v.name.split(" ")[0])}.</h3><p>Gloria has your message and will reply by email or WhatsApp.</p>`; });
  if (busy) return;
  const v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, x.trim()]));
  err.textContent = check(v, "coaching"); if (err.textContent) return;
  const o = { name: v.name, email: v.email.toLowerCase(), phone: intl(v.phone), product: "coaching", qty: 1, free: 0, area: "", address: v.channel, amount: C.coachingPrice, reference: newRef() }, b = f.querySelector("[value=pay]");
  const off = () => { busy = false; b.disabled = false; };
  busy = true; b.disabled = true;
  pay(o, () => { paid(o); off(); }, off).catch(() => { off(); err.textContent = "The payment window did not open. Check your connection and try again."; });
};

/* Checkout */
const newRef = () => "DTBV" + [...crypto.getRandomValues(new Uint8Array(14))].map((x) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("");
const early = () => !!C.early && document.body.dataset.mode === "waitlist";
let item = "both", busy = false;
const co = $("co"), qty = () => Math.min(500, Math.max(1, parseInt($("cq").value, 10) || 1));
const free = () => (item === "ebook" ? 0 : Math.floor(qty() / C.freeCopyEvery));
const total = () => C.prices[item] * qty() + (item !== "ebook" && $("ca").value === "accra" ? C.accraDelivery : 0);
$("pick").innerHTML = Object.keys(NAMES).map((k) => `<label><input type="radio" name="item" value="${k}">${NAMES[k]}<span>GHS ${C.prices[k]}</span></label>`).join("");
function draw() {
  all("#pick label").forEach((l) => (l.hidden = early() && l.firstChild.value === "print"));
  $("coEarly").hidden = !early();
  all("#pick input").forEach((i) => (i.checked = i.value === item));
  $("ship").hidden = item === "ebook";
  $("quote").hidden = $("ca").value === "accra";
  $("freeNote").hidden = !free();
  $("freeNote").textContent = `You will receive ${qty() + free()} copies, because ${free()} ${free() > 1 ? "are" : "is"} free.`;
  $("tot").textContent = "GHS " + total().toLocaleString("en");
  $("payb").textContent = "Pay GHS " + total().toLocaleString("en");
}
all("#pick input").forEach((i) => (i.onchange = () => { item = i.value; draw(); }));
all("[data-q]").forEach((b) => (b.onclick = () => { $("cq").value = Math.max(1, qty() + +b.dataset.q); draw(); }));
$("cq").oninput = draw; $("cq").onblur = () => { $("cq").value = qty(); draw(); }; $("ca").onchange = draw;
function openCheckout(product, copies) {
  item = product; $("cq").value = copies || 1;
  const me = store.get("me") || {}; if (!$("cn").value) { $("cn").value = me.name || ""; $("ce").value = me.email || ""; $("cp").value = me.phone || ""; }
  $("coBody").hidden = false; $("coDone").hidden = true; draw(); co.showModal();
}
all("[data-buy]").forEach((b) => (b.onclick = () => openCheckout(b.dataset.buy, b.dataset.qty)));
all("[data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));

$("coForm").onsubmit = (e) => {
  e.preventDefault(); if (busy) return;
  const err = e.target.querySelector(".err");
  const o = { name: $("cn").value.trim(), email: $("ce").value.trim().toLowerCase(), phone: $("cp").value.trim(), product: item, qty: qty(), free: free(), area: item === "ebook" ? "" : $("ca").value, address: item === "ebook" ? "" : $("cad").value.trim() };
  err.textContent = problem(o) || (item !== "ebook" && o.address.length < 4 ? "Please add your delivery address." : "");
  if (err.textContent) return;
  o.phone = intl(o.phone); o.amount = total();
  o.reference = newRef();
  busy = true; $("payb").disabled = true;
  pay(o, () => paid(o), () => { busy = false; $("payb").disabled = false; }).catch(() => { busy = false; $("payb").disabled = false; if (!co.open) co.showModal(); err.textContent = "The payment window did not open. Check your connection and try again."; });
};
let ps;
const loadPaystack = () => ps || (ps = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://js.paystack.co/v1/inline.js"; s.onload = ok; s.onerror = () => { ps = null; no(); }; document.head.append(s); }));
async function pay(o, ok, cancel) {
  if (C.demo) { const d = $("pd"); d.showModal(); $("pdyes").onclick = () => { d.close(); ok(); }; $("pdno").onclick = () => { d.close(); }; d.oncancel = cancel; d.onclose = () => cancel(); return; }
  await loadPaystack();
  co.close(); // the Paystack window cannot be tapped while our own dialog is open
  const show = (v, l, x) => ({ display_name: l, variable_name: v, value: String(x) });
  window.PaystackPop.setup({
    key: C.paystackKey, email: o.email, amount: o.amount * 100, currency: "GHS", ref: o.reference, channels: ["mobile_money", "card"],
    metadata: { site: "dare-to-be-visible", name: o.name, phone: o.phone, product: o.product, qty: o.qty, area: o.area, address: o.address, affiliate: ref(), source: src(),
      custom_fields: [show("name", "Name", o.name), show("item", "Item", NAMES[o.product] || "One to one with Gloria"), show("copies", "Copies to send", o.qty + o.free), show("phone", "WhatsApp", o.phone), show("address", o.product === "coaching" ? "Working on" : "Address", o.address || "None")] },
    callback: () => ok(), onClose: () => { cancel(); if (!o.done && o.product !== "coaching") co.showModal(); },
  }).openIframe();
}
async function paid(o) {
  o.done = true; busy = false; $("payb").disabled = false;
  const d = $("coDone"); $("coBody").hidden = true; d.hidden = false; if (!co.open) co.showModal();
  d.innerHTML = "<h2>Confirming your payment</h2><p>This takes a few seconds.</p>";
  let r = null;
  for (let i = 0; i < 3 && !(r && r.ok); i++) { if (i) await new Promise((x) => setTimeout(x, 2500)); r = await api("verify", C.demo ? o : { reference: o.reference }).catch(() => null); }
  const first = esc(o.name.split(" ")[0]), wa = (t) => "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(t);
  if (!r || !r.ok) {
    d.innerHTML = `<h2>We have your payment, ${first}</h2><p>We could not open your order automatically. Send us this reference on WhatsApp and we will sort it out.</p><p class="link">${o.reference}</p><a class="btn" target="_blank" rel="noopener" href="${wa("Hello, I have paid. My reference is " + o.reference)}">Message us on WhatsApp</a>`;
    return;
  }
  if (o.product === "coaching") {
    d.innerHTML = `<h2>You are booked, ${first}</h2><p>Gloria will message you on WhatsApp to choose a time. You can also message her now.</p><p>Your payment reference</p><p class="link">${o.reference}</p><a class="btn" target="_blank" rel="noopener" href="${wa("Hello Gloria, I have paid for one to one coaching. My reference is " + o.reference)}">Choose a time on WhatsApp</a>`;
    return;
  }
  const t = r.tokens || [], extra = t.slice(1);
  if (t[0]) store.set("token", t[0]);
  d.innerHTML = `<h2>Thank you, ${first}</h2>` +
    (t[0] ? `<p>${early() ? "The early draft is ready to read. I will send you the final book when it comes out on " + esc(C.launchDate) + "." : "Your ebook is ready."} We are also emailing you the link.</p><button class="btn big" type="button" id="now">Start reading</button>` : "") +
    (o.product !== "ebook" ? `<p>We have your order for ${o.qty + o.free} printed ${o.qty + o.free > 1 ? "copies" : "copy"}. ${C.printPromise}. We will message you on WhatsApp to confirm your address${o.area === "other" ? " and the courier price" : ""}.</p>` : "") +
    `<p>Your payment reference. You need it to open the book on another device.</p><p class="link">${o.reference}</p>` +
    (extra.length ? `<p><b>Links for your other ${extra.length > 1 ? extra.length + " ebooks" : "ebook"}.</b> Send one to each reader.</p>` + extra.map((x) => `<p class="link">${esc(location.origin + location.pathname)}#open=${esc(x)}</p>`).join("") : "");
  if (t[0]) $("now").onclick = () => { co.close(); R.hidden = true; openPaid(t[0]); };
}

/* Reader */
let book = [], size = store.get("size") || 19, last;
const R = $("reader");
$("rtext").style.setProperty("--rs", size + "px");
function openReader(chapters, isFree, owner) {
  book = chapters; last = document.activeElement;
  $("rsel").innerHTML = book.map((c, i) => `<option value="${i}">${esc((c.n ? c.n + ". " : "") + c.title)}</option>`).join("");
  $("rpdf").hidden = isFree || C.demo;
  R.hidden = false; R.dataset.free = isFree ? 1 : ""; R.dataset.owner = owner || "";
  document.body.classList.add("lock"); show(isFree ? 0 : Math.min(store.get("at") || 0, book.length - 1)); $("rx").focus();
}
function show(i) {
  const c = book[i]; $("rsel").value = i;
  /* The words come from our own book file, never from a visitor. */
  $("rtext").innerHTML = (c.n ? `<p class="ch">Chapter ${c.n}</p>` : "") + `<h1>${esc(c.title)}</h1>` + c.html;
  if (!R.dataset.free) store.set("at", i);
  $("rend").innerHTML = R.dataset.free
    ? (document.body.dataset.mode === "launch" ? `<div class="next"><h2>Chapter 2 is waiting</h2><p>Keep reading today. The ebook is GHS ${C.prices.ebook} and opens as soon as you pay.</p><button class="btn ink" type="button" id="nx">Get the book</button></div>` : early() ? `<div class="next offer"><img src="img/cover.webp" width="900" height="1350" alt="Cover of Dare to Be Visible"><div><h2>Do you want the rest now?</h2><p>The book comes out on ${esc(C.launchDate)}. You can read my early draft today, all 13 chapters, right here on this page.</p><p>I will send you the final book as well, at no extra cost.</p><button class="btn big" type="button" id="nx">Read the early draft for GHS ${C.prices.ebook}</button><p class="fine">Pay with mobile money or card. You are on the waitlist either way.</p></div></div>` : `<div class="next"><h2>You are on the waitlist</h2><p>The book launches on ${esc(C.launchDate)}. You will be first to know when orders open. Do you know someone who needs this chapter? Send them this page.</p></div>`)
    : (book[i + 1] ? `<button class="btn big" type="button" id="nx">Next. ${esc(book[i + 1].title)}</button>` : C.demo ? `<div class="next"><h2>This is where the preview stops</h2><p>On the live site, buyers carry on through all 13 chapters here.</p></div>` : "") + `<p class="own">This copy belongs to ${esc(R.dataset.owner)}</p>`;
  const nx = $("nx"); if (nx) nx.onclick = () => { if (R.dataset.free && early()) openCheckout("ebook"); else if (R.dataset.free) { closeReader(); location.hash = "buy"; $("buy").scrollIntoView(); } else show(i + 1); };
  $("rscroll").scrollTop = 0;
}
function closeReader() { R.hidden = true; document.body.classList.remove("lock"); if (last) last.focus({ preventScroll: true }); }
$("rx").onclick = closeReader; $("rsel").onchange = (e) => show(+e.target.value);
addEventListener("keydown", (e) => { if (e.key === "Escape" && !R.hidden) closeReader(); });
const zoom = (d) => { size = Math.min(28, Math.max(15, size + d)); store.set("size", size); $("rtext").style.setProperty("--rs", size + "px"); };
$("rsm").onclick = () => zoom(-2); $("rlg").onclick = () => zoom(2);
$("rpdf").onclick = () => {
  let p = $("printout"); if (!p) { p = document.createElement("div"); p.id = "printout"; document.body.append(p); }
  p.innerHTML = `<h1>Dare to Be Visible</h1><p>The Visible Millionaire’s Playbook</p><p>Gloria Norvor</p><p>This copy belongs to ${esc(R.dataset.owner)}</p>` + book.map((c) => `<section><h1>${c.n ? c.n + ". " : ""}${esc(c.title)}</h1>${c.html}</section>`).join("");
  print();
};
const openFree = () => chapterOne().then((b) => openReader(b.chapters, true)).catch(() => { $("freeForm").querySelector(".err").textContent = "You are signed up, but the chapter did not load. Check your email for the link."; });
async function openPaid(token) {
  const r = await api("book", { token }).catch(() => null);
  if (r && r.ok) { store.set("token", token); openReader(r.chapters, false, r.owner); return true; }
  $("od").showModal(); return false;
}
all("[data-open]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); const t = store.get("token"); t ? openPaid(t) : $("od").showModal(); }));
$("odForm").onsubmit = async (e) => {
  e.preventDefault(); const err = e.target.querySelector(".err"), b = e.target.querySelector("[type=submit]"); err.textContent = ""; b.disabled = true;
  const r = await api("verify", { reopen: true, email: $("oe").value.trim(), reference: $("orf").value.trim() }).catch(() => null); b.disabled = false;
  if (r && r.ok && r.tokens[0]) { $("od").close(); openPaid(r.tokens[0]); }
  else err.textContent = r && r.ok ? "That order was for the printed book only, so there is no ebook to open." : "We could not find that order. Check the email and reference, then try again.";
};

/* Popup. It shows on every visit until someone joins. */
const pop = $("pop");
$("popForm").onsubmit = (e) => { e.preventDefault(); send(e.target, "waitlist", (r, v) => { store.set("me", { name: v.name, email: v.email, phone: v.phone }); pop.close(); openFree(); }); };
const quiet = () => R.hidden && !document.querySelector("dialog[open]") && view === "" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
if (C.mode === "waitlist" && !store.get("me") && !store.get("token") && !location.hash) setTimeout(() => { if (quiet() && !store.get("me") && document.body.dataset.mode === "waitlist") pop.showModal(); }, 3500);
/* People who already joined go straight to the chapter */
all('a[href="#free"]').forEach((a) => a.addEventListener("click", (e) => { if (store.get("me") && document.body.dataset.mode === "waitlist") { e.preventDefault(); openFree(); } }));

/* Links inside emails */
if (location.hash.startsWith("#open=")) { const t = decodeURIComponent(location.hash.slice(6)); history.replaceState(null, "", location.pathname); openPaid(t); }
else if (location.hash === "#open") $("od").showModal();
else if (location.hash === "#chapter1") openFree();
}
