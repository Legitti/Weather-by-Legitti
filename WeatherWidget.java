package app.solis.forecast;
import android.app.PendingIntent;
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
        for(int id:ids(c)) show(c,m,id);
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
    @Override public void onDisabled(Context c){c.getSystemService(JobScheduler.class).cancel(132);}
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle options){show(c,m,id);}
    static String degree(double t,boolean f){
        double v=f?t*1.8+32:t;
        return (v<0?-Math.round(-v):Math.round(v))+"°";
    }
    static String weather(int code,boolean day,boolean fi,RemoteViews v){
        int i=code==0?(day?0:1):code<=2?2:code==3?3:code<50?4:code<60?5:code<68?6:code<80?7:code<85?8:code<90?7:9;
        int[] icons={R.drawable.fa_sun,R.drawable.fa_moon,day?R.drawable.fa_part:R.drawable.fa_night,
            R.drawable.fa_cloud,R.drawable.fa_fog,R.drawable.fa_rain,R.drawable.fa_rain,
            R.drawable.fa_snow,R.drawable.fa_rain,R.drawable.fa_storm};
        v.setImageViewResource(R.id.condition,icons[i]);
        String[] names=fi?new String[]{"Aurinkoista","Selkeä yö","Puolipilvistä","Pilvistä","Sumua","Tihkusadetta","Vesisadetta","Lumisadetta","Sadekuuroja","Ukkosta"}:
            new String[]{"Sunny","Clear night","Partly cloudy","Overcast","Fog","Drizzle","Rain","Snow","Showers","Thunderstorms"};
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
        RemoteViews v=new RemoteViews(c.getPackageName(),tall?R.layout.tall:height>=85&&!narrow?R.layout.widget:R.layout.compact);
        if(!tall&&narrow)v.setViewVisibility(R.id.next,android.view.View.GONE);
        v.setOnClickPendingIntent(R.id.card,PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
        try {
            JSONObject data=new JSONObject(p.getString("raw",""));
            JSONObject now=data.getJSONObject("current"),daily=data.getJSONObject("daily");
            String sky=weather(now.getInt("weather_code"),now.getInt("is_day")==1,fi,v);
            v.setContentDescription(R.id.condition,sky);
            boolean old=System.currentTimeMillis()-p.getLong("when",0)>Math.max(7200000L,p.getInt("interval",60)*90000L);
            String city=p.getString("name","Weather by Legitti");
            v.setTextViewText(R.id.city,"foreca".equals(p.getString("source","auto"))?city+" · Foreca":city);

            int code=daily.getJSONArray("weather_code").optInt(1,-1);
            int chance=daily.getJSONArray("precipitation_probability_max").optInt(1,-1);
            v.setTextViewText(R.id.temp,degree(now.getDouble("temperature_2m"),f));
            String message=old?(fi?"Päivitä sää":"Refresh forecast"):Outlook.tomorrow(code,chance,fi);
            v.setTextViewText(R.id.next,message);
        }catch(JSONException e){v.setTextViewText(R.id.next,fi?"Avaa Weather by Legitti":"Open Weather by Legitti");}
        return v;
    }
}
