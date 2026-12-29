# Opens the app on the emulator and uses it like a person: demo picture, camera, freeze, report form with keyboard, back button.
import subprocess,time,re,os
O=os.path.join(os.environ['GITHUB_WORKSPACE'],'out');os.makedirs(O,exist_ok=True);P='com.asaburu.pillcounter';log=open(O+'/android.txt','w')
def say(*a):print(*a,flush=True);print(*a,file=log,flush=True)
def adb(*a,t=90):return subprocess.run(['adb',*a],capture_output=True,timeout=t).stdout
def shot(n):open(f'{O}/{n}.png','wb').write(adb('exec-out','screencap','-p'))
def nodes():
    adb('shell','uiautomator','dump','/sdcard/u.xml');x=adb('shell','cat','/sdcard/u.xml').decode('utf8','replace');R=[]
    for m in re.finditer(r'<node [^>]*>',x):
        g=lambda k:(re.search(rf' {k}="([^"]*)"',m[0]) or [0,''])[1];b=list(map(int,re.findall(r'\d+',g('bounds'))));R.append((g('text') or g('content-desc'),b,g('class')))
    return R
def find(t,wait=30):
    e=time.time()+wait
    while time.time()<e:
        A=nodes()
        for s,b,c in A:
            if s=='Wait' and any("isn't responding" in x[0] for x in A):say('system dialog closed');adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(2);A=nodes();break
        N=[n for n in A if n[1][2]>n[1][0] and n[1][3]>n[1][1]]
        for s,b,c in [n for n in N if n[0]==t]+[n for n in N if t in n[0]]:return b
        time.sleep(1)
def tap(t,wait=30):
    b=find(t,wait);say('tap',t,b)
    if b:adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2))
    return b
def texts():return [s for s,b,c in nodes() if s]
say(adb('install','-r',O+'/pill.apk',t=300).decode());adb('shell','settings','put','global','hide_error_dialogs','1');adb('shell','am','broadcast','-a','android.intent.action.CLOSE_SYSTEM_DIALOGS');time.sleep(20);adb('logcat','-c');adb('shell','am','start','-W','-n',P+'/.MainActivity');time.sleep(3);shot('a1-start')
say('page ready:',find('即時數藥',90));time.sleep(12);shot('a2-demo');say('demo texts',texts()[:14])
tap('拍照');time.sleep(3);shot('a2-photo-permission');say('photo dialog',texts()[:6])
for t in('While using the app','使用應用程式時'):
    if find(t,3):tap(t,3);break
time.sleep(4);top=lambda:re.findall(r'topResumedActivity=.*',adb('shell','dumpsys','activity','activities').decode('utf8','replace'))[:1]
if P in str(top()):say('tap again',texts()[-6:]);tap('拍照');time.sleep(6)
shot('a2-photo');say('photo app',top());bad=[]
if P in str(top()):bad.append('拍照 did not open the camera app')
else:
    adb('shell','input','keyevent','27');time.sleep(6);shot('a2-taken');say('after the shutter',texts()[:8]) # shutter key, then the tick that hands the picture back
    for t in('Done','OK','完成'):
        if find(t,3):tap(t,3);break
    time.sleep(12);shot('a2-counted');say('back in',top(),texts()[:12])
    if P not in str(top()):bad.append('the picture did not come back');adb('shell','am','start','-W','-n',P+'/.MainActivity');time.sleep(5)
    if find('重新開始',5):tap('重新開始',5);time.sleep(3)
    else:bad.append('no result after 拍照')
tap('即時數藥');time.sleep(3);shot('a3-permission');say('dialog',texts()[:8])
for t in('While using the app','僅限這次使用','使用應用程式時'):
    if find(t,3):tap(t,3);break
time.sleep(8);shot('a4-camera');say('camera texts',texts()[:14])
if not find('定格核對',10):bad.append('即時數藥 did not start the camera')
if tap('定格核對'):
    time.sleep(12);shot('a5-hold');say('hold texts',texts()[:14])
    if tap('勘誤'):time.sleep(5);shot('a6-keyboard');say('form',find('正確是幾顆',3),'send',find('送出',3),'keyboard',b'mInputShown=true' in adb('shell','dumpsys','input_method'))
    adb('shell','input','text','12');time.sleep(1);shot('a6-typed')
    for k in range(4):adb('shell','input','keyevent','4');time.sleep(2);shot(f'a7-back{k}');say('back',k,texts()[:6])
adb('shell','am','force-stop',P);adb('shell','am','start','-W','-n',P+'/.MainActivity');time.sleep(14);shot('a8-second');say('second start',texts()[:10])
adb('shell','input','keyevent','3');time.sleep(3);adb('shell','am','start','-W','-n',P+'/.MainActivity');time.sleep(6);shot('a9-return');say('after coming back',texts()[:10])
[adb('shell','input','swipe','500','1900','500','300','200') for _ in range(4)];time.sleep(1);shot('b0-bottom');tap('隱私說明與聯絡方式',10);time.sleep(6);shot('b0-privacy');say('front app',re.findall(r'(?:mCurrentFocus|topResumedActivity)=.*',adb('shell','dumpsys','activity','activities').decode('utf8','replace')+adb('shell','dumpsys','window').decode('utf8','replace'))[:2]);adb('shell','am','start','-W','-n',P+'/.MainActivity');time.sleep(3);adb('shell','cmd','uimode','night','yes');time.sleep(4);shot('b1-dark')
say('running:',adb('shell','pidof',P).decode().strip());L=adb('logcat','-d').decode('utf8','replace');say('\n'.join([l for l in L.splitlines() if re.search(r'FATAL|AndroidRuntime.* E |chromium.*(CONSOLE|Error)|ReactNativeJS',l)][-25:]))
say('PROBLEMS:' if bad else 'all steps worked',bad);log.close();raise SystemExit(bool(bad))
