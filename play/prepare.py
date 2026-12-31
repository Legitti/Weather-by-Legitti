"""Generate the Play overlay from the GitHub edition. Fail if expected markers change."""
from pathlib import Path
import re,sys
out=Path(sys.argv[1])
ui=out/'base/assets'
def replace(s,a,b):
    assert s.count(a)==1,a
    return s.replace(a,b)
def section(s,start,end,insert=''):
    a=s.index(start)
    return s[:a]+insert+s[s.index(end,a):]
manifest=Path('AndroidManifest.xml').read_text()
for a,b in [('<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES"/>','')]:
    manifest=replace(manifest,a,b)
(out/'AndroidManifest.xml').write_text(manifest)
s=Path('Main.java').read_text()
s=section(s,'private final Updater','@Override protected void onActivityResult')
s=section(s,'static final String APK_URL','static final String HOME')
s=section(s,'if(path.equals("release"))','if(path.equals("forecast"))')
s=section(s,'||link.matches(APK_URL)','||link.equals("https://open-meteo.com/")')
s=re.sub(r'^.*(?:updater\.result|boolean installUpdate).*\n','',s,flags=re.M)
for a in ['uri.getPath().endsWith(".apk")?Updater.MIME:', '!name.matches(Updater.FILE) && ', 'file.getName().endsWith(".apk")?"Weather-by-Legitti.apk":']:
    s=replace(s,a,'')
assert not any(x in s for x in ['Updater','updater.', '.apk','APK_URL'])
(out/'Main.java').write_text(s)
(out/'Forecast.java').write_text(Path('Forecast.java').read_text())
s=(ui/'index.html').read_text()
# Sharing uses the GitHub glyph from the old updates block.
glyph=re.search(r'<a id="repoLink"[^>]+>(<svg.*?</svg>)',s).group(1)
s=section(s,'<article id="updates">','<div id="providers">','''<div hidden style="display:none" id="repoLink">'''+glyph+'''</div><article id="playInfo"><details><summary style="padding:14px 0;color:#f9b420;cursor:pointer">Privacy Policy</summary>'''+section(Path('play/privacy.html').read_text(), '<!doctype','<h1>').split('</html>')[0]+'''</details><small>Google Play · 2.92</small></article>''')
s=section(s,'<div id="releasePrompt"','<script src="language.js">','<div id="releasePrompt" hidden></div>')
(ui/'index.html').write_text(replace(s,'<script src="updates.js"></script>',''))
s=(ui/'app.js').read_text().replace('__APP_VERSION__','2.92')
s=replace(s,'window.updateLabels?.();',"""$('#playInfo summary').textContent=lang==='fi'?'Tietosuojakäytäntö (englanniksi)':'Privacy Policy';""")
s=replace(s,"tr('Saves your approximate location once. No background tracking.')","lang==='fi'?'Sovellus tallentaa likimääräisen sijainnin kerran ja lähettää sen sääpalveluun ennusteita ja widgetin päivityksiä varten. Ei taustaseurantaa.':'Saves your approximate location once and sends it to weather services for forecasts and widget updates. No background tracking.'")
(ui/'app.js').write_text(s)

# Isolate Play components, content URIs and widget broadcasts from the GitHub APK.
package = 'com.legitti.weather'
for name in ['AndroidManifest.xml', 'Main.java', 'Forecast.java', 'BackupCrypto.java',
             'Foreca.java', 'AccuWeather.java', 'Outlook.java', 'SolarEvent.java',
             'WeatherWidget.java', 'RefreshJob.java']:
    target = out / name
    original = target if target.exists() else Path(name)
    text = original.read_text()
    assert 'app.solis.forecast' in text, name
    target.write_text(text.replace('app.solis.forecast', package))
