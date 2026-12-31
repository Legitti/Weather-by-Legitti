![Weather by Legitti for Android](docs/images/cover-fc244353a6.png)

# Weather by Legitti

A weather app for Android, iPhone and desktop browsers with an AMOLED black interface, gold accents and skies that follow the weather and local time at your chosen location. Tap an hour to see how conditions will change, or expand a day to plan the week ahead.

**[Open the web app](https://weather.legitti.com/)** · **[Download the latest APK](https://github.com/Legitti/Weather-by-Legitti/releases/latest)** · [User guide](GUIDE.md) · [Release notes](https://github.com/Legitti/Weather-by-Legitti/releases) · [Suomeksi](#suomeksi)

On iPhone, open the web app in Safari and choose **Share → Add to Home Screen**. Desktop browsers show a two-column dashboard. The web version follows stable releases automatically. [Browser features and deployment](web/README.md)

The [Google Play edition](play/README.md) uses `com.legitti.weather` and receives updates through Play. The GitHub APK uses `app.solis.forecast` and updates from GitHub. Both can coexist. Use Backup & Restore to transfer settings between them, then add your widgets again. [Google Play privacy policy](docs/PRIVACY.md)

Android 8.0 or later · English and Finnish · No ads or analytics

<img src="docs/images/aurora.png" width="30%" alt="Aurora at night with the hourly forecast"> <img src="docs/images/city.png" width="30%" alt="City skyline with current conditions"> <img src="docs/images/appearance.png" width="30%" alt="Appearance and home screen readings">

*Screenshots use sample forecasts.*

## Explore the forecast

- **Hourly and weekly forecasts** show temperature, wind and precipitation. A blue wave tracks the chance of rain and a white wave tracks snow. Tap **Now** to return to current conditions.
- **Today’s Details** shows wind direction, gusts, pressure, UV and a daylight curve between sunrise and sunset.
- **Saved locations** let you search by name, pick a point on the map or use your approximate location once. Rename and reorder places, then swipe across the forecast to switch.
- **Share Forecast** creates a PNG with your choice of current conditions, hours and days. Hide the location for privacy, then save the image or share it directly.

## Make it yours

Tap the edit icon to open **Appearance**. Choose a background and font, drag readings into the order you want, and select a weather provider under **Weather Source**. Adjust text size and motion under **Accessibility**.

In **Settings**, choose the language, units and clock format. Set separate refresh schedules for the app and widget. Pull down on the forecast to refresh manually.

Use **Widget Editor** to preview a resizable home screen widget. Choose a transparent, dark or gold-bordered background and select the details you want at a glance.

## Install

1. Open the [latest release](https://github.com/Legitti/Weather-by-Legitti/releases/latest) on your Android device and download the **.apk** file under **Assets**.
2. Open the file and confirm installation. If Android asks, allow installs from your browser or file manager. You can revoke this permission afterward.
3. Tap the location at the top of the forecast to choose a place. Keep Android System WebView up to date.

To keep your saved places and preferences, install the signed APK over your existing copy. You can also use **Settings → Check Updates**. Use **Backup & Restore** to transfer settings and locations to another device.

## Weather data and privacy

Open-Meteo works without a key. Choose automatic model selection, ECMWF, DWD or NOAA, or use the Finnish Meteorological Institute (FMI) where available. Foreca and AccuWeather require personal API keys. AccuWeather also requires a license covering this use. Provider terms and limits apply.

Location permission is optional. The app saves places and forecasts locally and does not track your location in the background. Searches go to Open-Meteo. Weather providers receive the selected coordinates over HTTPS. FMI forecasts use Open-Meteo for supplemental data. The map requests visible tiles from [OpenStreetMap](https://www.openstreetmap.org/copyright). Update checks contact GitHub.

[Data sources and credits](GUIDE.md) · [Build on Linux](GUIDE.md#build-on-linux) · [Font Awesome](assets/FontAwesome.txt) · [Comfortaa](assets/OFL.txt) · [Quicksand](assets/Quicksand-OFL.txt)

## Suomeksi

[Avaa selainversio](https://weather.legitti.com/). Lisää se iPhonen Koti-valikkoon Safarin jakovalikosta.

Weather by Legitti on sääsovellus, jossa on musta AMOLED-tausta ja kultaiset korostukset. Napauta tuntia nähdäksesi sen säätilan tai avaa päivän tuntiennuste viikkoennusteesta. Voit tallentaa useita paikkoja ja vaihtaa niiden välillä pyyhkäisemällä.

**Ulkoasu**-valikossa voit valita taustan, fontin ja säätietojen lähteen sekä järjestää etusivun tiedot. Asetuksissa voit muokata pienoisohjelmaa, vaihtaa yksiköitä ja säätää tekstin kokoa. Voit myös tallentaa ennusteen kuvana ja jakaa sen ilman paikan nimeä.

[Lataa uusin versio](https://github.com/Legitti/Weather-by-Legitti/releases/latest) valitsemalla **Assets**-kohdasta APK-tiedosto. Asenna päivitys nykyisen sovelluksen päälle, jotta tallennetut paikat ja asetukset säilyvät.
