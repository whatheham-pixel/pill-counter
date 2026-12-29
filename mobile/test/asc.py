# Talks to App Store Connect with the key from the repository secrets. prepare: register the app's identifier, find the team. finish: wait for the upload and open it for the owner's own TestFlight.
import os,sys,time,json,urllib.request,urllib.error,urllib.parse
import jwt
B='com.asaburu.pillcounter';E=os.environ;KEY=open(E['ASC_KEY_PATH']).read()
def call(path,body=None,method=None):
    t=int(time.time());tok=jwt.encode({'iss':E['ASC_ISSUER_ID'].strip(),'iat':t-30,'exp':t+900,'aud':'appstoreconnect-v1'},KEY,'ES256',{'kid':E['ASC_KEY_ID'].strip()})
    r=urllib.request.Request('https://api.appstoreconnect.apple.com'+path,json.dumps(body).encode() if body else None,{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},method=method or ('POST' if body else 'GET'))
    try:
        with urllib.request.urlopen(r,timeout=60) as a:x=a.read();return json.loads(x) if x else {}
    except urllib.error.HTTPError as e:
        d=e.read().decode('utf8','replace');raise SystemExit(f'Apple said no ({e.code}) to {path.split("?")[0]}: '+'; '.join(f"{q.get('title')}: {q.get('detail')}" for q in json.loads(d).get('errors',[])) if d.startswith('{') else d[:300])
def out(k,v):open(E['GITHUB_ENV'],'a').write(f'{k}={v}\n')
def app():
    A=[a for a in call('/v1/apps?filter[bundleId]='+B)['data'] if a['attributes']['bundleId']==B];return A[0]['id'] if A else ''
if sys.argv[1]=='prepare':
    L=[b for b in call('/v1/bundleIds?limit=200&filter[identifier]='+B)['data'] if b['attributes']['identifier']==B]
    if not L:L=[call('/v1/bundleIds',{'data':{'type':'bundleIds','attributes':{'identifier':B,'name':'Pill Counter','platform':'IOS'}}})['data']];print('identifier registered')
    out('TEAM_ID',L[0]['attributes']['seedId']);a=app();out('APP_ID',a);print('app record:',a or 'NOT CREATED YET in App Store Connect')
if sys.argv[1]=='app':print(app())
if sys.argv[1]=='finish':
    a=app();n=E['BUILD'];b=None
    for _ in range(60):
        D=call(f'/v1/builds?filter[app]={a}&filter[version]={n}&limit=1')['data'];b=D[0] if D else None;s=b['attributes']['processingState'] if b else 'not there yet';print(s,flush=True)
        if s not in('not there yet','PROCESSING'):break
        time.sleep(30)
    if not b or b['attributes']['processingState']!='VALID':raise SystemExit('the build did not become usable')
    G=[g for g in call(f'/v1/apps/{a}/betaGroups?limit=50')['data'] if g['attributes']['isInternalGroup']]
    g=G[0] if G else call('/v1/betaGroups',{'data':{'type':'betaGroups','attributes':{'name':'me','isInternalGroup':True,'hasAccessToAllBuilds':True},'relationships':{'app':{'data':{'type':'apps','id':a}}}}})['data']
    if not call(f"/v1/betaGroups/{g['id']}/betaTesters?limit=1")['data']:
        u=[u for u in call('/v1/users?limit=20')['data'] if 'ACCOUNT_HOLDER' in u['attributes']['roles']][0]['attributes']
        call('/v1/betaTesters',{'data':{'type':'betaTesters','attributes':{'email':u['username'],'firstName':u['firstName'],'lastName':u['lastName']},'relationships':{'betaGroups':{'data':[{'type':'betaGroups','id':g['id']}]}}}});print('owner invited')
    print('ready in TestFlight: build',n)
