package app.solis.forecast;
import android.app.job.*;
import android.content.SharedPreferences;


public class RefreshJob extends JobService {
    private volatile JobParameters running;
    @Override public boolean onStartJob(final JobParameters params){
        SharedPreferences saved=WeatherWidget.prefs(this);
        if(saved.getInt("interval",60)==0||!saved.contains("coords")||WeatherWidget.ids(this).length==0)return false;
        running=params;
        new Thread(new Runnable(){public void run(){
            SharedPreferences p=WeatherWidget.prefs(RefreshJob.this);
            String coords=p.getString("coords","");
            String source=p.getString("source","auto");
            boolean retry=false;
            try{
                String body=Forecast.fetch(coords,source,p.getString("accu".equals(source)?"accuKey":"forecaKey",""));
                synchronized(WeatherWidget.class){
                    if(running==params&&p.getInt("interval",60)>0&&source.equals(p.getString("source","auto"))&&coords.equals(p.getString("coords",""))){
                        p.edit().putString("raw",body).putLong("when",System.currentTimeMillis()).apply();
                        WeatherWidget.render(RefreshJob.this);
                    }
                }
            }catch(Exception e){retry=true;}
            finally{
                if(running==params)jobFinished(params,retry);
            }
        }}).start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){running=null;return true;}
}
