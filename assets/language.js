'use strict';
let lang=localStorage.lang==='fi'?'fi':'en';
const finnish={
 'Day length':'Päivän pituus',
 'Sleet':'Räntää','Last updated':'Päivitetty viimeksi','Weather information updated':'Säätiedot päivitetty','Offline':'Ei yhteyttä',
 'Get a free Foreca key':'Hanki maksuton Foreca-avain','Remove key':'Poista avain',
 'Noncommercial use. Your key stays on this device and is sent only to Foreca.':'Ei-kaupalliseen käyttöön. Avain säilytetään laitteella ja lähetetään vain Forecalle.',
 'Foreca API key':'Forecan API-avain','Use key':'Käytä','Check your Foreca key and connection.':'Tarkista Foreca-avain ja verkkoyhteys.',
 'Select another source before removing the key.':'Valitse toinen lähde ennen avaimen poistamista.',
 'Weather source':'Säätietojen lähde',
 'FMI uses Nordic forecasts supplemented by Open-Meteo. ECMWF, DWD and NOAA use Open-Meteo. The widget follows this setting.':'Open-Meteo täydentää FMI:n pohjoismaisia ennusteita ja välittää ECMWF:n, DWD:n ja NOAA:n ennusteet. Valinta koskee myös pienoisohjelmaa.',
 'Source unavailable here. Kept your previous source.':'Lähde ei ole käytettävissä tässä sijainnissa. Aiempi valinta säilytettiin.',

 'Wind direction':'Tuulen suunta','Wind gusts':'Puuskat','Air pressure':'Ilmanpaine','Cloud cover':'Pilvisyys',
 'Freezing rain':'Jäätävää sadetta','Freezing drizzle':'Jäätävää tihkua','Precip. chance':'Sateen todennäköisyys',
 'Chance of snow':'Lumisateen mahdollisuus','Chance of a wintry mix':'Sekasateen mahdollisuus',
 'Chance of freezing rain':'Jäätävän sateen mahdollisuus','Chance of freezing drizzle':'Jäätävän tihkun mahdollisuus',
 'Language':'Kieli','Time format':'Aikamuoto',
 'Sunny':'Aurinkoista','Clear night':'Selkeä yö','Partly cloudy':'Puolipilvistä','Overcast':'Pilvistä',
 'Fog':'Sumua','Drizzle':'Tihkusadetta','Rain':'Vesisadetta','Snow':'Lumisadetta','Showers':'Sadekuuroja',
 'Thunderstorms':'Ukkosta','Unavailable':'Ei tietoja','Now':'Nyt','Today':'Tänään','Feels like':'Tuntuu kuin',
 'Hourly forecast':'Tuntiennuste','Next 24 hours':'Seuraavat 24 h','Weekly forecast':'Viikkoennuste',
 'Low / High':'Alin / Ylin',"Today's details":'Tänään','Humidity':'Ilmankosteus','Wind':'Tuuli','Wind speed':'Tuulen nopeus',
 'Peak UV index':'Suurin UV-indeksi','Chance of rain':'Sateen todennäköisyys','Sunrise':'Auringonnousu','Sunset':'Auringonlasku',
 'Forecast at':'Ennuste klo','Local time in':'Paikallisaika ·','Weather by':'Säätiedot','Locations by':'Paikkatiedot',
 'Widget editor':'Pienoisohjelman muokkaus','Background':'Tausta','Clear':'Läpinäkyvä','Smoked':'Tumma','Black':'Musta','Gold border':'Kultareunus',
 'Temperature color':'Lämpötilan väri','Gold':'Kulta','White':'Valkoinen','Extra information':'Lisätiedot',
 'Tomorrow':'Huomenna','Conditions':'Säätila','High and low':'Ylin ja alin','Hidden':'Piilotettu',
 'Location name':'Sijainnin nimi','Weather icon':'Sääkuvake','Show °C or °F':'Näytä °C tai °F',
 'Reset':'Palauta','Apply to all widgets':'Käytä kaikissa','Could not save widget settings.':'Tallennus epäonnistui.',
 '4 × 1 preview · Narrow widgets may hide extra information.':'4 × 1 -esikatselu · Kapeassa koossa lisätiedot voivat jäädä piiloon.',
 'Widget updated':'Pienoisohjelma päivitetty','Search locations':'Hae paikkakuntia','Refresh weather':'Päivitä sää','Locations':'Paikkakunnat',
 'Close':'Sulje','Search city or town':'Hae paikkakuntaa','Search':'Hae','Saved locations':'Tallennetut paikkakunnat',
 'Forget ':'Poista ','Enter at least two characters.':'Kirjoita vähintään kaksi merkkiä.','Searching…':'Haetaan…',
 'No matches. Try another spelling.':'Ei tuloksia. Kokeile toista kirjoitusasua.',
 'Search unavailable. Try again.':'Haku ei onnistu. Yritä uudelleen.',
 'Update Android System WebView and reopen Weather by Legitti to load forecasts.':'Päivitä Android System WebView ja avaa Weather by Legitti uudelleen.',
 'Updating ':'Päivitetään · ','Couldn’t update ':'Päivitys epäonnistui · ',
 '. Check your connection and tap refresh or choose a city.':'. Tarkista verkkoyhteys ja päivitä sää tai valitse paikkakunta.',
 'Offline · Saved ':'Ei yhteyttä · Tallennettu ','Temperature':'Lämpötila'
};
const tr=s=>lang==='fi'?(finnish[s]??s):s;
const locale=()=>lang==='fi'?'fi-FI':'en-US';
let statusText=()=>'';
function statusMessage(fn){
 statusText=fn;
 if(fn())$('#opening').hidden=true;
 $('#status').textContent=fn();
}
function localize(){
 document.documentElement.lang=locale();
 $('#settings').setAttribute('aria-label',tr('Settings'));
 $('#languageLabel').textContent=tr('Language');
 $('#english').setAttribute('aria-pressed',lang==='en');
 $('#finnish').setAttribute('aria-pressed',lang==='fi');
 for(const [id,key] of Object.entries({place:'Search locations',refresh:'Refresh weather',close:'Close',query:'Search city or town',find:'Search'}))
  $('#'+id).setAttribute('aria-label',tr(key));
 $('#query').placeholder=tr('Search city or town');
 $('#panel strong').textContent=tr($('#options').hidden?'Locations':'Settings');
 $('#weather').textContent=tr('Weather by');
 $('#locations').textContent=tr('Locations by');

 $('#status').textContent=statusText();
}
Object.assign(finnish,{
 'Font':'Fontti','Device':'Laite','Metric':'Metrinen','Imperial':'Imperial','Units':'Yksiköt',
 'Move up':'Siirrä ylös','Move down':'Siirrä alas','Manage Foreca key':'Hallitse Foreca-avainta',
 'App updates':'Sovelluspäivitykset','Check for updates':'Tarkista päivitykset','Checking…':'Tarkistetaan…',
 'You’re up to date.':'Käytössäsi on uusin versio.','Couldn’t check for updates.':'Päivitysten tarkistus epäonnistui.',
 'Update available':'Päivitys saatavilla','Later':'Myöhemmin','View on GitHub':'Avaa GitHubissa',
 'Checks GitHub daily when the app is open.':'Tarkistaa päivitykset GitHubista päivittäin sovelluksen ollessa auki.','Use my location':'Käytä sijaintiani',
 'Saved location':'Tallennettu sijainti',
 'Saves your approximate location once. No background tracking.':'Likimääräinen sijaintisi tallennetaan kerran. Ei taustaseurantaa.',
 'Finding your location…':'Haetaan sijaintiasi…',
 'Location permission denied. Allow it in Android settings or search for a city.':'Sijaintilupaa ei myönnetty. Salli sijainti Androidin asetuksista tai hae paikkakuntaa.',
 'Location unavailable. Turn on location services or search for a city.':'Sijaintia ei saatu. Ota sijaintipalvelut käyttöön tai hae paikkakuntaa.'
});
Object.assign(finnish,{
 'Settings':'Asetukset','Auto-refresh':'Automaattinen päivitys','App':'Sovellus','Widget':'Pienoisohjelma','Manual':'Manuaalinen',
 'Weather animations':'Sääanimaatiot','Saved at ':'Tallennettu ',
 'Motion also follows your device’s reduced motion setting.':'Animaatiot noudattavat myös laitteen liikkeen vähentämisen asetusta.',
 'The app checks while open. Android may delay widget updates to save battery. Refreshing the app also updates the widget.':'Sovellus päivittyy ollessaan auki. Android voi viivästyttää pienoisohjelman päivityksiä akun säästämiseksi. Sovelluksen päivitys päivittää myös pienoisohjelman.',
 'Could not save this interval. Try again.':'Päivitysvälin tallennus epäonnistui. Yritä uudelleen.'
});
Object.assign(finnish,{
 'Rename location':'Nimeä sijainti uudelleen','Cancel':'Peruuta','Save':'Tallenna',
 'Leave blank to restore the default name.':'Palauta oletusnimi jättämällä kenttä tyhjäksi.'
});
