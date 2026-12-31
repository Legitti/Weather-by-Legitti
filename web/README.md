# Weather on the web

[weather.legitti.com](https://weather.legitti.com/) uses the Android app’s UI, fonts, translations, animated covers and Rust forecast model. On iPhone, use Safari’s Share menu to add the app to the Home Screen. On mobile, pull down from the top of the forecast to refresh. At 950 CSS pixels and above, the dashboard switches to two columns and shows a refresh button. Use the hourly arrows or horizontal scrolling.

Search and forecasts go directly to Open-Meteo. The browser asks for location access only when you choose device location. Saved locations, preferences and forecast cache are local to the browser. The optional map loads OpenStreetMap tiles. Share uses the device share sheet where file sharing is supported and otherwise downloads a PNG. JSON backups contain readable coordinates and settings.

The browser offers Open-Meteo, ECMWF, DWD and NOAA. Android’s launcher widgets, APK updater, native weather providers and encrypted backups are Android features.

## Release path

The Weather web workflow combines the browser adapter from main with the latest stable Android tag. It runs on stable releases and adapter changes, with a six-hour fallback check for releases created by bots. A failed build leaves the last deployment intact. A newly introduced Android-only interface may require a browser adapter change.

Build locally with Python 3 and Rust after installing the wasm32-unknown-unknown target. Run `python3 web/build.py` from the repository root. Serve the result at the versioned path under `/build/<out/revision>/` for local tests. The workflow publishes only the generated site to the weather-web branch. Each revision has its own directory so open pages and cached files continue to match.

The Cloudflare Worker in worker.mjs serves the site from that branch on weather.legitti.com. It rechecks current.txt through the edge cache. The root page requests fresh HTML and assets use immutable revision URLs. Home Screen sessions also check for changes on resume. The Worker itself only needs redeployment when its routing or headers change.
