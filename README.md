![Weather by Legitti for Android](docs/images/cover-fc244353a6.png)

# Weather by Legitti

Check when rain will turn to snow, how strong the wind will be, and how much daylight is left. Weather by Legitti puts the next 24 hours and the week ahead on one AMOLED black screen, with gold accents and a mountain sky that changes with the weather.

**[Download the signed APK • v2.32](https://github.com/Legitti/Weather-by-Legitti/releases/download/v2.32/Weather-by-Legitti-2.32.apk)**  ·  [Release notes and checksum](https://github.com/Legitti/Weather-by-Legitti/releases/tag/v2.32)  ·  [Suomeksi](#suomeksi)

Android 8.0 or later · English and Finnish · No ads or analytics

## Forecasts

| Next 24 hours | Week ahead | Daylight and wind |
|:---:|:---:|:---:|
| ![Rain giving way to snow](docs/images/mixed-715dc99c5b.png) | ![Monday expanded into hourly forecasts](docs/images/weekly-9b7e1d09a6.png) | ![Wind, humidity, sunrise, sunset and daylight curve](docs/images/details-f15cd1ab35.png) |

*Screenshots use sample forecasts. [See the Finnish interface](docs/images/finnish-d4c17c7e9f.png) or [explore settings](docs/images/settings-b6606878a2.png).*

- **Preview an hour.** Tap an hour in the next 24 hours or in an expanded day to see its temperature, wind and sky. Tap **Now** to return to live conditions.
- **Read the chart.** Gold tracks temperature. Blue shows the chance of rain, white shows snow, and pale cyan marks freezing precipitation. Probabilities below 10% stay visible as numbers while the curve fades away.
- **Plan a day.** Tap any day to see its hours. Check wind in m/s, gusts, UV, sunrise and sunset, or follow the marker on the daylight curve.
- **Keep a city on your home screen.** Add the 4 × 1 widget and resize it to fit. In **Settings → Widget editor**, choose Clear, Smoked, Black or Gold border and customize wind speed, forecast details and temperature color. Set separate refresh intervals for the app and widget. Android may delay background updates to save battery.

![Gold border widget preview with sample weather](docs/images/widget-gold.png)

## Install

1. Download the **.apk** file from [GitHub Releases](https://github.com/Legitti/Weather-by-Legitti/releases/latest) on your Android device. Keep Android System WebView up to date.
2. Open the APK. If prompted, allow installs for the app opening the file. You can turn this permission off again after installation.
3. Tap the location at the top to search for a place or choose **Use my location** once. The app remembers your choice. Open Settings to change the language, Metric or Imperial units, time format, font or forecast provider.

## Weather data and privacy

Open-Meteo works without a key. Choose Best Match, ECMWF, ICON or GFS, or try the Finnish Meteorological Institute (FMI) in its coverage area. Foreca requires your own API key. Provider terms and usage limits apply.

City searches go to Open-Meteo. Forecast providers receive the selected coordinates over HTTPS. FMI forecasts also use Open-Meteo for supplemental data. Approximate location is optional and requested only when you tap the location action. The app saves places and forecasts locally and never tracks your location in the background.

[Data sources, attribution and build instructions](GUIDE.md) · [Font Awesome](assets/FontAwesome.txt) · [Comfortaa](assets/OFL.txt)

## Suomeksi

Lataa [APK-tiedosto](https://github.com/Legitti/Weather-by-Legitti/releases/latest) Android-puhelimeesi ja avaa se. Valitse **Settings → Language → Suomi**. Napauta yläreunan sijaintia ja hae haluamasi paikkakunta tai käytä nykyistä sijaintiasi. Sovellus muistaa valintasi. Näet tuntiennusteen napauttamalla viikonpäivää.

---

Created by [Legitti](https://legitti.com/) · Built with Rust, WebAssembly and Java
