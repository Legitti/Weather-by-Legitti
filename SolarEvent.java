package app.solis.forecast;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import org.json.*;

final class SolarEvent {
    final boolean rise;
    final ZonedDateTime at;
    private SolarEvent(boolean rise,ZonedDateTime at){this.rise=rise;this.at=at;}

    static SolarEvent next(JSONObject data,Instant now){
        JSONObject daily=data.optJSONObject("daily");
        if(daily==null)return null;
        ZoneId zone;
        try{zone=ZoneId.of(data.optString("timezone",""));}
        catch(DateTimeException missing){
            int offset=data.optInt("utc_offset_seconds",Integer.MAX_VALUE);
            zone=offset>=-50400&&offset<=50400?ZoneOffset.ofTotalSeconds(offset):ZoneId.systemDefault();
        }
        SolarEvent next=null;
        for(String key:new String[]{"sunrise","sunset"}){
            JSONArray stamps=daily.optJSONArray(key);
            if(stamps==null)continue;
            for(int i=0;i<stamps.length();i++){
                String stamp=stamps.optString(i,"");
                if(stamp.length()<16)continue;
                try{
                    ZonedDateTime at=LocalDateTime.parse(stamp.substring(0,16)).atZone(zone);
                    if(at.toInstant().isAfter(now)&&(next==null||at.isBefore(next.at)))
                        next=new SolarEvent(key.equals("sunrise"),at);
                }catch(DateTimeException invalid){ /* No usable solar time for this day. */ }
            }
        }
        return next;
    }

    static String normalizeDetail(String detail){
        switch(detail){
            case "sunrise": case "sunset": case "both": return "solar";
            default: return detail;
        }
    }

    String label(boolean fi,boolean twelve){
        String prefix=fi?(rise?"Nousu ":"Lasku "):(rise?"Sunrise ":"Sunset ");
        return prefix+formattedTime(twelve);
    }

    String formattedTime(boolean twelve){
        return at.format(DateTimeFormatter.ofPattern(twelve?"h:mm a":"HH:mm",Locale.US));
    }
}
