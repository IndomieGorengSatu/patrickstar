// ===== Edit these =====
const CONFIG = {
  invite: "https://discord.com/oauth2/authorize?client_id=563660056344657920&scope=bot+applications.commands&permissions=564049751436343",
  repo: "https://github.com/indomiegorengsatu/patrickstar",
};

// status.json is written by the bot every 5 minutes.
const STATUS_URL = "https://raw.githubusercontent.com/IndomieGorengSatu/patrickstar/master/status.json";
const STALE_MINUTES = 16; // older than this means the bot or PC is off

const CATEGORIES = ["All", "Leveling", "Voice & Temp VC", "Economy", "Community", "Moderation"];

// [category, name, description, example]
const COMMANDS = [
  ["Leveling", "rank", "Show your rank card.", "/rank member:@Alex"],
  ["Leveling", "leaderboard", "Top 10 members by XP.", "/leaderboard"],
  ["Leveling", "daily", "Claim daily XP and keep your streak.", "/daily"],
  ["Leveling", "achievements", "See your unlocked badges.", "/achievements"],
  ["Leveling", "levelrole add", "Give a role at a certain level (admin).", "/levelrole add level:5 role:@Regular"],
  ["Voice & Temp VC", "stats", "Your global voice card.", "/stats"],
  ["Voice & Temp VC", "voicestats view", "Voice chart and favorite channels.", "/voicestats view period:30d"],
  ["Voice & Temp VC", "voicestats leaderboard", "Top members by voice time.", "/voicestats leaderboard"],
  ["Voice & Temp VC", "setup", "Create temporary voice channels (admin).", "/setup"],
  ["Voice & Temp VC", "voicepanel", "Post the voice room controls (admin).", "/voicepanel"],
  ["Economy", "balance", "Check your coins.", "/balance"],
  ["Economy", "shop", "See themes and roles for sale.", "/shop"],
  ["Economy", "buy", "Buy a theme or role.", "/buy item:ocean"],
  ["Community", "giveaway", "Start a giveaway (admin).", "/giveaway minutes:60 winners:1 prize:Nitro"],
  ["Community", "poll", "Create a poll.", "/poll question:Game night? options:Yes | No"],
  ["Community", "remind", "Get a reminder later.", "/remind when:2h text:Study"],
  ["Community", "birthday", "Save your birthday.", "/birthday day:25 month:12"],
  ["Community", "welcomeset", "Set the welcome card and message (admin).", "/welcomeset channel:#welcome"],
  ["Moderation", "warn", "Warn a member.", "/warn member:@Alex reason:Spam"],
  ["Moderation", "timeout", "Mute a member for some minutes.", "/timeout member:@Alex minutes:10"],
  ["Moderation", "kick", "Remove a member.", "/kick member:@Alex"],
  ["Moderation", "ban", "Ban a member.", "/ban member:@Alex"],
  ["Moderation", "automod", "Filter invites, spam or mentions.", "/automod rule:spam"],
];
// ===== Page logic =====

const el = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};

document.querySelectorAll("[data-invite]").forEach((a) => (a.href = CONFIG.invite));
document.querySelectorAll("[data-repo]").forEach((a) => (a.href = CONFIG.repo + a.dataset.repo));
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

function showStatus(data) {
  const age = data ? (Date.now() - Date.parse(data.last_updated)) / 60000 : Infinity;
  const online = Boolean(data?.online) && age < STALE_MINUTES;
  const number = (value) => (Number.isFinite(value) ? value.toLocaleString("en-US") : "-");
  const stats = [
    ["Bot Status", online ? "Online" : "Offline", online ? "online" : "offline"],
    ["Last update", data ? new Date(data.last_updated).toLocaleString() : "-"],
    ["Servers", number(data?.servers)],
    ["Members", number(data?.members)],
  ];
  document.getElementById("status")?.replaceChildren(...stats.map(([label, value, className]) => {
    const item = el("div");
    item.append(el("dt", label + ":"), el("dd", value, className));
    return item;
  }));
}

async function loadStatus() {
  try {
    const response = await fetch(`${STATUS_URL}?t=${Date.now()}`, { cache: "no-store" });
    showStatus(response.ok ? await response.json() : null);
  } catch {
    showStatus(null);
  }
}
loadStatus();
setInterval(loadStatus, 60000);

const filters = document.getElementById("filters");
const list = document.getElementById("list");
const search = document.getElementById("search");
let current = "All";

function show(category = current) {
  current = category;
  const query = search.value.trim().toLowerCase().replace(/^\//, "");
  const rows = COMMANDS.filter(([group, name, text]) =>
    (category === "All" || group === category) && `${name} ${text}`.toLowerCase().includes(query)
  ).map(([, name, text, example]) => {
    const row = el("li");
    const pill = el("button", "", "copy");
    pill.type = "button";
    pill.title = "Copy to clipboard";
    pill.append(el("code", example), el("span", "\u29C9", "icon"));
    pill.addEventListener("click", () => copy(example));
    row.append(el("strong", name), el("span", text), pill);
    return row;
  });
  list.replaceChildren(...(rows.length ? rows : [el("li", "No commands match your search.")]));
  for (const button of filters.children) button.setAttribute("aria-pressed", button.textContent === category);
}

let toastTimer;
async function copy(text) {
  const toast = document.getElementById("toast");
  try {
    await navigator.clipboard.writeText(text);
    toast.textContent = "Copied! \u2713";
  } catch {
    toast.textContent = "Copy failed, select the text instead";
  }
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 1600);
}

if (filters) {
  for (const category of CATEGORIES) {
    const button = el("button", category);
    button.type = "button";
    button.addEventListener("click", () => show(category));
    filters.append(button);
  }
  search.addEventListener("input", () => show());
  show();
}

// Lightbox: <dialog> closes on Escape by itself
const lightbox = document.getElementById("lightbox");
if (lightbox) {
  for (const button of document.querySelectorAll(".zoom")) {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      lightbox.querySelector("img").src = image.src;
      lightbox.querySelector("img").alt = image.alt;
      lightbox.querySelector("figcaption").textContent = button.dataset.caption;
      lightbox.showModal();
    });
  }
  lightbox.addEventListener("click", (event) => {
    // anything that is not the picture or its caption counts as outside
    if (!event.target.closest("img, figcaption")) lightbox.close();
  });
}

// Docs search
const docsSearch = document.getElementById("docs-search");
if (docsSearch) {
  const entries = document.querySelectorAll("[data-entry]");
  docsSearch.addEventListener("input", () => {
    const query = docsSearch.value.trim().toLowerCase();
    for (const entry of entries) entry.hidden = !entry.textContent.toLowerCase().includes(query);
    document.getElementById("no-results").hidden = [...entries].some((entry) => !entry.hidden);
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      docsSearch.focus();
    }
  });
}
