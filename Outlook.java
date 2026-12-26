package app.solis.forecast;

final class Outlook {
    static String compact(int code,int chance,boolean fi){
        if(code<0)return "—";
        String label;
        if(code>=95)label=fi?"Ukkosta":"Storms";
        else if(code==68||code==69)label=fi?"Räntää":"Sleet";
        else if(code==56||code==57||code==66||code==67)label=fi?"Jäätävää":"Freezing rain";
        else if(code>=71&&code<=77||code==85||code==86)label=fi?"Lunta":"Snow";
        else if(code>=51)label=fi?"Sadetta":"Rain";
        else if(code>=45)return fi?"Sumua":"Fog";
        else if(code==3)return fi?"Pilvistä":"Cloudy";
        else if(code==2)return fi?"Puolipilvistä":"Partly cloudy";
        else return fi?"Aurinkoista":"Sunny";
        return label+(chance>=0?" "+chance+"%":"");
    }
    // WMO daily condition describes the most severe weather expected tomorrow.
    static String tomorrow(int code, int chance, boolean fi) {
        if(code<0) return fi?"Ei ennustetta":"Forecast unavailable";
        if(code==68||code==69)return fi?"Huomenna räntää":"Sleet tomorrow";
        if(code>=95) return fi?"Huomenna ukkosta":"Storms tomorrow";
        if(code==56||code==57||code==66||code==67)
            return fi?"Huomenna jäätävää sadetta":"Freezing rain tomorrow";
        if((code>=71&&code<=77)||code==85||code==86)
            return fi?"Huomenna lumisadetta":"Snow tomorrow";
        if(code>=51){
            if(chance>=60)return fi?"Huomenna todennäköisesti sadetta":"Rain likely tomorrow";
            return fi?"Huomenna voi sataa":"Rain possible tomorrow";
        }
        if(code==45||code==48)return fi?"Huomenna sumua":"Fog tomorrow";
        if(code==3)return fi?"Huomenna pilvistä":"Cloudy tomorrow";
        if(code==2)return fi?"Huomenna puolipilvistä":"Partly cloudy tomorrow";
        return fi?"Huomenna aurinkoista":"Sunny tomorrow";
    }
}
