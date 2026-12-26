![Weather by Legitti for Android](docs/images/cover-fc244353a6.png)

# Weather by Legitti

Check when rain will turn to snow, how strong the wind will be, and how much daylight is left. Weather by Legitti puts the next 24 hours and the week ahead on one AMOLED black screen, with gold accents and a mountain sky that changes with the weather.

**[Download the signed APK • v2.73](https://github.com/Legitti/Weather-by-Legitti/releases/download/v2.73/Weather-by-Legitti-2.73.apk)**  ·  [Release notes and checksum](https://github.com/Legitti/Weather-by-Legitti/releases/tag/v2.73)  ·  [Suomeksi](#suomeksi)

Android 8.0 or later · English and Finnish · No ads or analytics

[User guide](GUIDE.md) · [Changes since v2.29](docs/CHANGELOG.md) · [Build on Linux](GUIDE.md#build-on-linux)

Install the signed APK over your existing installation to keep your saved locations and settings.

## New in v2.73

- **Home Screen Details** now uses the same gesture as **Share Forecast**. Tap a tile to select it, or hold and drag to move it. Each screen remembers its own order. The preview updates when you drop a tile.
- **Appearance** brings together the detail tiles, optional weekly dates and four home covers. Try Dynamic, Skyline, Black or Eclipse with your current temperature and weather icon.
- **Widget Editor** lets you drag the preview corner to try different sizes. Narrow layouts hide extra readings when space is limited.
- **Backup & Restore** saves locations, app preferences, widget settings and share layouts to a JSON file. By default, the file contains readable coordinates and excludes API keys. Turn on **Include API Keys** to encrypt the whole file with a password.
- **Share Forecast** can hide the large weather icon while keeping the hourly and daily icons. Skyline has a redesigned bridge and waterfront reflections.
- **Hourly Forecast** resizes more smoothly and hides amounts below 0.1 mm or 0.01 in.
- **Weather Source** has a compact layout and optional AccuWeather support for 12 hours and five days. It requires your own key and a license covering this use. Open-Meteo remains the default.

<img src="docs/images/details-273.png" width="235" alt="Home screen readings with Wind Speed first"> <img src="docs/images/widget-273.png" width="235" alt="Resizable widget preview"> <img src="docs/images/backup-273.png" width="235" alt="Encrypted backup options">

## Features

- Turn off **Settings → Appearance → Home Screen Details → Show Icons** for text-only readings below the temperature. The app remembers your choice for current conditions and hourly previews. Shared cards keep their own **Show Icons** setting.
- Share a selected hour to include its local forecast time in the image. Choose **Now** to omit the selected hour.
- Saved GPS locations show **My Location** in place of coordinates. Custom names stay visible.
- **Wintry Mix** now fits on one line in Today’s Details.

- **Home Screen Details** lets you select readings and hold and drag tiles to reorder them. Accessibility settings let you adjust text size from 90% to 130%.
- **Share Forecast** creates a PNG with your choice of current conditions, 6 or 12 hours and individual days. You can hide the location, date, hourly times or source. The app remembers your selections.
- **Weekly forecasts** on shared cards show temperature ranges on a common scale. Rain probabilities now get a gold drop at 50% and above.
- **Check Updates** can download a newer GitHub APK and verify its version, package and signing certificate. Android asks you to confirm installation.

## Explore the forecast

| Hourly preview | Weekly forecast | Today's details in Finnish |
|:---:|:---:|:---:|
| ![Hourly precipitation and temperature](docs/images/hourly-27.png) | ![One day expanded into hours](docs/images/weekly-235.png) | ![Wind, sunrise and day length](docs/images/finnish-235.png) |

*Screenshots use sample forecasts.*

- **Preview an hour.** Tap an hour in the next 24 hours or expand a day in the weekly forecast. The temperature, wind and mountain sky follow your choice. Tap **Now** to return. Opening another day closes the previous one.
- **Read the icons.** Rain icons show at least two drops from 50% and three from 80%. Heavy rain always shows three drops. Snowflake count follows intensity. Gold under a cloud means heavy precipitation. The separate drop beside a rain percentage turns gold at 50% or higher. Even light rain can be very likely.
- **Read the chart.** A blue wave tracks rain probability and turns white for snow. The chart contracts in dry weather. Temperatures appear in white. Below 10%, the curve fades and the percentage stays visible. Hourly amounts appear below the percentages in millimeters or inches.
- **Plan around daylight.** Today's details includes wind direction, gusts, pressure, UV, sunrise, sunset and a daylight curve. It stays on today while you preview other hours.

## Make it yours

| [Settings](docs/images/settings-235.png) | [Widget editor](docs/images/widget-235.png) |
|:---:|:---:|
| <img src="docs/images/settings-235.png" alt="Refresh intervals and weather source summaries" width="260"> | <img src="docs/images/widget-235.png" alt="Gold border widget with wind speed" width="260"> |

- Save up to 12 places. Tap the pencil to rename any saved place, use the arrows to reorder them and swipe across current conditions to switch.
- Choose Metric or Imperial, 12 or 24 hours, and Comfortaa or your device font. Turn off animations for still skies with mist and light.
- Add a resizable 4 × 1 widget. Choose Clear, Smoked, Black or Gold border and customize temperature color, wind, location and forecast details.
- Expand **Refresh intervals** to set separate schedules for the app and widget. Expand **Weather source** to change providers. Both show the current selection when closed.

## Install

1. Download the **.apk** file from [GitHub Releases](https://github.com/Legitti/Weather-by-Legitti/releases/latest) on your Android device. Keep Android System WebView up to date.
2. Open the APK. If prompted, allow installs for the app opening the file. You can turn this permission off again after installation.
3. Tap the location at the top to search for a place or choose **Use my location** once. The app remembers your choice. Open Settings to change the language, Metric or Imperial units, time format, font or forecast provider.

**Already using v2.29 or later?** Install the signed APK over your existing copy to keep your saved places and settings. From v2.30 onward, the app checks GitHub daily while open. You can also use **Settings → Check Updates → Check Now**. Android asks you to confirm installation.

## Weather data and privacy

Open-Meteo works without a key. Choose Best Match, ECMWF, ICON or GFS, or try the Finnish Meteorological Institute (FMI) in its coverage area. Foreca and AccuWeather require personal API keys. AccuWeather also requires a license covering this use. Provider terms and usage limits apply.

Opening the map requests visible tiles from [OpenStreetMap](https://www.openstreetmap.org/copyright). City searches go to Open-Meteo. Forecast providers receive the selected coordinates over HTTPS. FMI forecasts also use Open-Meteo for supplemental data. Approximate location is optional and requested only when you tap the location action. The app saves places and forecasts locally and never tracks your location in the background.

[Data sources, attribution and build instructions](GUIDE.md) · [Font Awesome](assets/FontAwesome.txt) · [Comfortaa](assets/OFL.txt)

## Suomeksi

Sovelluksen kuvake on nyt Weather by Legitti -linkin yläpuolella. Tuntiennusteen sininen aalto kuvaa vesisateen, valkoinen lumisateen ja vaaleansininen rännän todennäköisyyttä. Kuivalla säällä ennuste vie vähemmän tilaa.

Valitse **Asetukset → Ulkoasu → Aloitusnäytön tiedot**. Valitse tieto napauttamalla tai siirrä sitä pitämällä ruutua painettuna ja vetämällä. Jaettavan ennustekuvan tiedot voi järjestää erikseen.

Voit myös muuttaa pienoisohjelman esikatselun kokoa ja varmuuskopioida sijainnit sekä asetukset. Jos valitset **Sisällytä API-avaimet**, koko tiedosto salataan salasanalla.

Valitse **Jaa ennuste** ja säädä kuvan tietoja valinnoilla **Tämän päivän päivämäärä** ja **Näytä sijainti**. Valitse alareunasta **Tallenna kuva** tai **Jaa**. Voit myös valita ennustepaikan kartalta ilman GPS-paikannusta.

Avaa ennustekuva koko näytölle napauttamalla esikatselua. Voit suurentaa kuvaa kahdella sormella, kaksoisnapautuksella tai pluspainikkeella. Napauta prosenttilukua, niin koko kuva mahtuu näytölle. Palaa muokkaukseen takaisin-painikkeella.

Valitse **Asetukset → Ulkoasu → Aloitusnäytön tiedot → Näytä kuvakkeet**, jos haluat näyttää tai piilottaa kuvakkeet lämpötilan alla. Valinta ei vaikuta jaettaviin kuviin. Valitun tunnin kellonaika näkyy nyt ennustekuvassa, ja sijaintiluettelossa koordinaattien tilalla lukee **Oma sijainti**.

Tuntuu kuin -lukeman vieressä näkyy nyt kultainen lämpömittari. Voit valita ja järjestää aloitusnäytön tiedot, säätää tekstin kokoa ja jakaa ennusteen kuvana. Sijainnin voi piilottaa kuvasta. Sovellus muistaa valintasi.

Lataa [APK-tiedosto](https://github.com/Legitti/Weather-by-Legitti/releases/latest) Android-puhelimeesi ja avaa se. Valitse **Settings → Language → Suomi**. Napauta yläreunan sijaintia ja hae haluamasi paikkakunta tai käytä nykyistä sijaintiasi. Sovellus muistaa valintasi. Avaa viikonpäivä ja napauta haluamaasi tuntia. Palaa nykyhetkeen valitsemalla **Nyt**.

Voit nimetä tallennetut paikat kynäkuvakkeella ja vaihtaa sijaintia pyyhkäisemällä säätietoja sivulle. Asetuksissa voit muokata pienoisohjelmaa sekä valita tietolähteen ja päivitysvälit. Kultaiset pisarat pilven alla kertovat voimakkaasta sateesta. Kultainen pisara prosenttiluvun vieressä tarkoittaa, että sateen todennäköisyys on vähintään 50 %.

---

Created by [Legitti](https://legitti.com/) · Built with Rust, WebAssembly and Java
