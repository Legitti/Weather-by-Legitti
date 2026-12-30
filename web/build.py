"""Build browser files from the same UI and Rust crate shipped on Android."""
from pathlib import Path
import re, shutil, subprocess, json

out=Path('out/web')
if out.exists(): shutil.rmtree(out)
out.mkdir(parents=True)
version=re.search(r'android:versionName="([^"]+)"',Path('AndroidManifest.xml').read_text())[1]
assert re.fullmatch(r'\d+(?:\.\d+)+',version), 'Refusing a prerelease build'
subprocess.run(['cargo','build','--locked','--target','wasm32-unknown-unknown','--release'],check=True)
for path in Path('assets').iterdir():
    if path.is_file() and path.name not in ['updates.js','solis.wasm']:
        shutil.copyfile(path,out/path.name)
shutil.copyfile('target/wasm32-unknown-unknown/release/solis.wasm',out/'solis.wasm')
shutil.copyfile('res/drawable-xxxhdpi/icon.png',out/'icon.png')
for name in ['browser.js','desktop.css','site.webmanifest','apple-touch-icon.png','app-512.png']:
    shutil.copyfile('web/'+name,out/name)

def edit(file, changes):
    path=out/file
    text=path.read_text()
    for before,after in changes:
        if before not in text: raise RuntimeError(f'Review browser integration in {file}: {before}')
        text=text.replace(before,after)
    path.write_text(text)

edit('index.html',[
 ('maximum-scale=1,user-scalable=no','viewport-fit=cover'),
 ('</head>', """<meta name="theme-color" content="#000000">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="Weather">
<meta name="description" content="Local weather, interactive hourly forecasts and a week at a glance. Weather by Legitti in English and Finnish.">
<link rel="manifest" href="site.webmanifest"><link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="desktop.css"></head>"""),
 ('<script src="updates.js"></script>',''),
 ('<script src="app.js">','<script src="browser.js"></script><script src="app.js">'),
 ('<button id="share"','<button id="refreshWeb" aria-label="Refresh"></button><button id="share"'),

])
fields=re.search('FIELDS="([^"]+)"',Path('Forecast.java').read_text())[1]
edit('browser.js',[('__FIELDS__',fields)])
edit('language.js',[
 ('Location permission denied. Allow it in Android settings or search for a city.', 'Location permission denied. Allow it in your browser or search for a city.'),
 ('Salli sijainti Androidin asetuksista','Salli sijainti selaimessa')
])
edit('app.js',[
 ('__APP_VERSION__',version),
 ("fetch('forecast?latitude='+p.latitude+'&longitude='+p.longitude+'&source='+requested,{cache:'no-store'})","browserForecast(p,requested)"),
 ("fetch('search?name='","fetch('https://geocoding-api.open-meteo.com/v1/search?name='"),
 ("Object.keys(sources).includes(store.source)","Object.hasOwn(browserModels,store.source)"),
 ("provider?Object.keys(sources)","provider?Object.keys(browserModels)"),
 ("['app','widget'].map","['app'].map"),
 ("tr('The app checks while open. Android may delay widget updates to save battery. Refreshing the app also updates the widget.')","lang==='fi'?'Sää päivittyy sivun ollessa auki.':'Weather refreshes while the page is open.'"),
 ("tr('Update Android System WebView and reopen Weather by Legitti to load forecasts.')","lang==='fi'?'Päivitä selain ja lataa sivu uudelleen.':'Update your browser and reload this page.'"),
 ("Location permission denied. Allow it in Android settings or search for a city.","Location permission denied. Allow it in your browser or search for a city."),
])
edit('backup.js',[
 ("'App and widget settings','Sovelluksen ja pienoisohjelman asetukset'","'Settings','Asetukset'"),
 ("check(doc.encrypted==='Weather by Legitti encrypted v1');","return feedback('backup',pick('Open encrypted backups in the Android app.','Avaa salattu varmuuskopio Android-sovelluksessa.'),'error');"),
 ("const s=doc.settings,w=doc.widget;","const s=doc.settings,w=doc.widget;\n  if(s?.source&&!Object.hasOwn(browserModels,s.source))s.source='auto';")
])
(out/'version.json').write_text(json.dumps({'version':version}))

# Version all relative requests together, including JS-loaded files like solis.wasm.
import hashlib
digest=hashlib.sha256(Path(__file__).read_bytes())
for path in sorted(out.iterdir()):
    digest.update(path.name.encode())
    digest.update(path.read_bytes())
revision=digest.hexdigest()[:16]
(out.parent/'revision').write_text(revision)
# Keep dynamically loaded resources on the same revision as the document.
prefix='/build/'+revision+'/'
edit('app.js',[("'solis.wasm'",repr(prefix+'solis.wasm')),('url(cover-', 'url('+prefix+'cover-'),('src="cover-', 'src="'+prefix+'cover-')])
edit('map.js',[("'leaflet.js'",repr(prefix+'leaflet.js'))])
