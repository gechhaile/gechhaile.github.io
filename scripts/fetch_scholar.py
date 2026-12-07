#!/usr/bin/env python3
"""
Direct Google Scholar Sync for gechhaile.github.io (Zero external dependencies!)
Fetches live metrics (Total Citations, Recent Citations, h-index, i10-index,
Citations-per-Year histogram) and ALL publications directly from Google Scholar,
preserves verified DOIs/overrides from existing data/publications.json, and
automatically classifies each paper into:
  - journal
  - conference
  - preprint

Usage:
  python3 scripts/fetch_scholar.py --scholar-id hysM12MAAAAJ
"""

import argparse
import datetime
import html
import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import quote_plus

ROOT = Path(__file__).resolve().parent.parent
PROFILE_PATH = ROOT / "data" / "profile.json"
PUBS_PATH = ROOT / "data" / "publications.json"

CONFERENCE_HINTS = (
    "conference",
    "proceedings",
    "symposium",
    "workshop",
    "icme",
    "miccai",
    "cvpr",
    "iccv",
    "eccv",
    "neurips",
    "icml",
    "iclr",
    "aaai",
    "ijcai",
    "isbi",
    "ipmi",
    "midl",
    "ict4da",
    "ieee international",
    "acm ",
    "interspeech",
    "acl",
    "emnlp",
    "naacl",
    "icassp",
    "iciap",
    "wacv",
)

PREPRINT_HINTS = (
    "arxiv",
    "medrxiv",
    "biorxiv",
    "ssrn",
    "preprint",
    "research square",
    "techrxiv",
    "authorea",
    "under review",
)

# Non-destructive enrichment only: preserves exact Google Scholar title, authors, venue, year, and citations verbatim.
CURATED_OVERRIDES = {
    "mdeit": {
        "type": "journal",
        "featured": True,
        "doi": "https://doi.org/10.1016/j.bspc.2026.110620",
        "code": "https://github.com/gechhaile/Getamesay-2024/tree/main/Project2_MDeiT",
        "badge": "Q1 Journal",
        "image": "assets/figures/mdeit_gradcam.jpg",
        "imageCaption": "Fig. 6 from paper (BSPC 2026): Comparison of Grad-CAM visualizations for explainability assessment. (A) Input histopathology images; (B)-(D) Grad-CAM results from MobileNetV2, DeiT-Tiny, and MDeiT; (E) Pathologist-annotated ground truth.",
    },
    "explainable multimodal hematology analysis": {
        "type": "journal",
        "featured": True,
        "doi": "https://doi.org/10.1016/j.compbiomed.2025.110734",
        "code": "https://github.com/gechhaile/Getamesay-2024/tree/main/Project1_WBCMultimodal",
        "badge": "Q1 Journal",
        "image": "assets/figures/hematology.png",
        "imageCaption": "Fig. 2 from paper (Computers in Biology and Medicine, 2025): Overview of the multimodal visual-language framework for joint WBC classification and morphological attribute prediction.",
    },
    "skin cancer classification using vision transformers": {
        "type": "journal",
        "featured": True,
        "doi": "https://doi.org/10.21037/jmai-24-6",
        "badge": "Journal",
    },
    "dcg-net": {
        "type": "conference",
        "featured": True,
        "doi": "https://doi.org/10.1109/ICME66108.2026.11791965",
        "code": "https://github.com/gechhaile/Getamesay-2024/tree/main/Project3_DCGNet",
        "badge": "CORE A · IEEE ICME",
        "image": "assets/figures/dcgnet.png",
        "imageCaption": "Fig. 1 from paper (arXiv:2603.20325): Overview of DCG-Net showing the Concept Dictionary Encoder (CDE), Dual Cross-Attention (DCA), and Parametric Concept Graph (PCG).",
    },
    "prompt-free lightweight sam adaptation": {
        "type": "conference",
        "featured": True,
        "doi": "https://doi.org/10.1109/ISBI61048.2026.11515728",
        "badge": "IEEE ISBI",
        "image": "assets/figures/sam_nuclei.png",
        "imageCaption": "Fig. 1 from paper (arXiv:2603.20326): Frozen SAM image encoder adapted with LoRA layers and lightweight residual decoder blocks for prompt-free nuclei segmentation.",
    },
    "towards explainable artificial intelligence for pneumonia": {
        "type": "conference",
        "featured": False,
        "doi": "https://doi.org/10.1109/ICT4DA59526.2023.10302183",
        "badge": "IEEE ICT4DA",
    },
    "explainable artificial intelligence in biomedical image analysis": {
        "type": "preprint",
        "featured": True,
        "doi": "https://doi.org/10.48550/arXiv.2507.07148",
        "badge": "Under Review · ACM CSUR",
        "image": "assets/figures/xai_survey.png",
        "imageCaption": "Fig. 1 from paper (arXiv:2507.07148): Keyword co-occurrence network of Explainable AI methods and clinical applications across biomedical image analysis.",
    },
}


def strip_tags(raw: str) -> str:
    text = re.sub(r"<[^>]+>", "", raw or "")
    return html.unescape(text).strip()


def classify_publication(venue: str, title: str = "") -> str:
    v = (venue or "").lower()
    t = (title or "").lower()
    if any(hint in v for hint in PREPRINT_HINTS) or "preprint" in t:
        return "preprint"
    if any(hint in v for hint in CONFERENCE_HINTS):
        return "conference"
    if not v.strip():
        return "preprint"
    return "journal"


def slugify_id(title: str, year) -> str:
    words = re.findall(r"[a-z0-9]+", (title or "pub").lower())
    key = "".join(words[:3]) if words else "paper"
    return f"dagnaw{year or 'na'}_{key}"


def build_bibtex(pub_id: str, pub_type: str, title: str, authors: str, venue: str, year, doi: str = "") -> str:
    entry_type = "inproceedings" if pub_type == "conference" else "article"
    venue_field = "booktitle" if pub_type == "conference" else "journal"
    lines = [
        f"@{entry_type}{{{pub_id},",
        f"  title={{{title}}},",
        f"  author={{{authors}}},",
    ]
    if venue:
        lines.append(f"  {venue_field}={{{venue}}},")
    if year:
        lines.append(f"  year={{{year}}},")
    if doi:
        clean_doi = doi.replace("https://doi.org/", "")
        lines.append(f"  doi={{{clean_doi}}}")
    lines.append("}")
    return "\n".join(lines)


def fetch_scholar_html(scholar_id: str) -> str:
    url = f"https://scholar.google.com/citations?user={scholar_id}&hl=en&cstart=0&pagesize=100"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": (
                "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
            ),
            "Accept-Language": "en-US,en;q=0.9",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read().decode("utf-8", errors="replace")


def parse_scholar_html(page: str, scholar_id: str) -> dict:
    # 1. Parse citation indices table (All vs Since 2021)
    metric_cells = re.findall(r'<td class="gsc_rsb_std">([^<]*)</td>', page)
    since_match = re.search(r'<th class="gsc_rsb_sth">Since\s*(\d{4})</th>', page)
    since_year = int(since_match.group(1)) if since_match else 2021

    def to_int(val):
        try:
            return int(re.sub(r"[^\d]", "", val))
        except Exception:
            return None

    citations_all = to_int(metric_cells[0]) if len(metric_cells) > 0 else None
    citations_recent = to_int(metric_cells[1]) if len(metric_cells) > 1 else None
    h_all = to_int(metric_cells[2]) if len(metric_cells) > 2 else None
    h_recent = to_int(metric_cells[3]) if len(metric_cells) > 3 else None
    i10_all = to_int(metric_cells[4]) if len(metric_cells) > 4 else None
    i10_recent = to_int(metric_cells[5]) if len(metric_cells) > 5 else None

    # 2. Parse Citations-per-year histogram
    years_hist = re.findall(r'<span class="gsc_g_t"[^>]*>(\d{4})</span>', page)
    counts_hist = re.findall(r'<span class="gsc_g_al">(\d+)</span>', page)
    citations_per_year = []
    if years_hist and len(years_hist) == len(counts_hist):
        for y, c in zip(years_hist, counts_hist):
            citations_per_year.append({"year": int(y), "citations": int(c)})

    # 3. Parse publications table rows
    existing_by_title = {}
    if PUBS_PATH.exists():
        try:
            old = json.loads(PUBS_PATH.read_text(encoding="utf-8"))
            for p in old.get("publications", []):
                existing_by_title[(p.get("title") or "").strip().lower()] = p
        except Exception:
            pass

    rows = re.findall(r'<tr class="gsc_a_tr">(.*?)</tr>', page, re.DOTALL)
    publications = []
    seen_ids = set()

    for idx, row in enumerate(rows):
        title_m = re.search(r'<a[^>]*href="([^"]*)"[^>]*class="gsc_a_at"[^>]*>(.*?)</a>', row, re.DOTALL)
        if not title_m:
            continue
        rel_href, raw_title = title_m.group(1), title_m.group(2)
        title = strip_tags(raw_title)
        if not title:
            continue

        gray_divs = re.findall(r'<div class="gs_gray">(.*?)</div>', row, re.DOTALL)
        authors = strip_tags(gray_divs[0]) if len(gray_divs) > 0 else "Getamesay Haile Dagnaw"
        venue_raw = strip_tags(gray_divs[1]) if len(gray_divs) > 1 else ""
        # Remove trailing ", YYYY" duplicate year from Google Scholar venue line
        venue = re.sub(r",?\s*(19|20)\d{2}\s*$", "", venue_raw).strip()

        cite_m = re.search(r'class="gsc_a_ac[^"]*"[^>]*>(\d+)</a>', row)
        cites = int(cite_m.group(1)) if cite_m else 0

        year_m = re.search(r'class="gsc_a_h gsc_a_hc[^"]*"[^>]*>(\d{4})</span>', row)
        year = int(year_m.group(1)) if year_m else None

        scholar_url = (
            "https://scholar.google.com" + html.unescape(rel_href)
            if rel_href.startswith("/")
            else f"https://scholar.google.com/scholar?q={quote_plus(title)}"
        )

        # Match curated overrides or existing metadata
        t_low = title.lower()
        override = None
        for key, ov in CURATED_OVERRIDES.items():
            if key in t_low:
                override = ov
                break

        prev = existing_by_title.get(t_low, {})
        pub_type = (override or {}).get("type") or prev.get("type") or classify_publication(venue, title)
        # Keep Google Scholar venue text verbatim when present
        final_venue = venue or prev.get("venue") or "Google Scholar"
        doi = (override or {}).get("doi") or (prev.get("links") or {}).get("doi", "")
        code_url = (override or {}).get("code") or (prev.get("links") or {}).get("code", "")
        badge = (override or {}).get("badge") or prev.get("badge", "")
        image = (override or {}).get("image") or prev.get("image", "")
        image_caption = (override or {}).get("imageCaption") or prev.get("imageCaption", "")
        abstract = prev.get("abstract", "")
        featured = (override or {}).get("featured") if override and "featured" in override else bool(prev.get("featured", idx < 4))

        pub_id = slugify_id(title, year)
        if pub_id in seen_ids:
            pub_id = f"{pub_id}_{idx}"
        seen_ids.add(pub_id)

        entry = {
            "id": pub_id,
            "type": pub_type,
            "featured": featured,
            "year": year,
            "title": title,
            "authors": authors,
            "venue": final_venue,
            "badge": badge,
            "citations": cites,
            "abstract": abstract,
            "links": {
                "scholar": scholar_url,
                "doi": doi,
                "pdf": (prev.get("links") or {}).get("pdf", ""),
                "code": code_url,
            },
            "bibtex": build_bibtex(pub_id, pub_type, title, authors, final_venue, year, doi),
        }
        if image:
            entry["image"] = image
        if image_caption:
            entry["imageCaption"] = image_caption
        publications.append(entry)

    # Ensure curated CV publications that may not yet be indexed on Scholar are preserved
    seen_titles = {p["title"].lower() for p in publications}
    for old_title, old_pub in existing_by_title.items():
        if old_title not in seen_titles and (old_pub.get("links") or {}).get("doi"):
            publications.append(old_pub)
            seen_titles.add(old_title)

    publications.sort(key=lambda p: (p.get("year") or 0, p.get("citations") or 0), reverse=True)

    return {
        "source": f"Google Scholar Direct Sync (user={scholar_id})",
        "scholarId": scholar_id,
        "lastSynced": datetime.date.today().isoformat(),
        "scholarMetrics": {
            "citations": citations_all,
            "citationsRecent": citations_recent,
            "hIndex": h_all,
            "hIndexRecent": h_recent,
            "i10Index": i10_all,
            "i10IndexRecent": i10_recent,
            "sinceYear": since_year,
            "citationsPerYear": citations_per_year,
            "syncedFromScholar": True,
        },
        "publications": publications,
    }


def main():
    parser = argparse.ArgumentParser(description="Fetch live Google Scholar metrics & publications")
    parser.add_argument("--scholar-id", help="Google Scholar User ID (e.g. hysM12MAAAAJ)")
    args = parser.parse_args()

    scholar_id = args.scholar_id
    if not scholar_id and PROFILE_PATH.exists():
        profile = json.loads(PROFILE_PATH.read_text(encoding="utf-8"))
        scholar_id = (profile.get("links") or {}).get("googleScholarId", "").strip()

    if not scholar_id:
        print("Error: Provide --scholar-id or set links.googleScholarId in data/profile.json", file=sys.stderr)
        sys.exit(1)

    print(f"Fetching Google Scholar profile for user={scholar_id} ...")
    page = fetch_scholar_html(scholar_id)
    result = parse_scholar_html(page, scholar_id)

    if not result["publications"]:
        print("Warning: Google Scholar returned 0 rows (possible rate limit); keeping existing file.", file=sys.stderr)
        sys.exit(2)

    PUBS_PATH.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    m = result["scholarMetrics"]
    print(
        f"Synced {len(result['publications'])} publications | "
        f"Citations: {m['citations']} (since {m['sinceYear']}: {m['citationsRecent']}) | "
        f"h-index: {m['hIndex']} | i10-index: {m['i10Index']}"
    )


if __name__ == "__main__":
    main()
