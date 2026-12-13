# EU Rule of Law & Compulsory Bar Insurance Evidence Archive (Czechia, 1996–2026)

**Dvojjazyčný forenzní repozitář primárních listin (Vrstva A) a právně-regulatorních analýz (Vrstva B)** dokumentující 27letý pojistný a makléřský monopol České advokátní komory (ČAK), systémový finanční střet zájmů v pojištění bezplatné právní pomoci (§ 18c zákona č. 85/1996 Sb.) a výkonu veřejné moci, jakož i strukturální překážky přístupu ke spravedlnosti a ochrany oznamovatelů v České republice.

---

## Struktura repozitáře / Repository Architecture

* `01_primary_sources/` — **Vrstva A (Ověřitelné primární listiny / Authentic Primary Records):**
  * `01_pojisteni_advokatu/` — Aktuálně platné rámcové smlouvy (č. `5381655999` Dodatky č. 34 a 35, BPP č. `2942318698` Dodatky č. 4 a 5, veřejná moc č. `2964627406`), VPP/ZPP a usnesení o limitech.
  * `02_archiv_cak_wiass_generali/` — Historické a z webu ČAK stažené smlouvy (Kooperativa 1999–2001, Dodatky č. 20–33, BPP 2013–2015, veřejná moc č. `2942318813`, dohoda s ČKP, formuláře WI-ASS ČR).
  * `03_legislativa_cak/` — Věstníky ČAK od roku 1996 (Organizační řád, Etický kodex, pravidla BPP a smírčího/ADR řízení).
  * `04_bulletin_advokacie/` — Archivní čísla a kárná praxe z Bulletinu advokacie (1997–2026).
  * `05_advokatni_denik/` — Veřejná vyjádření a články z portálu Advokátní deník.
  * `06_judikatura_eslp_us_soudy/` — Rozsudek ESLP *Krpelík proti ČR* (`23963/21`), nález `Pl. ÚS 44/21`, rozsudek MS v Praze `18 A 41/2026-69`.
* `02_legal_analysis/` — **Vrstva B (Regulatorní a unijněprávní analýzy / Legal Whitepapers EN & CS):**
  * Oddělené analytické shrnutí pro `DG COMP` (čl. 101/106 SFEU), `EIOPA / DG FISMA` (Solventnost II, IDD 2016/97, POG 2017/2358), `DG GROW` (2006/123/ES, 2018/958), `DG JUST` (Směrnice 2019/1937, 2013/48/EU, *C-494/01*) a `AMLA`.
* `scripts/prepare_and_hash.py` — Automatizační Python skript (čištění PDF metadat, kontrola 25MB limitu Cloudflare Pages, výpočet SHA-256 a generování katalogu `site/manifest.json`).
* `site/` — Hotový dvojjazyčný (EN/CS) webový portál připravený pro okamžité nasazení na **Cloudflare Pages**.
* `SHA256SUMS.txt` — Kryptografické kontrolní součty všech publikovaných listin.

---

## Právní výhrada a ochrana osobních údajů / Legal & GDPR Notice

1. **Striktní oddělení faktů a právního hodnocení:** Veškeré dokumenty ve složce `01_primary_sources/` jsou autentické veřejné listiny, smlouvy publikované či zpřístupněné veřejnoprávní komorou a rozhodnutí soudů. Analytické texty ve složce `02_legal_analysis/` představují odborné právní hodnocení a podněty k dozorovému přezkumu ve veřejném zájmu (čl. 10 EÚLP, čl. 11 Listiny EU, Směrnice (EU) 2019/1937).
2. **Presumpce neviny a minimalizace údajů (čl. 85 a 86 GDPR):** U žádné pravomocně neodsouzené osoby není tvrzeno spáchání trestného činu v oznamovacím způsobu. Soukromé identifikátory neúčastněných fyzických osob (rodná čísla, soukromé bydliště, osobní bankovní účty, citlivá zdravotní data) nesmějí být do veřejného repozitáře vkládány bez řádné anonymizace (začernění se skutečným odstraněním textové vrstvy).
