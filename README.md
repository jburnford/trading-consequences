# Trading Consequences: Location Cloud, rebuilt

A rebuild of the Location Cloud from the Trading Consequences project (2012–2014), which text-mined
about 200,000 nineteenth-century documents for mentions of commodities and the places printed near them.
The original site is offline. This version runs from static files: open the page, enter a commodity, and
it shows the fifty places most often mentioned with that commodity in each decade from 1800 to 1919.

**Site:** https://jimclifford.ca/trading-consequences/?com=Coffee

## Credits

The Location Cloud was developed by **Uta Hinrichs** (SACHI Group, School of Computer Science, University of
St Andrews), the main developer, with **Beatrice Alex, Jim Clifford, Andrew Watson, Aaron Quigley, Ewan Klein
and Colin M. Coates**. The design and the reasoning behind it are described in their paper:

> Uta Hinrichs, Beatrice Alex, Jim Clifford, Andrew Watson, Aaron Quigley, Ewan Klein and Colin M. Coates,
> "Trading Consequences: A Case Study of Combining Text Mining and Visualization to Facilitate Document
> Exploration", *Digital Scholarship in the Humanities* 30, suppl. 1 (2015), i50–i75.
> https://doi.org/10.1093/llc/fqv046

On the text mining and the database: Clifford, Alex, Coates, Klein, Watson, "Geoparsing history: Locating
commodities in ten million pages of nineteenth-century sources", *Historical Methods* 49:3 (2016).

## What is original and what is new

Recovered from the Wayback Machine capture of the 2017 site, the original work of Uta Hinrichs
and her co-authors (no licence was published with it):

- the page layout and About text in `index.html`
- `css/styleFile.css`, `icons/`
- `scripts/about.js` (lightly changed so that it no longer needs jQuery)

The Wayback Machine never archived the scripts that drew the cloud, or its data. These were written new
in December 2026 against the project database, following their design as the recovered page and the 2015 paper describe it:

- every other file in `scripts/`, and `css/rebuild.css`
- everything in `data/` and `build/`

`libraries/d3.v3.min.js` is D3 version 3 (BSD licence).

The rebuild differs from the original in five ways:

1. **One label per name.** The geoparser often put one printed name on several gazetteer entries, so the
   old page could show two "Italy" labels in a decade. Labels are now merged by printed name; clicking a
   label lists the entries behind it.
2. **Collection filter.** Mentions can be limited to one or more of the source collections.
3. **Commodity list.** The search offers by default only the commodity names that match the commodity
   vocabulary of the [Global Ghost Acres](https://github.com/jburnford/spark-drive-archive) project
   (544 of 2,009). The match is an unreviewed first pass; choose "all" in the menu for the full list.
4. **United Kingdom.** Places the gazetteer puts in the United Kingdom are left out unless the box is
   ticked. Ireland is coded separately and stays.

5. **Prose only.** Mentions in sentences that are not running prose (trade tables, indexes, price
   lists, directories, advertisement columns) are left out unless the box is ticked. A logistic
   regression on 15 simple measurements of a sentence (share of function words, capitals, digits, dot
   leaders, length and so on) scores each of the 56.4 million distinct sentences; a sentence is
   prose-like when it scores 0.5 or more and is at most 1,500 characters long. The model was trained on
   6,133 sentences labelled prose or not by the Qwen 4 language model (`qwen/qwen4-35b-a3b`). In
   cross-validation against those labels it keeps 96% of prose and removes 89% of non-prose. It leaves
   4,333,667 of the 13,969,659 relations (31%); 1.31 million of those removed scored as prose but sit in
   "sentences" over 1,500 characters, where the sentence splitter failed. The scorer and its weights are
   in `build/prose_filter/`.

The continent selector and the minimum-mentions slider are new designs, not copies of the originals.
Example sentences are samples (up to two prose sentences per place and decade for the seventy most-mentioned
places), not the original's full lists of documents and sentences.

## Data

`data/` holds counts, plus sample sentences (short snippets of the mined OCR text, as in the project's own
public database; not the original documents).

- `byCommodity_countryInfo/{id}.csv`: for each of the 2,009 commodities with at least 200
  commodity–place relations in 1800–1920, the count by place, year, collection and table flag
- `sentences/{id}.json`: for 1,545 commodities, up to two sample prose sentences per place and decade, with
  document title, link and collection
- `commodities.csv`, `collections.csv`, `continentData.csv`
- `allCommodityLocationCounts_byYear.csv`: all relations by year and collection, used to scale the yearly chart

A "relation" is a commodity mention and a place mention that the original text-mining pipeline linked
within a sentence. The counts come from the project's PostgreSQL database as it was dumped, with one set
of corrections applied.

## Corrections

`corrections/` documents the first correction batch: 244 gazetteer placements of 44 country names
(447,546 mentions) that the geoparser had put on towns, embassies and farms of the same name, such as
"Italy" on Italy, Texas. They are moved to the country.

- `curated_country_placements.tsv`: each correction, with its rationale
- `country_corrections.sql`: the script that applies them as a view; the original tables are not altered
- `country_corrections.md`: the write-up, with sample sentences

Known errors not yet corrected include people's names placed as towns ("Captain Cook" in Hawaii) and
city names read as commodities ("Madras (Cloth)", "Cork (Material)").

## Run locally

```bash
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/index.html?com=Coffee

`build/build_data.py` regenerates `data/` from tab-separated exports of the database;
`build/build_commodity_crosswalk.py` matches commodity names to the vocabulary.
