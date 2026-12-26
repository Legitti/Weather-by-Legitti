package app.solis.forecast;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import org.json.JSONObject;

// Version 1 fixes the algorithms and work factor, independent of file input.
final class BackupCrypto {
    private static final String FORMAT="Weather by Legitti encrypted v1";
    private static Cipher cipher(int mode,String password,byte[] salt,byte[] iv)throws Exception{
        if(password.length()<12||password.length()>256||salt.length!=16||iv.length!=12)throw new IllegalArgumentException();
        PBEKeySpec spec=new PBEKeySpec(password.toCharArray(),salt,600000,256);
        try{
            byte[] key=SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
            try{
                Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
                c.init(mode,new SecretKeySpec(key,"AES"),new GCMParameterSpec(128,iv));
                c.updateAAD(FORMAT.getBytes(StandardCharsets.UTF_8));
                return c;
            }finally{Arrays.fill(key,(byte)0);}
        }finally{spec.clearPassword();}
    }
    static String seal(String json,String password)throws Exception{
        SecureRandom random=new SecureRandom();
        byte[] salt=new byte[16],iv=new byte[12];
        random.nextBytes(salt);random.nextBytes(iv);
        byte[] data=cipher(Cipher.ENCRYPT_MODE,password,salt,iv).doFinal(json.getBytes(StandardCharsets.UTF_8));
        Base64.Encoder b=Base64.getEncoder();
        return new JSONObject().put("encrypted",FORMAT).put("salt",b.encodeToString(salt))
            .put("iv",b.encodeToString(iv)).put("data",b.encodeToString(data)).toString();
    }
    static JSONObject open(String file,String password)throws Exception{
        JSONObject doc=new JSONObject(file);
        if(!FORMAT.equals(doc.getString("encrypted")))throw new IllegalArgumentException();
        Base64.Decoder b=Base64.getDecoder();
        Cipher c=cipher(Cipher.DECRYPT_MODE,password,b.decode(doc.getString("salt")),b.decode(doc.getString("iv")));
        return new JSONObject(new String(c.doFinal(b.decode(doc.getString("data"))),StandardCharsets.UTF_8));
    }
}
