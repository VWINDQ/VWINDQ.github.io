# Phattaraphon Suttiphan | Developer Portfolio

A static portfolio for Phattaraphon (Poom), an Applied Computer Science student at KMUTT.

## Run locally

Run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000`.

## Update the portfolio

- Edit projects, links, and descriptions in `index.html`.
- Keep screenshots under `assets/work/`. The Backhaul Connect images come from the local project demo. The RoomMatch captures and the C solver browser demo come from the developer showreel. The Database Visual Lab image shows the local learning app. The cinema card uses the five-client experiment output recorded in the OSProject repository.
- Edit visual styles in `css/style.css` and interactions in `js/main.js`. Ctrl+K or Command+K opens quick navigation.

The GitHub Actions workflow publishes the static site to GitHub Pages on pushes to `main`.
