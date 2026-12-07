// 99 Noms d'Allah : widget Scriptable (MK Apps)
// Un nom par jour sur l'écran d'accueil ou l'écran verrouillé.
// Fonctionne hors ligne une fois chargé une première fois.

const URL_DATA = "https://picascience.github.io/apps/99-noms/names.json";
const URL_APP = "https://picascience.github.io/apps/99-noms/";
const START = Date.UTC(2026, 11, 7); // même calendrier que l'appli
const GOLD = new Color("#f3d48a");
const fm = FileManager.local();
const cache = fm.joinPath(fm.documentsDirectory(), "99-noms.json");

async function load() {
  try {
    const r = new Request(URL_DATA);
    r.timeoutInterval = 8;
    const d = await r.loadJSON();
    if (Array.isArray(d) && d.length === 99) {
      fm.writeString(cache, JSON.stringify(d));
      return d;
    }
  } catch (e) {}
  if (fm.fileExists(cache)) return JSON.parse(fm.readString(cache));
  return null;
}

function todayIndex() {
  const n = new Date();
  const d = Math.floor((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - START) / 86400000);
  return ((d % 99) + 99) % 99;
}

function nextMidnight() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 1);
}

const names = await load();
const fam = config.widgetFamily || "medium";
const w = new ListWidget();
w.refreshAfterDate = nextMidnight();

if (!names) {
  w.addText("Connecte-toi à internet une première fois.").font = Font.systemFont(12);
} else {
  const i = todayIndex();
  const it = names[i];
  w.url = URL_APP + "#n=" + (i + 1);

  if (fam === "accessoryInline") {
    w.addText(it.tr + " · " + it.fr);
  } else if (fam === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    const t = w.addText(it.ar);
    t.font = Font.boldSystemFont(14);
    t.centerAlignText();
    t.minimumScaleFactor = 0.4;
    t.lineLimit = 2;
  } else if (fam === "accessoryRectangular") {
    const a = w.addText(it.ar);
    a.font = Font.boldSystemFont(17);
    a.lineLimit = 1;
    a.minimumScaleFactor = 0.5;
    const b = w.addText(it.tr);
    b.font = Font.semiboldSystemFont(12);
    b.lineLimit = 1;
    const c = w.addText(it.fr);
    c.font = Font.systemFont(11);
    c.lineLimit = 1;
    c.minimumScaleFactor = 0.7;
  } else {
    const g = new LinearGradient();
    g.colors = [new Color("#120c03"), new Color("#3a2608"), new Color("#7a5214")];
    g.locations = [0, 0.6, 1];
    g.startPoint = new Point(0, 0);
    g.endPoint = new Point(1, 1);
    w.backgroundGradient = g;
    w.setPadding(14, 16, 14, 16);

    const top = w.addText((i + 1) + " / 99");
    top.font = Font.semiboldSystemFont(10);
    top.textColor = new Color("#f3d48a", 0.7);
    w.addSpacer();

    const ar = w.addText(it.ar);
    ar.font = Font.boldSystemFont(fam === "small" ? 26 : fam === "large" ? 44 : 32);
    ar.textColor = Color.white();
    ar.lineLimit = 1;
    ar.minimumScaleFactor = 0.4;
    if (fam === "small") ar.centerAlignText(); else ar.rightAlignText();
    w.addSpacer(4);

    const tr = w.addText(it.tr);
    tr.font = Font.boldSystemFont(fam === "small" ? 13 : 15);
    tr.textColor = GOLD;
    tr.lineLimit = 1;
    tr.minimumScaleFactor = 0.6;

    const fr = w.addText(it.fr);
    fr.font = Font.systemFont(fam === "small" ? 11 : 13);
    fr.textColor = new Color("#ffffff", 0.85);
    fr.lineLimit = 2;
    fr.minimumScaleFactor = 0.7;

    if (fam === "large") {
      w.addSpacer(10);
      const ex = w.addText(it.ex);
      ex.font = Font.systemFont(13);
      ex.textColor = new Color("#ffffff", 0.7);
    }
    if (fam === "small") { tr.centerAlignText(); fr.centerAlignText(); }
    w.addSpacer();
  }
}

if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  await w.presentMedium();
}
Script.complete();
