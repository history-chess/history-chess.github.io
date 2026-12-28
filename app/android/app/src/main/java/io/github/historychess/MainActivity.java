package io.github.historychess;

import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ScreenPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        WebView web = getBridge().getWebView();
        // цвет страницы, чтобы между заставкой и сайтом не мелькало белое
        web.setBackgroundColor(ContextCompat.getColor(this, R.color.page));
        // крупный шрифт из настроек телефона действует и здесь, но не настолько, чтобы не помещались кнопки
        if (web.getSettings().getTextZoom() > 130) web.getSettings().setTextZoom(130);
        // Страницы приложения лежат в нём самом под адресом сайта, а музыка весит больше всего остального и звучит с сайта
        web.setWebViewClient(
            new BridgeWebViewClient(getBridge()) {
                @Override
                public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                    String path = request.getUrl().getPath();
                    if (path != null && path.startsWith("/music/")) return null;
                    return super.shouldInterceptRequest(view, request);
                }
            }
        );
    }
}
