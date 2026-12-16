/* Les Arcs trip picker — plain JS, no build step */

// Shared votes live in votes.json in this repo (see VOTES.md).
const VOTES_URL = "votes.json";
const VOTES_FALLBACK_URL = "https://raw.githubusercontent.com/clau5/les-arcs-trip/main/votes.json";
const TG_BOT = "dotdotbotagent";

const FLIGHTS = [
  { id: "f1", airline: "Vueling", code: "VY", price: "€122", badge: "Cheapest Geneva", short: "Vueling BCN–GVA 6–10 Jan (€122)",
    out: { date: "Wed 6 Jan", from: "BCN", dep: "06:40", to: "GVA", arr: "08:15", dur: "1h35" },
    back: { date: "Sun 10 Jan", from: "GVA", dep: "09:10", to: "BCN", arr: "10:40", dur: "1h30" } },
  { id: "f2", airline: "easyJet", code: "U2", price: "€173", note: "Evening return = extra half day on the mountain", short: "easyJet BCN–GVA 6–10 Jan (€173)",
    out: { date: "Wed 6 Jan", from: "BCN", dep: "10:30", to: "GVA", arr: "12:15", dur: "1h45" },
    back: { date: "Sun 10 Jan", from: "GVA", dep: "20:40", to: "BCN", arr: "22:05", dur: "1h25" } },
  { id: "f3", airline: "Vueling", code: "VY", price: "€78", badge: "Cheapest", short: "Vueling BCN–LYS 6–10 Jan (€78)",
    out: { date: "Wed 6 Jan", from: "BCN", dep: "07:15", to: "LYS", arr: "08:40", dur: "1h25" },
    back: { date: "Sun 10 Jan", from: "LYS", dep: "09:20", to: "BCN", arr: "10:40", dur: "1h20" } },
];

const TRANSFERS = [
  { id: "t1", from: "Geneva Airport", to: "Les Arcs", type: "Shared shuttle", dur: "~3h30 drive", price: "~€95", note: "Runs daily · skis ride free", operator: "Alpine Fleet", href: "https://alpinefleet.com/", badge: "Best value", short: "Geneva shared shuttle (~€95)" },
  { id: "t2", from: "Lyon Airport", to: "Les Arcs", type: "Private van · split 4", dur: "~2h35 drive", price: "~€160", note: "Door to door, just your group", operator: "Montivo", href: "https://montivotransfers.com/", badge: "Fastest", short: "Lyon private van (~€160)" },
  { id: "t3", from: "Geneva Airport", to: "Les Arcs", type: "Private transfer", dur: "~2h45 drive", price: "~€110", note: "€55 each way · door to door", operator: "Montivo", href: "https://montivotransfers.com/", short: "Geneva private transfer (~€110)" },
];

const STAYS = [
  { id: "s1", name: "Plan Devin 2", area: "Arc 1600", sleeps: "Sleeps 6 (8 max)", price: "€750", unit: "/ week", pp: "~€125 pp for 6",
    href: "https://www.lesarcs.com/en/all-accommodation/residence-plan-devin-2-appt-6-pers-ndeg181", short: "Plan Devin 2, Arc 1600 (€750/wk)",
    blurb: "65 m² refurbished apartment in the Plan Devin 2 residence, Arc 1600. Large entrance hall, living room with a sofa bed opening onto a fully equipped, south-facing kitchen, and a 6 m balcony terrace. Free parking at the foot of the building.",
    photos: [
      ["pd_a", "Living room of Plan Devin 2 with a grey corner sofa"], ["pd_b", "Living area of Plan Devin 2 opening onto the balcony"],
      ["pd_c", "Bedroom in Plan Devin 2 with a double bed"], ["pd_d", "Kitchen and dining area of Plan Devin 2"],
      ["pd_e", "Cabin area with bunk beds in Plan Devin 2"], ["pd_f", "Dining area and sofa in Plan Devin 2"], ["pd_g", "Bedroom with twin beds in Plan Devin 2"] ],
    facts: [
      ["Address", "Plan Devin 2, Arc 1600, 73700 Les Arcs, France"], ["Sleeps", "6 ideally, 8 maximum"],
      ["Bedrooms / beds", "2 double bedrooms, an enclosed cabin with a single bunk bed, and a sofa bed in the living room"], ["Size", "65 m²"],
      ["Bathrooms", "Bathroom with walk-in shower and washing machine, plus a separate toilet"],
      ["Amenities", "Lift, ski locker, balcony, Wi-Fi, dishwasher, oven, TV, raclette and fondue sets, board games. Non-smoking, no pets."],
      ["Parking", "Free parking at the foot of the building"], ["Price", "€750 per week"],
      ["Linen", "Bed linen and towels not provided; linen packs €25 (single bed) or €35 (double bed)"],
      ["Available weeks", "Listed as available: 2–9, 9–16, 16–23 and 23–30 January"] ] },
  { id: "s2", name: "Belles-Challes apartment", area: "Arc 1800", sleeps: "Sleeps 6–8", price: "€960", unit: "/ week + €95 cleaning", pp: "~€176 pp for 6",
    href: "https://www.papvacances.fr/annonce/location-appartement-les-arcs-1800-r207801437", short: "Belles-Challes, Arc 1800 (€960/wk)",
    blurb: "Renovated chalet-style apartment of 48 m² on the 5th floor at the end of the Belles-Challes building, facing south with mountain and village views. Shops and slopes at the foot of the building.",
    photos: [
      ["bc_a", "Wood-panelled living room of the Belles-Challes apartment"], ["bc_b", "Wood-panelled bedroom in the Belles-Challes apartment"],
      ["bc_c", "Sunny balcony of the Belles-Challes apartment"], ["bc_d", "Dining area in the Belles-Challes apartment"],
      ["bc_e", "Kitchen of the Belles-Challes apartment"], ["bc_f", "Living area with TV in the Belles-Challes apartment"], ["bc_g", "Snowy view over Les Arcs 1800 from the listing"] ],
    facts: [
      ["Area", "Les Arcs 1800, Belles-Challes building, 5th floor"], ["Sleeps", "6 to 8"],
      ["Bedrooms / beds", "2 bedrooms: bedroom 1 with a 140 cm double bed; bedroom 2 with stacked 140 cm double beds (4 sleeping places); living room with a pull-out sofa bed (2 × 80 or 1 × 160)"],
      ["Size", "48 m²"], ["Bathrooms", "Bathroom with a large shower, separate WC"],
      ["Amenities", "Lift, large sunny balcony, equipped kitchen with dishwasher, 2 TVs, free Wi-Fi. Non-smoking, no pets."],
      ["Location", "Shopping gallery at the foot of the building; ski school (ESF) 250 m, about 5 min walk"],
      ["Price", "€960 per week for 2–16 January 2027"], ["Cleaning fee", "€95 end-of-stay cleaning, mandatory"], ["Deposit", "€500"],
      ["Stay rules", "7 nights minimum"], ["Linen", "Sheets and towels available to rent"] ] },
  { id: "s3", name: "Source de Marie 455", area: "Arc 1950", sleeps: "Sleeps 8", price: "€2,890", unit: "/ week, 2–9 Jan", pp: "~€482 pp for 6",
    href: "https://www.allchalets.com/holiday-rentals/41935-apartment-in-les-arcs-france", short: "Source de Marie 455, Arc 1950 (€2,890/wk)",
    blurb: "Ski-in, ski-out apartment with wellness facilities in Arc 1950, on floor 4. Self-catered, 61 m².",
    photos: [
      ["sdm_a", "Living and dining room of Source de Marie 455"], ["sdm_b", "Double bedroom in Source de Marie 455"],
      ["sdm_c", "Bedroom with bunk beds in Source de Marie 455"], ["sdm_d", "Indoor jacuzzi in the Source de Marie residence"],
      ["sdm_e", "Bathroom of Source de Marie 455"], ["sdm_f", "Arc 1950 village in winter"] ],
    facts: [
      ["Area", "Arc 1950, Les Arcs, 4th floor"], ["Sleeps", "4 adults and 4 children (8)"],
      ["Bedrooms / beds", "2 bedrooms: double bedroom with 1 double bed and ensuite bathroom; family bedroom with 2 single beds and 1 bunk bed, with ensuite bathroom"],
      ["Size", "61 m²"], ["Bathrooms", "2 bathrooms"], ["Ski access", "Ski-in / ski-out; 0 m to slopes, ski lift and ski school"],
      ["Amenities", "Indoor pool, indoor and outdoor jacuzzi, sauna, hammam, fitness room, heated boot room, Wi-Fi, dishwasher, ski locker"],
      ["Price", "€2,890 per week for 2–9 January 2027 (was €3,400)"], ["Stay rules", "Saturday check-in, 7 nights minimum"] ] },
];

const STORE = "les-arcs-trip-v1";
const state = { flight: "", transfer: "", stay: "", own: { url: "", name: "", price: "" }, voted: false, showResults: false };
let results = null; // {votes, counts}
let resultsError = "";
let openStay = "";
let bigPhoto = -1;

function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) Object.assign(state, JSON.parse(raw));
    if (!state.own) state.own = { url: "", name: "", price: "" };
  } catch (e) { /* storage unavailable */ }
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } }

function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function img(n) { return "images/" + n + ".jpg"; }
function normalizeUrl(u) { u = (u || "").trim(); return /^https?:\/\//i.test(u) ? u : "https://" + u; }
function domainOf(u) { try { return new URL(normalizeUrl(u)).hostname.replace(/^www\./, ""); } catch (e) { return u; } }
function ownReady() { return state.own.url.trim().length > 3; }
function ownName() { return state.own.name.trim() || "My listing"; }

function selBtn(selected, section, id, label) {
  return '<button type="button" class="sel" role="radio" aria-checked="' + (selected ? "true" : "false") + '" aria-label="' + esc(label) + '" data-sel="' + section + '" data-id="' + id + '"><span class="dot">' + (selected ? "✓" : "") + "</span></button>";
}

function firstName(v) { const n = String(v.name || v.username || "Someone").trim(); return n.split(/\s+/)[0]; }
function resultsVisible() { return !!(state.voted || state.showResults); }
function votersFor(section, id) {
  if (!results || !results.votes) return [];
  return results.votes.filter((v) => v[section] === id).map((v) => firstName(v));
}
function voteLine(section, id) {
  if (!resultsVisible()) return "";
  if (!results) return '<div class="votes">' + (resultsError ? esc(resultsError) : "Loading votes…") + "</div>";
  const who = votersFor(section, id);
  return '<div class="votes"><b>' + who.length + (who.length === 1 ? " vote" : " votes") + "</b>" + (who.length ? " · " + esc(who.join(", ")) : "") + "</div>";
}

function legHtml(l, label) {
  return '<div class="leg"><div class="leg-date">' + label + " · " + esc(l.date) + '</div><div class="leg-row">' +
    '<div><div class="time">' + l.dep + '</div><div class="ap">' + l.from + "</div></div>" +
    '<div class="mid"><div>' + l.dur + '</div><div class="line"><span class="d1"></span><span class="bar"></span><span class="d2"></span></div><div>Nonstop</div></div>' +
    '<div class="right"><div class="time">' + l.arr + '</div><div class="ap">' + l.to + "</div></div></div></div>";
}

function flightHtml(f) {
  const s = state.flight === f.id;
  return '<div class="card' + (s ? " selected" : "") + '"><div class="head"><div class="head-left"><span class="code">' + f.code + '</span><span class="airline">' + esc(f.airline) + "</span>" +
    (f.badge ? '<span class="badge">' + esc(f.badge) + "</span>" : "") + '</div><div class="head-right"><div class="price-box"><div class="price">' + f.price + '</div><div class="price-sub">round trip<br>per person</div></div>' +
    selBtn(s, "flight", f.id, "Select " + f.short) + "</div></div>" + legHtml(f.out, "Outbound") + legHtml(f.back, "Return") +
    (f.note ? '<div class="note">' + esc(f.note) + "</div>" : "") + voteLine("flight", f.id) + "</div>";
}

function transferHtml(x) {
  const s = state.transfer === x.id;
  return '<div class="card' + (s ? " selected" : "") + '"><div class="head"><div class="head-left"><span class="airline">' + esc(x.type) + "</span>" +
    (x.badge ? '<span class="badge">' + esc(x.badge) + "</span>" : "") + '</div><div class="head-right"><div class="price-box"><div class="price">' + x.price + '</div><div class="price-sub">return<br>per person</div></div>' +
    selBtn(s, "transfer", x.id, "Select " + x.short) + "</div></div>" +
    '<div class="route"><div class="place">' + esc(x.from) + '</div><div class="mid"><div>' + esc(x.dur) + '</div><div class="line"><span class="d1"></span><span class="bar"></span><span>→</span></div></div><div class="place right">' + esc(x.to) + "</div></div>" +
    '<div class="note">' + esc(x.note) + "</div>" + (x.operator ? '<div class="op"><a href="' + x.href + '" target="_blank" rel="noopener">' + esc(x.operator) + " ↗</a></div>" : "") +
    voteLine("transfer", x.id) + "</div>";
}

function stayHtml(s) {
  const sel = state.stay === s.id;
  return '<div class="card openable' + (sel ? " selected" : "") + '" data-open="' + s.id + '" role="button" tabindex="0" aria-label="Details for ' + esc(s.name) + '">' +
    '<div class="photo"><div class="frame"><img src="' + img(s.photos[0][0]) + '" alt="' + esc(s.photos[0][1]) + '" loading="lazy"></div>' +
    '<div class="sel-wrap">' + selBtn(sel, "stay", s.id, "Select " + s.short) + "</div>" +
    '<div class="tag">' + s.photos.length + " photos · tap for details</div></div>" +
    '<div class="stay-body"><div class="stay-name"><div class="n">' + esc(s.name) + '</div><div class="a">' + esc(s.area) + " · " + esc(s.sleeps) + "</div></div>" +
    '<div class="stay-price"><div class="p">' + s.price + '</div><div class="u">' + esc(s.unit) + '</div><div class="pp">' + esc(s.pp) + "</div></div></div>" +
    voteLine("stay", s.id) + "</div>";
}

function detailHtml(s) {
  const sel = state.stay === s.id;
  let top;
  if (bigPhoto >= 0) {
    top = '<div class="big" data-unzoom="1"><img src="' + img(s.photos[bigPhoto][0]) + '" alt="' + esc(s.photos[bigPhoto][1]) + '"><div class="hint">Tap photo to go back · ' + (bigPhoto + 1) + "/" + s.photos.length + "</div></div>";
  } else {
    top = '<div class="gallery">' + s.photos.map((p, i) => '<img src="' + img(p[0]) + '" alt="' + esc(p[1]) + '" data-zoom="' + i + '">').join("") + "</div>";
  }
  return '<div class="detail"><div class="detail-top"><button type="button" class="back" data-close="1">‹ Back to options</button><button type="button" class="close" data-close="1" aria-label="Close">✕</button></div>' + top +
    '<div class="detail-body"><div class="detail-head"><div style="flex:1 1 150px;min-width:0"><div class="n">' + esc(s.name) + '</div><div class="stay-name a">' + esc(s.area) + " · " + esc(s.sleeps) + "</div></div>" +
    '<div class="stay-price"><div class="p" style="font-size:24px">' + s.price + '</div><div class="u">' + esc(s.unit) + "</div></div></div>" +
    '<p class="blurb">' + esc(s.blurb) + "</p>" +
    '<div class="all-label">All photos (' + s.photos.length + ') · tap one to enlarge</div><div class="all-photos">' + s.photos.map((p, i) => '<img src="' + img(p[0]) + '" alt="' + esc(p[1]) + '" loading="lazy" data-zoom="' + i + '">').join("") + "</div>" +
    '<div class="facts">' + s.facts.map((f) => '<div class="fact"><div class="l">' + esc(f[0]) + '</div><div class="v">' + esc(f[1]) + "</div></div>").join("") + "</div>" +
    '<div style="margin-top:12px"><a href="' + s.href + '" target="_blank" rel="noopener">View listing ↗</a></div>' +
    '<div class="btn-row"><button type="button" class="btn primary" data-select-detail="' + s.id + '">' + (sel ? "Selected ✓" : "Select this") + "</button></div>" +
    voteLine("stay", s.id) + "</div></div>";
}

function ownHtml() {
  let out = "";
  if (ownReady()) {
    const sel = state.stay === "own";
    out += '<div class="card own-card' + (sel ? " selected" : "") + '"><div class="head"><div class="head-left" style="display:block;padding-top:4px"><div class="k">Added by you</div>' +
      '<div class="n" style="font-size:17px;font-weight:600;overflow-wrap:anywhere">' + esc(ownName()) + '</div><div style="font-size:13px;color:var(--muted);overflow-wrap:anywhere">' + esc(domainOf(state.own.url)) + (state.own.price.trim() ? " · " + esc(state.own.price.trim()) : "") + "</div>" +
      '<div style="margin-top:6px;font-size:13px"><a href="' + esc(normalizeUrl(state.own.url)) + '" target="_blank" rel="noopener">Open link ↗</a></div></div>' +
      '<div class="head-right">' + selBtn(sel, "stay", "own", "Select my own listing") + "</div></div>" + voteLine("stay", "own") + "</div>";
  }
  out += '<div class="add-own"><div class="t">+ Add your own</div>' +
    '<div class="field"><label for="own-url">Listing link</label><input type="url" id="own-url" inputmode="url" placeholder="https://…" value="' + esc(state.own.url) + '"></div>' +
    '<div class="field"><label for="own-name">Name (optional)</label><input type="text" id="own-name" placeholder="e.g. Chalet from the group chat" value="' + esc(state.own.name) + '"></div>' +
    '<div class="field"><label for="own-price">Price (optional)</label><input type="text" id="own-price" placeholder="e.g. €1,200/week" value="' + esc(state.own.price) + '"></div>' +
    (ownReady() ? '<div class="btn-row"><button type="button" class="btn quiet" id="own-remove">Remove my listing</button></div>' : "") + "</div>";
  return out;
}

function stayShort() {
  if (state.stay === "own" && ownReady()) return ownName() + (state.own.price.trim() ? " (" + state.own.price.trim() + ")" : "") + " · " + state.own.url.trim();
  const s = STAYS.find((x) => x.id === state.stay);
  return s ? s.short : "";
}
function picks() {
  const f = FLIGHTS.find((x) => x.id === state.flight);
  const t = TRANSFERS.find((x) => x.id === state.transfer);
  const st = stayShort();
  return { f, t, st, count: (f ? 1 : 0) + (t ? 1 : 0) + (st ? 1 : 0) };
}
function pickLine() {
  const p = picks();
  return (p.f ? p.f.short : "—") + " · " + (p.t ? p.t.short : "—") + " · " + (p.st || "—");
}

function voteUrl() {
  return "https://t.me/" + TG_BOT + "?start=v_" + state.flight + "_" + state.transfer + "_" + state.stay;
}

const SHOW_LINK = ' <button type="button" class="linkbtn" id="show-results">Show results</button>';

function tally(section, list) {
  return list.map((x) => {
    const who = votersFor(section, x.id);
    return who.length ? esc(x.short || x.name) + ": <b>" + who.length + "</b> (" + esc(who.join(", ")) + ")" : "";
  }).filter(Boolean);
}

function resultsHtml() {
  if (!resultsVisible()) return '<div class="status">Vote in Telegram to see how everyone voted, or' + SHOW_LINK + '.</div>';
  if (!results) return '<div class="status">' + (resultsError ? esc(resultsError) : "Loading votes…") + "</div>";
  const votes = results.votes || [];
  let out = '<div class="results">';
  if (!votes.length) {
    out += '<div>No votes yet.</div>';
  } else {
    out += '<div><b>' + votes.length + (votes.length === 1 ? " vote" : " votes") + ' so far</b></div>';
    const groups = [["Flights", "flight", FLIGHTS], ["Transfers", "transfer", TRANSFERS], ["Stays", "stay", STAYS.concat([{ id: "own", short: "Own listing" }])]];
    groups.forEach((g) => {
      const rows = tally(g[1], g[2]);
      if (rows.length) out += '<div class="r"><span class="k">' + g[0] + '</span> ' + rows.join(" · ") + "</div>";
    });
    out += votes.map((v) => {
      const f = FLIGHTS.find((x) => x.id === v.flight), t = TRANSFERS.find((x) => x.id === v.transfer);
      const s = v.stay === "own" ? "Own listing" : (STAYS.find((x) => x.id === v.stay) || {}).short;
      return '<div class="r"><b>' + esc(firstName(v)) + "</b>: " + esc(f ? f.short : v.flight) + " · " + esc(t ? t.short : v.transfer) + " · " + esc(s || v.stay) + "</div>";
    }).join("");
  }
  out += '<div class="btn-row"><button type="button" class="btn quiet" id="refresh">Refresh votes</button></div>';
  out += '<div class="small">Updates within ~5 min of voting.</div></div>';
  return out;
}

function render() {
  const p = picks();
  document.getElementById("flights").innerHTML = FLIGHTS.map(flightHtml).join("");
  document.getElementById("transfers").innerHTML = TRANSFERS.map(transferHtml).join("");
  const detail = STAYS.find((x) => x.id === openStay);
  document.getElementById("stays").innerHTML = detail ? detailHtml(detail) : STAYS.map(stayHtml).join("") + ownHtml();
  document.getElementById("picks").innerHTML = "<div>Flight: " + esc(p.f ? p.f.short : "Pick a flight") + "</div><div>Transfer: " + esc(p.t ? p.t.short : "Pick a transfer") + "</div><div>Stay: " + esc(p.st || "Pick a stay") + "</div>";
  document.getElementById("line").textContent = pickLine();
  const ready = p.count === 3;
  const sub = document.getElementById("submit");
  updateVoteBtn(sub, ready);
  const ownNote = document.getElementById("own-note");
  ownNote.hidden = state.stay !== "own";
  document.getElementById("results").innerHTML = resultsHtml();
  const bar = document.getElementById("bar");
  bar.classList.toggle("hidden", !!detail);
  document.getElementById("bar-count").textContent = p.count + "/3 picked";
  updateVoteBtn(document.getElementById("bar-submit"), ready);
  save();
}

function updateVoteBtn(el, ready) {
  el.textContent = "Vote in Telegram";
  if (ready) {
    el.href = voteUrl();
    el.removeAttribute("aria-disabled");
    el.classList.remove("disabled");
    el.tabIndex = 0;
  } else {
    el.removeAttribute("href");
    el.setAttribute("aria-disabled", "true");
    el.classList.add("disabled");
    el.tabIndex = -1;
  }
}

function setPick(section, id) {
  state[section] = state[section] === id ? "" : id;
  render();
}

async function fetchResults() {
  if (!resultsVisible()) return;
  resultsError = "";
  const bust = "?t=" + Date.now();
  let data = null;
  for (const url of [VOTES_URL + bust, VOTES_FALLBACK_URL + bust]) {
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (!r.ok) continue;
      data = await r.json();
      break;
    } catch (e) { /* try next */ }
  }
  if (data) {
    // One vote per Telegram user: keep the latest if a user appears twice.
    const byUser = new Map();
    (Array.isArray(data.votes) ? data.votes : []).forEach((v, i) => {
      if (v && typeof v === "object") byUser.set(v.tg_id != null ? "id" + v.tg_id : "row" + i, v);
    });
    results = { votes: [...byUser.values()] };
  } else {
    resultsError = "Couldn't load votes. Try Refresh votes.";
  }
  render();
}

function markVoted() {
  state.voted = true;
  render();
  setStatus(state.stay === "own"
    ? "Opened Telegram. Send the message there to count your vote, and paste your listing link in the group too."
    : "Opened Telegram. Send the message there to count your vote.");
  fetchResults();
}
function setStatus(msg) { const el = document.getElementById("submit-status"); if (el) el.textContent = msg; }

document.addEventListener("click", (e) => {
  const t = e.target;
  const sel = t.closest("[data-sel]");
  if (sel) { e.stopPropagation(); setPick(sel.getAttribute("data-sel"), sel.getAttribute("data-id")); return; }
  const vb = t.closest("#submit") || t.closest("#bar-submit");
  if (vb) {
    if (picks().count < 3) { e.preventDefault(); return; }
    // Let the link open Telegram, then remember that this person voted.
    setTimeout(markVoted, 0);
    return;
  }
  if (t.closest("a")) return;
  const zoom = t.closest("[data-zoom]");
  if (zoom) { bigPhoto = Number(zoom.getAttribute("data-zoom")); render(); return; }
  if (t.closest("[data-unzoom]")) { bigPhoto = -1; render(); return; }
  if (t.closest("[data-close]")) { openStay = ""; bigPhoto = -1; render();  return; }
  const sd = t.closest("[data-select-detail]");
  if (sd) { state.stay = sd.getAttribute("data-select-detail"); render(); return; }
  if (t.closest("#own-remove")) { state.own = { url: "", name: "", price: "" }; if (state.stay === "own") state.stay = ""; render(); return; }
  if (t.closest("#refresh")) { results = null; render(); fetchResults(); return; }
  if (t.closest("#show-results")) { state.showResults = true; results = null; render(); fetchResults(); return; }
  if (t.closest("#copy")) { copyLine(); return; }
  const open = t.closest("[data-open]");
  if (open) { openStay = open.getAttribute("data-open"); bigPhoto = -1; render();  }
});

document.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-open]")) { e.preventDefault(); openStay = e.target.getAttribute("data-open"); render(); }
});

document.addEventListener("input", (e) => {
  const id = e.target.id;
  if (id === "own-url" || id === "own-name" || id === "own-price") {
    const was = ownReady();
    state.own[id === "own-url" ? "url" : id === "own-name" ? "name" : "price"] = e.target.value;
    save();
    if (id === "own-url" && was !== ownReady()) { const pos = e.target.selectionStart; render(); const el = document.getElementById("own-url"); el.focus(); try { el.setSelectionRange(pos, pos); } catch (x) {} }
    else if (id !== "own-url") { updateOwnCardText(); document.getElementById("line").textContent = pickLine(); }
    else { updateOwnCardText(); }
  }
});
function updateOwnCardText() {
  const card = document.querySelector(".own-card");
  if (!card) return;
  render();
}
function updateButtons() {
  const p = picks();
  const ready = p.count === 3;
  updateVoteBtn(document.getElementById("submit"), ready);
  updateVoteBtn(document.getElementById("bar-submit"), ready);
  document.getElementById("own-note").hidden = state.stay !== "own";
  document.getElementById("line").textContent = pickLine();
}

function copyLine() {
  const text = pickLine();
  const done = () => { const b = document.getElementById("copy"); b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy my picks"; }, 2000); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done); else done();
}

load();
render();
fetchResults();
