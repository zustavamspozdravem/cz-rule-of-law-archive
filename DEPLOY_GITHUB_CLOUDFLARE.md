# NÁVOD K NASAZENÍ A BEZPEČNOSTI (OPSEC): GITHUB + CLOUDFLARE PAGES + R2

Tento návod je napsaný přesně tak, abys **nepropálila svou soukromou identitu ani e-mail** v historii Gitu (zachování anonymity „S. K.“) a měla repozitář online během 15 minut.

---

## KROK 1: Anonymní OPSEC před prvním příkazem Git (KRITICKÉ!)

Git trvale zapisuje jméno a e-mail do každého commitu. Nikdy nepoužívej svůj osobní Gmail!
1. Založ si pro projekt samostatný čistý e-mail (např. na ProtonMailu) a na něj zaregistruj **nový účet nebo organizaci na GitHubu** (např. `eu-rule-of-law-archive`).
2. Na GitHubu jdi do **Settings -> Emails** a zaškrtni:
   * `[x] Keep my email addresses private`
   * `[x] Block command line pushes that expose my email`
   * Zkopíruj si tam přidělenou adresu ve tvaru `12345678+username@users.noreply.github.com`.
3. Na svém počítači ve složce projektu nastav lokální identitu Gitu na tuto `noreply` adresu:
   ```bash
   git init
   git config user.name "EU Rule of Law Archive"
   git config user.email "TVOJE_CISLO+username@users.noreply.github.com"
   ```

---

## KROK 2: Vložení tvých PDF a automatické vyčištění metadat + SHA-256

1. Nakopíruj své připravené (a u soukromých údajů řádně anonymizované!) PDF soubory ze svých 5 složek do podsložek v `01_primary_sources/`.
   * **NIKDY** tam nedávej své vlastní lékařské zprávy, rodné číslo, adresu bydliště ani interní identifikační kódy zahraničních whistleblower programů!
2. Nainstaluj si `pypdf` pro automatické vymazání skrytého jména tvého počítače z PDF vlastností a spusť náš skript:
   ```bash
   pip install pypdf
   python scripts/prepare_and_hash.py --scrub-metadata
   ```
3. Skript automaticky:
   * vymaže skrytá pole `Author / Creator / Producer` ze všech PDF,
   * spočítá kryptografické otisky do `SHA256SUMS.txt`,
   * zkopíruje soubory do 24,5 MB do `site/files/` a vytvoří `site/manifest.json`.

*(Pokud ti skript vypíše varování, že některé obří spojené PDF má přes 24,5 MB: buď ho rozděl na části pod 24 MB, nebo v Cloudflare zdarma klikni na **R2 Object Storage -> Create Bucket** [10 GB zdarma], povol Public Access `r2.dev`, nahraj tam ty velké soubory a spusť skript s parametrem `--r2-base-url https://pub-xxx.r2.dev`.)*

---

## KROK 3: Nahrání na GitHub

```bash
git add .
git commit -m "Initial publication of SHA-256 verified primary corpus"
git branch -M main
git remote add origin https://github.com/TVUJ-UCET/TVUJ-REPOZITAR.git
git push -u origin main
```

---

## KROK 4: Napojení na Cloudflare Pages (zdarma, DDoS ochrana, blesková CDN)

1. Přihlas se na **dash.cloudflare.com** (opět pod čistým projektovým e-mailem).
2. V levém menu klikni na **Compute (Workers & Pages) -> Create -> Pages -> Connect to Git**.
3. Vyber svůj GitHub repozitář a nastav **Build settings**:
   * **Framework preset:** `None`
   * **Build command:** `python3 scripts/prepare_and_hash.py`
   * **Build output directory:** `site`
4. Klikni na **Save and Deploy**.
5. Za 30 vteřin běží celý interaktivní dvojjazyčný portál na adrese `https://tvuj-projekt.pages.dev` s plnou DDoS ochranou Cloudflare a bezpečnostními hlavičkami `_headers`. Kdykoliv pak na GitHub nahraješ nové PDF, Cloudflare web sám přegeneruje!

---

## KROK 5: Pojistka nesmazatelnosti (Zenodo CERN DOI)

Jakmile budeš mít první čistou verzi na GitHubu:
1. Otevři **zenodo.org** (oficiální vědecký repozitář evropského CERNu financovaný EU).
2. Propoj jej přes **GitHub -> Zenodo** a vytvoř na GitHubu `Release v1.0`.
3. Zenodo celý balík automaticky zarchivuje na serverech CERNu ve Švýcarsku a přidělí mu trvalé mezinárodní **DOI číslo**, které nikdo z ČR nedokáže smazat ani cenzurovat a které můžeš přímo citovat v podáních pro Evropskou komisi, EIOPA a Evropský parlament.
