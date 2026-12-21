package app.solis.forecast;
import android.app.Activity;
import android.location.*;
import android.os.*;
import android.content.pm.PackageManager;
import android.Manifest;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.webkit.*;
import android.net.Uri;
import java.net.*;
import java.io.*;

public class Main extends Activity {
    private WebView web;
    static final String HOME="https://appassets.androidplatform.net/";
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().setStatusBarColor(0xff000000);
        getWindow().setNavigationBarColor(0xff000000);
        web=new WebView(this);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setBackgroundColor(0xff000000);
        WebSettings s=web.getSettings();
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(),"Solis");
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
                String link=r.getUrl().toString();
                if(link.equals("https://github.com/Legitti/Weather-by-Legitti")||link.matches("https://github[.]com/Legitti/Weather-by-Legitti/releases/tag/v[0-9]+([.][0-9]+){1,2}")||link.equals("https://open-meteo.com/")||link.equals("https://legitti.com/")||
                   link.equals("https://business.foreca.com/weather-api/free-weather-api")||
                   link.equals("https://www.foreca.com/")||link.equals("https://en.ilmatieteenlaitos.fi/open-data")){
                    try {startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,r.getUrl()));}
                    catch(android.content.ActivityNotFoundException ignored){}
                }
                return true;
            }
            public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                Uri u=r.getUrl();
                try {
                    if(u.toString().startsWith(HOME)){
                        String path=u.getPath().substring(1);
                        if(path.equals("release")){
                            HttpURLConnection c=Forecast.connect("https://api.github.com/repos/Legitti/Weather-by-Legitti/releases/latest");
                            try{
                                if(c.getResponseCode()!=200)throw new IOException();
                                BufferedReader reader=new BufferedReader(new InputStreamReader(c.getInputStream(),"UTF-8"));
                                StringBuilder text=new StringBuilder();
                                String line;
                                while((line=reader.readLine())!=null){
                                    if(text.length()+line.length()>512000)throw new IOException();
                                    text.append(line);
                                }
                                org.json.JSONObject release=new org.json.JSONObject(text.toString());
                                if(release.optBoolean("draft")||release.optBoolean("prerelease"))throw new IOException();
                                String tag=release.getString("tag_name");
                                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(tag.getBytes("UTF-8")));
                            }finally{c.disconnect();}
                        }
                        if(path.equals("forecast")){
                            double lat=Double.parseDouble(u.getQueryParameter("latitude"));
                            double lon=Double.parseDouble(u.getQueryParameter("longitude"));
                            if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180))throw new IOException();
                            String json=Forecast.fetch("latitude="+lat+"&longitude="+lon,u.getQueryParameter("source"),WeatherWidget.prefs(Main.this).getString("forecaKey",""));
                            return new WebResourceResponse("application/json","UTF-8",new ByteArrayInputStream(json.getBytes("UTF-8")));
                        }
                        if(path.equals("search")){
                            String base="https://geocoding-api.open-meteo.com/v1/search?";
                            HttpURLConnection conn=(HttpURLConnection)new URL(base+u.getEncodedQuery()).openConnection();
                            conn.setConnectTimeout(9000);
                            conn.setReadTimeout(12000);
                            conn.setUseCaches(false);
                            conn.setInstanceFollowRedirects(false);
                            if(conn.getResponseCode()!=200){conn.disconnect();throw new IOException();}
                            return new WebResourceResponse("application/json","UTF-8",conn.getInputStream());
                        }
                        if(path.matches("[a-z]+\\.(html|js|css|wasm|ttf)")){
                            String type=path.endsWith("ttf")?"font/ttf":path.endsWith("wasm")?"application/wasm":path.endsWith("js")?"application/javascript":path.endsWith("css")?"text/css":"text/html";
                            return new WebResourceResponse(type,null,getAssets().open(path));
                        }
                    }
                }catch(Exception ignored){}
                return new WebResourceResponse("text/plain","UTF-8",503,"Unavailable",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(web);
        web.loadUrl(HOME+"index.html");
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.closePanel && closePanel()",new ValueCallback<String>(){ public void onReceiveValue(String v){if(!"true".equals(v))finish();} });
    }
    private final String coarse=Manifest.permission.ACCESS_COARSE_LOCATION;
    private LocationListener listener;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Runnable timeout=new Runnable(){public void run(){complete(null);}};
    public final class Bridge {
        @JavascriptInterface public boolean hasForecaKey(){
            return WeatherWidget.prefs(Main.this).contains("forecaKey");
        }
        @JavascriptInterface public boolean saveForecaKey(String value){
            SharedPreferences.Editor edit=WeatherWidget.prefs(Main.this).edit();
            if(value.isEmpty())return edit.remove("forecaKey").commit();
            if(!value.matches("[!-~]{1,4096}"))return false;
            return edit.putString("forecaKey",value).commit();
        }
        @JavascriptInterface public String widgetStyle(){
            return WeatherWidget.prefs(Main.this).getString("style","{}");
        }
        @JavascriptInterface public String tomorrowText(int code,int chance,boolean fi){
            return Outlook.tomorrow(code,chance,fi);
        }
        @JavascriptInterface public boolean saveWidgetStyle(String style){
            if(style==null||style.length()>512)return false;
            try{
                org.json.JSONObject o=new org.json.JSONObject(style);
                if(!o.getString("background").matches("clear|smoke|black|gold")||
                   !o.getString("detail").matches("tomorrow|current|range|none"))return false;
                for(String k:new String[]{"gold","unit","location","symbol","wind"})o.getBoolean(k);
                if(!WeatherWidget.prefs(Main.this).edit().putString("style",o.toString()).commit())return false;
            }catch(org.json.JSONException e){return false;}
            handler.post(new Runnable(){
                public void run(){WeatherWidget.render(Main.this);}
            });
            return true;
        }
        @JavascriptInterface public int widgetMinutes(){
            return WeatherWidget.prefs(Main.this).getInt("interval",60);
        }
        @JavascriptInterface public boolean setWidgetMinutes(int minutes){
            if(minutes!=0&&minutes!=15&&minutes!=30&&minutes!=60&&minutes!=120&&minutes!=180&&minutes!=360)return false;
            synchronized(WeatherWidget.class){
                int previous=widgetMinutes();
                SharedPreferences p=WeatherWidget.prefs(Main.this);
                p.edit().putInt("interval",minutes).apply();
                if(WeatherWidget.schedule(Main.this))return true;
                p.edit().putInt("interval",previous).apply();
                WeatherWidget.schedule(Main.this);
                return false;
            }
        }
        @JavascriptInterface public void locate(){
            runOnUiThread(new Runnable(){public void run(){
                if(isDestroyed()||listener!=null)return;
                if(checkSelfPermission(coarse)!=PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{coarse},21);
                else findLocation();
            }});
        }
        @JavascriptInterface public void cancel(){
            runOnUiThread(new Runnable(){public void run(){stopLocation();}});
        }
        @JavascriptInterface public void sync(String name,double lat,double lon,boolean fi,boolean f,String raw,long when,String source){
            if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180)||raw.length()>100000||name.length()>200)return;
            // Return to WebView immediately. Launcher IPC can fail or block.
            handler.post(new Runnable(){
                public void run(){
                    try{updateWidget(name,lat,lon,fi,f,raw,when,source);}
                    catch(RuntimeException e){android.util.Log.w("WeatherWidget","Widget sync failed",e);}
                }
            });
        }
        private void updateWidget(String name,double lat,double lon,boolean fi,boolean f,String raw,long when,String source){
            String coords="latitude="+lat+"&longitude="+lon;
            synchronized(WeatherWidget.class){
                SharedPreferences p=WeatherWidget.prefs(Main.this);
                SharedPreferences.Editor edit=p.edit().putString("name",name).putBoolean("fi",fi).putBoolean("f",f);
                if(!source.equals(p.getString("source","auto"))||!coords.equals(p.getString("coords",""))||when>=p.getLong("when",0))
                    edit.putString("source",source).putString("raw",raw).putString("coords",coords).putLong("when",when);
                edit.apply();
                WeatherWidget.render(Main.this);
                WeatherWidget.schedule(Main.this);
            }
        }
    }
    @Override public void onRequestPermissionsResult(int code,String[] perms,int[] results){
        super.onRequestPermissionsResult(code,perms,results);
        if(code==21){
            if(results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED)findLocation();
            else web.evaluateJavascript("locationResult('denied')",null);
        }
    }
    private void findLocation(){
        LocationManager manager=getSystemService(LocationManager.class);
        try{
            String provider=LocationManager.NETWORK_PROVIDER;
            if(Build.VERSION.SDK_INT>=31&&manager.isProviderEnabled(LocationManager.FUSED_PROVIDER))
                provider=LocationManager.FUSED_PROVIDER;
            if(!manager.isProviderEnabled(provider)){complete(null);return;}
            Location last=manager.getLastKnownLocation(provider);
            if(last!=null&&SystemClock.elapsedRealtimeNanos()-last.getElapsedRealtimeNanos()<300000000000L){
                complete(last);return;
            }
            listener=new LocationListener(){
                public void onLocationChanged(Location l){if(this==listener)complete(l);}
                public void onProviderDisabled(String provider){if(this==listener)complete(null);}
                public void onProviderEnabled(String provider){}
                public void onStatusChanged(String provider,int status,Bundle extras){}
            };
            handler.postDelayed(timeout,20000);
            manager.requestSingleUpdate(provider,listener,Looper.getMainLooper());
        }catch(RuntimeException e){complete(null);}
    }
    private void stopLocation(){
        handler.removeCallbacks(timeout);
        if(listener!=null){
            try{getSystemService(LocationManager.class).removeUpdates(listener);}catch(SecurityException ignored){}
            listener=null;
        }
    }
    private void complete(Location l){
        stopLocation();
        String args=l==null?"'unavailable'":Math.round(l.getLatitude()*100)/100.0+","+Math.round(l.getLongitude()*100)/100.0;
        web.evaluateJavascript("locationResult("+args+")",null);
    }
    @Override protected void onDestroy(){
        stopLocation();
        web.removeJavascriptInterface("Solis");
        web.destroy();
        super.onDestroy();
    }
}
