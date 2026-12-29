set -ex; mkdir -p ../out; cd ios; x=$(ls -d /Applications/Xcode_2[6-9]*.app 2>/dev/null | sort -V | tail -1); [ -z "$x" ] || sudo xcode-select -s "$x"; w=$(ls -d *.xcworkspace); s=${w%.xcworkspace}; xcodebuild -version
xcodebuild -workspace "$w" -scheme "$s" -configuration Release -sdk iphonesimulator -derivedDataPath build -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO ONLY_ACTIVE_ARCH=NO ARCHS=$1 > ../../out/xcode.log 2>&1 || { grep -E "error|FAILED" ../../out/xcode.log | tail -30; exit 1; }
rm ../../out/xcode.log; a=$(ls -d build/Build/Products/Release-iphonesimulator/*.app); plutil -p "$a/Info.plist" | grep -E "Identifier|DisplayName|Usage|Encryption|MinimumOS" > ../../out/ios.txt
d=$(xcrun simctl list devices available -j | python3 -c "import json,sys;D=json.load(sys.stdin)['devices'];L=[x for k in sorted(D) if 'iOS' in k for x in D[k] if x['name'].startswith('iPhone')];print(([x for x in L if 'Pro' in x['name'] and 'Max' not in x['name']] or L)[-1]['udid'])")
xcrun simctl boot $d; xcrun simctl bootstatus $d -b; xcrun simctl install $d "$a"; xcrun simctl privacy $d grant camera com.asaburu.pillcounter || true
for l in zh-Hant-TW en-US ja-JP ko-KR fr-FR; do # the app and the page inside must both follow the phone's language
xcrun simctl terminate $d com.asaburu.pillcounter || true; xcrun simctl launch $d com.asaburu.pillcounter -AppleLanguages "($l)" -AppleLocale "${l/-Hant-/_}"; sleep 22; xcrun simctl io $d screenshot ../../out/ios-$l.png; done
xcrun simctl ui $d appearance dark; sleep 3; xcrun simctl io $d screenshot ../../out/ios-dark.png
