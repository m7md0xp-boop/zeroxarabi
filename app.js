// The list is the app's own live list, so new translations and updates show up here without touching the site.
const LIVE = "https://raw.githubusercontent.com/m7md0xp-boop/zerox-arabi-packs/main/catalog.signed.json";
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const get = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
// the app's own update file: the download button always points at the newest version. The address in index.html is only the spare.
const APP = "https://raw.githubusercontent.com/m7md0xp-boop/zerox-arabi-packs/main/app/latest.json";
let exe = document.querySelector("[data-app]").href;
get(APP).then((m) => {
  const u = m.platforms["windows-x86_64"].url;
  if (!/^https:\/\/github\.com\/m7md0xp-boop\/zerox-arabi-packs\/releases\/download\/app-[\d.]+\/ZeroxArabi_[\d.]+_Setup\.exe$/.test(u)) return;
  exe = u; document.querySelectorAll("[data-app]").forEach((a) => (a.href = u));
  $("#appver").textContent = `النسخة التجريبية ${m.version}. `;
}).catch(() => {});

const extra = await get("extra.json").catch(() => ({ art: [], fit: {}, support: "" }));
let list;
const live = get(LIVE).then((x) => JSON.parse(x.payload)).catch(() => null);
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms, null));
// a slow or missing answer: show the saved copy
list = (await Promise.race([live, wait(2500)])) ?? (await get("snapshot.json").catch(() => null)) ?? (await live);
const games = list?.games ?? [];
const byId = new Map(games.map((g) => [g.id, g]));
const day = (s) => new Date(s + "T12:00:00").toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long" });
const own = (u) => /^https:\/\/raw\.githubusercontent\.com\/m7md0xp-boop\//.test(u ?? "");
const art = (g) => (extra.art.includes(g.id) ? `art/${g.id}.webp` : own(g.image) ? g.image : "logo.png");
const pic = (g, lazy = true) => { const i = el("img", { src: art(g), alt: "", width: 768, height: 432 }); if (lazy) i.loading = "lazy"; i.onerror = () => { i.onerror = null; i.src = "logo.png"; }; return i; };
const state = (g) => (g.status === "updating" ? ["wait", "ينتظر تحديث التعريب"] : g.status === "untested" ? ["wait", "ما تجرّب داخل اللعبة للحين"] : ["ok", "متاح"]);
const FIT = {
  adds: "ما يعتمد على إصدار محدد. المتوقع يكمل بعد تحديثات اللعبة، وأي ملف أصلي يتغيّر له نسخة احتياطية.",
  moves: "ينتقل لحاله لإصدارات اللعبة الثانية إذا قدر. النصوص الجديدة تبقى بلغة اللعبة.",
  fixed: "مربوط بملفات محددة من اللعبة. إذا كانت عندك مختلفة، البرنامج يرفض التركيب وما يلمسها.",
};
const mb = (n) => (n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + " كيلوبايت" : (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + " ميجابايت");
const newest = [...games].sort((a, b) => (b.addedAt ?? "").localeCompare(a.addedAt ?? "") || b.updatedAt.localeCompare(a.updatedAt));

const wallIds = ["amanda1", "crack", "moon-sweepers", "hellraiser-revival", "restory", "supraworld", "amanda3", "leaf", "valor-mortis", "castlevania-belmonts-curse", "rehaunted", "that-damn-grass", "black-gold", "crypt-custodian", "whos-at-the-door"];
$("#wall").append(...wallIds.filter((i) => byId.has(i)).map((i) => pic(byId.get(i), false)));

let filter = "all";
const norm = (s) => (s ?? "").toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
function draw() {
  const q = norm($("#q").value);
  const base = filter === "new" ? newest.slice(0, 12) : games;
  const l = base.filter((g) => !q || norm(`${g.nameAr} ${g.name}`).includes(q));
  $("#grid").replaceChildren(...l.map((g) => {
    const [c, s] = state(g);
    return el("a", { className: "card", href: "#g/" + g.id }, pic(g), el("div", {}, el("b", { textContent: g.nameAr || g.name }), el("small", { textContent: g.name, dir: "ltr", style: "text-align:right" }), el("span", { className: "state " + c, textContent: s })));
  }));
  $("#count").textContent = games.length ? `${l.length} لعبة، وكل فترة نضيف أكثر` : "";
  $("#empty").hidden = l.length > 0;
  $("#empty").textContent = games.length ? "ما لقينا لعبة بهذا الاسم. جرّب اسمها بالإنجليزي." : "ما قدرنا نجيب القائمة الحين. حدّث الصفحة بعد شوي، أو شوفها داخل البرنامج.";
}
$("#q").addEventListener("input", draw);
$("#tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; filter = b.dataset.f; document.querySelectorAll("#tabs button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); });
draw();

const news = games.flatMap((g) => (g.changes ?? []).filter((c) => !c.ar.startsWith("تعريب FS انضاف")).map((c) => ({ g, c }))).sort((a, b) => b.c.date.localeCompare(a.c.date))
  .filter((x, i, l) => l.findIndex((y) => y.g === x.g) === i).slice(0, 8);
$("#newslist").append(...news.map(({ g, c }) => el("li", {}, el("a", { href: "#g/" + g.id }, el("time", { dateTime: c.date, textContent: day(c.date) }), el("b", { textContent: `${g.nameAr || g.name}، نسخة ${c.v}` }), el("p", { textContent: c.ar })))));
$("#news").hidden = !news.length;

if (/^https:\/\//.test(extra.support)) { document.querySelectorAll("[data-supportlink]").forEach((x) => (x.href = extra.support)); document.querySelectorAll("[data-support]").forEach((x) => (x.hidden = false)); }

const dlg = $("#dlg");
function open(g) {
  const facts = el("dl", { className: "facts" });
  const fact = (k, v) => v && facts.append(el("dt", { textContent: k }), el("dd", { textContent: v }));
  fact("الحالة", state(g)[1]); fact("المعرّب", g.translator); fact("صاحب التعريب", /^(iZEROXP|تصحيح iZEROXP)( |$)/.test(g.translator) ? "✍️ من تعريبي" : "🤝 لمعرّب ثاني، وأنزّله وأحدّثه لكم"); fact("نسخة التعريب", `${g.version} (${day(g.updatedAt)})`); fact("الحجم", mb(g.pack.size)); fact("مع تحديثات اللعبة", FIT[extra.fit[g.id]]);
  const x = el("button", { className: "close", type: "button", textContent: "✕" }); x.setAttribute("aria-label", "إغلاق"); x.onclick = () => dlg.close();
  const links = el("div", { className: "row" }, el("a", { className: "btn ghost", href: exe, textContent: "ما عندك البرنامج؟ حمّله" }));
  links.firstChild.dataset.app = "";
  if (/Windows/.test(navigator.userAgent)) links.prepend(el("a", { className: "btn", href: "zeroxarabi://game/" + g.id, textContent: "افتحها في البرنامج" }));
  if (/^\d+$/.test(g.steamAppId)) links.append(el("a", { className: "btn ghost", href: "https://store.steampowered.com/app/" + g.steamAppId, target: "_blank", rel: "noopener", textContent: "اللعبة في ستيم" }));
  else if (/^https:\/\//.test(g.page ?? "")) links.append(el("a", { className: "btn ghost", href: g.page, target: "_blank", rel: "noopener", textContent: "موقع اللعبة" }));
  if (/^[\w-]{11}$/.test(g.video ?? "")) links.append(el("a", { className: "btn ghost", href: "https://www.youtube.com/watch?v=" + g.video, target: "_blank", rel: "noopener", textContent: "الحلقة على يوتيوب" }));
  const ch = (g.changes ?? []).length ? [el("h3", { textContent: "وش تغيّر" }), el("ul", {}, ...g.changes.slice(0, 5).map((c) => el("li", { textContent: `${c.v}: ${c.ar}` })))] : [];
  $("#dbody").replaceChildren(x, pic(g, false), el("div", { className: "d" }, el("h2", { id: "dt", textContent: g.nameAr || g.name }), el("p", { className: "en", dir: "ltr", style: "text-align:right", textContent: g.name }), el("p", { className: "about", textContent: g.about }), facts, ...ch, links));
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0; document.title = `تعريب ${g.nameAr || g.name} | زيروكس عربي`;
}
const TITLE = document.title;
const route = () => { const g = byId.get(location.hash.match(/^#g\/([\w-]+)$/)?.[1]); if (g) open(g); else if (dlg.open) dlg.close(); };
dlg.addEventListener("close", () => { document.title = TITLE; if (location.hash.startsWith("#g/")) history.replaceState(null, "", location.pathname + location.search); });
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
addEventListener("hashchange", route); route();

// one count per visit: a number only, no cookies. The server sends it back once it is worth showing.
if (location.origin === "https://m7md0xp-boop.github.io" && !navigator.globalPrivacyControl)
  get("https://zerox-arabi-api.zerox-arabi-worker.workers.dev/api/hit").then((r) => {
    if (!(r.visits > 0)) return;
    $("#visits").textContent = `👁️ ${r.visits.toLocaleString("en")} زيارة للموقع`; $("#visits").hidden = false;
  }).catch(() => {});

// the monthly vote. Its page is on our server, where people sign in with Discord; here only the three games are shown.
const API = "https://zerox-arabi-api.zerox-arabi-worker.workers.dev";
get(API + "/api/poll").then(({ poll: p }) => {
  if (!p) return;
  const win = p.games.find((g) => g.id === p.winner);
  $("#vh").textContent = p.over ? "انتهى التصويت" : "أي لعبة نعرّبها؟";
  $("#vp").textContent = p.over ? (win ? `فازت ${win.ar}، وهي الجاية في التعريب.` : "النتيجة تنعلن في الديسكورد.") : "اختر وحدة من الثلاث، والفايزة تنزل في البرنامج مجانًا.";
  $("#vgrid").append(...p.games.map((g) => {
    const i = el("img", { src: g.image, alt: "", width: 460, height: 215, loading: "lazy" }); i.onerror = () => { i.onerror = null; i.src = "logo.png"; };
    return el("a", { className: "card", href: API + "/vote" }, i, el("div", {}, el("b", { textContent: g.ar }), el("small", { textContent: g.name, dir: "ltr", style: "text-align:right" }), p.over ? el("span", { className: "state " + (g === win ? "ok" : "wait"), textContent: `${g === win ? "🏆 " : ""}${g.votes} صوت` }) : null));
  }));
  $("#vbtn").textContent = p.over ? "شوف النتيجة" : "صوّت الحين";
  $("#vn").textContent = `👥 صوّت ${p.total}` + (p.over ? "" : ` · ينتهي ${new Date(p.ends).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long" })}`);
  $("#vote").hidden = false;
}).catch(() => {});
