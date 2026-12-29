# Weather by Legitti 2.87

[Latest stable APK](https://github.com/Legitti/Weather-by-Legitti/releases/download/v2.87/Weather-by-Legitti-2.87.apk) · [Changes since v2.29](docs/CHANGELOG.md) · [Suomeksi](README.md#suomeksi)

## Install and update

Install the APK on Android 8.0 or later with an up-to-date Android System WebView. Allow installation from your browser or file manager if Android requests it. You can revoke this permission afterward. Install over an official older version to keep your data. Open the app once after updating.

Install the signed APK over your existing installation to keep your saved locations and settings.

While open, the app checks GitHub’s public latest release endpoint once a day. GitHub receives a standard HTTPS request with the app version and your network address. No weather location or Foreca key is included. Under **Settings → Check Updates**, tap **Patch Notes** to read about the installed version offline. When a new release is found, the update prompt shows its GitHub notes. Tap **Later** to dismiss it. Tap **What’s New** in Check Updates to read the new version’s notes again during that session. Finnish notes are shown when the release includes a Suomeksi section. When a newer stable release includes a matching APK, tap **Install Update** to download it inside the app. Weather by Legitti checks the package name, release version, build number and signing certificate. Android may ask you to allow installs from this app before you confirm installation. **View on GitHub** opens the release notes and asset list. The app never installs updates automatically.

## Locations

Tap **Choose on Map** in Locations to start at the active forecast, or use the map icon beside a search result. Tap a point or drag the map under the gold pin. Pinch or use + and − to zoom. The target button returns to the starting point. Give the point a name and tap **Save Location**. Back cancels the selection. This does not request GPS access.

Tap the location in the header to search. Choose a result to load and save its forecast. The app remembers up to twelve places. Tap the pencil to rename a saved result or a GPS location. Clear the name and save to restore the original label. Renaming changes the local label and widget, leaving the coordinates intact.

Use my location requests approximate foreground access only on tap. Weather by Legitti uses a recent location or a single fix and rounds it to two decimal places. Once the forecast loads, Weather by Legitti remembers those coordinates. Tap again to replace them after traveling. Android devices without a fused or network location provider can use city search.

Hold a saved place or its six-dot handle, drag it to the desired position, then release to save. Tap the handle to show up and down arrows instead. Swipe sideways on the current conditions to move between places. The hourly chart scrolls independently.

## Forecasts

Tap a column in **Hourly forecast** to preview the temperature, conditions, wind, high and low, and apparent temperature when supplied. The heading shows the selected local weekday and time. Tap **Now** or the selected column to return. Today's details and the widget continue to show current conditions.

Tap a **Weekly forecast** row for the full day. Only one day opens at a time. Tap any hour inside it to preview that hour at the top. The expanded date uses weekday and DD.MM.

Rain icons start with one, two or three drops according to intensity. At 50% chance or higher they show at least two drops, and at 80% they show three. For example, light rain at 99% shows three silver drops. Snowflake count follows intensity. Sleet combines drops and flakes. Under a cloud, silver marks indicate light or moderate precipitation and gold indicates heavy rain or snow. The separate drop beside a rain percentage turns gold at 50% regardless of intensity. The percentage shows probability separately and is bold from 50% upward. Only one day in the weekly forecast opens at a time.

Tap the edit icon in the main header to open **Appearance**. Choose Dynamic, City, Black or Eclipse for the home cover. The preview shows sample lighting with your forecast temperature, weather icon and selected readings. Turn on Show Weekly Dates to add day and month below each weekday. These choices are independent of share card settings.

The hourly wave shows precipitation probability on a fixed 0–100% scale. Blue means rain, white means snow and pale blue means sleet. Dry hours use narrower columns. The wave collapses when all visible chances are below 10% or unavailable. The amount row collapses when no visible hour has an amount at or above the display threshold. Temperatures appear in white above the curve. The hourly precipitation line and fill fade out at hours below 10%. Missing readings leave gaps. Percentages remain visible.

The number below each hourly percentage is the forecast precipitation total for that hour in millimeters or inches. Snow and sleet use their liquid equivalent. Open-Meteo supplies this field for its models and the FMI combination. Foreca supplies its hourly accumulation when available. A dash means the provider or cached forecast lacks a reading. Amounts below 0.1 mm or 0.01 in are hidden. Refresh once after updating to fetch amounts for older saved forecasts.

The Day length graph in Today's Details uses the selected forecast's local sunrise and sunset. Its marker shows the forecast time. If both events are unavailable, a full day of consistent hourly daylight flags can indicate midnight sun or polar night.

The mountain sky follows local daylight and weather. Hourly changes crossfade in place. Rain and snow build up and fade away gradually. Turning off weather animations or enabling reduced motion replaces falling particles with still mist and light. The footer shows when the forecast was last updated.

## Accessibility

Open **Settings → Accessibility → Text Size** to adjust app text from 90% to 130% in steps of five percentage points. Tap **Default Size** to return to 100%. This setting leaves the widget and exported image sizes unchanged.

## Local Time

When a place is in another time zone, switch on **Local Time** in **Appearance → Home Screen Details** or **Share Forecast**. Each menu remembers its choice. The clock shows the current time there even when you preview a future hour. If the time zone is unknown or matches your device, the option stays hidden.

## Share a forecast

Choose a **Card Background** to preview Dynamic, City, Black or Eclipse. City draws a waterfront skyline with lighting and precipitation based on the forecast. The app remembers your choice.

Tap the share icon beside the edit icon to preview a PNG. Turn off **Show Day Name** to use the location as the headline. Date and location switches remain independent. A selected hour stays visible. In Weather Details, tap a tile to select it or hold and drag to rearrange it. The share order is saved separately. Use Home Screen Details restores your home selection and order. Under Main Forecast, turn off Weather Icon to center the temperature and condition without the large symbol. Hourly, weekly and detail icons are unaffected. Tap the preview to enlarge it. Pinch or use the plus and minus buttons to zoom, drag to pan, and tap the percentage to fit the full card. Close the viewer or press Back to resume editing. The entire preview stays pinned while you scroll through the options. Tall cards scale to fit the screen without changing the exported image. Expand **Weather Details** to select readings for this image. Weekly gold bars show each day’s low-to-high range on a common scale. A dot means the high and low are equal. **High / Low** adds separate daily high and low temperatures. **Show Icons** toggles gold icons beside the values and saves your preference for future shares. The first preview uses your home screen readings and any expanded day. **Use Home Screen Details** restores the readings without closing the preview. Hide the location or main forecast, add 6 or 12 hours, or choose individual days. The app saves your choices as you edit, even if you leave without sharing. Selected days follow their position in the forecast, so tomorrow always means the next day.

Select an hour before sharing to show its local forecast time beside the weekday, even on a weekly-only card. Choose **Now** to omit that time. **Show °C or °F** controls the unit on every shared card independently of the home screen and widget. With **Main Forecast** off, the unit appears beside the provider or in the top right if the provider is hidden. **Show Date** controls the header badge. Turn off **Show Location** to hide the place name. **Weekly Dates** controls dates under weekdays. Turn off **Show Clock Times** to use offsets in the hourly rows. Turn off **Weather Provider** to hide the provider and center the Weather by Legitti credit.

Tap **Save Image** to keep a full-resolution copy of the card. On Android 10 and newer, look in **Pictures → Weather by Legitti**. On Android 8 and 9, choose a local destination in the system file picker. Saving and sharing use the same PNG, regardless of preview zoom.

Tap **Share** to choose an Android app. The picture is rendered locally and includes the place label only if enabled. No coordinates or API keys are attached. A temporary copy stays in the app cache. Sharing again clears copies older than a day.

## Appearance

Select **Sunrise / Sunset** in **Home Screen Details** to show just the gold horizon icon and time, even with Show Icons off. Screen readers also announce the event name. Previous Sunrise and Sunset selections now share a single tile you can move or switch off. During the day it shows sunset. At night it shows the next sunrise, including the following morning after sunset. An hourly preview uses the selected hour. Today’s Details still shows both. Share Forecast keeps separate choices for sunrise and sunset.

Tap the edit icon in the main header and scroll to **Home Screen Details** to preview and choose which readings appear below the current conditions. Turn on **Show °C or °F** to display the unit in the main view and hourly previews. Tap a tile to show or hide a reading. Turn off **Show Icons** to keep your readings and hide optional icons, including in hourly previews. The horizon icon stays visible. This setting is independent of **Show Icons** in Share Forecast. Hold and drag any tile into place. The preview follows the order of the selected tiles. You can also focus a tile and press the arrow keys. Changes save automatically. **Restore Defaults** brings back High / Low, Feels Like and Wind Speed with icons. Refresh the forecast if the cached data lacks new readings. Availability varies by weather source.

**Font** in Settings or Appearance defaults to Comfortaa. Choose Quicksand for the app, share cards and widget, or Device to use your system font in the app. Both bundled fonts work offline.

Dynamic covers use the selected location’s clock and daily sunrise and sunset times. The live scene updates every minute, even between forecast refreshes. When previewing an hour, the scene uses that hour and its date instead.

Location search results show municipality and region where available, plus coordinates to distinguish places with the same name.

## Settings

- **Language** switches between English and Suomi. Finnish day length uses Finnish hour and minute forms.
- **Units** controls temperature, wind, gusts and pressure. Metric uses °C, m/s and hPa. Imperial uses °F, mph and inHg.
- **Time Format** defaults to 24 h. Select 12 h for AM/PM independently of the language.
- **Accessibility → Weather Animations** controls the background and interface transitions.

### Refresh Intervals

To refresh manually, pull down at the top of the main forecast. Release when the gold ring fills. Release earlier to cancel. Horizontal gestures still scroll the hourly forecast and switch saved locations.

The app defaults to 15 minutes while visible and the widget to one hour. Choose 15 or 30 minutes, 1, 2, 3 or 6 hours, or Manual. In Manual the app reopens the last cached forecast when available. Pull down or choose a location for fresh data. The widget also receives updates from the app even if its own automatic checks are disabled. Android may defer widget updates to conserve power or wait for a network.

The widget uses Android JobScheduler. ACCESS_NETWORK_STATE permits network-constrained jobs on Android 14 and newer. RECEIVE_BOOT_COMPLETED lets Android retain the scheduled job after restart. Removing the last widget or choosing Manual for the widget cancels that job. No background location access is requested.

## Widget Editor

Long-press the home screen and choose **Widgets → Weather by Legitti**. Start with 4 × 1 or resize to a taller layout such as 2 × 4 on compatible launchers. Tap the widget to open the app. It shares the active place, language, provider and units. Widget layouts request Quicksand when selected and Comfortaa otherwise. Rendering depends on the launcher.

Open Settings → Widget Editor to preview the current forecast over a sample wallpaper. Drag the gold corner or tap the horizontal and vertical size controls to try 2–5 columns and 1–4 rows. The sample adapts as you edit. The launcher controls the actual widget size and grid spacing. Choose Clear, Smoked, Black or Gold Border. Gold Border pairs a black background with a rounded #F9B420 outline. Under Temperature Color, choose White or Number Only. Existing Gold selections automatically use Number Only. Number Only colors the temperature value gold and leaves the degree sign and unit white. Use Extra Information to show tomorrow’s forecast, current conditions, today’s high and low, the next sunrise or sunset, feels-like temperature or humidity. At widths of 280 dp and above, Tomorrow uses a single line with a compact condition and the precipitation probability when applicable. Select Hidden to remove the extra field. The weather icon, location, wind speed and unit suffix have independent switches. Wind follows the selected units (m/s or mph) and is hidden on narrow, short layouts.

Under **Extra Information**, **Sunrise / Sunset (Auto)** shows the next event at the forecast location. Previous fixed and combined widget selections now switch automatically. Only the time and gold horizon icon appear, even with Icons off. Sunrise has rays and sunset has reflections below the horizon. Screen readers announce the event name and time. The widget uses cached solar times even with manual weather refresh. Android may defer updates while asleep. If the forecast has no upcoming solar times, refresh the forecast or check again later.

The location pin is always gold when the location is visible. **Icons** adds gold icons to Extra Information and Wind Speed. The main weather symbol keeps its original colors.

**Apply to all widgets** saves these choices for existing and future widgets on this device. **Reset** previews the defaults. Apply to confirm them, or close the editor to discard changes. The launcher controls the final size. Narrow layouts may omit extra information, and a stale forecast can display a refresh reminder.

## Weather Source

Settings → Weather Source changes the forecast for the app and widget after a successful download. Open-Meteo Best Match remains the default. ECMWF IFS, DWD ICON and NOAA GFS are served by Open-Meteo. The free endpoint is for noncommercial use and subject to provider limits. These options and FMI work without a personal API key.

FMI uses Finnish Meteorological Institute open data (https://en.ilmatieteenlaitos.fi/open-data, CC BY 4.0) from the edited forecast. In FMI mode the selected coordinates go to both Open-Meteo and opendata.fmi.fi. Hourly FMI values replace available fields, using the current hour for current conditions. Daily extremes, highest precipitation probability and weather codes are derived from those hours. Open-Meteo provides UV, daylight, time zone and fallback fields. The app keeps the previous source if the new one cannot load. Switch to Open-Meteo for locations outside FMI coverage.

Foreca is an optional direct API integration. For noncommercial use, request a personal key at https://business.foreca.com/weather-api/free-weather-api and enter it under Settings → Weather Source → Foreca. Foreca receives the coordinates and the key over HTTPS for current, hourly and daily forecasts. The key is stored in app-private SharedPreferences on the device. The app reuses a saved key when you switch back. Select a different source, tap Manage Foreca key and then Remove key to delete the key. Forecast data may remain in the offline cache. Foreca symbols are converted to the app’s nearest matching condition. See https://developer.foreca.com/docs/point-forecasts for the provider’s schema.

AccuWeather requires a [license covering this app](https://developer.accuweather.com/terms-of-use) and a [Core Weather key](https://developer.accuweather.com/). Check your agreement before using or sharing forecasts. Each full refresh makes four requests for location lookup, current conditions, 12 hourly forecasts and five daily forecasts. Consider your quota when setting app and widget intervals. Coordinates are sent to AccuWeather over HTTPS. The key stays in app-private preferences and is sent as a bearer token. AccuWeather forecasts use only this provider’s data and retain attribution on share cards.

## Backup and restore

Open **Settings → Backup & Restore → Export** and choose where Android should save the JSON file. It includes your active location, saved locations in order, custom names, app preferences, widget style and refresh interval, and share card options. By default, the file contains unencrypted coordinates and excludes API keys. Keep it private. Cached forecasts and Android permissions are always excluded.

With a saved Foreca or AccuWeather key, turn on **Include API Keys** before exporting. Enter and confirm a unique password of at least 12 characters. This encrypts the whole file using AES-256-GCM and PBKDF2-HMAC-SHA256 with 600,000 iterations. Store the password separately. Losing it makes the encrypted backup unreadable. The switch resets after export.

Choose **Import** and select a backup. Check for the confirmation that the backup is loaded. Changes take effect only after you tap **Restore**. For encrypted backups, enter the password and tap **Unlock**. Choose which categories to restore. The API Keys option replaces keys for providers included in the backup and leaves other keys alone. **Restore** replaces the selected categories and reloads the app. Restoring locations also changes the active location. Restoring settings alone preserves the provider keys already on this device. If a required key is missing, the app uses Open-Meteo until you configure the provider again. **Cancel** leaves your data unchanged.

## Data

Weather by Legitti uses the Internet and optional approximate location access. Opening the map requests tiles for the visible area from [OpenStreetMap](https://www.openstreetmap.org/copyright). The tile server receives the requested area and your IP address. Map names stay on your device. The map uses the bundled [Leaflet](assets/Leaflet-LICENSE.txt) library. The app sends searches to Open-Meteo geocoding and selected coordinates to the chosen forecast services via HTTPS. It keeps up to twelve recent locations and forecast snapshots in local WebView storage. Removing a saved place doesn't change the active forecast. Clear app storage to reset everything. No background location tracking, ads or analytics.

[Open-Meteo](https://open-meteo.com/) provides forecasts and geocoding using GeoNames. Data is adapted for display with unit conversion and weather symbols under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The free endpoint is for noncommercial use. Review [terms](https://open-meteo.com/en/terms) before distribution.

## Icons and fonts

Font Awesome Free 6.7.2 by @fontawesome (https://fontawesome.com), Copyright 2024 Fonticons, Inc. Icons licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). SVG paths adapted for inline symbols and Android vectors. See assets/FontAwesome.txt.

Comfortaa and Quicksand are bundled under the SIL Open Font License. See assets/OFL.txt and assets/Quicksand-OFL.txt.

## Build on Linux

The Rust module in src/lib.rs parses forecasts, maps WMO codes, selects hours and converts units. Java handles the Android lifecycle, local assets and HTTPS. HTML, CSS and JavaScript draw the interface. No remote scripts are loaded.

Use stable Rust with the wasm32-unknown-unknown target, Java 21, Eclipse compiler ecj 3.38.0, Android SDK platform 34 and Build Tools 35.0.0. Add the build tools directory to PATH. Set ANDROID_JAR to the platform android.jar file and ECJ to the compiler jar. Set KEYSTORE to a private Android signing keystore with one entry and PASS to its password.

    rustup target add wasm32-unknown-unknown
    bash build.sh

The script builds and verifies Weather-by-Legitti-2.87.apk. The original signing key is excluded. Builds signed with another key require uninstalling the previous app, which removes saved data.
