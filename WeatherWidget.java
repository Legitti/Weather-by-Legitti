package app.solis.forecast;
import android.app.PendingIntent;
import android.app.AlarmManager;
import android.app.job.*;
import android.appwidget.*;
import android.content.*;
import android.os.Bundle;
import android.widget.*;
import org.json.*;

public class WeatherWidget extends AppWidgetProvider {
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("widget",0);}
    static int[] ids(Context c){
        return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c,WeatherWidget.class));
    }
    static void render(Context c){
        AppWidgetManager m=AppWidgetManager.getInstance(c);
        int[] widgets=ids(c);
        for(int id:widgets)show(c,m,id);
        scheduleSun(c,widgets.length>0);
    }
    private static final String SUN="app.solis.forecast.SOLAR_CHANGE";
    // Repaint from cached data, independently of network refresh and without exact alarm access.
    private static void scheduleSun(Context c,boolean active){
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        Intent intent=new Intent(c,WeatherWidget.class).setAction(SUN);
        PendingIntent alarm=PendingIntent.getBroadcast(c,133,intent,PendingIntent.FLAG_IMMUTABLE);
        alarms.cancel(alarm);
        if(!active)return;
        SharedPreferences p=prefs(c);
        try{
            if(!"solar".equals(SolarEvent.normalizeDetail(new JSONObject(p.getString("style","{}")).optString("detail"))))return;
            SolarEvent event=SolarEvent.next(new JSONObject(p.getString("raw","{}")),java.time.Instant.now());
            if(event!=null)alarms.set(AlarmManager.RTC,event.at.toInstant().toEpochMilli(),alarm);
        }catch(JSONException invalid){ /* No saved forecast yet. */ }
    }
    @Override public void onReceive(Context c,Intent intent){
        String action=intent.getAction();
        if(SUN.equals(action)||Intent.ACTION_BOOT_COMPLETED.equals(action)||Intent.ACTION_TIME_CHANGED.equals(action)
                ||Intent.ACTION_TIMEZONE_CHANGED.equals(action)||Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)){
            render(c);
        }else super.onReceive(c,intent);
    }
    static synchronized boolean schedule(Context c){
        try{return scheduleRefresh(c);}
        catch(RuntimeException e){
            android.util.Log.w("WeatherWidget","Scheduling unavailable",e);
            return false;
        }
    }
    private static boolean scheduleRefresh(Context c){
        JobScheduler scheduler=c.getSystemService(JobScheduler.class);
        SharedPreferences p=prefs(c);
        int minutes=p.getInt("interval",60);
        if(minutes==0||ids(c).length==0||!p.contains("coords")){
            scheduler.cancel(132);
            return true;
        }
        long interval=minutes*60000L;
        JobInfo existing=scheduler.getPendingJob(132);
        if(existing!=null&&existing.isPeriodic()&&existing.getIntervalMillis()==interval)return true;
        JobInfo.Builder job=new JobInfo.Builder(132,new ComponentName(c,RefreshJob.class))
            .setPeriodic(interval).setPersisted(true);
        try {
            if(scheduler.schedule(job.setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build())==JobScheduler.RESULT_SUCCESS)return true;
        }catch(SecurityException denied){
            android.util.Log.w("WeatherWidget","Network constraint unavailable",denied);
        }
        // Some devices disallow network constraints. RefreshJob retries failed downloads.
        JobInfo fallback=new JobInfo.Builder(132,new ComponentName(c,RefreshJob.class))
            .setPeriodic(interval).setPersisted(true).build();
        return scheduler.schedule(fallback)==JobScheduler.RESULT_SUCCESS;
    }
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){
        render(c);
        schedule(c);
    }
    @Override public void onDisabled(Context c){scheduleSun(c,false);c.getSystemService(JobScheduler.class).cancel(132);}
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle options){show(c,m,id);}
    static String degree(double t,boolean f){
        double v=f?t*1.8+32:t;
        return (v<0?-Math.round(-v):Math.round(v))+"°";
    }
    private static final int GOLD=0xfff9b420;
    static int detailIcon(String detail){
        switch(detail){
            case "tomorrow": return R.drawable.detail_calendar;
            case "current": return R.drawable.detail_cloud;
            case "range": case "feels": return R.drawable.detail_thermometer;
            case "humidity": return R.drawable.detail_drop;
            default: return 0;
        }
    }
    static int currentChance(JSONObject data,String now){
        JSONObject h=data.optJSONObject("hourly");
        if(h==null)return -1;
        JSONArray times=h.optJSONArray("time"),prob=h.optJSONArray("precipitation_probability");
        if(times!=null&&prob!=null)for(int j=times.length()-1;j>=0;j--){
            String t=times.optString(j,"");
            if(!t.isEmpty()&&t.compareTo(now)<=0)return prob.optInt(j,-1);
        }
        return -1;
    }
    static String weather(int code,boolean day,boolean fi,RemoteViews v,int chance){
        int i=code==0?(day?0:1):code<=2?2:code==3?3:code<50?4:code<60?5:code<68?6:code<80?7:code<85?8:code<90?7:9;
        int[] icons={R.drawable.fa_sun,R.drawable.fa_moon,day?R.drawable.fa_part:R.drawable.fa_night,
            R.drawable.fa_cloud,R.drawable.fa_fog,R.drawable.fa_rain,R.drawable.fa_rain,
            R.drawable.fa_snow,R.drawable.fa_rain,R.drawable.fa_storm};
        int drawable=icons[i];
        if(i>=5&&i<=8){
            boolean light=code==51||code==56||code==61||code==66||code==71||code==77||code==80||code==85;
            boolean heavy=code==55||code==57||code==65||code==67||code==75||code==82||code==86;
            if(code==68||code==69)drawable=code==68?R.drawable.fa_sleet2:R.drawable.fa_sleet3;
            else if(i==7)drawable=light?R.drawable.fa_snowfall1:heavy?R.drawable.fa_snowfall3:R.drawable.fa_snowfall2;
            else if(heavy)drawable=R.drawable.fa_rain3;
            else if(chance>=80)drawable=R.drawable.fa_rain_likely;
            else drawable=light&&chance<50?R.drawable.fa_rain1:R.drawable.fa_rain2;
        }
        v.setImageViewResource(R.id.condition,drawable);
        if(code==68||code==69)return fi?"Räntää":"Sleet";
        String[] names=fi?new String[]{"Aurinkoista","Selkeä yö","Puolipilvistä","Pilvistä","Sumua","Tihkusadetta","Vesisadetta","Lumisadetta","Sadekuuroja","Ukkosta"}:
            new String[]{"Sunny","Clear night","Partly cloudy","Cloudy","Fog","Drizzle","Rain","Snow","Showers","Thunderstorms"};
        return names[i];
    }
    static void show(Context c,AppWidgetManager m,int id){
        try{
            showResponsive(c,m,id);
        }catch(RuntimeException e){
            android.util.Log.w("WeatherWidget","Using single layout",e);
            try{m.updateAppWidget(id,build(c,260,40));}
            catch(RuntimeException failure){android.util.Log.w("WeatherWidget","Launcher rejected update",failure);}
        }
    }
    private static void showResponsive(Context c,AppWidgetManager m,int id){
        Bundle opts=m.getAppWidgetOptions(id);
        if(android.os.Build.VERSION.SDK_INT>=31){
            java.util.Map<android.util.SizeF,RemoteViews> variants=new java.util.LinkedHashMap<>();
            variants.put(new android.util.SizeF(100,35),build(c,160,40));
            variants.put(new android.util.SizeF(220,35),build(c,260,40));
            variants.put(new android.util.SizeF(220,85),build(c,260,100));
            variants.put(new android.util.SizeF(100,195),build(c,150,210));
            m.updateAppWidget(id,new RemoteViews(variants));
        }else{
            RemoteViews portrait=build(c,opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,250),
                    opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT,40));
            RemoteViews landscape=build(c,opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH,250),
                    opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,40));
            m.updateAppWidget(id,new RemoteViews(landscape,portrait));
        }
    }
    private static RemoteViews build(Context c,int width,int height){
        Intent open=new Intent(c,Main.class).setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        SharedPreferences p=prefs(c);
        boolean fi=p.getBoolean("fi",java.util.Locale.getDefault().getLanguage().equals("fi")),f=p.getBoolean("f",false);
        boolean narrow=width<220,tall=narrow&&height>=195;
        boolean quicksand=p.getBoolean("quicksand",false);
        int layout=tall?R.layout.tall:height>=85&&!narrow?R.layout.widget:R.layout.compact;
        if(quicksand)layout=tall?R.layout.tall_quicksand:height>=85&&!narrow?R.layout.widget_quicksand:R.layout.compact_quicksand;
        RemoteViews v=new RemoteViews(c.getPackageName(),layout);
        JSONObject style;
        try{style=new JSONObject(p.getString("style","{}"));}
        catch(JSONException invalid){style=new JSONObject();}
        String bg=style.optString("background","clear");
        String detail=SolarEvent.normalizeDetail(style.optString("detail","tomorrow"));
        int show=android.view.View.VISIBLE,hide=android.view.View.GONE;
        int surface=android.R.color.transparent;
        if("gold".equals(bg))surface=R.drawable.widget_gold;
        else if("black".equals(bg))surface=R.drawable.widget_bg;
        else if("smoke".equals(bg))surface=R.drawable.widget_smoke;
        v.setInt(android.R.id.background,"setBackgroundResource",surface);
        // Keep the content clear of the border without shrinking transparent widgets.
        int inset=Math.round(c.getResources().getDisplayMetrics().density*(tall?8:12));
        if(surface==android.R.color.transparent)inset=Math.round(c.getResources().getDisplayMetrics().density*(tall?4:5));
        int vertical=tall?Math.round(c.getResources().getDisplayMetrics().density*5):0;
        v.setViewPadding(R.id.widgetContent,inset,vertical,inset,vertical);
        boolean numberOnly=style.optBoolean("gold",false);
        v.setTextColor(R.id.temp,0xffffffff);
        v.setViewVisibility(tall?R.id.city:R.id.placeLine,style.optBoolean("location",true)?show:hide);
        v.setViewVisibility(R.id.condition,style.optBoolean("symbol",true)?show:hide);
        boolean accent=style.optBoolean("accentIcons",false);
        int tint=0xfff9b420;
        if(tall)v.setTextViewCompoundDrawablesRelative(R.id.city,R.drawable.fa_pin,0,0,0);
        else v.setImageViewIcon(R.id.locationPin,android.graphics.drawable.Icon.createWithResource(c,R.drawable.fa_pin).setTint(tint));
        boolean room=tall||!narrow;
        boolean extra=room&&!"none".equals(detail);
        boolean wind=room&&style.optBoolean("wind",false);
        if(!tall)v.setViewVisibility(R.id.infoBlock,extra||wind?show:hide);
        v.setViewVisibility(R.id.next,extra?show:hide);
        v.setViewVisibility(R.id.widgetWind,wind?show:hide);
        v.setTextViewText(R.id.widgetWind,"—");
        v.setOnClickPendingIntent(R.id.card,PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
        boolean accu="accu".equals(p.getString("source","auto"));
        if(accu){
            if(!tall)v.setViewVisibility(R.id.infoBlock,show);
            v.setViewVisibility(R.id.providerLogo,show);
            android.content.Intent site=new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse("https://www.accuweather.com/"));
            v.setOnClickPendingIntent(R.id.providerLogo,PendingIntent.getActivity(c,2,site,PendingIntent.FLAG_IMMUTABLE));
        }else v.setViewVisibility(R.id.providerLogo,hide);
        int extraIcon=0,headerIcon=0;
        String header=null, nextDescription=null;
        try {
            if(accu&&System.currentTimeMillis()-p.getLong("when",0)>14L*86400000)throw new JSONException("Expired forecast");
            JSONObject data=new JSONObject(p.getString("raw",""));
            JSONObject now=data.getJSONObject("current"),daily=data.getJSONObject("daily");
            String sky=weather(now.getInt("weather_code"),now.getInt("is_day")==1,fi,v,currentChance(data,now.optString("time")));
            v.setContentDescription(R.id.condition,sky);
            boolean old=System.currentTimeMillis()-p.getLong("when",0)>Math.max(7200000L,p.getInt("interval",60)*90000L);
            String city=p.getString("name","Weather by Legitti");
            v.setTextViewText(R.id.city,city);

            int code=daily.getJSONArray("weather_code").optInt(1,-1);
            int chance=daily.getJSONArray("precipitation_probability_max").optInt(1,-1);
            String temp=degree(now.getDouble("temperature_2m"),f)+(style.optBoolean("unit",false)?(f?"F":"C"):"");
            android.text.SpannableString reading=new android.text.SpannableString(temp);
            if(numberOnly)reading.setSpan(new android.text.style.ForegroundColorSpan(GOLD),0,temp.indexOf('°'),android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            v.setTextViewText(R.id.temp,reading);
            String message=old?(fi?"Päivitä sää":"Refresh forecast"):Outlook.tomorrow(code,chance,fi);
            if(!old&&"current".equals(detail))message=sky;
            if(!old&&"range".equals(detail)){
                double high=daily.getJSONArray("temperature_2m_max").optDouble(0);
                double low=daily.getJSONArray("temperature_2m_min").optDouble(0);
                message=Double.isNaN(high)||Double.isNaN(low)?"—":"↑ "+degree(high,f)+"   ↓ "+degree(low,f);
            }
            if(!old){
                if(extra&&accent)extraIcon=detailIcon(detail);
                if(extra&&"tomorrow".equals(detail)&&(accent||width>=280)){
                    header=fi?"Huomenna":"Tomorrow";
                    headerIcon=accent?R.drawable.detail_calendar:0;
                    extraIcon=0;
                    message=Outlook.compact(code,chance,fi);
                    if(width>=280){
                        // Size the same one-line label the launcher gets, including its calendar.
                        android.util.DisplayMetrics metrics=c.getResources().getDisplayMetrics();
                        android.graphics.Paint paint=new android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG);
                        paint.setTypeface(c.getResources().getFont(quicksand?R.font.quicksand:R.font.comfortaa));
                        paint.setTextSize(android.util.TypedValue.applyDimension(android.util.TypedValue.COMPLEX_UNIT_SP,10,metrics));
                        float available=(width*metrics.density-2*inset-14*metrics.density)*.46f
                                -(accent?20:3)*metrics.density;
                        if(paint.measureText(header+": "+message)>available)
                            header=fi?"Huom. "+message.toLowerCase(java.util.Locale.ROOT):"Tmrw: "+message;
                        else header+=": "+message;
                        v.setViewVisibility(R.id.next,hide);
                    }
                }
                if(extra&&accent&&"current".equals(detail)){
                    int current=now.getInt("weather_code");
                    if(current<=1)extraIcon=now.getInt("is_day")==1?R.drawable.detail_sun:R.drawable.detail_moon;
                    else if(current>=95)extraIcon=R.drawable.detail_storm;
                    else if(current>=51)extraIcon=(current==68||current==69||current>=71&&current<=77||current==85||current==86)?R.drawable.detail_snow:R.drawable.detail_drop;
                }
                switch(detail){
                    case "feels":
                        double feels=now.optDouble("apparent_temperature");
                        message=(fi?"Tuntuu kuin ":"Feels like ")+(Double.isFinite(feels)?degree(feels,f):"—");break;
                    case "humidity":
                        int h=now.optInt("relative_humidity_2m",-1);
                        message=(accent?"":fi?"Ilmankosteus ":"Humidity ")+(h>=0?h+"%":"—");break;
                }
            }
            if(extra&&"solar".equals(detail)){
                SolarEvent event=SolarEvent.next(data,java.time.Instant.now());
                boolean twelve=p.getBoolean("twelve",false);
                message=event==null?"—":event.formattedTime(twelve);
                if(event!=null)nextDescription=event.label(fi,twelve);
                extraIcon=event!=null?(event.rise?R.drawable.detail_sunrise:R.drawable.detail_sunset):0;
            }
            if(wind){
                double kmh=now.optDouble("wind_speed_10m");
                String speed="—";
                if(!old&&Double.isFinite(kmh)&&kmh>=0){
                    java.text.NumberFormat fmt=java.text.NumberFormat.getNumberInstance(
                            fi?new java.util.Locale("fi","FI"):java.util.Locale.US);
                    fmt.setMaximumFractionDigits(1);
                    fmt.setRoundingMode(java.math.RoundingMode.HALF_UP);
                    speed=fmt.format(kmh/(f?1.609344:3.6))+(f?" mph":" m/s");
                }
                v.setTextViewText(R.id.widgetWind,(accent?"":fi?"Tuuli ":"Wind ")+speed);
            }
            v.setTextViewText(R.id.next,message);
        }catch(JSONException e){
            extraIcon=0;
            v.setImageViewResource(R.id.condition,R.drawable.fa_cloud);
            v.setTextViewText(R.id.next,fi?"Avaa Weather by Legitti":"Open Weather by Legitti");
        }
        v.setContentDescription(R.id.next,nextDescription);
        v.setViewVisibility(R.id.detailHeader,header==null?hide:show);
        v.setTextViewText(R.id.detailHeader,header);
        v.setTextViewCompoundDrawablesRelative(R.id.detailHeader,headerIcon,0,0,0);
        // Clear both drawables explicitly when the launcher reuses an existing view.
        v.setTextViewCompoundDrawablesRelative(R.id.next,extraIcon,0,0,0);
        v.setTextViewCompoundDrawablesRelative(R.id.widgetWind,wind&&accent?R.drawable.detail_wind:0,0,0,0);
        return v;
    }
}
