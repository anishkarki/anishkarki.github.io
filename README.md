# Anish Karki

Personal site and technical library for a platform engineer working on high-volume OLTP systems.

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` in the repository root and open [the local site](http://127.0.0.1:8000/). The Markdown readers need HTTP to load their content.

## Site map and editing

- [Homepage](index.html): career timeline, project links, hand-drawn Canvas city and portrait safe. HTML, styles and behaviour are together. The safe is a game, not protection for the public photo.
- [Now](now.html): current projects. Each detail page links to an exercise in [the project lab](lessons/project_lab/).
- [Library](library.html): the shared [reader](js/library.js) loads [writing](posts.json), [lessons](lesson-data.json) and [cheatsheets](cheatsheets.json). Set a lesson chapter’s `published` flag to false to hide it. Keep content paths stable for saved links. Bookmarks and last read stay in the visitor’s browser.
- [Shared styles](css/paper.css) follow [reader layout](css/inside.css) or [dashboard layout](css/dashboard.css). The [dashboard script](js/dashboard.js) handles filtering, stars and command copying.
- [Résumé](assets/Anish-Karki.pdf): update [the PDF source](tools/resume.py) and the homepage together when dates change. Run `python3 tools/resume.py` with Pycairo to regenerate the download. This is optional; hosting needs no build step.

Run `python3 tools/check_site.py` to check static links, navigation, anchors and catalogue files before publishing. Preview over HTTP to test interactions.

## License

All rights reserved © 2025 Anish Karki. Third-party libraries retain their respective licences in `js/vendor`.
