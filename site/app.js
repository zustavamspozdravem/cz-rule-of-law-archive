const I18N = {
  en: {
    title: "Regulatory Capture & Compulsory Bar Insurance Monopoly (Czechia)",
    subtitle: "Cryptographically verified primary records (1996–2026) on compulsory legal indemnity insurance, free legal aid governance, and EU law compliance (Arts. 101/106 TFEU, Solvency II, IDD, POG, Directive 2019/1937).",
    mTitle: "Evidentiary Methodology & Legal Notice:",
    mText: "All files in Layer A are verbatim public records, published insurance contracts, official gazettes, and judicial decisions verified via SHA-256 hashes. Layer B provides legal and regulatory analysis submitted for supervisory review before competent EU and national authorities. Presumption of innocence and GDPR Art. 85/86 public-interest redaction standards are strictly observed.",
    p1Title: "1. 27-Year Insurance & Broker Exclusivity",
    p1Desc: "Master Policies No. 2904309313 / 5381655999, BPP Policy No. 2942318698 (100% primary-limit deductible & 20% low-loss cashback), and Public Authority Policy No. 2964627406.",
    p2Title: "2. Access to Justice & Free Legal Aid (§ 18c)",
    p2Desc: "Structural conflict of interest in Bar-administered legal aid, disciplinary file access restrictions, Constitutional Court judgment Pl. US 44/21, and ECtHR Krpelik v. Czech Republic.",
    p3Title: "3. Self-Regulatory AML & Whistleblower Shielding",
    p3Desc: "Primary legislative records, Bar Gazette archives, and public statements documenting systemic barriers to effective whistleblower protection (Directive 2019/1937, CJEU C-494/01).",
    searchPlaceholder: "Search filename, contract number (e.g. 2942318698), or SHA-256...",
    allCategories: "All Document Collections",
    openBtn: "Open PDF / File",
    emptyMsg: "No documents indexed yet. Place PDFs into 01_primary_sources/ and run: python scripts/prepare_and_hash.py"
  },
  cs: {
    title: "Regulativní zajetí a pojistný monopol České advokátní komory (1996–2026)",
    subtitle: "Kryptograficky ověřený archiv primárních listin k povinnému pojištění advokátů, bezplatné právní pomoci (§ 18c ZA) a souladu s právem EU (čl. 101/106 SFEU, Solventnost II, IDD, POG, Směrnice 2019/1937).",
    mTitle: "Forenzní metodika a právní výhrada:",
    mText: "Vrstva A obsahuje výhradně autentické veřejné listiny, publikované pojistné smlouvy, věstníky a soudní rozhodnutí ověřená otiskem SHA-256. Vrstva B obsahuje právní a regulatorní kvalifikaci k přezkumu příslušnými orgány EU a ČR při plném respektování presumpce neviny a anonymizace dle čl. 85/86 GDPR.",
    p1Title: "1. 27letý monopol pojišťovny a makléře bez soutěže",
    p1Desc: "Rámcové smlouvy č. 2904309313 / 5381655999, pojistka BPP č. 2942318698 (100% spoluúčast primárního limitu a 20% vratka pro ČAK) a pojistka veřejné moci č. 2964627406.",
    p2Title: "2. Přístup k soudu a bezplatná právní pomoc (§ 18c ZA)",
    p2Desc: "Systémový střet zájmů ČAK při správě BPP a utajování kárných spisů, nález Pl. ÚS 44/21, rozsudek MS v Praze 18 A 41/2026 a rozsudek ESLP Krpelík proti ČR.",
    p3Title: "3. Samosprávný dohled AML a ochrana oznamovatelů",
    p3Desc: "Primární zápisy, věstníky a veřejná doznání dokládající systémové bariéry účinné ochrany oznamovatelů a vynucování práva EU (Směrnice 2019/1937, SDEU C-494/01).",
    searchPlaceholder: "Hledat název souboru, číslo smlouvy (např. 2942318698) nebo SHA-256...",
    allCategories: "Všechny dokumentové sbírky",
    openBtn: "Otevřít listinu",
    emptyMsg: "Zatím nejsou zaindexovány žádné listiny. Vlož PDF do složek 01_primary_sources/ a spusť: python scripts/prepare_and_hash.py"
  }
};

let currentLang = "en";
let manifestData = { total_documents: 0, generated_at_utc: "", documents: [] };

async function loadManifest() {
  try {
    const res = await fetch("manifest.json", { cache: "no-store" });
    if (res.ok) {
      manifestData = await res.json();
    }
  } catch (e) {
    console.warn("Manifest not yet generated:", e);
  }
  populateCategories();
  render();
}

function populateCategories() {
  const sel = document.getElementById("category-select");
  const prev = sel.value;
  sel.innerHTML = "";
  const allOpt = document.createElement("option");
  allOpt.value = "ALL";
  allOpt.textContent = I18N[currentLang].allCategories;
  sel.appendChild(allOpt);

  const seen = new Map();
  for (const d of manifestData.documents) {
    if (!seen.has(d.category_id)) {
      seen.set(d.category_id, currentLang === "cs" ? d.category_cs : d.category_en);
    }
  }
  for (const [id, label] of seen.entries()) {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = label;
    sel.appendChild(opt);
  }
  if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
}

function render() {
  const t = I18N[currentLang];
  document.getElementById("ui-title").textContent = t.title;
  document.getElementById("ui-subtitle").textContent = t.subtitle;
  document.getElementById("ui-methodology-title").textContent = t.mTitle;
  document.getElementById("ui-methodology-text").textContent = " " + t.mText;
  document.getElementById("p1-title").textContent = t.p1Title;
  document.getElementById("p1-desc").textContent = t.p1Desc;
  document.getElementById("p2-title").textContent = t.p2Title;
  document.getElementById("p2-desc").textContent = t.p2Desc;
  document.getElementById("p3-title").textContent = t.p3Title;
  document.getElementById("p3-desc").textContent = t.p3Desc;
  document.getElementById("search-input").placeholder = t.searchPlaceholder;

  const q = document.getElementById("search-input").value.trim().toLowerCase();
  const cat = document.getElementById("category-select").value;

  const filtered = manifestData.documents.filter(d => {
    const matchCat = cat === "ALL" || d.category_id === cat;
    const matchQ = !q || d.filename.toLowerCase().includes(q) || d.relative_path.toLowerCase().includes(q) || d.sha256.includes(q);
    return matchCat && matchQ;
  });

  document.getElementById("doc-counter").textContent =
    currentLang === "cs" ? `${filtered.length} ověřených listin (Vrstva A)` : `${filtered.length} verified primary records (Layer A)`;
  document.getElementById("generated-ts").textContent =
    manifestData.generated_at_utc ? `Manifest UTC: ${manifestData.generated_at_utc}` : "";

  const list = document.getElementById("doc-list");
  list.innerHTML = "";
  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "card";
    empty.textContent = t.emptyMsg;
    list.appendChild(empty);
    return;
  }

  for (const d of filtered) {
    const row = document.createElement("div");
    row.className = "doc-row";

    const info = document.createElement("div");
    const title = document.createElement("div");
    title.className = "doc-title";
    title.textContent = `[Layer ${d.layer}] ${d.filename}`;

    const meta = document.createElement("div");
    meta.className = "doc-meta";
    const catLabel = currentLang === "cs" ? d.category_cs : d.category_en;
    meta.textContent = `${catLabel} | ${d.size_mb} MB | SHA-256: ${d.sha256}`;

    info.appendChild(title);
    info.appendChild(meta);

    const btn = document.createElement("a");
    btn.className = "doc-btn";
    btn.href = d.url;
    btn.target = "_blank";
    btn.rel = "noopener";
    btn.textContent = t.openBtn;

    row.appendChild(info);
    row.appendChild(btn);
    list.appendChild(row);
  }
}

document.getElementById("btn-en").addEventListener("click", () => {
  currentLang = "en";
  document.getElementById("btn-en").classList.add("active");
  document.getElementById("btn-cs").classList.remove("active");
  populateCategories();
  render();
});

document.getElementById("btn-cs").addEventListener("click", () => {
  currentLang = "cs";
  document.getElementById("btn-cs").classList.add("active");
  document.getElementById("btn-en").classList.remove("active");
  populateCategories();
  render();
});

document.getElementById("search-input").addEventListener("input", render);
document.getElementById("category-select").addEventListener("change", render);

loadManifest();
