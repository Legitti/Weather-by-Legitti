![Weather by Legitti for Android](docs/images/cover-fc244353a6.png)

# Weather by Legitti

Check when rain will turn to snow, how strong the wind will be, and how much daylight is left. Weather by Legitti puts the next 24 hours and the week ahead on one AMOLED black screen, with gold accents and a mountain sky that changes with the weather.

**[Download the signed APK • v2.87](https://github.com/Legitti/Weather-by-Legitti/releases/download/v2.87/Weather-by-Legitti-2.87.apk)**  ·  [Release notes and checksum](https://github.com/Legitti/Weather-by-Legitti/releases/tag/v2.87)  ·  [Suomeksi](#suomeksi)

Android 8.0 or later · English and Finnish · No ads or analytics

[User guide](GUIDE.md) · [Changes since v2.29](docs/CHANGELOG.md) · [Build on Linux](GUIDE.md#build-on-linux)

Install the signed APK over your existing installation to keep your saved locations and settings.

## New in v2.87

- Choose Quicksand in Settings or Appearance. It also works on share cards and widgets. Comfortaa remains the default.
- Location search shows the municipality and region when available, plus coordinates to help distinguish places with the same name.
- Dynamic backgrounds follow the forecast location’s local time, sunrise and sunset between weather updates. Select an hour to preview its lighting.

<img src="docs/images/settings-287.png" width="230" alt="Quicksand selected in Settings"> <img src="docs/images/day-287.png" width="230" alt="City background during daylight"> <img src="docs/images/night-287.png" width="230" alt="City background at night">

## Features

- Tap the **edit icon** between Share and Settings to open **Appearance**. Preview the home cover, choose a font, show weekly dates and rearrange the readings below the temperature.
- **Pull down to refresh** at the top of the forecast. Release when the gold ring fills. The indicator stays the same width as you pull, and the forecast glides back into place. The edit icon replaces the old refresh button.
- **Floating notifications** confirm when a backup is saved, ready to review or restored. Sharing, widget changes and update checks use the same style. Longer errors wrap and stay visible longer.

- Turn off **Appearance → Home Screen Details → Show Icons** to hide optional icons below the temperature. The horizon icon stays visible to distinguish sunrise from sunset. The app remembers your choice for current conditions and hourly previews. Shared cards keep their own **Show Icons** setting.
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
- Choose Metric or Imperial, 12 or 24 hours, and Comfortaa, Quicksand or your device font. Turn off animations for still skies with mist and light.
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

[Data sources, attribution and build instructions](GUIDE.md) · [Font Awesome](assets/FontAwesome.txt) · [Comfortaa](assets/OFL.txt) · [Quicksand](assets/Quicksand-OFL.txt)

## Suomeksi

- Voit valita Quicksand-fontin asetuksista tai Ulkoasu-valikosta. Valinta koskee myös jaettavia sääkuvia ja pienoisohjelmia. Comfortaa säilyy oletusfonttina.
- Sijaintihaku näyttää koordinaatit sekä kunnan ja maakunnan, kun tiedot ovat saatavilla. Samannimiset paikat on helpompi erottaa toisistaan.
- Taustan valaistus seuraa valitun paikan paikallista aikaa sekä auringonnousua ja -laskua myös sääpäivitysten välillä. Näet valitun tunnin valaistuksen napauttamalla tuntiennustetta.

- **Nousu / lasku** näyttää yöllä seuraavan auringonnousun ja päivällä seuraavan auringonlaskun. Aloitusnäytössä ja pienoisohjelmassa näkyvät kultainen kuvake ja paikallinen kellonaika. Ruudunlukija kertoo myös tapahtuman nimen.
- Valitse **Ulkoasu → Aloitusnäytön tiedot** tai **Pienoisohjelman muokkaus → Lisätiedot**. Aiemmat valinnat vaihtuvat automaattisesti. Tuntiennusteen esikatselu seuraa valittua tuntia.
- **Ylin / Alin** ja **Nousu / lasku** ovat nyt samankokoisia kuin muut valintaruudut. Kuvakkeen ja kellonajan välissä on enemmän tilaa. Kun valitset nousun ja laskun lisäksi kolme muuta tietoa, ne näkyvät puhelimessa kahdella rivillä.
- **Pienoisohjelman muokkaus** on nyt omana korttinaan asetuksissa. Julkaisutiedoissa sovelluksen nimi näkyy valkoisella ja kullalla. Sulkemispainikkeiden tausta on läpinäkyvä.

Avaa **Ulkoasu** napauttamalla yläpalkin muokkauskuvaketta. Voit esikatsella kansikuvaa, vaihtaa fonttia, näyttää viikkoennusteen päivämäärät ja järjestää lämpötilan alla näkyvät tiedot.

Päivitä sää vetämällä ennustenäkymän yläreunasta alaspäin. Vapauta, kun kultainen rengas täyttyy. Ennuste seuraa sormeasi pehmeämmin ja liukuu takaisin paikalleen.

Näet näytön alareunassa ilmoituksen, kun varmuuskopio on tallennettu, valmis tarkistettavaksi tai palautettu. Myös jakaminen, pienoisohjelman muutokset ja päivitysten tarkistus käyttävät samoja ilmoituksia.

Kohdassa **Asetukset → Tarkista päivitykset → Julkaisutiedot** näkyy nyt asennetun version numero. Kun päivitys on saatavilla, voit lukea uuden version tiedot erikseen. Tunnistat **Varmuuskopiointi ja palautus** -valikon uudesta historiakuvakkeesta.

Valitse pienoisohjelman lämpötilan väriksi **Valkoinen** tai **Vain numero**. Aiempi Kulta-valinta vaihtuu automaattisesti Vain numero -valintaan. Astemerkki ja yksikkö pysyvät valkoisina. Sijaintimerkki ja horisonttikuvake ovat kultaisia.

Kun piilotat viikonpäivän jaettavasta ennustekuvasta, sijainnin nimi näkyy otsikkona. Skyline-taustan uusi nimi on **Kaupunki**. Voit lukea julkaisutiedot asetuksista ja päivityksen yhteydessä.

Sovelluksen kuvake on nyt Weather by Legitti -linkin yläpuolella. Tuntiennusteen sininen aalto kuvaa vesisateen, valkoinen lumisateen ja vaaleansininen rännän todennäköisyyttä. Kuivalla säällä ennuste vie vähemmän tilaa.

Valitse **Ulkoasu → Aloitusnäytön tiedot**. Valitse tieto napauttamalla tai siirrä sitä pitämällä ruutua painettuna ja vetämällä. Jaettavan ennustekuvan tiedot voi järjestää erikseen.

Voit myös muuttaa pienoisohjelman esikatselun kokoa ja varmuuskopioida sijainnit sekä asetukset. Jos valitset **Sisällytä API-avaimet**, koko tiedosto salataan salasanalla.

Valitse **Jaa ennuste** ja säädä kuvan tietoja valinnoilla **Tämän päivän päivämäärä** ja **Näytä sijainti**. Valitse alareunasta **Tallenna kuva** tai **Jaa**. Voit myös valita ennustepaikan kartalta ilman GPS-paikannusta.

Avaa ennustekuva koko näytölle napauttamalla esikatselua. Voit suurentaa kuvaa kahdella sormella, kaksoisnapautuksella tai pluspainikkeella. Napauta prosenttilukua, niin koko kuva mahtuu näytölle. Palaa muokkaukseen takaisin-painikkeella.

Valitse **Ulkoasu → Aloitusnäytön tiedot → Näytä kuvakkeet**, jos haluat näyttää tai piilottaa kuvakkeet lämpötilan alla. Valinta ei vaikuta jaettaviin kuviin. Valitun tunnin kellonaika näkyy nyt ennustekuvassa, ja sijaintiluettelossa koordinaattien tilalla lukee **Oma sijainti**.

Tuntuu kuin -lukeman vieressä näkyy nyt kultainen lämpömittari. Voit valita ja järjestää aloitusnäytön tiedot, säätää tekstin kokoa ja jakaa ennusteen kuvana. Sijainnin voi piilottaa kuvasta. Sovellus muistaa valintasi.

Lataa [APK-tiedosto](https://github.com/Legitti/Weather-by-Legitti/releases/latest) Android-puhelimeesi ja avaa se. Valitse **Settings → Language → Suomi**. Napauta yläreunan sijaintia ja hae haluamasi paikkakunta tai käytä nykyistä sijaintiasi. Sovellus muistaa valintasi. Avaa viikonpäivä ja napauta haluamaasi tuntia. Palaa nykyhetkeen valitsemalla **Nyt**.

Voit nimetä tallennetut paikat kynäkuvakkeella ja vaihtaa sijaintia pyyhkäisemällä säätietoja sivulle. Asetuksissa voit muokata pienoisohjelmaa sekä valita tietolähteen ja päivitysvälit. Kultaiset pisarat pilven alla kertovat voimakkaasta sateesta. Kultainen pisara prosenttiluvun vieressä tarkoittaa, että sateen todennäköisyys on vähintään 50 %.

---

Created by [Legitti](https://legitti.com/) · Built with Rust, WebAssembly and Java
