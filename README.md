# Folio

A stock research website for beginners, available in English, Traditional Chinese and Simplified Chinese. Built with browser JavaScript, HTML and CSS. 

**[Open Folio](https://jansonsiu.github.io/folio/)** · [Explore Apple](https://jansonsiu.github.io/folio/#stock/AAPL)

Open the public website in any modern browser. No account or installation is required.

## Run locally

From this folder, run:

```sh
python3 -m http.server 8000
```

Open [the local site](http://localhost:8000/). Stock pages have shareable URLs such as [Apple](http://localhost:8000/#stock/AAPL). A local HTTP server is required to load the JavaScript modules and JSON files.

## Publish on GitHub Pages

Upload the contents of this folder, including the assets, data and catalog directories, to your repository. Keep index.html at the repository root. In **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select the branch containing the files, choose **/(root)**, and save. GitHub displays the published URL on that settings page.

## What the data covers

- Company search accepts single-letter tickers and starts matching names at two characters. Matches include company names, tickers, common brand names and selected Chinese aliases. The directory covers Nasdaq, NYSE and NYSE American stocks and depositary receipts. Results appear from a bundled snapshot.
- Six featured companies have locally stored daily closes and directly sourced SEC earnings. Each stock page links to its price source and filing. Cards show the change since the preceding close and a sparkline covering the last 22 available sessions. Chart-period changes compare the first and last displayed closes.
- Earnings compare standalone fiscal quarters with the corresponding prior-year quarter from the same filing. This can predate a more recent earnings announcement or a fourth quarter available only through annual totals.
- Other stock pages use TradingView industry classifications, reported quarterly earnings and an embedded chart. Data availability varies by issuer. The chart needs an internet connection and links to TradingView. The financial figures show the reporting currency.
- Every company page includes key statistics, earnings forecasts, workforce figures and listing details from the dated TradingView directory. The page identifies unavailable values. Expand the glossary for plain-language explanations.
- Compare up to four directory listings at once. Share a selection with a URL like `#compare/META/JPM/V`. Open a row label for an explanation. Quarterly growth uses the featured filing or TradingView year-over-year figures. One-month price change has its own observation date.
- Company explanations use positive revenue and reported net income to illustrate net margin. If quarterly inputs are unavailable, Folio labels the annual fallback or explains why margin is unavailable. The comparison table separates quarterly and annual margins.
- Language and watchlist preferences are saved in the browser on the current device.

## Refresh the snapshots

The featured price and earnings data comes from Yahoo Finance chart history and SEC Company Facts. Provide an identifying SEC user agent for the SEC requests. The directory refresh uses the US TradingView screener, following the approach used by [PeerSet](https://github.com/TuuNo1221/PeerSet).

```sh
SEC_USER_AGENT='Your name contact@example.org' python3 scripts/refresh.py
python3 catalog/refresh.py
```

The six featured charts read the bundled Yahoo Finance closing prices. Publishing the site alone does not schedule updates. Run the featured refresh after market close, then commit and publish data/stocks.json to update the charts.

Review and commit the updated JSON files to publish the new snapshots. Both scripts need network access. The featured refresh also requires curl and Python 3.9 or newer.

## License and attribution

Folio’s original source code and documentation are available under the [MIT License](LICENSE).

The bundled financial snapshots contain third-party data from Yahoo Finance, SEC filings and TradingView. Reuse of that data is subject to the applicable source terms. Company names and brand marks belong to their respective owners.

The Apple, NVIDIA, Microsoft and Google brand assets are based on the [gilbarbara/logos collection](https://github.com/gilbarbara/logos).
