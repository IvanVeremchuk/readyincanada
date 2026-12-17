# Source-pane mapping guide

The Source tab shows the real document (OAP 1 first) next to the study material. Each study item is linked to the exact place in the document that it teaches. These links live in the JSON files in this folder, one file per area, so several people can fill them at the same time without touching `index.html`.

## The files

- `docs.json`: the documents. Each has an id (`oap1`, `sabs`, `reg668`, `ribact`, `reg991`) and a PDF file. Documents marked `"pending": true` have no PDF in the repo yet. You can still map to them: the checker counts those entries as "waiting".
- `index.json`: the list of map files. Don't add files without asking.
- `map-<area>.json`: one JSON array per area.

## One entry

```json
{"id": "q:1x9k2p", "doc": "oap1", "sec": "6.4.2",
 "quote": "The deductible, if any, is the amount shown on the Certificate of Automobile Insurance, multiplied by the percentage to which you or the driver of the automobile were not at fault for the accident.",
 "what": "Your client is 40% at fault…"}
```

- `id`: the study item. Get the ids for your area with `node tools/src-items.mjs <area>`. Run it with no area to see the list of areas.
  - `lesson:<n>:<heading-slug>`: a lesson part (an `h4` heading in lesson n).
  - `x:<explainer-id>`: an explainer.
  - `law:oap:<num>`: an OAP reader card in the Laws tab.
  - `card:<deck>:<front-slug>`: a flashcard.
  - `q:<id>`: a Practice or mock exam question (the same id everywhere).
- `doc`: the document id from `docs.json`.
- `sec`: the most specific section number, as printed in the document (for example `6.4.2`, `2.2.3`, `s. 17 (1)`). The checker looks for it on the quote's page or the page before.
- `quote`: the exact words from the document, copied as they are. Spaces and line breaks don't matter, but every word and letter does.
  - **Length:** 6 to 80 words, from one place. Use the sentence or two that carry the rule the item teaches; that whole passage gets highlighted.
  - **Source text:** the OAP 1 in the repo is the FSRA edition OAP 1-EN.5 (07-2026). RIBO's exam book (`ribo.txt`) is EN.4, and they differ in **4.2.1**: EN.5 removed Housekeeping and Home Maintenance from the 30-day payment list, so it is paid within 10 business days only. Copy from the book for every other section; for 4.2.1, check against the PDF. Some table text and the (a)/(b) clauses in 7.8 come out of the PDF in a different order: if the checker can't find such a quote, pick a sentence from one line of text.
  - **No ellipses:** don't use "…" to join pieces. If you need two places, make two entries with the same `id`.
- `what`: optional, a few words so a person can read the file. The site ignores it.

## Rules

1. **One item can have 1 to 3 entries.** The first is the main one and gets highlighted first.
2. **Map only what the item really teaches.**
   - If the document doesn't cover it (most home, commercial and travel questions, and OPCF forms), leave the item out. Leaving it out is better than a weak link.
   - By-law facts: use doc `"bylaws"` with a section cite and **no quote**, e.g. `{"id": "q:…", "doc": "bylaws", "sec": "By-Law No. 3, s. 4.3 (c)"}`. RIBO's By-laws aren't hosted, so they're never quoted.
3. **Don't change site text** to make a quote fit. If the site text is wrong, write it down for HQ instead.
4. **Run the checker before you commit:**
   ```
   node tools/check-src.mjs map-<area>.json
   ```
   It must end with `0 problem(s)`. Commit only your own map file, with a message like `Source map: practice-auto, 60 items`. Never push.
5. **Keep the JSON valid:** a plain array, double quotes, no trailing commas.

## Areas and sizes (items on the site, Dec 16)

| File | Items | Document |
|---|---|---|
| map-lesson1.json | 4 | OAP 1 (only the auto parts, if any) |
| map-lesson2.json | 5 | RIB Act, Reg. 991 (pending) |
| map-lesson3.json | 13 | OAP 1, SABS, Reg. 668 |
| map-lesson4.json | 7 | (home: not hosted; usually leave empty) |
| map-lesson7.json | 3 | OAP 1 claims parts |
| map-explainers.json | 6 | OAP 1 |
| map-laws-oap.json | 134 | OAP 1 (each card's own section) |
| map-cards.json | 101 | OAP 1, RIB Act, Reg. 991 (only the cards they cover) |
| map-practice-auto.json | 124 | OAP 1, SABS, Reg. 668 |
| map-practice-oap.json | 6 | OAP 1 |
| map-practice-sabs.json | 24 | SABS (pending) |
| map-practice-fdr.json | 28 | Reg. 668 (pending) |
| map-practice-general.json | 107 | RIB Act, Reg. 991 (pending) |
| map-practice-rib.json | 26 | RIB Act (pending) |
| map-practice-reg991.json | 26 | Reg. 991 (pending) |
| map-mock-exam1/2/3.json | 58 each | auto and general questions only |
