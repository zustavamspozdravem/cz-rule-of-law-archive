#!/usr/bin/env python3
"""
Forenzni skript pro pripravu repozitare (GitHub + Cloudflare Pages / R2):
1. Zkontroluje vsechna PDF ve slozce 01_primary_sources/
2. Volitelne vycisti skryta osobni metadata PDF (Author, Creator, Producer), aby neuniklo jmeno autora PC
3. Ohlida limit 25 MB pro Cloudflare Pages (soubory nad 24.5 MB oznaci pro nahrani do Cloudflare R2)
4. Spocita kryptograficky otisk SHA-256 kazde listiny
5. Vygeneruje SHA256SUMS.txt a site/manifest.json (katalog pro webovy portal)
6. Zkopiruje soubory do 24.5 MB do site/files/, aby je Cloudflare Pages rovnou publikoval

Pouziti:
    python scripts/prepare_and_hash.py
    python scripts/prepare_and_hash.py --scrub-metadata
    python scripts/prepare_and_hash.py --r2-base-url https://pub-xxxxxx.r2.dev
"""

import argparse
import datetime
import hashlib
import json
import os
import shutil
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
PRIMARY_DIR = ROOT_DIR / "01_primary_sources"
SITE_DIR = ROOT_DIR / "site"
SITE_FILES_DIR = SITE_DIR / "files"
CF_PAGES_MAX_BYTES = int(24.5 * 1024 * 1024)  # Bezpecna rezerva pod 25 MB limitem Cloudflare Pages

CATEGORY_LABELS = {
    "01_pojisteni_advokatu": {
        "cs": "Pojisteni advokatu (Platne smlouvy & VPP/ZPP)",
        "en": "Bar Insurance Policies (Active Contracts & Terms)"
    },
    "02_archiv_cak_wiass_generali": {
        "cs": "Archiv CAK, WI-ASS CR & Generali (1998-2025)",
        "en": "Historical Archive: Czech Bar, WI-ASS & Generali (1998-2025)"
    },
    "03_legislativa_cak": {
        "cs": "Stavovske predpisy, Vestniky a metodiky CAK",
        "en": "Bar Regulations, Official Gazettes & Methodologies"
    },
    "04_bulletin_advokacie": {
        "cs": "Bulletin advokacie (1997-2026)",
        "en": " Czech Bar Bulletin Archive (1997-2026)"
    },
    "05_advokatni_denik": {
        "cs": "Advokatni denik - Verejna vyjadreni a clanky",
        "en": "Advokatni denik - Public Statements & Articles"
    },
    "06_judikatura_eslp_us_soudy": {
        "cs": "Judikatura (ESLP, Ustavni soud CR, Spravni soudy)",
        "en": "Case Law (ECtHR, Constitutional Court, Administrative Courts)"
    },
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def scrub_pdf_metadata(path: Path) -> bool:
    """Vycisti skryta metadata PDF pomoci knihovny pypdf (pokud je nainstalovana)."""
    try:
        import pypdf
    except ImportError:
        print("[!] Knihovna 'pypdf' neni nainstalovana. Nainstaluj ji prikazem: pip install pypdf")
        return False

    try:
        reader = pypdf.PdfReader(str(path))
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            writer.add_page(page)
        # Prepsani metadat na ciste neutralni hodnoty
        writer.add_metadata({
            "/Author": "Public Interest Evidence Archive",
            "/Creator": "Forensic Document Pipeline",
            "/Producer": "Forensic Document Pipeline",
            "/Title": path.stem
        })
        tmp_path = path.with_suffix(".clean.pdf")
        with open(tmp_path, "wb") as out_f:
            writer.write(out_f)
        os.replace(tmp_path, path)
        return True
    except Exception as exc:
        print(f"[!] Nelze vycistit metadata u {path.name}: {exc}")
        return False


def main():
    parser = argparse.ArgumentParser(description="Build SHA-256 manifest and Cloudflare Pages bundle.")
    parser.add_argument("--scrub-metadata", action="store_true", help="Odstrani osobni EXIF/PDF metadata ze souboru PDF.")
    parser.add_argument("--r2-base-url", default="", help="Verejna URL Cloudflare R2 bucketu pro soubory > 25 MB.")
    args = parser.parse_args()

    if SITE_FILES_DIR.exists():
        shutil.rmtree(SITE_FILES_DIR)
    SITE_FILES_DIR.mkdir(parents=True, exist_ok=True)

    documents = []
    sha_lines = []
    oversized_files = []

    for root, _, files in os.walk(PRIMARY_DIR):
        for fname in sorted(files):
            if fname.startswith(".") or fname == ".gitkeep":
                continue
            fpath = Path(root) / fname
            rel_path = fpath.relative_to(PRIMARY_DIR).as_posix()
            top_folder = rel_path.split("/")[0] if "/" in rel_path else "other"

            if args.scrub_metadata and fpath.suffix.lower() == ".pdf":
                if scrub_pdf_metadata(fpath):
                    print(f"[CLEAN] Vycistena metadata: {rel_path}")

            digest = sha256_file(fpath)
            size_bytes = fpath.stat().st_size
            size_mb = round(size_bytes / (1024 * 1024), 2)
            sha_lines.append(f"{digest}  01_primary_sources/{rel_path}")

            is_oversized = size_bytes > CF_PAGES_MAX_BYTES
            if is_oversized:
                oversized_files.append((rel_path, size_mb))
                if args.r2_base_url:
                    file_url = f"{args.r2_base_url.rstrip('/')}/{rel_path}"
                else:
                    file_url = f"#r2-required-{rel_path}"
            else:
                dest = SITE_FILES_DIR / rel_path
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(fpath, dest)
                file_url = f"files/{rel_path}"

            cat_info = CATEGORY_LABELS.get(top_folder, {"cs": top_folder, "en": top_folder})
            documents.append({
                "filename": fname,
                "relative_path": rel_path,
                "category_id": top_folder,
                "category_cs": cat_info["cs"],
                "category_en": cat_info["en"],
                "size_bytes": size_bytes,
                "size_mb": size_mb,
                "sha256": digest,
                "storage": "cloudflare_r2" if is_oversized else "cloudflare_pages",
                "url": file_url,
                "layer": "A"
            })

    # Ulozeni SHA256SUMS.txt do korene i na web
    sha_text = "\n".join(sha_lines) + ("\n" if sha_lines else "")
    (ROOT_DIR / "SHA256SUMS.txt").write_text(sha_text, encoding="utf-8")
    (SITE_DIR / "SHA256SUMS.txt").write_text(sha_text, encoding="utf-8")

    manifest = {
        "generated_at_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "total_documents": len(documents),
        "documents": documents
    }
    (SITE_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"\n[OK] Hotovo! Zpracovano dokumentu: {len(documents)}")
    print(f"[OK] Manifest ulozen do: site/manifest.json")
    print(f"[OK] Kontrolni soucty ulozeny do: SHA256SUMS.txt")

    if oversized_files:
        print("\n[POZOR] Nasledujici soubory presahuji 24.5 MB (limit Cloudflare Pages je 25 MB na soubor):")
        for rpath, mb in oversized_files:
            print(f"  - {rpath} ({mb} MB) -> Nahraj do Cloudflare R2 bucketu a spust skript s --r2-base-url")


if __name__ == "__main__":
    main()
