package app.solis.forecast;

import java.io.*;
import java.net.*;
import org.json.*;

// Core Weather. No API credentials in URLs, logs or the serialized forecast.
final class AccuWeather {
    private static String get(String path,String token)throws IOException {
        HttpURLConnection conn=Forecast.connect("https://dataservice.accuweather.com/"+path);
        conn.setRequestProperty("Authorization","Bearer "+token);
        conn.setRequestProperty("Accept","application/json");
        try(BufferedReader r=new BufferedReader(new InputStreamReader(conn.getInputStream(),"UTF-8"))){
            StringBuilder b=new StringBuilder();
            String line;
            while((line=r.readLine())!=null)b.append(line);
            return b.toString();
        }finally{conn.disconnect();}
    }
    static String fetch(String coords,String token)throws Exception{
        if(token.isEmpty())throw new IOException("Missing AccuWeather key");
        String point=coords.substring(9).replace("&longitude=",",");
        JSONObject place=new JSONObject(get("locations/v1/cities/geoposition/search?q="+URLEncoder.encode(point,"UTF-8"),token));
        String id=URLEncoder.encode(place.getString("Key"),"UTF-8");
        JSONObject now=new JSONArray(get("currentconditions/v1/"+id+"?details=true",token)).getJSONObject(0);
        String query=id+"?details=true&metric=true";
        JSONArray hours=new JSONArray(get("forecasts/v1/hourly/12hour/"+query,token));
        JSONArray days=new JSONObject(get("forecasts/v1/daily/5day/"+query,token)).getJSONArray("DailyForecasts");
        return normalize(place.getJSONObject("TimeZone").getString("Name"),now,hours,days).toString();
    }
    static int wmo(int icon){
        switch(icon){
            case 1:case 2:case 33:case 34:return 0;
            case 3:case 35:return 1;
            case 4:case 6:case 36:case 38:return 2;
            case 7:case 8:return 3;
            case 5:case 11:case 37:return 45;
            case 12:case 13:case 14:case 39:case 40:return 80;
            case 15:case 16:case 17:case 41:case 42:return 95;
            case 18:return 63;
            case 19:case 20:case 21:case 43:return 71;
            case 22:case 23:case 44:return 73;
            case 24:case 26:return 66;
            case 25:case 29:return 68;
            default:return -1;
        }
    }
    static Object field(JSONObject o,String path){
        Object v=o;
        for(String k:path.split("/")){
            if(!(v instanceof JSONObject))return JSONObject.NULL;
            v=((JSONObject)v).opt(k);
        }
        return v instanceof Number?v:JSONObject.NULL;
    }
    private static String stamp(String t){return t.length()>=16?t.substring(0,16):"";}
    static JSONObject reading(JSONObject o,boolean current)throws JSONException{
        String suffix=current?"/Metric/Value":"/Value";
        JSONObject v=new JSONObject();
        v.put("time",stamp(o.getString(current?"LocalObservationDateTime":"DateTime")));
        v.put("temperature_2m",field(o,"Temperature"+suffix));
        v.put("apparent_temperature",field(o,"RealFeelTemperature"+suffix));
        v.put("weather_code",wmo(o.getInt("WeatherIcon")));
        v.put("is_day",o.getBoolean(!current&&o.has("IsDaylight")?"IsDaylight":"IsDayTime")?1:0);
        v.put("wind_speed_10m",field(o,"Wind/Speed"+suffix));
        v.put("wind_gusts_10m",field(o,current?"WindGust/Speed/Metric/Value":"WindGust/Speed/Value"));
        v.put("wind_direction_10m",field(o,"Wind/Direction/Degrees"));
        v.put("relative_humidity_2m",field(o,"RelativeHumidity"));
        v.put("cloud_cover",field(o,"CloudCover"));
        v.put("pressure_msl",field(o,"Pressure"+suffix));
        v.put("precipitation_probability",field(o,"PrecipitationProbability"));
        v.put("precipitation",field(o,current?"PrecipitationSummary/PastHour/Metric/Value":"TotalLiquid/Value"));
        return v;
    }
    static JSONObject normalize(String zone,JSONObject now,JSONArray hours,JSONArray days)throws JSONException{
        JSONObject c=reading(now,true),h=new JSONObject(),d=new JSONObject();
        c.getDouble("temperature_2m");
        if(hours.length()!=12||days.length()!=5)throw new JSONException("Incomplete AccuWeather response");
        for(int i=-1;i<hours.length();i++){
            JSONObject row=i<0?c:reading(hours.getJSONObject(i),false);
            if(i>=0&&row.getString("time").compareTo(c.getString("time"))<=0)continue;
            for(java.util.Iterator<String> it=row.keys();it.hasNext();){
                String k=it.next();
                if(!h.has(k))h.put(k,new JSONArray());
                h.getJSONArray(k).put(row.get(k));
            }
        }
        for(String k:new String[]{"time","temperature_2m_max","temperature_2m_min","weather_code","precipitation_probability_max","sunrise","sunset","uv_index_max"})d.put(k,new JSONArray());
        for(int i=0;i<days.length();i++){
            JSONObject o=days.getJSONObject(i),day=o.getJSONObject("Day"),night=o.getJSONObject("Night");
            String date=o.getString("Date").substring(0,10);
            if(i==0&&!c.getString("time").startsWith(date))throw new JSONException("Forecast day mismatch");
            d.getJSONArray("time").put(date);
            d.getJSONArray("temperature_2m_max").put(field(o,"Temperature/Maximum/Value"));
            d.getJSONArray("temperature_2m_min").put(field(o,"Temperature/Minimum/Value"));
            int a=day.optInt("PrecipitationProbability",-1),b=night.optInt("PrecipitationProbability",-1);
            d.getJSONArray("weather_code").put(wmo((b>a&&b>=50?night:day).getInt("Icon")));
            d.getJSONArray("precipitation_probability_max").put(Math.max(a,b)<0?JSONObject.NULL:Integer.valueOf(Math.max(a,b)));
            JSONObject sun=o.optJSONObject("Sun");
            d.getJSONArray("sunrise").put(sun==null?"":stamp(sun.optString("Rise")));
            d.getJSONArray("sunset").put(sun==null?"":stamp(sun.optString("Set")));
            Object uv=JSONObject.NULL;
            JSONArray air=o.optJSONArray("AirAndPollen");
            if(air!=null)for(int j=0;j<air.length();j++)if("UVIndex".equals(air.getJSONObject(j).optString("Name")))uv=field(air.getJSONObject(j),"Value");
            d.getJSONArray("uv_index_max").put(uv);
        }
        return new JSONObject().put("provider","accu").put("timezone",zone).put("current",c).put("hourly",h).put("daily",d);
    }
}
