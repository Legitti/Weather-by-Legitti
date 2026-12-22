package app.solis.forecast;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.io.*;
import java.net.*;
import java.util.Arrays;

/** User-initiated installation of a newer, same-signer GitHub release. */
final class Updater {
    static final String MIME="application/vnd.android.package-archive";
    static final String FILE="update-[a-f0-9-]{36}[.]apk";
    static final int SETTINGS=480, INSTALL=481;
    private static final long LIMIT=64L*1024*1024;
    private final Main owner;
    private volatile String latest;
    private volatile boolean busy;
    private File pending;

    Updater(Main owner){this.owner=owner;}
    void offer(String url){latest=url;}

    private void state(final String status){
        owner.runOnUiThread(new Runnable(){public void run(){
            if(!owner.isDestroyed()&&!owner.isFinishing())owner.updateState(status);
        }});
    }
    private void finish(String status){
        if(pending!=null){pending.delete();pending=null;}
        busy=false;
        state(status);
    }
    synchronized boolean start(final String url){
        if(busy||url==null||!url.equals(latest)||!url.matches(Main.APK_URL))return false;
        busy=true;
        new Thread(new Runnable(){public void run(){
            try{
                File dir=owner.getCacheDir();
                File[] old=dir.listFiles();
                if(old!=null)for(File f:old)if(f.getName().matches(FILE)&&System.currentTimeMillis()-f.lastModified()>86400000L)f.delete();
                pending=new File(dir,"update-"+java.util.UUID.randomUUID()+".apk");
                download(url);
                state("verify");
                verify(url);
                owner.runOnUiThread(new Runnable(){public void run(){install(true);}});
            }catch(Exception e){finish("error");}
        }},"WeatherUpdate").start();
        return true;
    }
    private void download(String url)throws Exception{
        URL target=new URL(url);
        for(int hops=0;hops<5;hops++){
            String host=target.getHost();
            if(!"https".equals(target.getProtocol())||target.getUserInfo()!=null||
                !(host.equals("github.com")||host.equals("release-assets.githubusercontent.com")||
                host.equals("objects.githubusercontent.com")||host.equals("github-releases.githubusercontent.com")))throw new IOException();
            HttpURLConnection c=Forecast.connect(target.toString());
            try{
                int code=c.getResponseCode();
                if(code==302||code==301||code==307||code==308||code==303){
                    target=new URL(target,c.getHeaderField("Location"));
                    continue;
                }
                long length=c.getContentLengthLong();
                if(code!=200||length>LIMIT)throw new IOException();
                try(InputStream in=c.getInputStream();FileOutputStream out=new FileOutputStream(pending)){
                    byte[] buf=new byte[32768];
                    long total=0,last=0;
                    int n;
                    while((n=in.read(buf))!=-1){
                        total+=n;
                        if(total>LIMIT||owner.isDestroyed())throw new IOException();
                        out.write(buf,0,n);
                        if(length>0&&total*100/length>=last+5){
                            last=Math.min(100,total*100/length);
                            state(String.valueOf(last));
                        }
                    }
                    if(total==0||(length>=0&&total!=length))throw new IOException();
                    return;
                }
            }finally{c.disconnect();}
        }
        throw new IOException();
    }
    @SuppressWarnings("deprecation")
    private void verify(String url)throws Exception{
        PackageManager pm=owner.getPackageManager();
        PackageInfo here=pm.getPackageInfo(owner.getPackageName(),PackageManager.GET_SIGNATURES);
        PackageInfo next=pm.getPackageArchiveInfo(pending.getAbsolutePath(),PackageManager.GET_SIGNATURES);
        String tag=Uri.parse(url).getPathSegments().get(4);
        if(next==null||!here.packageName.equals(next.packageName)||!tag.equals("v"+next.versionName)
            ||here.signatures==null||here.signatures.length==0||!Arrays.equals(here.signatures,next.signatures))
            throw new IOException();
        boolean newer=Build.VERSION.SDK_INT>=28?next.getLongVersionCode()>here.getLongVersionCode():next.versionCode>here.versionCode;
        if(!newer)throw new IOException();
    }
    private void install(boolean ask){
        if(owner.isDestroyed()||owner.isFinishing()||pending==null){finish("error");return;}
        try{
            if(!owner.getPackageManager().canRequestPackageInstalls()){
                if(!ask){finish("denied");return;}
                state("permission");
                owner.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:"+owner.getPackageName())),SETTINGS);
                return;
            }
            Uri uri=Uri.parse("content://app.solis.forecast.cards/"+pending.getName());
            Intent intent=new Intent(Intent.ACTION_INSTALL_PACKAGE).setDataAndType(uri,MIME)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).putExtra(Intent.EXTRA_RETURN_RESULT,true);
            state("install");
            owner.startActivityForResult(intent,INSTALL);
        }catch(RuntimeException e){finish("error");}
    }
    void result(int request,int result){
        if(request==SETTINGS&&pending!=null)install(false);
        if(request==INSTALL)finish(result==Main.RESULT_OK?"done":"cancel");
    }
}
