import { layout, specs, priorities, suggest, restoreWishlist } from "./model.js";
import qr from "./qr.js";
const $ = (s) => document.querySelector(s),
  root = $("#root"),
  money = (n) => "₹" + n.toLocaleString("en-IN"),
  img = (i) => "/" + (i || "hero") + ".webp";
const films = [
  [
    "Dune: Part Three",
    "Sci-Fi • Adventure",
    "Denis Villeneuve",
    "Timothée Chalamet, Zendaya",
    "A ruler haunted by visions confronts the cost of power on Arrakis.",
    "16 Dec 2026",
    "2h 30m • English • UA 16+",
  ],
  [
    "Avengers: Doomsday",
    "Action • Adventure",
    "Anthony & Joe Russo",
    "Robert Downey Jr., Chris Hemsworth",
    "Heroes from different worlds unite against Doctor Doom.",
    "17 Dec 2026",
    "2h 30m • English / Hindi • UA 13+",
  ],
  [
    "The Batman Part II",
    "Crime • Thriller",
    "Matt Reeves",
    "Robert Pattinson",
    "A return to the shadowed streets of Gotham.",
  ],
  [
    "Spider-Man: Brand New Day",
    "Action • Adventure",
    "Destin Daniel Cretton",
    "Tom Holland, Zendaya",
    "Peter Parker starts a new chapter in New York.",
    "Catalogue",
    "English • PG-13 (US)",
  ],
  [
    "Avengers: Secret Wars",
    "Action • Sci-Fi",
    "Anthony & Joe Russo",
    "Cast pending",
    "A new chapter in the Avengers saga.",
  ],
  [
    "Interstellar",
    "Sci-Fi • Drama",
    "Christopher Nolan",
    "Matthew McConaughey, Anne Hathaway",
    "Explorers cross a wormhole in search of humanity’s next home.",
    "Catalogue",
    "2h 49m • English • PG-13 (US)",
  ],
  [
    "F1 The Movie",
    "Sports • Drama",
    "Joseph Kosinski",
    "Brad Pitt, Damson Idris",
    "A veteran driver returns to Formula 1.",
    "Catalogue",
    "2h 35m • English • PG-13 (US)",
  ],
  [
    "Afterglow",
    "Concert • Electronic",
    "Mira Vale",
    "Live electronic vocals and strings",
    "An open-air sound transformed into an intimate arena set.",
  ],
  [
    "Off Script",
    "Stand-up • Comedy",
    "Kabir Rao",
    "Observational comedy",
    "An evening of unexpected stories from Ahmedabad.",
  ],
  [
    "Afterglow Sessions",
    "Music festival",
    "Mira Vale",
    "Live ensemble",
    "Three movements of electronic music and live percussion.",
  ],
  [
    "City Stories",
    "Cultural performance",
    "Kabir Rao",
    "Spoken word",
    "Local stories meet live music.",
  ],
];
const venues = [
    "PVR Palladium",
    "PVR Acropolis",
    "INOX Himalaya Mall",
    "Velora Arena",
  ],
  addresses = [
    "4th floor, Palladium Mall, SG Highway, Thaltej",
    "Thaltej Cross Road, near Gurdwara",
    "4th floor, Himalaya Mall, Drive In Road, Gurukul",
    "Fictional live venue",
  ],
  formats = [
    ["IMAX", "2D", "3D", "Infinity Vision"],
    ["4DX", "2D", "3D", "Infinity Vision"],
    ["2D", "3D", "Infinity Vision"],
    ["End stage", "Thrust stage"],
  ];
const paths = {
  search: "M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  user: "M20 21v-2a8 6 0 0 0-16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  right: "M5 12h14m-6-6 6 6-6 6",
  left: "M19 12H5m6-6-6 6 6 6",
  down: "M6 9l6 6 6-6",
  ticket: "M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4z M15 5v2m0 4v2m0 4v2",
  play: "M6 3l15 9-15 9z",
  heart: "M12 21 3 12C-3 4 7 0 12 6c5-6 15-2 9 6z",
};
const icon = (n) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="' +
  (n === "play" ? "currentColor" : "none") +
  '" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  paths[n] +
  '"/></svg>';
const button = (label, action, cls = "", title = "") =>
    `<button class="${cls}" data-go="${action}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ""}>${label}</button>`,
  join = (a) => a.join(""),
  options = (a, v) =>
    join(a.map((t) => `<option ${v == t ? "selected" : ""}>${t}</option>`)),
  esc = (t) =>
    String(t)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
let guest = (localStorage.guest ??= crypto.randomUUID()),
  account = localStorage.account === "true",
  saved = restoreWishlist(localStorage.saved, films.length),
  fav = +localStorage.venue || 0;
let index = 0,
  feature = 0,
  venue = fav,
  format = formats[venue][0],
  day = 0,
  time = "07:30 PM",
  m,
  engine,
  selected = [],
  holds = {},
  expires = 0,
  current,
  comparing = [],
  page = "",
  live = false,
  show,
  tab = "Home",
  playing = false,
  fx = false,
  mute = true,
  audio,
  osc,
  quantity = [0, 0, 0, 0],
  busy = false,
  map = false,
  auto = true,
  preference = localStorage.preference || "Centre",
  n = 2;
const foods = [
  ["Salted popcorn", 180],
  ["Lime soda", 90],
  ["Cheese nachos", 160],
  ["Popcorn + soda", 240],
];
const api = async (action, data = {}) => {
  let r = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, guest, account, show, ...data }),
  });
  if (!r.ok) throw Error("Inventory unavailable. Please retry.");
  let a = await r.json();
  if (a.error) throw Error(a.error);
  return a;
};
const art = (i) => img(i > 8 ? i - 2 : i);
let timer;
function toast(t) {
  clearTimeout(timer);
  $("#toast").textContent = t;
  $("#toast").hidden = false;
  timer = setTimeout(() => ($("#toast").hidden = true), 3500);
}
function reset(p) {
  engine?.dispose();
  engine = null;
  audio?.close();
  audio = null;
  playing = fx = false;
  mute = true;
  page = p;
  root.innerHTML =
    '<div id="content"></div><dialog></dialog><div role="status" hidden id="toast"></div>';
  scrollTo(0, 0);
}
function modal(html) {
  let d = $("dialog");
  d.innerHTML = button("×", "close", "round close", "Close") + html;
  d.showModal();
  d.scrollTop = 0;
}
function header() {
  return `<header>${button("<i></i>VELORA", "Home", "brand")}<nav>${join(["Home", "Movies", "Live Events", "Cinemas"].map((t) => button(t, t, tab === t ? "active" : "")))}</nav><aside>${button(icon("search"), "search", "", "Search")}${button(icon("pin") + "Ahmedabad" + icon("down"), "city", "city")}${button(icon("user"), "profile", "round", "Tickets and account")}</aside></header>`;
}
const title = (i) =>
  i
    ? "<h1>" + films[i][0] + "</h1>"
    : `<div class="dune" aria-label="Dune Part Three"><svg viewBox="0 0 490 80" fill="none" stroke="currentColor" stroke-width="6"><path d="M2 5H58a35 35 0 0 1 0 70H2M132 2v29a44 44 0 0 0 88 0V2M267 78V49a44 44 0 0 1 88 0v29M402 40h86"/><circle cx="445" cy="9" r="5" fill="currentColor" stroke="none"/></svg><b>PART THREE</b></div>`;
function hero() {
  let i = feature,
    f = films[i];
  return `<div class="back ${i ? "portrait" : ""}" style="background-image:url(${art(i)})"></div><div class="caption"><small><em></em> SPOTLIGHT &nbsp; / &nbsp; ${i >= 7 ? "LIVE EVENT" : "FEATURED FILM"}</small>${title(i)}<div class="meta">${f[1].replace("•", "<u></u>")}<u></u>${i >= 7 ? "Fictional event" : f[5] || "Upcoming"} ${i < 2 ? "<strong>IMAX</strong>" : ""}</div><div class="actions">${button(icon("ticket") + " Book tickets", "details:" + i, "primary")}${button(icon("play") + (i ? "View preview" : "Watch trailer"), "trailer:" + i, "glass")}</div></div><div class="pager">${button(icon("left"), "prev", "round", "Previous feature")}<b>0${[0, 1, 7].indexOf(i) + 1}</b><span><i style="width:${([0, 1, 7].indexOf(i) + 1) * 33.34}%"></i></span>03 ${button(icon("right"), "next", "round", "Next feature")}</div>`;
}
function cards(ids) {
  return (
    '<div class="rail">' +
    join(
      ids.map((i) =>
        button(
          `<div class="poster"><img alt="" src="${art(i)}"><span>${i > 6 ? "LIVE DEMO" : films[i][5] || "UPCOMING"}</span></div><b>${films[i][0]}</b><sub>${films[i][1]}</sub>`,
          "details:" + i,
          "card",
        ),
      ),
    ) +
    "</div>"
  );
}
function shelf(label, ids, link) {
  return `<section><div class="line"><h2>${label}</h2>${link ? button("View all " + icon("right"), link, "link") : ""}</div>${cards(ids)}</section>`;
}
function home(t = "Home") {
  reset("home");
  tab = t;
  $("#content").innerHTML =
    header() +
    (t === "Home"
      ? `<article>${hero()}</article>` +
        (saved.length ? shelf("Your wishlist", saved.slice().reverse()) : "") +
        shelf("Trending movies", [1, 2, 3, 4, 5, 6], "Movies") +
        shelf("Live in Ahmedabad", [7, 8, 9, 10], "Live Events")
      : t === "Cinemas"
        ? "<section><h1>Cinemas</h1>" +
          venues
            .slice(0, 3)
            .map((v, i) =>
              button(
                v + " · " + addresses[i] + " " + icon("right"),
                "venue:" + i,
                "row",
              ),
            )
            .join("") +
          "<p>All three list parking, wheelchair facilities and recliners. Check with the venue for your specific visit.</p></section>"
        : t === "Movies"
          ? shelf("Coming soon", [0, 1, 2, 4]) +
            shelf("Catalogue screenings · demo", [3, 5, 6])
          : shelf("Live events · fictional", [7, 8, 9, 10])) +
    `<section class="banner"><small>VELORA EXPERIENCES</small><h2>See it from your seat.</h2>${button("Compare formats " + icon("right"), "formats", "primary")}</section><footer>VELORA &nbsp; / &nbsp; Ahmedabad · Demo bookings only · Original unofficial artwork ${button("Sources & details", "sources", "link")}</footer>`;
}
function dates() {
  let base = Math.max(
    Date.now() + 86400000,
    index < 2 ? Date.parse("2026-12-" + (16 + index) + "T00:00:00+05:30") : 0,
  );
  return Array.from({ length: 5 }, (_, i) =>
    new Date(base + i * 86400000).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  );
}
function detail(i, keep = false) {
  if (!keep) {
    reset("detail");
    index = i;
    live = i > 6;
    venue = live ? 3 : fav;
    format = formats[venue][0];
    day = 0;
    time = "07:30 PM";
  }
  let f = films[i];
  $("#content").innerHTML =
    header() +
    `<div class="detail" style="--art:url(${art(i)})"><img src="${art(i)}" alt=""><div><small>${live ? "FICTIONAL EVENT" : f[5] || "UPCOMING"} &nbsp; <span id="count"></span></small><h1>${f[0]}</h1>${f[1]} · ${f[6] || "Further details pending"}<p>${f[4]}</p><p>${live ? "Artist" : "Director"} · ${f[2]}<br>${f[3]}</p><div class="actions">${button(icon("play") + (i ? "Preview" : "Trailer"), "trailer:" + i, "glass")}${button(icon("heart") + (saved.includes(i) ? "Saved" : "Save"), "save", "glass")}</div></div></div><section id="shows"><div class="line"><h2>Choose a show</h2>${button("Compare formats", "formats", "link")}</div><p>Ahmedabad · IST · Illustrative formats, dates, prices and availability. No real reservation.</p><div class="actions">${join((live ? [3] : [0, 1, 2]).map((v) => button(venues[v], "loc:" + v, v === venue ? "on" : "")))}</div><p>${addresses[venue]} ${live ? "" : button(fav === venue ? "★ Default cinema" : "☆ Set default", "default", "link")}</p><div class="actions">${join(dates().map((d, j) => button(d.slice(0, -5), "day:" + j, j === day ? "on" : "")))}</div><div class="actions">${join(formats[venue].map((t) => button(t, "fmt:" + t, t === format ? "on" : "")))}</div><p>${specs[format][7]}</p><div class="actions">${join(["11:00 AM", "03:15 PM", "07:30 PM", "10:00 PM"].map((t) => button(t, "time:" + t, t === time ? "on" : "")))}</div><br>${button("Explore venue " + icon("right"), "enter", "primary")}</section>` +
    shelf(
      "You might also like",
      (live ? [7, 8, 9, 10] : [0, 1, 2, 3, 4, 5, 6])
        .filter((j) => j !== i)
        .slice(0, 4),
    );
}
function blocked(s) {
  return s.sold || holds[s.id];
}
function total() {
  return (
    selected.reduce((a, id) => a + seat(id).price + 25, 0) +
    quantity.reduce((a, q, i) => a + q * foods[i][1], 0)
  );
}
const seat = (id) => m.seats.find((s) => s.id === id);
function status(s) {
  return selected.includes(s.id)
    ? "Selected"
    : blocked(s)
      ? holds[s.id] || "Reserved"
      : "Available";
}
function read(r) {
  holds = {};
  selected = [];
  for (let v of r.rows) {
    let id = v.id.split("|").pop();
    if (v.mine && !v.sold) {
      selected.push(id);
      expires = v.expires;
    } else holds[id] = v.sold ? "Reserved" : "Held";
  }
  update();
}
async function hold(ids) {
  if (busy) return;
  busy = true;
  try {
    read(await api("hold", { list: ids }));
  } finally {
    busy = false;
  }
}
async function pick(s) {
  if (blocked(s) || busy) return;
  let add = !selected.includes(s.id);
  await hold(add ? [...selected, s.id] : selected.filter((id) => id !== s.id));
  current = s;
  $("#hover").textContent = "";
  update();
  if (add && auto && engine && !map) engine.view(s);
}
function info(s) {
  return `<b>${s.id} · ${s.type} · ${money(s.price)}</b><p>≈ ${Math.hypot(s.x, s.z).toFixed(1)} m away · ${Math.abs(s.angle).toFixed()}° off centre · ${s.vertical.toFixed()}° elevation · ${s.span.toFixed()}° horizontal span · ${s.aisle ? "Aisle" : "Interior"}<br>${Math.abs(s.angle) > 26 ? "Side angle may restrict the far edge." : "No pillars modelled. Audience obstructions excluded."}</p>`;
}
function update() {
  if (page !== "room") return; $(".tray").textContent=selected.length?selected.join(", ")+" · "+money(total())+" →":"Seats & prices";
  engine?.colors(selected, blocked);
  $("#bill").innerHTML =
    `<p>${selected.join(", ") || "Select your places"} <b id="timer"></b></p>${button("Continue · " + money(total()), "food", "primary")}`;
  $("#info").innerHTML = current
    ? info(current) +
      button("View from " + current.id, "eye:" + current.id, "on") +
      button("Compare +", "compare")
    : "Select a place to inspect its view.";
  if (map) {
    const chart = $("#stage .chart");
    const focused = chart?.contains(document.activeElement);
    const previousSeat = chart?.querySelector('[tabindex="0"]')?.dataset.go;
    const available = m.seats.filter((s) => !blocked(s));
    const tabSeat = available.find((s) => "seat:" + s.id === previousSeat) ?? available[0];
    $("#stage").innerHTML =
      '<div class="chart"><small>' +
      (live ? "STAGE" : "SCREEN") +
      "</small>" +
      Array.from(
        { length: m.rows },
        (_, r) =>
          "<div>" +
          m.seats
            .slice(r * m.cols, (r + 1) * m.cols)
            .map(
              (s) =>
                `<button class="${status(s)}" tabindex="${s === tabSeat ? 0 : -1}" ${blocked(s) ? "disabled" : ""} aria-label="${s.id} ${s.type} ₹${s.price} ${status(s)}" aria-pressed="${selected.includes(s.id)}" data-go="seat:${s.id}" style="margin-left:${m.aisles.includes(s.i) ? 12 : 0}px">${s.id}</button>`,
            )
            .join("") +
          "</div>",
      ).join("") +
      "</div>";
    if (focused) ($("#stage [tabindex='0']") ?? $("[data-go=back]")).focus();
  }
}
async function enter() {
  reset("room");
  m = layout(format);
  show = [index, venue, dates()[day], time, format].join("/");
  selected = [];
  holds = {};
  quantity.fill(0);
  current = null;
  comparing = [];
  map = false;
  $("#content").innerHTML =
    `<div class="room"><div class="line">${button(icon("left") + " Shows", "back")}<b>${films[index][0]} · ${format} · Illustrative</b>${button("2D map", "map", "on")}</div><div class="workspace"><div class="viewer"><div id="stage"></div><div class="tools">${button("Overview", "wide")}${button("Overhead", "top")}${button(live?"VIP":"Front", "zone:0")}${button("Middle", "zone:1")}${button(live?"Boxes":"Rear", "zone:2")}${button("+", "in")}${button("−", "out")}</div><div class="bottom"><span id="hover"></span><div>${button("▶ Scene", "play")}${button("Sound off", "sound")}${live || format === "4DX" ? button("Effects off", "fx") : ""}${button("⛶", "full", "", "Full screen")}</div></div></div><button class="tray" data-go="tray">Seats</button><div class="controls"><button data-go="tray">Close ×</button><small>ILLUSTRATIVE MODEL</small><h2>${venues[venue]}</h2>${dates()[day]} · ${time} IST<p>${m.note}</p><div class="legend">● Free <b>● Selected</b> <span>● Reserved</span> <i>● Held</i></div><div id="info"></div><h3>Find seats together</h3><select aria-label="Seat count" id="number">${options([1, 2, 3, 4, 5, 6], n)}</select><select aria-label="Priority" id="pref">${options(Object.keys(priorities), preference)}</select>${button("Find", "find", "on")}<p id="reason"></p><details><summary>View controls & pricing</summary><p id="fps"></p><p>Drag to turn · Shift + drag to pan · Scroll or pinch to zoom · Tap to select. In the 2D map, use arrow keys to move between available seats and Enter or Space to select. Floor dots represent standing places.</p><label><input type="checkbox" id="auto" ${auto ? "checked" : ""}> Fly to each selection</label><br><label><input type="checkbox" id="reduce" ${matchMedia("(prefers-reduced-motion:reduce)").matches ? "checked" : ""}> Reduce motion</label><br><select aria-label="Graphics" id="quality">${options(["Performance", "Balanced", "High"], "Balanced")}</select><p>${join([...new Set(m.seats.map((s) => s.type + " " + money(s.price)))].map((t) => t + "<br>"))} + ₹25 per ticket · demo only</p></details><div id="bill"></div></div></div></div>`;
  update();
  $("#auto").onchange = (e) => (auto = e.target.checked);
  $("#reduce").onchange = (e) => engine?.motion(e.target.checked);
  $("#quality").onchange = (e) =>
    engine?.quality([0.8, 1.4, 2][e.target.selectedIndex]);
  let load = api("state")
    .then((r) => {
      if (page === "room") read(r);
    })
    .catch((e) => toast(e.message));
  try {
    let { room } = await import("./room.js");
    if (page !== "room") return; $(".tray").textContent=selected.length?selected.join(", ")+" · "+money(total())+" →":"Seats & prices";
    engine = room(
      $("#stage"),
      m,
      art(index),
      (s) => pick(s).catch((e) => toast(e.message)),
      (s) =>
        ($("#hover").textContent = s
          ? s.id + " · " + s.type + " · " + money(s.price) + " · " + status(s)
          : ""),
    );
    update();
  } catch (e) {
    console.warn(e);
    map = true;
    $("[data-go=map]").hidden = true;
    update();
    toast("WebGL unavailable. Using seating chart.");
  }
  await load;
}
function checkout(final = false) {
  if (!selected.length) return toast("Select at least one place");
  modal(
    `<small>DEMO CHECKOUT</small><h2>${final ? "Review order" : "Refreshments"}</h2><p>${films[index][0]} · ${venues[venue]} · ${format}<br>${dates()[day]} · ${time} IST</p>${join(selected.map((id) => '<div class="line">' + id + " · " + seat(id).type + "<b>" + money(seat(id).price) + "</b></div>"))}<p>Booking fee · ₹25 × ${selected.length}</p>${join(foods.map(([t, p], i) => (final && !quantity[i] ? "" : `<div class="line">${t} · ${money(p)}<div>${final ? "" : button("−", "minus:" + i)} ${quantity[i]} ${final ? "" : button("+", "plus:" + i)}</div></div>`)))}<h3>Total · ${money(total())}</h3><p>No payment or real admission. <b id="remaining"></b></p>${button(final ? "Confirm demo payment" : "Review order", final ? "buy" : "review", "primary")}${final ? button("Edit snacks", "food") : ""}`,
  );
}
let activeTicket;
function ticket(d, ref) {
  activeTicket = [d, ref];
  let code = qr(0, "M");
  code.addData("VELORA DEMO INVALID " + ref);
  code.make();
  modal(
    `<small>YOUR DEMO TICKET</small><div class="ticket" style="--foil:${["#ffc859", "#87deff", "#ff7967", "#d396ff"][d.index > 6 ? 3 : d.format === "IMAX" ? 1 : d.format === "4DX" ? 2 : 0]}"><img src="${art(d.index)}" alt=""><small>VELORA &nbsp; / &nbsp; ${esc(d.format)}</small><h2>${films[d.index][0]}</h2><p>${esc(d.venue)}<br>${esc(d.date)} · ${esc(d.time)} IST</p><h3>${esc(d.ids.join(" · "))}</h3><div class="line">${code.createSvgTag(3, 10)}<b>${esc(ref)}<br>${money(d.total)}</b></div><small>DEMO · INVALID FOR ADMISSION</small></div>${button("Download ticket", "download", "primary") + button("Print", "print")} ${button("Cancel booking", "cancel:" + ref)}`,
  );
  let a = $(".ticket");
  a.onpointermove = (e) => {
    let b = a.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width - 0.5,
      y = (e.clientY - b.top) / b.height - 0.5;
    a.style.transform =
      "perspective(700px) rotateY(" +
      x * 28 +
      "deg) rotateX(" +
      -y * 25 +
      "deg)";
    a.style.setProperty("--shine", 50 + x * 110 + "%");
  };
  a.onpointerleave = () => (a.style.transform = "");
}
let orders = [];
async function profile() {
  let data = await api("history");
  orders = data.orders;
  modal(
    `<small>VELORA / ${account && data.name ? esc(data.name) : "GUEST"}</small><h2>My tickets</h2>${data.name ? button(account ? "Use guest profile" : "Use signed-in account", "account") : ""}${orders.length ? join(orders.map(({ details, ticket }, i) => button(films[JSON.parse(details).index][0] + " · " + ticket, "ticket:" + i, "row"))) : "<p>No demo bookings yet.</p>"}<h3>Wishlist</h3>${saved.length ? cards(saved) : "<p>Save a film from its details page.</p>"}`,
  );
}
function sound() {
  if (!audio) {
    audio = new AudioContext();
    osc = audio.createGain();
    osc.connect(audio.destination);
    osc.gain.value = 0;
    for (let f of [73, 110, 147, 220.5]) {
      let o = audio.createOscillator();
      o.frequency.value = f;
      o.connect(osc);
      o.start();
    }
  }
  osc.gain.setTargetAtTime(
    !mute && playing ? 0.027 : 0,
    audio.currentTime,
    0.18,
  );
}
function countdown() {
  let sec = Math.ceil((expires - Date.now()) / 1000);
  for (let id of ["#timer", "#remaining"])
    if ($(id))
      $(id).textContent =
        selected.length && sec > 0
          ? " · " +
            Math.floor(sec / 60) +
            ":" +
            String(sec % 60).padStart(2, "0")
          : "";
  if (page === "room" && selected.length && sec <= 0 && !busy) {
    selected = [];
    $("dialog").close();
    update();
    toast("Hold expired");
  }
  if ($("#count") && (index < 2 || live)) {
    let s = Math.floor(
      (Date.parse(
        (live ? dates()[day] : films[index][5]) +
          " " +
          (live ? time : "12:00 AM") +
          " GMT+0530",
      ) -
        Date.now()) /
        1000,
    );
    $("#count").textContent =
      s > 0
        ? Math.floor(s / 86400) +
          "d " +
          Math.floor((s / 3600) % 24) +
          "h " +
          Math.floor((s / 60) % 60) +
          "m " +
          (s % 60) +
          "s"
        : "";
  }
}
setInterval(countdown, 1000);
setInterval(async () => {
  if (page === "room" && !busy && !document.hidden) {
    let key = show;
    try {
      let r = await api("state");
      if (key === show && page === "room" && !busy) read(r);
    } catch {}
  }
}, 15000);
async function go(el) {
  let [a, v] = el.dataset.go.split(":"),
    i = +v,
    d = $("dialog");
  if (["Home", "Movies", "Live Events", "Cinemas"].includes(a)) return home(a);
  switch (a) {
    case "prev":
    case "next":
      feature = [0, 1, 7][
        ([0, 1, 7].indexOf(feature) + (a === "next" ? 1 : 2)) % 3
      ];
      $("article").innerHTML = hero();
      break;
    case "details":
      detail(i);
      break;
    case "close":
      d.close();
      break;
    case "city":
      modal(
        "<h2>Choose location</h2>" +
          button(icon("pin") + " Ahmedabad, Gujarat ✓", "close", "row") +
          "<p>Our first demo city. All times are IST.</p>" +
          button("Explore cinemas", "Cinemas", "primary"),
      );
      break;
    case "venue":
      detail(0);
      venue = i;
      format = formats[i][0];
      detail(0, true);
      $("#shows").scrollIntoView();
      break;
    case "search":
      modal(
        '<h2>Search Velora</h2><input id="query" placeholder="Movies, artists or genre" aria-label="Search catalogue"><div id="results"></div>',
      );
      $("#query").oninput = (e) => {
        $("#results").innerHTML =
          films
            .map((f, j) =>
              f.join(" ").toLowerCase().includes(e.target.value.toLowerCase())
                ? button(f[0], "details:" + j, "row")
                : "",
            )
            .join("") || "<p>No matches</p>";
      };
      $("#query").focus();
      $("#query").dispatchEvent(new Event("input"));
      break;
    case "profile":
      return profile();
    case "account":
      account = !account;
      localStorage.account = account;
      return profile();
    case "sources":
      modal(
        "<h2>About this demo</h2><p>Artwork is original, AI-generated concept art. Venue layouts, screen dimensions, effects, events, prices and booking inventory are illustrative. No affiliation with cinemas or studios.</p>" +
          [
            "PVR Acropolis",
            "PVR Palladium",
            "INOX Himalaya Mall",
            "Dune: Part Three",
            "Avengers: Doomsday",
          ]
            .map(
              (t, j) =>
                '<p><a href="https://www.pvrinox.com/' +
                (j < 3 ? "cinemasessions" : "moviesessions") +
                "/ahmedabad/" +
                [
                  "pvr-acropolis-ahemdabad/454",
                  "pvr-palladium-mall-ahmedabad/504",
                  "inox-himalaya-mall-ahmedabad/236",
                  "dune-part-three/35313",
                  "avengers-doomsday/35312",
                ][j] +
                '" target="_blank">' +
                t +
                " ↗</a></p>",
            )
            .join(""),
      );
      break;
    case "formats":
      modal(
        "<h2>Compare experiences</h2><p>Model dimensions only. Infinity Vision is a concept. Actual installations may differ.</p>" +
          Object.entries(specs)
            .map(
              ([t, s]) =>
                "<h3>" +
                t +
                " · " +
                s[2] +
                " × " +
                s[3] +
                " m</h3><p>" +
                s[7] +
                " · " +
                s[0] +
                " rows</p>",
            )
            .join(""),
      );
      break;
    case "trailer":
      modal(
        i
          ? "<h2>" +
              films[i][0] +
              '</h2><img class="preview" src="' +
              art(i) +
              '"><p>Unofficial concept poster. Try the original scene from a seat.</p>' +
              button("Choose show", "details:" + i, "primary")
          : '<iframe title="Official Dune trailer" allowfullscreen allow="autoplay;fullscreen" src="https://www.youtube.com/embed/uJqaGLmZpGo?autoplay=1"></iframe><a href="https://youtu.be/uJqaGLmZpGo" target="_blank">Open on YouTube ↗</a>',
      );
      d.onclose = () => d.replaceChildren();
      break;
    case "save":
      saved = saved.includes(index)
        ? saved.filter((j) => j !== index)
        : [...saved, index];
      localStorage.saved = JSON.stringify(saved);
      return detail(index, true);
    case "default":
      fav = venue;
      localStorage.venue = venue;
      return detail(index, true);
    case "loc":
      venue = i;
      format = formats[i][0];
      return detail(index, true);
    case "day":
      day = i;
      return detail(index, true);
    case "time":
      time = el.dataset.go.slice(5);
      return detail(index, true);
    case "fmt":
      format = v;
      return detail(index, true);
    case "enter":
      return enter();
    case "back":
      if (selected.length) await hold([]);
      return detail(index);
    case "map":
      if (map && !engine) return toast("3D requires WebGL 2");
      map = !map;
      el.textContent = map ? "3D view" : "2D map";
      if (!map) {
        $("#stage").replaceChildren(engine.canvas);
        engine.view("wide");
      }
      update();
      break;
    case "tray": $(".controls").classList.toggle("open");break;
    case "seat":
      return pick(seat(v));
    case "wide":
    case "top":
    case "zone":
    case "eye":
    case "in":
    case "out":
      if (!engine) return toast("WebGL required for previews");
      d.close();$(".controls").classList.remove("open");
      if (map) await go($('[data-go="map"]'));
      if (a === "zone")
        engine.focus(
          m.seats[
            Math.round((m.rows - 1) * [0.15, 0.5, 0.85][i]) * m.cols +
              m.cols / 2
          ],
        );
      else if (a === "in" || a === "out") engine.zoom(a === "in" ? 0.8 : 1.25);
      else engine.view(a === "eye" ? seat(v) : a);
      break;
    case "find":
      preference = localStorage.preference = $("#pref").value;
      n = +$("#number").value;
      let g = suggest(m.seats, n, preference, blocked);
      if (!g) return toast("No group available. Change priority or size.");
      await hold(g.map((s) => s.id));
      current = g[0];
      update();
      $("#reason").textContent =
        preference +
        " · " +
        {
          Centre: "Minimises off-axis angle",
          Immersion: "Largest screen span",
          Distance: "Near 45° span with low elevation",
          Price: "Lowest total",
          Aisle: "Most aisle positions",
          Accessible: "Includes accessible space",
          Premium: "Premium categories only",
        }[preference] +
        " · same row, no aisle crossing.";
      engine?.focus(current);
      break;
    case "compare":
      if (!comparing.includes(current)) comparing.push(current);
      modal(
        "<h2>Compare views</h2><p>Select another seat and press Compare + to add it.</p>" +
          comparing
            .map(
              (s) => info(s) + button("Preview " + s.id, "eye:" + s.id, "on"),
            )
            .join(""),
      );
      break;
    case "play":
      if (map || !engine) return toast("Switch to 3D for playback");
      playing = !playing;
      el.textContent = playing ? "Pause" : "▶ Scene";
      engine.play(playing);
      if (audio) sound();
      break;
    case "sound":
      mute = !mute;
      sound();
      el.textContent = mute ? "Sound off" : "Sound on";
      break;
    case "fx":
      fx = !fx;
      if (fx)
        toast(
          live
            ? "Moving stage lights · visual simulation"
            : "Motion pods, wind drift and rain · visual simulation",
        );
      engine?.effects(fx);
      el.textContent = fx ? "Effects on" : "Effects off";
      break;
    case "full":
      return document.fullscreenElement
        ? document.exitFullscreen()
        : $(".room").requestFullscreen();
    case "food":
      return checkout();
    case "plus":
    case "minus":
      quantity[i] = Math.max(
        0,
        Math.min(10, quantity[i] + (a === "plus" ? 1 : -1)),
      );
      return checkout();
    case "review":
      return checkout(true);
    case "buy":
      if (busy) return;
      busy = true;
      try {
        let details = {
          index,
          venue: venues[venue],
          format,
          date: dates()[day],
          time,
          ids: selected,
          total: total(),
          quantity,
        };
        let r = await api("buy", { details, list: selected });
        home();
        ticket(details, r.ticket);
      } finally {
        busy = false;
      }
      break;
    case "ticket":
      return ticket(JSON.parse(orders[i].details), orders[i].ticket);
    case "cancel":
      await api("cancel", { ref: v });
      return profile();
    case "download": {
      const [order, id] = activeTicket;
      const c = document.createElement("canvas");
      c.width = 840;
      c.height = 1230;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#13131a";
      ctx.fillRect(0, 0, 840, 1230);
      const image = $(".ticket img"),
        scale = Math.max(840 / image.width, 410 / image.height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 840, 410);
      ctx.clip();
      let k = Math.max(840 / image.naturalWidth, 410 / image.naturalHeight);
      ctx.drawImage(
        image,
        (840 - image.naturalWidth * k) * 0.67,
        (410 - image.naturalHeight * k) * 0.25,
        image.naturalWidth * k,
        image.naturalHeight * k,
      );
      ctx.restore();
      function line(text, y, size = 36, color = "white") {
        ctx.font = "bold " + size + "px Manrope";
        ctx.fillStyle = color;
        ctx.fillText(text, 48, y, 745);
      }
      line("V E L O R A   /   " + order.format, 495, 32, "#ffca49");
      line(films[order.index][0], 585, 52);
      line(order.venue, 665);
      line(order.date + " · " + order.time + " IST", 730);
      line(order.ids.join("   "), 810, 44);
      line(id + "   " + money(order.total), 935);
      line("DEMO · INVALID FOR ADMISSION", 1170, 30, "#ffca49");
      const q = qr(0, "M");
      q.addData("VELORA DEMO INVALID " + id);
      q.make();
      ctx.fillStyle = "white";
      ctx.fillRect(545, 860, 243, 243);
      ctx.fillStyle = "black";
      for (let i = 0; i < q.getModuleCount(); i++)
        for (let j = 0; j < q.getModuleCount(); j++)
          if (q.isDark(i, j)) ctx.fillRect(566 + j * 8, 881 + i * 8, 8, 8);
      let a = document.createElement("a");
      a.download = "Velora-" + id + ".png";
      a.href = c.toDataURL();
      a.click();
      break;
    }
    case "print":
      window.print();
  }
}
root.addEventListener("focusin", (event) => {
  const target = event.target.closest(".chart button");
  if (!target) return;
  const previous = target.closest(".chart").querySelector('[tabindex="0"]');
  if (previous) previous.tabIndex = -1;
  target.tabIndex = 0;
});
const seatDirections = new Map([
  ["ArrowLeft", [0, -1]], ["ArrowRight", [0, 1]],
  ["ArrowUp", [-1, 0]], ["ArrowDown", [1, 0]],
]);
root.addEventListener("keydown", (event) => {
  const direction = seatDirections.get(event.key);
  const target = event.target.closest(".chart button");
  if (!direction || !target || event.altKey || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  let { r, i } = seat(target.dataset.go.slice(5));
  const [dr, di] = direction;
  for (r += dr, i += di; r >= 0 && r < m.rows && i >= 0 && i < m.cols; r += dr, i += di) {
    const next = m.seats[r * m.cols + i];
    if (!blocked(next)) {
      target.closest(".chart").querySelector('[data-go="seat:' + next.id + '"]').focus();
      return;
    }
  }
});
root.onclick = (e) => {
  let el = e.target.closest("[data-go]");
  if (el) go(el).catch((e) => toast(e.message));
};
home();
