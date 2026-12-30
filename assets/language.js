'use strict';
let lang=localStorage.lang==='fi'?'fi':'en';
const finnish={
 'Pull to refresh':'Päivitä vetämällä','Release to refresh':'Päivitä vapauttamalla','Refreshing…':'Päivitetään…',
 'Appearance':'Ulkoasu','Home Cover':'Kansikuva','Show Weekly Dates':'Näytä viikkoennusteen päivämäärät',
 'Readings':'Tiedot','Provider':'Palvelu','Personal API key':'Henkilökohtainen API-avain',
 'Manage key':'Hallitse avainta','Invalid API key.':'Virheellinen API-avain.',
 'AccuWeather developer portal':'AccuWeatherin kehittäjäportaali','AccuWeather API key':'AccuWeatherin API-avain',
 'Requires a license covering this app and Core Weather access. 12 hours · 5 days · 4 requests per refresh.':'Edellyttää sovelluksen kattavaa lisenssiä ja Core Weather -käyttöoikeutta. 12 h · 5 päivää · 4 pyyntöä päivitystä kohti.',
 '12 hours · 5 days · 4 requests per refresh.':'12 h · 5 päivää · 4 pyyntöä päivitystä kohti.',
 'Check your AccuWeather key, plan and connection.':'Tarkista AccuWeatherin avain, tilaus ja yhteys.',
 'Next 12 Hours':'Seuraavat 12 h','5-Day Forecast':'5 päivän ennuste',
 'No hourly data for this day.':'Tälle päivälle ei ole tuntiennustetta.',
 'Nordic forecasts with Open-Meteo data.':'Pohjoismainen ennuste ja Open-Meteon lisätiedot.',
 'Save Image':'Tallenna kuva','Saving…':'Tallennetaan…','Saved':'Tallennettu',
 'Could not save the image. Check available storage and try again.':'Kuvan tallennus epäonnistui. Tarkista vapaa tila ja yritä uudelleen.',
 'Choose on Map':'Valitse kartalta','Map location':'Karttasijainti','Save Location':'Tallenna sijainti',
 'Tap or drag the map to position the pin.':'Siirrä merkkiä napauttamalla tai vetämällä karttaa.',
 'Return to starting point':'Palaa lähtöpisteeseen','Name this location':'Anna sijainnille nimi',
 'Map unavailable. Check your connection.':'Karttaa ei voi ladata. Tarkista verkkoyhteys.',
 'Retry Map':'Yritä uudelleen',
 "Show Date":'Näytä päivämäärä','Show Location':'Näytä sijainti','Weekly Dates':'Näytä päivämäärät',
 'Show Clock Times':'Näytä kellonajat',
 'Weather Details':'Sään tiedot','Card Background':'Kortin tausta','Weather Provider':'Säätietojen lähde',
 'Local Time':'Paikallisaika','Card Style':'Kortin tyyli','Dynamic':'Dynaaminen','Aurora':'Revontulet','Eclipse':'Pimennys','City':'Kaupunki','Show Day Name':'Näytä viikonpäivä','Patch Notes':'Julkaisutiedot',
 'Only in another time zone':'Vain eri aikavyöhykkeellä',
 'Accessibility':'Esteettömyys','Text Size':'Tekstin koko','Default Size':'Oletuskoko',
 'Increase text size':'Suurenna tekstiä','Decrease text size':'Pienennä tekstiä',
 'Install Update':'Asenna päivitys','Downloading…':'Ladataan…','Verifying Update…':'Tarkistetaan päivitystä…',
 'Allow installs from Weather by Legitti to continue.':'Salli asennukset Weather by Legitti -sovelluksesta jatkaaksesi.',
 'Confirm installation in Android.':'Vahvista asennus Androidissa.',
 'Installation canceled.':'Asennus peruutettu.','Installation permission required.':'Asennuslupa tarvitaan.',
 'Update failed. Try again or use GitHub.':'Päivitys epäonnistui. Yritä uudelleen tai käytä GitHubia.',
 'Update installed.':'Päivitys asennettu.','Hourly Times':'Kellonajat',

 'Home Screen Details':'Aloitusnäytön tiedot',
 'Show Icons':'Näytä kuvakkeet',
 'Enlarge forecast':'Suurenna ennustekuva','Zoom in':'Lähennä','Zoom out':'Loitonna','Fit image':'Sovita kuva',
 'Icons':'Kuvakkeet','High':'Ylin','Low':'Alin',
 'Use Home Screen Details':'Käytä etusivun tietoja',
 'Date':'Päiväys','Time':'Aika',
 'Share Forecast':'Jaa ennuste','Share':'Jaa','Main Forecast':'Pääennuste',
 'Location Name':'Paikan nimi','Choose Days':'Valitse päivät','All Days':'Kaikki päivät','Clear Days':'Poista valinnat',
 '6 Hours':'6 tuntia','12 Hours':'12 tuntia','Off':'Pois','Forecast image':'Ennustekuva',
 'Select a forecast or a day.':'Valitse ennuste tai päivä.','Unable to share the image.':'Kuvan jakaminen epäonnistui.',
 'Day Length':'Päivän pituus',
 'Sleet':'Räntää','Last updated':'Päivitetty viimeksi','Weather information updated':'Säätiedot päivitetty','Offline':'Ei yhteyttä',
 'Get a free Foreca key':'Hanki maksuton Foreca-avain','Remove key':'Poista avain',
 'Noncommercial use. Your key stays on this device and is sent only to Foreca.':'Ei-kaupalliseen käyttöön. Avain säilytetään laitteella ja lähetetään vain Forecalle.',
 'Foreca API key':'Forecan API-avain','Use key':'Käytä','Check your Foreca key and connection.':'Tarkista Foreca-avain ja verkkoyhteys.',
 'Select another source before removing the key.':'Valitse toinen lähde ennen avaimen poistamista.',
 'Weather Source':'Säätietojen lähde',
 'FMI uses Nordic forecasts supplemented by Open-Meteo. ECMWF, DWD and NOAA use Open-Meteo. The widget follows this setting.':'Open-Meteo täydentää Ilmatieteenlaitoksen pohjoismaisia ennusteita ja välittää ECMWF:n, DWD:n ja NOAA:n ennusteet. Valinta koskee myös pienoisohjelmaa.',
 'Source unavailable here. Kept your previous source.':'Lähde ei ole käytettävissä tässä sijainnissa. Aiempi valinta säilytettiin.',

 'Wind direction':'Tuulen suunta','Wind gusts':'Puuskat','Air pressure':'Ilmanpaine','Cloud cover':'Pilvisyys',
 'Freezing rain':'Jäätävää sadetta','Freezing drizzle':'Jäätävää tihkua','Precip. chance':'Sateen todennäköisyys',
 'Snow Chance':'Lumisateen mahdollisuus','Wintry Mix Chance':'Sekasateen mahdollisuus',
 'Freezing Rain Chance':'Jäätävän sateen mahdollisuus','Freezing Drizzle Chance':'Jäätävän tihkun mahdollisuus',
 'Language':'Kieli','Time Format':'Aikamuoto',
 'Sunny':'Aurinkoista','Clear night':'Selkeä yö','Partly cloudy':'Puolipilvistä','Cloudy':'Pilvistä',
 'Fog':'Sumua','Drizzle':'Tihkusadetta','Rain':'Vesisadetta','Snow':'Lumisadetta','Showers':'Sadekuuroja',
 'Thunderstorms':'Ukkosta','Unavailable':'Ei tietoja','Now':'Nyt','Today':'Tänään','Feels like':'Tuntuu kuin',
 'Hourly Forecast':'Tuntiennuste','Next 24 Hours':'Seuraavat 24 h','Weekly Forecast':'Viikkoennuste',
 'Low / High':'Alin / Ylin',"Today's Details":'Tänään','Humidity':'Ilmankosteus','Wind':'Tuuli','Wind Speed':'Tuulen nopeus',
 'Peak UV Index':'Suurin UV-indeksi','Rain Chance':'Sateen todennäköisyys','Sunrise / Sunset (Auto)':'Nousu / lasku (auto)','Sunrise & Sunset':'Nousu ja lasku','Sunrise':'Auringonnousu','Sunset':'Auringonlasku',
 'Forecast at':'Ennuste klo','Local time in':'Paikallisaika ·','Weather by':'Säätiedot','Locations by':'Paikkatiedot',
 'Choose what appears below the temperature on the home screen.':'Valitse, mitkä tiedot näkyvät etusivulla lämpötilan alla.',
 'selected':'valittu','Forecast Details':'Ennusteen tiedot','High / Low':'Ylin / Alin','Feels Like':'Tuntuu kuin',
 'Hourly Amount':'Tunnin sademäärä','Precipitation Chance':'Sateen todennäköisyys','Wind Direction':'Tuulen suunta',
 'Wind Gusts':'Puuskat','Air Pressure':'Ilmanpaine','Cloud Cover':'Pilvisyys',
 'Restore Defaults':'Palauta oletukset','No details':'Ei lisätietoja',
 'Widget Editor':'Pienoisohjelman muokkaus','Background':'Tausta','Clear':'Läpinäkyvä','Smoked':'Tumma','Black':'Musta','Gold Border':'Kultareunus',
 'Temperature Color':'Lämpötilan väri','Gold':'Kulta','Number Only':'Vain numero','White':'Valkoinen','Extra Information':'Lisätiedot',
 'Tomorrow':'Huomenna','Conditions':'Säätila','High and low':'Ylin ja alin','Hidden':'Piilotettu',
 'Location':'Sijainti','Weather Icon':'Sääkuvake','Show °C or °F':'Näytä °C tai °F',
 'Reset':'Palauta','Apply to all widgets':'Käytä kaikissa','Could not save widget settings.':'Tallennus epäonnistui.',
 '4 × 1 preview · Narrow widgets may hide extra information.':'4 × 1 -esikatselu · Kapeassa koossa lisätiedot voivat jäädä piiloon.',
 'Widget updated':'Pienoisohjelma päivitetty','Search locations':'Hae paikkakuntia','Locations':'Paikkakunnat',
 'Close':'Sulje','Search city or town':'Hae paikkakuntaa','Search':'Hae','Saved locations':'Tallennetut paikkakunnat',
 'Forget ':'Poista ','Enter at least two characters.':'Kirjoita vähintään kaksi merkkiä.','Searching…':'Haetaan…',
 'No matches. Try another spelling.':'Ei tuloksia. Kokeile toista kirjoitusasua.',
 'Search unavailable. Try again.':'Haku ei onnistu. Yritä uudelleen.',
 'Update Android System WebView and reopen Weather by Legitti to load forecasts.':'Päivitä Android System WebView ja avaa Weather by Legitti uudelleen.',
 'Updating ':'Päivitetään · ','Couldn’t update ':'Päivitys epäonnistui · ',
 '. Check your connection and pull down to refresh or choose a city.':'. Tarkista verkkoyhteys ja päivitä sää vetämällä alaspäin tai valitse paikkakunta.',
 'Offline · Saved ':'Ei yhteyttä · Tallennettu ','Temperature':'Lämpötila'
};
const tr=s=>{if(s==='Skyline')s='City';return lang==='fi'?(finnish[s]??s):s};
const locale=()=>lang==='fi'?'fi-FI':'en-US';
let statusText=()=>'';
function statusMessage(fn){
 statusText=fn;
 if(fn())$('#opening').hidden=true;
 $('#status').textContent=fn();
}
function localize(){
 document.documentElement.lang=locale();
 $('#share').setAttribute('aria-label',tr('Share Forecast'));
 $('#settings').setAttribute('aria-label',tr('Settings'));
 $('#languageLabel').textContent=tr('Language');
 $('#english').setAttribute('aria-pressed',lang==='en');
 $('#finnish').setAttribute('aria-pressed',lang==='fi');
 for(const [id,key] of Object.entries({place:'Search locations',appearance:'Appearance',close:'Close',query:'Search city or town',find:'Search'}))
  $('#'+id).setAttribute('aria-label',tr(key));
 $('#query').placeholder=tr('Search city or town');
 $('#panel strong').textContent=tr($('#panel').dataset.page||'Locations');
 $('#weather').textContent=tr('Weather by');
 $('#locations').textContent=tr('Locations by');

 $('#status').textContent=statusText();
}
Object.assign(finnish,{
 'Font':'Fontti','Device':'Laite','Metric':'Metrinen','Imperial':'Imperial','Units':'Yksiköt',
 'Done':'Valmis','Choose details below the temperature.':'Valitse lämpötilan alla näkyvät tiedot.',
 'Reorder':'Vaihda järjestystä','Hold and drag to reorder. Tap the handle for arrows.':'Pidä pohjassa ja vedä. Näet nuolet napauttamalla kahvaa.',
 'Move up':'Siirrä ylös','Move down':'Siirrä alas','Manage Foreca key':'Hallitse Foreca-avainta',
 'Download APK':'Lataa APK','Check Updates':'Tarkista päivitykset','Check Now':'Tarkista nyt','Checking…':'Tarkistetaan…',
 'You’re up to date.':'Käytössäsi on uusin versio.','Couldn’t check for updates.':'Päivitysten tarkistus epäonnistui.',
 'Update available':'Päivitys saatavilla','Later':'Myöhemmin','View on GitHub':'Avaa GitHubissa',
 'Checks GitHub daily when the app is open.':'Tarkistaa päivitykset GitHubista päivittäin sovelluksen ollessa auki.','Use my location':'Käytä sijaintiani',
 'My Location':'Oma sijainti',
 'Saves your approximate location once. No background tracking.':'Likimääräinen sijaintisi tallennetaan kerran. Ei taustaseurantaa.',
 'Finding your location…':'Haetaan sijaintiasi…',
 'Location permission denied. Allow it in Android settings or search for a city.':'Sijaintilupaa ei myönnetty. Salli sijainti Androidin asetuksista tai hae paikkakuntaa.',
 'Location unavailable. Turn on location services or search for a city.':'Sijaintia ei saatu. Ota sijaintipalvelut käyttöön tai hae paikkakuntaa.'
});
Object.assign(finnish,{
 'Settings':'Asetukset','Refresh Intervals':'Päivitysvälit','App':'Sovellus','Widget':'Pienoisohjelma','Manual':'Manuaalinen',
 'Weather Animations':'Sääanimaatiot','Saved at ':'Tallennettu ',
 'Motion also follows your device’s reduced motion setting.':'Animaatiot noudattavat myös laitteen liikkeen vähentämisen asetusta.',
 'The app checks while open. Android may delay widget updates to save battery. Refreshing the app also updates the widget.':'Sovellus päivittyy ollessaan auki. Android voi viivästyttää pienoisohjelman päivityksiä akun säästämiseksi. Sovelluksen päivitys päivittää myös pienoisohjelman.',
 'Could not save this interval. Try again.':'Päivitysvälin tallennus epäonnistui. Yritä uudelleen.'
});
Object.assign(finnish,{
 'Rename location':'Nimeä sijainti uudelleen','Cancel':'Peruuta','Save':'Tallenna',
 'Leave blank to restore the default name.':'Palauta oletusnimi jättämällä kenttä tyhjäksi.'
});
