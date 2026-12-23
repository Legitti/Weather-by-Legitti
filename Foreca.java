package app.solis.forecast;

import java.io.*;
import java.net.HttpURLConnection;
import org.json.*;

final class Foreca {
    private static JSONObject request(String path,String key) throws Exception {
        HttpURLConnection c=Forecast.connect("https://weatherapi.foreca.net/api/v1/"+path);
        c.setRequestProperty("Authorization","Bearer "+key);
        try(BufferedReader r=new BufferedReader(new InputStreamReader(c.getInputStream(),"UTF-8"))){
            StringBuilder text=new StringBuilder();
            String line;
            while((line=r.readLine())!=null)text.append(line);
            return new JSONObject(text.toString());
        } finally {c.disconnect();}
    }
    static String fetch(String coords,String key) throws Exception {
        if(key.isEmpty())throw new IOException("Missing Foreca key");
        String[] parts=coords.substring(9).split("&longitude=");
        String location=parts[1]+","+parts[0]+"?dataset=full&rounding=0";
        JSONObject now=request("current/"+location,key).getJSONObject("current");
        JSONArray hours=request("forecast/hourly/"+location+"&periods=168&history=1",key).getJSONArray("forecast");
        JSONArray days=request("forecast/daily/"+location+"&periods=7",key).getJSONArray("forecast");
        return normalize(now,hours,days).toString();
    }
    static int code(String symbol){
        if(!symbol.matches("[dn][0-6][0-4][0-2]"))return -1;
        char rain=symbol.charAt(2),type=symbol.charAt(3);
        if(rain=='4')return 95;
        if(rain=='0')return new int[]{0,1,2,2,3,1,45}[symbol.charAt(1)-'0'];
        if(type=='2')return rain=='2'?85:rain=='1'?71:73;
        if(type=='1')return rain=='1'?68:69;
        return rain=='2'?80:rain=='1'?61:63;
    }
    static Object wind(JSONObject o,String field){
        return o.isNull(field)?JSONObject.NULL:o.optDouble(field)*3.6;
    }
    static Object percent(JSONObject o,String field){
        return o.isNull(field)?JSONObject.NULL:Math.round(o.optDouble(field));
    }
    static Object solar(JSONObject day,String field)throws JSONException{
        String value=day.optString(field,"");
        return value.length()<5?JSONObject.NULL:day.getString("date")+"T"+value.substring(0,5);
    }
    static JSONObject normalize(JSONObject n,JSONArray hours,JSONArray days)throws JSONException{
        JSONObject result=new JSONObject(),c=new JSONObject(),h=new JSONObject(),d=new JSONObject();
        // Preserve the provider's offset before dropping it from forecast wall times.
        try{
            int offset=java.time.OffsetDateTime.parse(n.getString("time")).getOffset().getTotalSeconds();
            result.put("utc_offset_seconds",offset);
        }catch(java.time.format.DateTimeParseException missingOffset){ /* Use the saved location's zone. */ }
        String today=n.getString("time").substring(0,10);
        c.put("time",n.getString("time").substring(0,16));
        c.put("temperature_2m",n.getDouble("temperature"));
        c.put("apparent_temperature",n.opt("feelsLikeTemp"));
        c.put("is_day",n.getString("symbol").startsWith("d")?1:0);
        c.put("weather_code",code(n.getString("symbol")));
        c.put("wind_speed_10m",wind(n,"windSpeed"));
        c.put("wind_gusts_10m",wind(n,"windGust"));
        c.put("wind_direction_10m",n.opt("windDir"));
        c.put("pressure_msl",n.opt("pressure"));
        c.put("relative_humidity_2m",percent(n,"relHumidity"));
        c.put("cloud_cover",percent(n,"cloudiness"));
        for(String k:new String[]{"time","temperature_2m","apparent_temperature","is_day","weather_code","wind_speed_10m","wind_direction_10m","wind_gusts_10m","pressure_msl","cloud_cover","relative_humidity_2m","precipitation_probability","precipitation"})h.put(k,new JSONArray());
        for(int i=0;i<hours.length();i++){
            JSONObject o=hours.getJSONObject(i);
            String t=o.getString("time").substring(0,16);
            if(t.compareTo(today)<0||t.substring(0,10).compareTo(days.getJSONObject(6).getString("date"))>0)continue;
            h.getJSONArray("time").put(t);
            h.getJSONArray("temperature_2m").put(o.getDouble("temperature"));
            h.getJSONArray("apparent_temperature").put(o.isNull("feelsLikeTemp")?JSONObject.NULL:o.opt("feelsLikeTemp"));
            h.getJSONArray("is_day").put(o.getString("symbol").startsWith("d")?1:0);
            h.getJSONArray("weather_code").put(code(o.getString("symbol")));
            h.getJSONArray("wind_speed_10m").put(wind(o,"windSpeed"));
            h.getJSONArray("wind_direction_10m").put(o.opt("windDir"));
            h.getJSONArray("wind_gusts_10m").put(wind(o,"windGust"));
            h.getJSONArray("pressure_msl").put(o.opt("pressure"));
            h.getJSONArray("cloud_cover").put(percent(o,"cloudiness"));
            h.getJSONArray("relative_humidity_2m").put(percent(o,"relHumidity"));
            h.getJSONArray("precipitation_probability").put(percent(o,"precipProb"));
            h.getJSONArray("precipitation").put(o.isNull("precipAccum")?JSONObject.NULL:o.opt("precipAccum"));
        }
        for(String k:new String[]{"time","temperature_2m_min","temperature_2m_max","weather_code","precipitation_probability_max","sunrise","sunset","uv_index_max"})d.put(k,new JSONArray());
        for(int i=0;i<7;i++){
            JSONObject o=days.getJSONObject(i);
            d.getJSONArray("time").put(o.getString("date"));
            d.getJSONArray("temperature_2m_min").put(o.getDouble("minTemp"));
            d.getJSONArray("temperature_2m_max").put(o.getDouble("maxTemp"));
            d.getJSONArray("weather_code").put(code(o.getString("symbol")));
            d.getJSONArray("precipitation_probability_max").put(percent(o,"precipProb"));
            d.getJSONArray("sunrise").put(solar(o,"sunrise"));
            d.getJSONArray("sunset").put(solar(o,"sunset"));
            d.getJSONArray("uv_index_max").put(o.isNull("uvIndex")?JSONObject.NULL:o.opt("uvIndex"));
        }
        return result.put("current",c).put("daily",d).put("hourly",h);
    }
}
