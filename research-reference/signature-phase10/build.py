import json, pathlib, base64
from weaponized import run
p=pathlib.Path(__file__).parent
terps=['MYRCENE','CARYOPHYLLENE','LIMONENE','PINENE','LINALOOL','TERPINOLENE']
levels=['NOT_PRESENT','BACKGROUND','NOTICEABLE','DOMINANT']
def fixture(n):
 return {'sessions':[{'id':str(i),'stashId':str(i//3),'rate':str(3+i%3),'mood':['CALM' if i%3 else 'FOCUSED'],'terpenes':{k:levels[(i+j+j//2)%4] for j,k in enumerate(terps) if n>10 or j<3}} for i in range(n)]}
data={k:run([fixture(n)]) for k,n in [('Empty',0),('Emerging',6),('Mature example',120)]}
assert data['Empty']['audit']['accepted_ids']==0
assert data['Emerging']['audit']['accepted_ids']==6
assert data['Mature example']['audit']['accepted_ids']==120
assert all(v['assertion_authority']=='UNKNOWN' for v in data.values())
assert data['Emerging']['profile']['perceived:PINENE']['session_mean'] is None
html=(p/'template.html').read_text().replace('__DATA__',json.dumps(data)).replace('__ART__',base64.b64encode((p/'botanical.webp').read_bytes()).decode())
(p/'index.html').write_text(html)
print('5 fixture assertions passed')
