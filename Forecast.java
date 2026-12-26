package app.solis.forecast;

import java.io.*;
import java.net.*;
import java.time.*;
import java.util.*;
import javax.xml.parsers.SAXParserFactory;
import org.xml.sax.*;
import org.xml.sax.helpers.DefaultHandler;
import org.json.*;

// Both WebView and JobScheduler use the same provider and unit conversion.
final class Forecast {
    static final String FIELDS="current=temperature_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,cloud_cover,relative_humidity_2m&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,cloud_cover,relative_humidity_2m,precipitation_probability,precipitation,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=7";
    static HttpURLConnection connect(String url) throws IOException {
        HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();
        c.setConnectTimeout(9000);
        c.setReadTimeout(15000);
        c.setInstanceFollowRedirects(false);
        c.setUseCaches(false);
        c.setRequestProperty("User-Agent","WeatherByLegitti/2.73 (Android)");
        return c;
    }
    static String fetch(String coords,String source,String key) throws Exception {
        if("accu".equals(source))return AccuWeather.fetch(coords,key);
        if("foreca".equals(source))return Foreca.fetch(coords,key);
        String model;
        switch(source){
            case "auto":case "fmi":model="";break;
            case "ecmwf":model="&models=ecmwf_ifs025";break;
            case "dwd":model="&models=icon_seamless";break;
            case "noaa":model="&models=gfs_seamless";break;
            default:throw new IOException("Unknown forecast source");
        }
        HttpURLConnection c=connect("https://api.open-meteo.com/v1/forecast?"+coords+"&"+FIELDS+model);
        StringBuilder text=new StringBuilder();
        try(BufferedReader r=new BufferedReader(new InputStreamReader(c.getInputStream(),"UTF-8"))){
            String line;
            while((line=r.readLine())!=null)text.append(line);
        }finally{c.disconnect();}
        JSONObject data=new JSONObject(text.toString());
        if(source.equals("fmi")){
            String location=coords.substring("latitude=".length()).replace("&longitude=",",");
            HttpURLConnection fmi=connect(fmiUrl(location,data));
            try(InputStream in=fmi.getInputStream()){merge(data,in);}
            finally{fmi.disconnect();}
        }
        data.getJSONObject("current").getDouble("temperature_2m");
        data.getJSONObject("current").getInt("weather_code");
        data.getJSONObject("daily").getJSONArray("temperature_2m_max").getDouble(6);
        return data.toString();
    }
    static String fmiUrl(String location,JSONObject data) throws Exception {
        ZoneId zone=ZoneId.of(data.getString("timezone"));
        LocalDate day=LocalDate.parse(data.getJSONObject("daily").getJSONArray("time").getString(0));
        return "https://opendata.fmi.fi/wfs?service=WFS&version=2.0.0&request=getFeature"
            +"&storedquery_id=fmi::forecast::edited::weather::scandinavia::point::timevaluepair"
            +"&latlon="+location+"&timestep=60&starttime="+day.atStartOfDay(zone).toInstant()
            +"&endtime="+day.plusDays(7).atStartOfDay(zone).toInstant().minusSeconds(3600)
            +"&parameters=Temperature,WindSpeedMS,WeatherSymbol3,PoP,Pressure,Humidity,WindDirection,TotalCloudCover,HourlyMaximumGust,FeelsLike";
    }
    // FMI WeatherSymbol3 to the WMO groups used by the app and widget.
    static int wmo(int n){
        if(n==1)return 0;
        if(n==2||n==3)return n;
        if(n>=21&&n<=23)return 80+n-21;
        if(n>=31&&n<=33)return 61+2*(n-31);
        if(n>=41&&n<=43)return n==41?85:86;
        if(n>=51&&n<=53)return 71+2*(n-51);
        if(n>=61&&n<=64)return 95;
        if(n>=71&&n<=73)return n==71?68:69;
        if(n==81||n==82)return 45;
        return -1;
    }
    static class Series extends DefaultHandler {
        final Map<String,Map<String,Double>> rows=new HashMap<>();
        final ZoneId zone;
        String field;
        Map<String,Double> row;
        StringBuilder text=new StringBuilder();
        Series(ZoneId zone){this.zone=zone;}
        public InputSource resolveEntity(String pub,String sys)throws SAXException{throw new SAXException("Unexpected external entity");}
        public void startElement(String uri,String local,String name,Attributes a){
            text.setLength(0);
            if(local.equals("observedProperty")){
                String ref=a.getValue("http://www.w3.org/1999/xlink","href");
                field=ref.split("param=")[1].split("&")[0];
            }
        }
        public void characters(char[] ch,int start,int len){text.append(ch,start,len);}
        public void endElement(String uri,String local,String name){
            if(!uri.contains("waterml"))return;
            if(local.equals("time")){
                String t=Instant.parse(text.toString().trim()).atZone(zone).toLocalDateTime().toString();
                row=rows.get(t);
                if(row==null){row=new HashMap<>();rows.put(t,row);}
            }else if(local.equals("value")&&row!=null&&field!=null){
                try{
                    double value=Double.parseDouble(text.toString().trim());
                    if(Double.isFinite(value)&&value!=-9999)row.put(field,value);
                }catch(NumberFormatException ignored){}
            }
        }
    }
    static void merge(JSONObject data,InputStream in)throws Exception{
        Series series=new Series(ZoneId.of(data.getString("timezone")));
        SAXParserFactory factory=SAXParserFactory.newInstance();
        factory.setNamespaceAware(true);
        factory.newSAXParser().parse(in,series);
        JSONObject h=data.getJSONObject("hourly"),d=data.getJSONObject("daily"),c=data.getJSONObject("current");
        JSONArray times=h.getJSONArray("time");
        String current=c.getString("time").substring(0,13)+":00";
        String[] keys={"Temperature","WindSpeedMS","WeatherSymbol3","PoP","Pressure","Humidity","WindDirection","TotalCloudCover","HourlyMaximumGust","FeelsLike"};
        String[] fields={"temperature_2m","wind_speed_10m","weather_code","precipitation_probability","pressure_msl","relative_humidity_2m","wind_direction_10m","cloud_cover","wind_gusts_10m","apparent_temperature"};
        boolean found=false;
        for(int i=0;i<times.length();i++){
            String t=times.getString(i);
            Map<String,Double> row=series.rows.get(t);
            if(row==null||!row.containsKey("Temperature"))continue;
            boolean now=t.equals(current);
            if(now)found=true;
            for(int j=0;j<keys.length;j++){
                Double v=row.get(keys[j]);
                if(v==null)continue;
                Object value=v;
                if(j==1||j==8)value=v*3.6;
                if(j==2){
                    int code=wmo(v.intValue());
                    if(code<0)continue;
                    value=code;
                }
                if(j==3||j==5||j==7)value=(int)Math.round(v);
                h.getJSONArray(fields[j]).put(i,value);
                if(now&&j!=3)c.put(fields[j],value);
            }
        }
        if(!found)throw new IOException("No local FMI forecast");
        // Preserve Open-Meteo's solar times, UV, and any missing hours.
        for(int day=0;day<7;day++){
            String date=d.getJSONArray("time").getString(day);
            double min=Double.MAX_VALUE,max=-Double.MAX_VALUE;
            int chance=-1,code=-1;
            for(int i=0;i<times.length();i++){
                if(!times.getString(i).startsWith(date))continue;
                double temp=h.getJSONArray("temperature_2m").getDouble(i);
                min=Math.min(min,temp);max=Math.max(max,temp);
                chance=Math.max(chance,h.getJSONArray("precipitation_probability").optInt(i,-1));
                code=Math.max(code,h.getJSONArray("weather_code").optInt(i,-1));
            }
            if(min<=max){
                d.getJSONArray("temperature_2m_min").put(day,min);
                d.getJSONArray("temperature_2m_max").put(day,max);
                if(chance>=0)d.getJSONArray("precipitation_probability_max").put(day,chance);
                if(code>=0)d.getJSONArray("weather_code").put(day,code);
            }
        }
    }
}
