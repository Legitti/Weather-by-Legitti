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
    private final Updater updater=new Updater(this);
    void updateState(String status){
        web.evaluateJavascript("window.updateProgress && updateProgress("+org.json.JSONObject.quote(status)+")",null);
    }
    @Override protected void onActivityResult(int request,int result,android.content.Intent intent){
        super.onActivityResult(request,result,intent);
        if(request==EXPORT_JSON||request==IMPORT_JSON){
            finishBackup(request,result==RESULT_OK&&intent!=null?intent.getData():null);
            return;
        }
        if(request==SAVE_PNG){
            finishDocument(result==RESULT_OK&&intent!=null?intent.getData():null);
            return;
        }
        updater.result(request,result);
    }
    static final String APK_URL="https://github[.]com/Legitti/Weather-by-Legitti/releases/download/v[0-9]{1,6}([.][0-9]{1,6}){1,2}/[A-Za-z0-9][A-Za-z0-9._-]*[.]apk";
    static final String HOME="https://appassets.androidplatform.net/";
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        if(state!=null){
            pendingBackup=state.getString("pendingBackup");
            pendingCard=state.getString("pendingCard");
            savingCard.set(pendingCard!=null);
        }
        getWindow().setStatusBarColor(0xff000000);
        getWindow().setNavigationBarColor(0xff000000);
        web=new WebView(this);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setBackgroundColor(0xff000000);
        WebSettings s=web.getSettings();
        s.setUserAgentString(s.getUserAgentString()+" WeatherByLegitti/2.92 (app.solis.forecast; https://github.com/Legitti/Weather-by-Legitti)");
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(),"Solis");
        web.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView view,String url){
                if((HOME+"index.html").equals(url)){
                    backupReady=true;
                    deliverBackup();
                }
            }
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
                String link=r.getUrl().toString();
                if(link.equals("https://www.openstreetmap.org/copyright")||link.matches(APK_URL)||link.equals("https://github.com/Legitti/Weather-by-Legitti")||link.matches("https://github[.]com/Legitti/Weather-by-Legitti/releases/tag/v[0-9]+([.][0-9]+){1,2}")||link.equals("https://open-meteo.com/")||link.equals("https://legitti.com/")||
                   link.equals("https://developer.accuweather.com/")||link.equals("https://www.accuweather.com/")||link.equals("https://business.foreca.com/weather-api/free-weather-api")||
                   link.equals("https://www.foreca.com/")||link.equals("https://en.ilmatieteenlaitos.fi/open-data")){
                    try {startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,r.getUrl()));}
                    catch(android.content.ActivityNotFoundException ignored){}
                }
                return true;
            }
            public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                Uri u=r.getUrl();
                try {
                    // Let WebView honor HTTP cache headers for visible map images only.
                    if(!r.isForMainFrame() && "GET".equals(r.getMethod()) &&
                       u.toString().matches("https://tile[.]openstreetmap[.]org/[0-9]{1,2}/[0-9]{1,6}/[0-9]{1,6}[.]png"))return null;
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
                                String prefix="https://github.com/Legitti/Weather-by-Legitti/releases/download/"+tag+"/";
                                org.json.JSONArray assets=release.optJSONArray("assets");
                                String apk="";
                                int count=0;
                                for(int i=0;assets!=null && i<assets.length();i++){
                                    org.json.JSONObject asset=assets.optJSONObject(i);
                                    if(asset==null||!"uploaded".equals(asset.optString("state"))||asset.optLong("size")<=0)continue;
                                    String url=asset.optString("browser_download_url");
                                    if(!url.startsWith(prefix)||!url.matches(APK_URL))continue;
                                    apk=url;
                                    count++;
                                    if(url.equals(prefix+"Weather-by-Legitti-"+tag.substring(1)+".apk")){
                                        count=1;
                                        break;
                                    }
                                }
                                org.json.JSONObject info=new org.json.JSONObject().put("tag",tag);
                                String notes=release.optString("body","");
                                info.put("notes",notes.substring(0,Math.min(24000,notes.length())));
                                if(count==1)info.put("apk",apk);
                                updater.offer(count==1?apk:null);
                                return new WebResourceResponse("application/json","UTF-8",new ByteArrayInputStream(info.toString().getBytes("UTF-8")));
                            }finally{c.disconnect();}
                        }
                        if(path.equals("forecast")){
                            double lat=Double.parseDouble(u.getQueryParameter("latitude"));
                            double lon=Double.parseDouble(u.getQueryParameter("longitude"));
                            if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180))throw new IOException();
                            String json=Forecast.fetch("latitude="+lat+"&longitude="+lon,u.getQueryParameter("source"),WeatherWidget.prefs(Main.this).getString("accu".equals(u.getQueryParameter("source"))?"accuKey":"forecaKey",""));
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
                        if(path.matches("cover-(Dynamic|Skyline|Aurora)[.]webp"))
                            return new WebResourceResponse("image/webp",null,getAssets().open(path));
                        if(path.equals("accuweather.png"))return new WebResourceResponse("image/png",null,getResources().openRawResource(R.drawable.accuweather));
                        if(path.equals("icon.png")){
                            return new WebResourceResponse("image/png",null,getResources().openRawResource(R.drawable.icon));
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
        if(Build.VERSION.SDK_INT>=35){
            android.widget.FrameLayout root=new android.widget.FrameLayout(this);
            root.setBackgroundColor(0xff000000);
            root.addView(web);
            root.setOnApplyWindowInsetsListener((view,insets)->{
                android.graphics.Insets edges=insets.getInsets(android.view.WindowInsets.Type.systemBars()
                    |android.view.WindowInsets.Type.displayCutout()|android.view.WindowInsets.Type.ime());
                view.setPadding(edges.left,edges.top,edges.right,edges.bottom);
                return android.view.WindowInsets.CONSUMED;
            });
            setContentView(root);
        }else setContentView(web);
        if(Build.VERSION.SDK_INT>=33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::onBackPressed);
        web.loadUrl(HOME+"index.html");
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.closePanel && closePanel()",new ValueCallback<String>(){ public void onReceiveValue(String v){if(!"true".equals(v))finish();} });
    }
    private final String coarse=Manifest.permission.ACCESS_COARSE_LOCATION;
    private LocationListener listener;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Runnable timeout=new Runnable(){public void run(){complete(null);}};
    // Expose generated PNGs and verified updates using temporary read grants. The receiving app gets a temporary read grant.
    public static final class CardProvider extends android.content.ContentProvider {
        @Override public boolean onCreate(){return true;}
        @Override public String getType(Uri uri){return uri.getPath().endsWith(".apk")?Updater.MIME:"image/png";}
        private File card(Uri uri) {
            String name=uri.getLastPathSegment();
            if(name==null || !name.matches(Updater.FILE) && !name.matches("weather-[a-f0-9-]{36}[.]png"))return null;
            return new File(getContext().getCacheDir(),name);
        }
        @Override public ParcelFileDescriptor openFile(Uri uri,String mode) throws FileNotFoundException {
            File file=card(uri);
            if(file==null || !"r".equals(mode))throw new FileNotFoundException();
            return ParcelFileDescriptor.open(file,ParcelFileDescriptor.MODE_READ_ONLY);
        }
        @Override public android.database.Cursor query(Uri uri,String[] columns,String where,String[] args,String order) {
            File file=card(uri);
            if(file==null || !file.isFile())return null;
            if(columns==null)columns=new String[]{"_display_name","_size"};
            android.database.MatrixCursor cursor=new android.database.MatrixCursor(columns);
            android.database.MatrixCursor.RowBuilder row=cursor.newRow();
            for(String col:columns){
                if("_display_name".equals(col))row.add(file.getName().endsWith(".apk")?"Weather-by-Legitti.apk":"Weather-by-Legitti.png");
                else if("_size".equals(col))row.add(file.length());
                else row.add(null);
            }
            return cursor;
        }
        @Override public Uri insert(Uri uri,android.content.ContentValues values){throw new UnsupportedOperationException();}
        @Override public int update(Uri uri,android.content.ContentValues v,String w,String[] a){throw new UnsupportedOperationException();}
        @Override public int delete(Uri uri,String w,String[] a){throw new UnsupportedOperationException();}
    }
    private void cleanCards(){
        File[] files=getCacheDir().listFiles();
        if(files!=null)for(File file:files){
            if(file.getName().matches("weather-[a-f0-9-]{36}[.]png") && file.lastModified()<System.currentTimeMillis()-86400000L)file.delete();
        }
    }
    private static final int SAVE_PNG=706;
    private final java.util.concurrent.atomic.AtomicBoolean savingCard=new java.util.concurrent.atomic.AtomicBoolean();
    private volatile String pendingCard;

    @Override protected void onSaveInstanceState(Bundle state){
        super.onSaveInstanceState(state);
        if(pendingBackup!=null)state.putString("pendingBackup",pendingBackup);
        if(pendingCard!=null)state.putString("pendingCard",pendingCard);
    }
    private void saveResult(final String status){
        savingCard.set(false);
        handler.post(new Runnable(){public void run(){
            if(!isFinishing()&&!isDestroyed())
                web.evaluateJavascript("window.cardSaved && window.cardSaved('"+status+"')",null);
        }});
    }
    private void saveToPictures(String name,byte[] image)throws IOException{
        android.content.ContentResolver resolver=getContentResolver();
        android.content.ContentValues values=new android.content.ContentValues();
        values.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME,name);
        values.put(android.provider.MediaStore.MediaColumns.MIME_TYPE,"image/png");
        values.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH,Environment.DIRECTORY_PICTURES+"/Weather by Legitti");
        values.put(android.provider.MediaStore.MediaColumns.IS_PENDING,1);
        Uri uri=resolver.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI,values);
        if(uri==null)throw new IOException();
        boolean published=false;
        try{
            try(OutputStream out=resolver.openOutputStream(uri,"w")){
                if(out==null)throw new IOException();
                out.write(image);
            }
            values.clear();
            values.put(android.provider.MediaStore.MediaColumns.IS_PENDING,0);
            published=resolver.update(uri,values,null,null)>0;
            if(!published)throw new IOException();
        }finally{
            if(!published)resolver.delete(uri,null,null);
        }
    }
    // On Android 8 and 9 the user grants access to one file through the system picker.
    private void chooseDestination(final String name,byte[] image)throws IOException{
        final File file=File.createTempFile("save-card-",".png",getCacheDir());
        try(FileOutputStream out=new FileOutputStream(file)){out.write(image);}
        catch(IOException e){file.delete();throw e;}
        handler.post(new Runnable(){public void run(){
            try{
                if(isDestroyed()||isFinishing())throw new IllegalStateException();
                android.content.Intent intent=new android.content.Intent(android.content.Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(android.content.Intent.CATEGORY_OPENABLE).setType("image/png")
                    .putExtra(android.content.Intent.EXTRA_LOCAL_ONLY,true)
                    .putExtra(android.content.Intent.EXTRA_TITLE,name);
                pendingCard=file.getName();
                startActivityForResult(intent,SAVE_PNG);
            }catch(RuntimeException e){pendingCard=null;file.delete();saveResult("error");}
        }});
    }
    private void finishDocument(final Uri uri){
        String pending=pendingCard;
        pendingCard=null;
        if(pending==null){saveResult("error");return;}
        final File file=new File(getCacheDir(),pending);
        new Thread(new Runnable(){public void run(){
            String status="cancel";
            try{
                if(uri!=null){
                    if(!"content".equals(uri.getScheme()))throw new IOException();
                    try(InputStream in=new FileInputStream(file);OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                        if(out==null)throw new IOException();
                        byte[] buffer=new byte[16384];
                        int n;
                        while((n=in.read(buffer))!=-1)out.write(buffer,0,n);
                    }
                    status="saved";
                }
            }catch(Exception e){status="error";}
            finally{file.delete();saveResult(status);}
        }}).start();
    }
    private static final int EXPORT_JSON=720, IMPORT_JSON=721, MAX_BACKUP=131072;
    private String pendingBackup,backupCallback;
    private boolean backupReady;
    // The document picker can recreate the activity before the WebView has loaded.
    private void deliverBackup(){
        if(!backupReady||backupCallback==null)return;
        web.evaluateJavascript(backupCallback,null);
        backupCallback=null;
    }
    private void backupResult(final String status,final String contents){
        handler.post(new Runnable(){public void run(){
            if(isDestroyed()||isFinishing())return;
            String payload=android.util.Base64.encodeToString(contents.getBytes(java.nio.charset.StandardCharsets.UTF_8),android.util.Base64.NO_WRAP);
            String args="['"+status+"','"+payload+"']";
            backupCallback="window.backupResult(..."+args+")";
            deliverBackup();
        }});
    }
    private void pickBackup(final String json){
        handler.post(new Runnable(){public void run(){
            if(isDestroyed()||isFinishing())return;
            boolean save=json!=null;
            pendingBackup=json;
            android.content.Intent picker=new android.content.Intent(save?android.content.Intent.ACTION_CREATE_DOCUMENT:android.content.Intent.ACTION_OPEN_DOCUMENT);
            picker.addCategory(android.content.Intent.CATEGORY_OPENABLE);
            picker.setType(save?"application/json":"*/*");
            if(!save)picker.putExtra(android.content.Intent.EXTRA_MIME_TYPES,
                    new String[]{"application/json","text/json","text/plain","application/octet-stream"});
            if(save)picker.putExtra(android.content.Intent.EXTRA_TITLE,"Weather-by-Legitti-"+java.time.LocalDate.now()+".json");
            try{startActivityForResult(picker,save?EXPORT_JSON:IMPORT_JSON);}
            catch(Exception e){pendingBackup=null;backupResult("error","");}
        }});
    }
    private void finishBackup(final int request,final Uri uri){
        final String json=pendingBackup;
        pendingBackup=null;
        if(uri==null){backupResult(request==IMPORT_JSON?"importCanceled":"exportCanceled","");return;}
        new Thread(new Runnable(){public void run(){
            try{
                if(!"content".equals(uri.getScheme()))throw new IOException();
                if(request==EXPORT_JSON){
                    if(json==null)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                        if(out==null)throw new IOException();
                        out.write(json.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    }
                    backupResult("saved","");
                }else{
                    ByteArrayOutputStream buf=new ByteArrayOutputStream();
                    try(InputStream in=getContentResolver().openInputStream(uri)){
                        if(in==null)throw new IOException();
                        byte[] chunk=new byte[4096];
                        int n;
                        while((n=in.read(chunk))!=-1){
                            if(buf.size()+n>MAX_BACKUP)throw new IOException();
                            buf.write(chunk,0,n);
                        }
                    }
                    backupResult("loaded",java.nio.charset.StandardCharsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(buf.toByteArray())).toString());
                }
            }catch(Exception e){backupResult("error","");}
        }}).start();
    }
    public final class Bridge {
        private String ticket;
        private org.json.JSONObject staged;
        private final java.util.concurrent.atomic.AtomicBoolean working=new java.util.concurrent.atomic.AtomicBoolean();
        @JavascriptInterface public boolean secureBackup(final String json,final String password,final boolean reading){
            if(json==null||json.length()>MAX_BACKUP||password==null||!working.compareAndSet(false,true))return false;
            new Thread(new Runnable(){public void run(){
                try{
                    if(reading){
                        org.json.JSONObject doc=BackupCrypto.open(json,password);
                        org.json.JSONObject keys=doc.getJSONObject("keys");
                        doc.remove("keys");
                        org.json.JSONArray providers=new org.json.JSONArray();
                        for(String key:new String[]{"foreca","accu"})if(keys.has(key)){
                            if(!keys.getString(key).matches("[!-~]{1,4096}"))throw new IOException();
                            providers.put(key);
                        }
                        if(providers.length()==0)throw new IOException();
                        String id=java.util.UUID.randomUUID().toString();
                        synchronized(Bridge.this){ticket=id;staged=keys;}
                        backupResult("unlocked",doc.put("ticket",id).put("providers",providers).toString());
                    }else{
                        SharedPreferences p=WeatherWidget.prefs(Main.this);
                        org.json.JSONObject keys=new org.json.JSONObject();
                        for(String key:new String[]{"foreca","accu"})if(p.contains(key+"Key"))keys.put(key,p.getString(key+"Key",""));
                        if(keys.length()==0)throw new IOException();
                        String wrapped=BackupCrypto.seal(new org.json.JSONObject(json).put("keys",keys).toString(),password);
                        if(wrapped.length()>MAX_BACKUP)throw new IOException();
                        pickBackup(wrapped);
                    }
                }catch(Exception e){backupResult(reading?"locked":"error","");}
                finally{working.set(false);}
            }}).start();
            return true;
        }
        @JavascriptInterface public synchronized boolean finishKeys(String id,boolean restore){
            if(ticket==null||!ticket.equals(id))return false;
            if(restore){
                SharedPreferences.Editor edit=WeatherWidget.prefs(Main.this).edit();
                for(String key:new String[]{"foreca","accu"})if(staged.has(key))edit.putString(key+"Key",staged.optString(key));
                if(!edit.commit())return false;
            }
            ticket=null;staged=null;return true;
        }

        @JavascriptInterface public void exportBackup(String json){
            if(json==null||json.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>MAX_BACKUP){backupResult("error","");return;}
            pickBackup(json);
        }
        @JavascriptInterface public void importBackup(){pickBackup(null);}
        @JavascriptInterface public boolean installUpdate(String url){return updater.start(url);}
        @JavascriptInterface public boolean saveCard(final String png){
            if(png==null||png.length()>12000000||!png.startsWith("iVBORw0KGgo")||!savingCard.compareAndSet(false,true))return false;
            new Thread(new Runnable(){public void run(){
                try{
                    byte[] image=android.util.Base64.decode(png,android.util.Base64.NO_WRAP);
                    String name="Weather-"+new java.text.SimpleDateFormat("yyyyMMdd-HHmmss-SSS",java.util.Locale.US).format(new java.util.Date())+".png";
                    if(Build.VERSION.SDK_INT>=29){
                        saveToPictures(name,image);
                        saveResult("pictures");
                    }else chooseDestination(name,image);
                }catch(Exception e){saveResult("error");}
            }}).start();
            return true;
        }
        @JavascriptInterface public boolean shareCard(String png){
            if(png==null||png.length()>12000000||!png.startsWith("iVBORw0KGgo"))return false;
            try{
                cleanCards();
                String name="weather-"+java.util.UUID.randomUUID()+".png";
                try(FileOutputStream out=new FileOutputStream(new File(getCacheDir(),name))){
                    out.write(android.util.Base64.decode(png,android.util.Base64.NO_WRAP));
                }
                final Uri uri=Uri.parse("content://app.solis.forecast.cards/"+name);
                runOnUiThread(new Runnable(){public void run(){
                    if(isFinishing()||isDestroyed())return;
                    try{
                        android.content.Intent send=new android.content.Intent(android.content.Intent.ACTION_SEND);
                        send.setType("image/png");
                        send.setClipData(android.content.ClipData.newRawUri("Forecast",uri));
                        send.putExtra(android.content.Intent.EXTRA_STREAM,uri);
                        send.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivity(android.content.Intent.createChooser(send,null));
                    }catch(RuntimeException e){web.evaluateJavascript("window.shareFailed()",null);}
                }});
                return true;
            }catch(Exception e){return false;}
        }
        @JavascriptInterface public boolean hasForecaKey(){
            return WeatherWidget.prefs(Main.this).contains("forecaKey");
        }
        @JavascriptInterface public boolean saveForecaKey(String value){
            SharedPreferences.Editor edit=WeatherWidget.prefs(Main.this).edit();
            if(value.isEmpty())return edit.remove("forecaKey").commit();
            if(!value.matches("[!-~]{1,4096}"))return false;
            return edit.putString("forecaKey",value).commit();
        }
        @JavascriptInterface public boolean hasAccuKey(){
            return WeatherWidget.prefs(Main.this).contains("accuKey");
        }
        @JavascriptInterface public boolean saveAccuKey(String value){
            SharedPreferences.Editor edit=WeatherWidget.prefs(Main.this).edit();
            if(value.isEmpty())return edit.remove("accuKey").commit();
            if(!value.matches("[!-~]{1,4096}"))return false;
            return edit.putString("accuKey",value).commit();
        }
        @JavascriptInterface public void widgetQuicksand(boolean enabled){
            SharedPreferences p=WeatherWidget.prefs(Main.this);
            if(p.getBoolean("quicksand",false)==enabled)return;
            p.edit().putBoolean("quicksand",enabled).apply();
            WeatherWidget.render(Main.this);
        }
        @JavascriptInterface public String widgetStyle(){
            return WeatherWidget.prefs(Main.this).getString("style","{}");
        }
        @JavascriptInterface public String compactTomorrow(int code,int chance,boolean fi){
            return Outlook.compact(code,chance,fi);
        }
        @JavascriptInterface public String tomorrowText(int code,int chance,boolean fi){
            return Outlook.tomorrow(code,chance,fi);
        }
        @JavascriptInterface public boolean saveWidgetStyle(String style){
            if(style==null||style.length()>512)return false;
            try{
                org.json.JSONObject o=new org.json.JSONObject(style);
                if(!o.getString("background").matches("clear|smoke|black|gold")||
                   !o.getString("detail").matches("tomorrow|current|range|solar|feels|humidity|none"))return false;
                for(String k:new String[]{"gold","unit","location","symbol","wind","accentIcons"})o.getBoolean(k);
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
        @JavascriptInterface public void sync(String name,double lat,double lon,boolean fi,boolean f,String raw,long when,String source,boolean twelve){
            if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180)||raw.length()>100000||name.length()>200)return;
            // Return to WebView immediately. Launcher IPC can fail or block.
            handler.post(new Runnable(){
                public void run(){
                    try{updateWidget(name,lat,lon,fi,f,raw,when,source,twelve);}
                    catch(RuntimeException e){android.util.Log.w("WeatherWidget","Widget sync failed",e);}
                }
            });
        }
        private void updateWidget(String name,double lat,double lon,boolean fi,boolean f,String raw,long when,String source,boolean twelve){
            String coords="latitude="+lat+"&longitude="+lon;
            synchronized(WeatherWidget.class){
                SharedPreferences p=WeatherWidget.prefs(Main.this);
                SharedPreferences.Editor edit=p.edit().putString("name",name).putBoolean("fi",fi).putBoolean("f",f).putBoolean("twelve",twelve);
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
