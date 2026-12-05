from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
import re, subprocess, tempfile
root=Path(__file__).resolve().parents[1]; s=(root/'index.html').read_text()
class P(HTMLParser):
 def __init__(self): super().__init__(); self.ids=[]
 def handle_starttag(self,t,a):
  d=dict(a)
  if 'id' in d:self.ids.append(d['id'])
p=P();p.feed(s);assert not [x for x,n in Counter(p.ids).items() if n>1];print('PASS unique HTML IDs')
for x in re.findall(r'data-target="([^"]+)"',s):assert x in p.ids,x
print('PASS home targets')
with tempfile.TemporaryDirectory() as d:
 for i,script in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S)):
  f=Path(d)/f'{i}.js';f.write_text(script);subprocess.run(['node','--check',str(f)],check=True)
 for f in root.glob('*.js'):subprocess.run(['node','--check',str(f)],check=True)
 def fn(name):
  start=s.index('function '+name+'(');end=s.index('\n    }',start)+6;return s[start:end]
 code='const assert=require("node:assert/strict");\n'+fn('normalizeBlendHundredths')+'\n'+fn('decodeBackupAudio')+'\n'+fn('normalizeImportedEdibleEntry')+'\n'+fn('validBackupIdentity')+'\n'+fn('recordingInProgress')+'\n'+'''let microphoneOpening=false,mediaRecorder=null,smellRecorder=null;assert.equal(recordingInProgress(),false);smellRecorder={state:'paused'};assert.equal(recordingInProgress(),true);smellRecorder.state='inactive';assert.equal(recordingInProgress(),true);smellRecorder=null;assert.equal(recordingInProgress(),false);microphoneOpening=true;assert.equal(recordingInProgress(),true);microphoneOpening=false;mediaRecorder={state:'recording'};assert.equal(recordingInProgress(),true);assert(validBackupIdentity({version:'V1',stash:[],sessions:[],edibles:[]}));assert(!validBackupIdentity({version:'V3',stash:[],sessions:[],edibles:[]}));assert(!validBackupIdentity({version:'V2',stash:[{id:'x'},{id:'x'}],sessions:[],edibles:[]}));console.log('PASS recording guard and backup identity fixtures');for(let t=2;t<=1000;t++){for(let p of [-10,0,t/2,t,t+10]){let [a,b]=normalizeBlendHundredths(t,p);assert.equal(a+b,t);assert(a>=1&&b>=1)}}
(async()=>{let b=decodeBackupAudio({type:'audio/webm',base64:'AAEC/w=='});assert.deepEqual([...new Uint8Array(await b.arrayBuffer())],[0,1,2,255]);assert.equal(decodeBackupAudio(null),null);assert.throws(()=>decodeBackupAudio({type:'audio/webm',base64:'!'}));let e=normalizeImportedEdibleEntry({id:'fixture',createdAt:123,startedAt:100,firstFeelAt:110,peakAt:120,comedownAt:130,doseMg:'5',lanes:{calm:3}},0);assert.equal(e.firstFeelAt,110);assert.equal(e.lanes.calm,3);assert.equal(e.doseMg,'5');console.log('PASS 4995 allocation cases, audio decoding, edible fixture')})().catch(e=>{console.error(e);process.exit(1)});'''
 f=Path(d)/'test.js';f.write_text(code);subprocess.run(['node',str(f)],check=True)
print('PASS JavaScript syntax')
