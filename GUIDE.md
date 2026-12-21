# Weather by Legitti 2.32

The fixed mountain scene follows the selected forecast’s local time, daylight flag, sunrise, sunset and current weather. Rain and snow fall over stationary ridgelines. Clouds and fog drift, stars twinkle and thunderstorms have a soft lightning glow. The scene changes with each forecast, pauses when the location panel opens or the document is hidden, and respects reduced motion in WebView. Offline, the scene matches the cached forecast. The widget remains transparent.
The curve uses white for snow, pale cyan for freezing precipitation and blue for rain or unspecified precipitation. It shows precipitation probability on a fixed 0–100% scale behind gold temperatures scaled to the visible forecast period. The hourly precipitation line and fill fade out at hours below 10%. Missing readings leave gaps. Percentages remain visible.
Created by Legitti. Open Settings and select English or Suomi under Language. The transition respects reduced motion. Provider credits are in Settings. Your choice is saved on the device.

Comfortaa is the default font and is bundled for offline use under the SIL Open Font License in assets/OFL.txt.

Install Weather-by-Legitti-2.32.apk on Android 8 or later with an up-to-date Android System WebView. Tap the city to find a town and save it. The app shows a default forecast until you choose a location. Open Settings and choose Metric or Imperial under Units. Tap a daily row for all its hours. Settings → Time format defaults to 24 h. Select 12 h for AM/PM. This choice is saved independently of language. Forecast times are local to the selected city. Offline data is labeled with the time saved on your device.

## Data

Weather by Legitti uses the Internet and optional approximate location access. The app sends searches to Open-Meteo geocoding and selected coordinates to the chosen forecast services via HTTPS. It keeps up to twelve recent locations and forecast snapshots in local WebView storage. Removing a saved place doesn't change the active forecast. Clear app storage to reset everything. No background location tracking, ads or analytics.

[Open-Meteo](https://open-meteo.com/) provides forecasts and geocoding using GeoNames. Data is adapted for display with unit conversion and weather symbols under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The free endpoint is for noncommercial use. Review [terms](https://open-meteo.com/en/terms) before distribution.

## Build on Linux

The Rust module in src/lib.rs parses forecasts, maps WMO codes, selects hours and converts units. Java handles the Android lifecycle, local assets and HTTPS. HTML, CSS and JavaScript draw the interface. No remote scripts are loaded.

Use stable Rust with the wasm32-unknown-unknown target, Java 21, Eclipse compiler ecj 3.38.0, Android SDK platform 34 and Build Tools 35.0.0. Add the build tools directory to PATH. Set ANDROID_JAR to the platform android.jar file and ECJ to the compiler jar. Set KEYSTORE to a private Android signing keystore with one entry and PASS to its password.

    rustup target add wasm32-unknown-unknown
    bash build.sh

The script builds and verifies Weather-by-Legitti-2.32.apk. The original signing key is excluded. Builds signed with another key require uninstalling the previous app, which removes saved data.

## Locations, font and widget

Tap the gear to choose Device or Comfortaa. The app remembers your choice. Android renders the home-screen widget in the system font.

Use my location requests approximate foreground access only on tap. Weather by Legitti uses a recent location or a single fix and rounds it to two decimal places. Once the forecast loads, Weather by Legitti remembers those coordinates. Tap again to replace them after traveling. Android devices without a fused or network location provider can use city search.

Open the app once after updating. Long-press the home screen and choose Widgets → Weather by Legitti. The widget starts at four columns by one row and supports resizing to two columns by four rows on compatible launchers. It shares the active location, language and units. The transparent 4×1 view shows current conditions, temperature, location and tomorrow’s outlook. Rain is labeled likely for a rain forecast with at least 60% maximum precipitation probability. Data over two hours old triggers a refresh reminder. Larger layouts use the same simplified design with a larger icon. Narrow one-row widgets hide the outlook. Android may defer scheduled updates for battery or network restrictions. Tap the widget to open the app.

## Icons

Font Awesome Free 6.7.2 by @fontawesome (https://fontawesome.com), Copyright 2024 Fonticons, Inc. Icons licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). SVG paths adapted for inline symbols and Android vectors. See assets/FontAwesome.txt.

## Settings

Tap the gear to change font, temperature units, animations and independent app and widget refresh intervals. The app defaults to 15 minutes while visible and the widget to one hour. Choose 15 or 30 minutes, 1, 2, 3 or 6 hours, or Manual. In Manual the app reopens the last cached forecast when available. Tap the refresh arrow or choose a location for fresh data. The widget also receives updates from the app even if its own automatic checks are disabled.

The widget uses Android JobScheduler. ACCESS_NETWORK_STATE permits network-constrained jobs on Android 14 and newer. RECEIVE_BOOT_COMPLETED lets Android retain the scheduled job after restart. Removing the last widget or choosing Manual for the widget cancels that job. No background location access is requested.

Tap the pencil beside your saved GPS location to name it. The label is stored locally. Clear it and save to restore the default. A new GPS fix at the same rounded coordinates retains your name.
The heading shows the local weekday. Wind appears below the feels-like temperature. Metric uses °C, m/s and hPa. Imperial uses °F, mph and inHg. The widget follows the temperature setting. Direction indicates where the wind comes from. Pressure is adjusted to sea level.
Each hourly column shows 10-meter wind speed below precipitation probability. Older cached forecasts show a dash until refreshed.

## Weather source
Settings → Weather source changes the forecast for the app and widget after a successful download. Open-Meteo Best Match remains the default. ECMWF IFS, DWD ICON and NOAA GFS are served by Open-Meteo. The free endpoint is for noncommercial use and subject to provider limits. These options and FMI work without a personal API key.

FMI uses Finnish Meteorological Institute open data (https://en.ilmatieteenlaitos.fi/open-data, CC BY 4.0) from the edited forecast. In FMI mode the selected coordinates go to both Open-Meteo and opendata.fmi.fi. Hourly FMI values replace available fields, using the current hour for current conditions. Daily extremes, highest precipitation probability and weather codes are derived from those hours. Open-Meteo provides UV, daylight, time zone and fallback fields. The app keeps the previous source if the new one cannot load. Switch to Open-Meteo for locations outside FMI coverage.


Foreca is an optional direct API integration. For noncommercial use, request a personal key at https://business.foreca.com/weather-api/free-weather-api and enter it under Settings → Weather source → Foreca. Foreca receives the coordinates and the key over HTTPS for current, hourly and daily forecasts. The key is stored in app-private SharedPreferences on the device. Select a different source, tap Manage Foreca key and then Remove key to delete the key. Forecast data may remain in the offline cache. Foreca symbols are converted to the app’s nearest matching condition. See https://developer.foreca.com/docs/point-forecasts for the provider’s schema.
The Day length graph in Today's Details uses the selected forecast's local sunrise and sunset. Its marker shows the forecast time. If both events are unavailable, a full day of consistent hourly daylight flags can indicate midnight sun or polar night.


## Saved places and updates

Use the up and down arrows beside your saved places to set their order. Swipe sideways on the current conditions to move between places. The hourly chart scrolls independently.

While open, the app checks GitHub’s public latest release endpoint once a day. GitHub receives a standard HTTPS request with the app version and your network address. No weather location or Foreca key is included. Settings → App updates lets you check manually. A newer stable version opens a prompt with a link to the release. Download the signed APK under Assets and confirm installation in Android. The app never installs updates automatically.


## Widget editor

Open Settings → Widget editor to preview a 4 × 1 widget using the current forecast over a sample wallpaper. Choose Clear, Smoked, Black or Gold border. Gold border pairs a black background with a rounded #F9B420 outline. Temperature text can be white or gold independently. Show tomorrow’s forecast, current conditions or today’s high and low, or hide the extra field. The weather icon, location, wind speed and unit suffix have independent switches. Wind follows the selected units (m/s or mph) and is hidden on narrow, short layouts.

**Apply to all widgets** saves these choices for existing and future widgets on this device. **Reset** previews the defaults. Apply to confirm them, or close the editor to discard changes. The launcher controls the final size. Narrow layouts may omit extra information, and a stale forecast can display a refresh reminder.

In Settings → App updates, tap the GitHub logo or repository URL to open the project. The gold button checks for a newer stable release.

## Hourly previews

Tap an hour in the next 24 hours or in an expanded day to preview its weather and sky. Tap Now to return to live conditions. The widget and today’s details continue to show current information.
