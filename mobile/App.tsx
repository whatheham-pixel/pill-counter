import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Keyboard, Linking, PermissionsAndroid, Platform, StyleSheet, useColorScheme, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import page from './web/page';

// The page is packed into the app; this address only gives it an origin, which the camera, saved results and reports need.
const HOME = 'https://whatheham-pixel.github.io/pill-counter/';
SplashScreen.preventAutoHideAsync();

function Counter() {
  const web = useRef<WebView<{}>>(null), inset = useSafeAreaInsets(), dark = useColorScheme() === 'dark';
  const [round, setRound] = useState(0), [keys, setKeys] = useState(0); // height of the Android keyboard, which otherwise covers the page
  const [html] = useState(() => page.replace('--bot:0px', `--bot:${Math.round(inset.bottom)}px`));
  const call = (f: 'back' | 'away' | 'here') => web.current?.injectJavaScript(`window.shell?.${f}();true`);

  useEffect(() => {
    const state = AppState.addEventListener('change', s => { if (s === 'background') call('away'); if (s === 'active') call('here'); });
    const back = BackHandler.addEventListener('hardwareBackPress', () => { call('back'); return true; });
    const up = Platform.OS === 'android' ? Keyboard.addListener('keyboardDidShow', e => setKeys(e.endCoordinates.height + inset.bottom)) : null, down = Keyboard.addListener('keyboardDidHide', () => setKeys(0));
    const late = setTimeout(() => SplashScreen.hideAsync(), 4000);
    return () => { state.remove(); back.remove(); up?.remove(); down.remove(); clearTimeout(late); };
  }, [inset.bottom]);

  const heard = ({ nativeEvent: { data } }: WebViewMessageEvent) => {
    if (data === 'tick') Haptics.selectionAsync();
    else if (data === 'awake') activateKeepAwakeAsync('camera');
    else if (data === 'rest') deactivateKeepAwake('camera');
    else if (data === 'leave') BackHandler.exitApp();
    else if (data === 'camera') PermissionsAndroid.request('android.permission.CAMERA').then(r => web.current?.injectJavaScript(`window.shell?.camera(${r === 'granted'});true`));
  };
  const again = () => setRound(n => n + 1); // the system may drop the page to free memory; start it afresh

  return (
    <View style={[styles.fill, { backgroundColor: dark ? '#0b1f66' : '#1748d4', paddingTop: inset.top, paddingBottom: keys, paddingLeft: inset.left, paddingRight: inset.right }]}>
      <StatusBar style="light" />
      <WebView<{}>
        key={round} ref={web} style={styles.web} source={{ html, baseUrl: HOME }} originWhitelist={['*']}
        onMessage={heard} onLoadEnd={() => SplashScreen.hideAsync()} onContentProcessDidTerminate={again} onRenderProcessGone={again}
        onShouldStartLoadWithRequest={({ url }) => { if (url.split('#')[0] === HOME || /^(about|data|blob):/.test(url)) return true; Linking.openURL(url); return false; }}
        mediaCapturePermissionGrantType="grant" allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false}
        domStorageEnabled setSupportMultipleWindows={false} textZoom={100} overScrollMode="never" bounces={Platform.OS === 'ios'}
        contentInsetAdjustmentBehavior="never" webviewDebuggingEnabled={__DEV__}
      />
    </View>
  );
}

export default function App() {
  return <SafeAreaProvider initialMetrics={initialWindowMetrics}><Counter /></SafeAreaProvider>;
}

const styles = StyleSheet.create({ fill: { flex: 1 }, web: { flex: 1, backgroundColor: 'transparent' } });
