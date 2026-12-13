# Workplace Safety

[Explore workplace orders and penalties](https://coolcode.ca/workplacesafety/) in a browser. Two historical editions keep Ontario field-visit records separate from British Columbia administrative penalties.

<!-- coolcode:guide -->
Start with Ontario construction and manufacturing. Compare stop orders as counts, then as a share of the selected order types. Change the postal region, case type or month. Pick a year to see the order mix and seasonal patterns. Switch to British Columbia to compare penalty counts and dollars, then check how the same year changed between two WorkSafeBC editions.
<!-- /coolcode:guide -->

## What the numbers mean

[Ontario's field visit files](https://data.ontario.ca/dataset/occupational-health-and-safety-field-visits-workplaces-visited-and-orders-issued) cover closed cases. A visit can generate many rows. The workplace and the recipient of an order can differ. Counts include orders later complied with, withdrawn, rescinded or cancelled. Use them to explore published activity. They cannot measure present compliance, the chance of injury, the number of distinct visits, or a business's safety. Files can be revised. Read the [ministry notes](https://files.ontario.ca/mol-ohs-dataset-terms-of-use-notes-caveats-en-2019-08-14.pdf).

Ontario groups by calendar year and month of the field visit, reported case type, first postal letter and the first two digits of the workplace's primary NAICS. Manufacturing combines 31–33, retail 44–45 and transport 48–49. A postal region only approximates geography. The order basket groups explicit stop, time based, forthwith, time unknown and plan order rows. It excludes cooperation requirements, commitments and other entries. The stop share uses only that basket. All file rows also include records with no order type. The importer omits names, streets, full postal codes and identifiers.

Contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario).

British Columbia uses the prevention tables in WorkSafeBC [Statistics 2021](https://www.worksafebc.com/resources/about-us/annual-report-statistics/2021-stats/2021-stats?lang=en) pp. 77–78 and [Statistics 2024](https://www.worksafebc.com/resources/about-us/annual-report-statistics/2024-statistics?lang=en) pp. 70–71. Use the more recent edition where years overlap. The two overlapping years remain available for revision comparisons. Net penalties exclude reversals known at the time. Amounts are nominal Canadian dollars. Case descriptions and employer names stay at the official search. No live scrape or API key is involved.

Contains information licensed under the [Open Government License — WorkSafeBC](https://www.worksafebc.com/en/about-us/data-insights/terms-conditions-and-limitations-of-use).

## Expand or customize

The historical editions are deliberately fixed. The comparison choices in `web/settings.mjs` supply starting points. Visitors can change both sides and share a URL fragment. To extend the Ontario series, review the new publisher workbook, adjust the year limits in `scripts/ontario.py` and run the following with Python 3.12. The directory outside the project holds original Ontario workbooks. Keep it private. Use a fresh directory for a revised edition.

```sh
python3 scripts/ontario.py ../private-ontario
python3 scripts/publish.py ../private-ontario
```

The public CKAN package metadata lists each XLSX export. Inspect the printed order labels before accepting new or revised categories. For a new WorkSafeBC report, extend `web/bc.json` with the cited prevention table, publication and observation dates. Keep historical rows and report any changes to definitions. Only commit the reviewed aggregate files.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 tests/browser_smoke.py
python3 -m http.server 8000 -d dist
```

The browser check uses the existing test-only requirements and Chromium. Push the reviewed files to main for GitHub Pages. The workflow also supports manual builds. The default build needs no network or credentials. Refresh the CoolCode guide and source inventory after coverage changes.
