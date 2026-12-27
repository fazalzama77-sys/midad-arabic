package com.fazalzama.midad;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Insets;
import android.view.WindowInsetsController;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.IOException;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String LEGACY = "https://appassets.androidplatform.net/migrate";
    private static final String HOME = "https://fazalzama77-sys.github.io/midad-arabic/";
    private volatile boolean fallback;
    private String previous;
    private WebView web;
    private PermissionRequest pending;

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && "fazalzama77-sys.github.io".equals(uri.getHost())
            && (uri.getPort()==-1 || uri.getPort()==443) && uri.getPath()!=null
            && uri.getPath().startsWith("/midad-arabic/") && !uri.getPath().contains("..");
    }

    private static String type(String name) {
        if (name.endsWith(".js") || name.endsWith(".mjs")) return "application/javascript";
        if (name.endsWith(".wasm")) return "application/wasm";
        if (name.endsWith(".woff2")) return "font/woff2";
        if (name.endsWith(".webmanifest")) return "application/manifest+json";
        if (name.endsWith(".svg")) return "image/svg+xml";
        String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(name.substring(name.lastIndexOf('.')+1).toLowerCase(Locale.ROOT));
        return mime == null ? "application/octet-stream" : mime;
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xfffffefa);
        frame.setOnApplyWindowInsetsListener((v,insets) -> {
            if(Build.VERSION.SDK_INT>=30){
                Insets safe=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(safe.left,safe.top,safe.right,safe.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                         insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        web = new WebView(this);
        frame.addView(web);
        setContentView(frame);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            int light=WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS | WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
            WindowInsetsController controls=getWindow().getInsetsController();
            if(controls!=null)controls.setSystemBarsAppearance(light,light);
        }
        if(Build.VERSION.SDK_INT>=33){
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }
        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setUserAgentString(ws.getUserAgentString()+" MidadAndroid/1.2");
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(false);
        ws.setAllowContentAccess(false);
        ws.setSupportZoom(true);
        ws.setBuiltInZoomControls(true);
        ws.setDisplayZoomControls(false);
        ws.setUseWideViewPort(true);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient(){
            @Override public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError error) {
                if(req.isForMainFrame() && local(req.getUrl()) && !fallback){
                    fallback=true;
                    view.post(()->view.loadUrl(HOME));
                }
            }
            @Override public void onReceivedHttpError(WebView view, WebResourceRequest req, WebResourceResponse error){
                if(req.isForMainFrame() && local(req.getUrl()) && !fallback){
                    fallback=true;
                    view.post(()->view.loadUrl(HOME));
                }
            }
            @Override public void onPageFinished(WebView view,String url){
                if (LEGACY.equals(url)) {
                    view.evaluateJavascript("localStorage.getItem('midad-1')",value->{
                        previous=value;
                        view.loadUrl(HOME);
                    });
                } else if(local(Uri.parse(url)) && previous!=null && !"null".equals(previous)){
                    // Copy pre-1.1 progress once, without overwriting an existing live-site record.
                    String old=previous;
                    view.evaluateJavascript("(()=>{if(!window.location.href.startsWith('"+HOME+"'))return false;"
                        +"if(!localStorage.getItem('midad-1')){localStorage.setItem('midad-1',"+old+");return true}return false})()",ok->{
                         previous=null;
                         if("true".equals(ok)) view.reload();
                    });
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (local(uri)) return false;
                if ("midad".equals(uri.getScheme()) && request.isForMainFrame() && request.hasGesture()
                        && view.getUrl()!=null && local(Uri.parse(view.getUrl()))) {
                    if ("midad://cache/clear".equals(uri.toString())) view.clearCache(true);
                    else reminder(uri);
                    return true;
                }
                if (request.isForMainFrame() && "https".equals(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,uri)); }
                    catch (android.content.ActivityNotFoundException ex) {
                        Toast.makeText(MainActivity.this,"A browser is needed to open this link",Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (LEGACY.equals(uri.toString())) return new WebResourceResponse("text/html","UTF-8",
                        new java.io.ByteArrayInputStream("<!doctype html><title>Midad</title>".getBytes()));
                if (!local(uri)) return null;
                if (!fallback && !uri.getPath().matches("/midad-arabic/engine/(model\\.int8\\.onnx|ort-wasm-simd-threaded\\.wasm)")) return null;
                String file = uri.getPath().substring("/midad-arabic".length());
                if (file.equals("/")) file = "/index.html";
                if (file!=null && file.matches("/[a-zA-Z0-9_./-]+") && !file.contains("..")) {
                    file=file.substring(1);
                    try {
                        String mime = type(file);
                        return new WebResourceResponse(mime, mime.startsWith("text/")||file.endsWith(".js")?"UTF-8":null, getAssets().open(file));
                    } catch (IOException ignored) { }
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest req) {
                String[] wanted = req.getResources();
                if (web.getUrl()==null || !local(Uri.parse(web.getUrl())) ||
                    !"https://fazalzama77-sys.github.io".equals(req.getOrigin().toString().replaceAll("/$","")) ||
                    wanted.length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(wanted[0]) || pending!=null) {
                    req.deny(); return;
                }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED) {
                    req.grant(wanted);
                } else {
                    pending=req;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 12);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest req) { if (pending==req) pending=null; }
        });
        web.loadUrl(LEGACY);
    }
    private String studyTime;
    private int studyDays;
    private void reminder(Uri uri) {
        if(studyTime!=null)return;
        String command=uri.toString();
        if(command.equals("midad://reminder/off")){
            studyTime="00:00";studyDays=0;
        }else if(command.matches("midad://reminder/([01][0-9]|2[0-3]):[0-5][0-9]/[0-9]{1,3}")){
            int mask=Integer.parseInt(uri.getLastPathSegment());
            if(mask<1 || mask>127)return;
            studyTime=uri.getPathSegments().get(0);studyDays=mask;
            if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},13);
                return;
            }
        }else return;
        saveReminder(true);
    }
    private void saveReminder(boolean allowed){
        int minute=60*Integer.parseInt(studyTime.substring(0,2))+Integer.parseInt(studyTime.substring(3));
        boolean set=StudyReminder.configure(this,minute,allowed?studyDays:0);
        String status=set?"saved":studyDays==0?"off":"denied";
        web.evaluateJavascript("if(typeof reminderResult==='function')reminderResult('"+studyTime+"',"+studyDays+",'"+status+"')",null);
        studyTime=null;
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if(code==13 && studyTime!=null)saveReminder(results.length==1 && results[0]==PackageManager.PERMISSION_GRANTED);
        if (code==12 && pending!=null) {
            if (results.length==1 && results[0]==PackageManager.PERMISSION_GRANTED)
                pending.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else pending.deny();
            pending=null;
        }
    }
    @Override public void onBackPressed() { navigateBack(); }
    private void navigateBack() {
        web.evaluateJavascript("typeof midadBack==='function' && midadBack()",value->{
            if (!"true".equals(value)) moveTaskToBack(true);
        });
    }
    @Override protected void onPause() {
        web.evaluateJavascript("if(typeof save==='function')save()",null);
        web.onPause();super.onPause();
    }
    @Override protected void onResume() {super.onResume();web.onResume();}
    @Override protected void onDestroy() {web.destroy();super.onDestroy();}
}

