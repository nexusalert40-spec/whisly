import { router, useFocusEffect } from "expo-router";
import { type ComponentType, type RefAttributes, useCallback, useRef, useState } from "react";
import { BackHandler, Linking, TurboModuleRegistry, View } from "react-native";
import type { WebView as WebViewInstance, WebViewProps } from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty, ListSkeleton, LoadFailed } from "@/components/whisly/parts";
import { useSession } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";

export const WEBSITE = "https://www.whisly.online/";
const HOSTS = ["whisly.online", "www.whisly.online"];

// The shell may predate this package, so it is loaded only when its native half is present.
type WebViewComponent = ComponentType<WebViewProps & RefAttributes<WebViewInstance>>;
const WebView: WebViewComponent | null = TurboModuleRegistry?.get("RNCWebViewModule")
  ? ((require("react-native-webview") as { WebView: unknown }).WebView as WebViewComponent)
  : null;

// The website's own sign-in links hand over to the app's sign-in, so there is one account session.
const HAND_OVER = `(function(){document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;var u;try{u=new URL(a.href)}catch(_){return}if(u.pathname==='/auth'||u.pathname.indexOf('/auth/')===0){e.preventDefault();e.stopPropagation();window.ReactNativeWebView.postMessage('auth')}},true)})();true;`;

function isSignIn(url: string) {
  const path = url.replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0];
  return path === "/auth" || path.startsWith("/auth/");
}

function isWhisly(url: string) {
  const host = /^https?:\/\/([^/:?#]+)/.exec(url)?.[1];
  return host ? HOSTS.includes(host) : false;
}

/** The Whisly website's homepage, shown as the app's Home. */
export function WebsiteHome() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const web = useRef<WebViewInstance>(null);
  const [canGoBack, setCanGoBack] = useState(false);

  const signIn = useCallback(() => {
    if (session) router.navigate("/profile");
    else router.push("/sign-in");
  }, [session]);

  // Android's back button steps back through the website's pages before leaving Home.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (!canGoBack) return false;
        web.current?.goBack();
        return true;
      });
      return () => sub.remove();
    }, [canGoBack]),
  );

  if (!WebView) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <Empty line="Update Whisly to see the home page here. Until then it opens in your browser." action={{ label: "Open whisly.online", onPress: () => void Linking.openURL(WEBSITE) }} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <WebView
        ref={web}
        source={{ uri: WEBSITE }}
        style={{ flex: 1, backgroundColor: colors.background }}
        injectedJavaScript={HAND_OVER}
        onMessage={(e) => {
          if (e.nativeEvent.data === "auth") signIn();
        }}
        onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
        onShouldStartLoadWithRequest={(request) => {
          const { url } = request;
          if (!/^https?:/.test(url)) return url.startsWith("about:");
          // Embedded frames (video, ads) load in place; only the page itself is steered.
          if (request.isTopFrame === false) return true;
          if (isWhisly(url)) {
            if (!isSignIn(url)) return true;
            signIn();
            return false;
          }
          void Linking.openURL(url).catch(() => {});
          return false;
        }}
        startInLoadingState
        renderLoading={() => (
          <View className="bg-background" style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}>
            <ListSkeleton />
          </View>
        )}
        renderError={() => (
          <View className="bg-background" style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}>
            <LoadFailed what="Whisly" onRetry={() => web.current?.reload()} />
          </View>
        )}
        pullToRefreshEnabled
        allowsInlineMediaPlayback
        allowsBackForwardNavigationGestures
        contentInsetAdjustmentBehavior="automatic"
        sharedCookiesEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
      />
    </View>
  );
}
