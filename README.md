# Getamesay Haile Dagnaw | Academic Website

Personal academic website hosted on GitHub Pages at [gechhaile.github.io](https://gechhaile.github.io).

## Structure
- `index.html`, `publications/`, `research/`, `cv/`, `contact/`: Static site pages
- `data/profile.json` and `data/publications.json`: Profile metadata and Google Scholar publication records
- `assets/cv/Getamesay_Haile_Dagnaw_CV.pdf`: Academic CV (PDF)
- `assets/figures/`: Representative paper figures
- `scripts/fetch_scholar.py`: Updates `data/publications.json` from Google Scholar (`user=hysM12MAAAAJ`)

## Local Preview
```bash
python3 -m http.server 8080
```

## Refresh Google Scholar Data
```bash
python3 scripts/fetch_scholar.py
```
