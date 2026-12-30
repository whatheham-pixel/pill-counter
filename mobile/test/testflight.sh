# Builds the real iPhone app. Apple signs it in its own cloud (no certificate files here) and it goes to TestFlight.
set -eo pipefail; cd ios; x=$(ls -d /Applications/Xcode_2[6-9]*.app 2>/dev/null | sort -V | tail -1); [ -z "$x" ] || sudo xcode-select -s "$x"; xcodebuild -version
w=$(ls -d *.xcworkspace); s=${w%.xcworkspace}; p="$s/Info.plist"; q="$s/Supporting/Expo.plist"; b=/usr/libexec/PlistBuddy
$b -c "Set :CFBundleVersion $BUILD" "$p"; $b -c "Add :EXUpdatesRequestHeaders dict" "$q"; $b -c "Add :EXUpdatesRequestHeaders:expo-channel-name string production" "$q"
# fewer jobs and a lower priority: a full machine lost its line to GitHub twice
nice -n 10 xcodebuild archive -jobs 3 -workspace "$w" -scheme "$s" -configuration Release -destination 'generic/platform=iOS' -archivePath app.xcarchive CODE_SIGNING_ALLOWED=NO COMPILER_INDEX_STORE_ENABLE=NO > xcode.log 2>&1 || { grep -E "error|FAILED" xcode.log | tail -30; exit 1; }
a=$(ls -d app.xcarchive/Products/Applications/*.app); plutil -p "$a/Info.plist" | grep -E "CFBundle(Identifier|Version|Short|Display)|Usage|Encryption|MinimumOS|DTSDKName"; du -sh "$a"
[ -z "$TEAM_ID" ] || APP_ID=$(python3 ../test/asc.py app) # it may have been created while this was compiling
[ -n "$APP_ID" ] || { echo "ARCHIVE OK. Not sent: $([ -n "$TEAM_ID" ] && echo the app is not created in App Store Connect yet || echo no key yet)"; exit 0; }
cat > export.plist <<P
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict>
<key>method</key><string>app-store-connect</string><key>destination</key><string>upload</string><key>signingStyle</key><string>automatic</string><key>teamID</key><string>$TEAM_ID</string>
<key>uploadSymbols</key><true/><key>manageAppVersionAndBuildNumber</key><false/></dict></plist>
P
xcodebuild -exportArchive -archivePath app.xcarchive -exportPath out -exportOptionsPlist export.plist -allowProvisioningUpdates -authenticationKeyPath "$ASC_KEY_PATH" -authenticationKeyID "$ASC_KEY_ID" -authenticationKeyIssuerID "$ASC_ISSUER_ID" 2>&1 | grep -vE "^\s*$" | tail -40
cd ..; python3 test/asc.py finish
