// 명단은 로그인 뒤 서버에서 받는다. 이 파일에는 학생 정보나 암호를 넣지 않는다.
let ROSTER={},HOME={},ready=false,linkKey='';
const PRIZES=[1,11,111];
const KEY='hope-booth-2026',$=i=>document.getElementById(i),MOODS=['재밌었어요','신기했어요','어려웠어요','또 올래요'];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const blank=()=>({booth:'2026 무안희망중 해람제 1-1반',added:[],visits:{}});
const freeNo=d=>{const u=new Set(Object.values(d.visits).map(v=>v.no));let n=1;while(u.has(n))n++;return n};
// 매번 저장소에서 새로 읽어 다른 탭에서 남긴 기록을 덮어쓰지 않는다
function load(){const r=localStorage.getItem(KEY),d=r?{...blank(),...JSON.parse(r)}:blank();
 // k: 기록 고유번호. 두 기기가 같은 순간에 남긴 기록도 구분한다
 Object.values(d.visits).forEach(v=>v.k=v.k||'t'+v.t);return d}
function change(fn){const d=load();if(fn(d)===false)return false;localStorage.setItem(KEY,JSON.stringify(d));S=d;return true}
let S,cls='1-1',view='list',cur=null,okTimer,msgTimer;
// 담임선생님은 반 명단 맨 앞에 나온다
const homes=c=>(HOME[c]||[]).map((name,i)=>({id:`${c}-x${i+1}`,c,n:null,name,home:true}));
const people=c=>[...homes(c),...ROSTER[c].map(([n,name])=>({id:c+'-'+n,c,n,name})),...S.added.filter(a=>a.c===c&&!homes(c).some(h=>h.id===a.id))];
const all=()=>[...Object.keys(ROSTER).flatMap(people),...S.added.filter(a=>a.c===TC)];
const p2=n=>String(n).padStart(2,'0');
const hm=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
const full=t=>{const d=new Date(t);return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())} ${hm(t)}`};
// 선생님은 명단 없이 이름을 직접 적고 쓴다. 인원수와 젤리 순번에 넣지 않고, 1001~1999 사이 번호를 쓴다
const TC='선생님',tag=s=>s.c===TC?s.name:`${s.c} ${label(s)} ${s.name}`;
const isT=s=>s.n==null&&/선생님$/.test(s.name),who=s=>isT(s)?s.name:s.name+' 학생';
const teacherNo=d=>{const u=new Set(Object.values(d.visits).map(v=>v.no)),f=[];for(let n=1001;n<2000;n++)if(!u.has(n))f.push(n);return f[Math.floor(Math.random()*f.length)]};
const label=s=>s.home?'담임선생님':isT(s)?'선생님':s.n==null?'추가':s.n+'번';
function say(t){$('msg').textContent=t;$('msg').hidden=false;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('msg').hidden=true,3500)}
function safe(fn){try{return change(fn)}catch(e){say('저장하지 못했어요. 선생님께 알려 주세요.');return false}}

function title(){if($('booth').textContent!==S.booth)for(const h of['booth','boothO'])$(h).replaceChildren(...S.booth.split(' ').flatMap((w,i)=>{const e=el('span','wd');e.append(...[...w].map(c=>el('i','',c)));return i?[' ',e]:[e]}));}
function render(){
 if(!ready)return;
 const A=all(),V=S.visits,C=A.filter(s=>!isT(s));
 title();$('cnt').textContent=C.filter(s=>V[s.id]).length;$('tot').textContent=C.length;
 $('byg').textContent=['1','2','3'].map(g=>{const G=C.filter(s=>s.c[0]===g);return `${g}학년 ${G.filter(s=>V[s.id]).length}/${G.length}`}).join('   ');
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view));
 for(const v of['list','book','admin'])$('v-'+v).hidden=v!==view;
 if(view==='list'){
  $('classes').replaceChildren(...['1','2','3'].map(g=>{const d=el('div');d.append(el('div','grade',g+'학년'));const r=el('div','row');
   Object.keys(ROSTER).filter(c=>c[0]===g).forEach(c=>{const P=people(c).filter(s=>!isT(s)),b=el('button','cls',c);b.append(el('small','',P.filter(s=>V[s.id]).length+'/'+P.length));b.setAttribute('aria-pressed',c===cls);b.onclick=()=>{cls=c;render()};r.append(b)});d.append(r);return d}));
  $('clsT').textContent=cls.replace('-','학년 ')+'반';
  $('names').replaceChildren(...people(cls).map(s=>{const v=V[s.id],li=el('li'),b=el('button','st'+(isT(s)?' tc':'')+(v?' done':'')),x=el('span','box'),t=el('span');
   x.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10l5 5 9-11" fill="none" stroke="currentColor" stroke-width="3.5"/></svg>';
   t.append(el('span','n',v?(s.home?'담임 ':'')+hm(v.t)+' 방문':label(s)),el('strong','',s.home?s.name.replace(/ 선생님$/,''):s.name));b.append(x,t);
   b.setAttribute('aria-label',`${label(s)} ${s.name}${v?', 방문 완료':''}`);b.onclick=()=>open(s);li.append(b);return li}));
 }
 if(view==='book'){
  const L=A.filter(s=>V[s.id]&&(V[s.id].m||V[s.id].s||V[s.id].e)).sort((a,b)=>V[b.id].t-V[a.id].t);
  $('bookE').hidden=!!L.length;
  $('book').replaceChildren(...L.map(s=>{const v=V[s.id],n=el('article','note'),w=!isT(s)&&PRIZES.includes(v.no);
   if(isT(s))n.append(el('span','no','선생님'));else if(v.no)n.append(el('span','no'+(w?' win':''),v.no+'번째 방문'+(w?', 젤리 당첨':'')));
   if(v.s)n.append(drawing(v.s,who(s)+'의 서명'));
   if(v.m)n.append(el('p','',v.m));
   const f=el('footer');f.append(el('b','',s.c===TC?s.name:`${s.c} ${s.name}`),el('span','',(v.e?v.e+', ':'')+hm(v.t)));n.append(f);
   const a=el('div','own'),x=el('button','','수정'),y=el('button','','삭제');x.setAttribute('aria-label',who(s)+' 방명록 수정');y.setAttribute('aria-label',who(s)+' 방명록 삭제');
   x.onclick=()=>pin(()=>open(s,true));y.onclick=()=>pin(()=>erase(s));a.append(x,y);n.append(a);return n}));
 }
 const pend=Object.values(V).filter(v=>v.p).length;
 $('wait').hidden=!pend;$('wait').textContent=`구글시트로 보내는 중인 기록 ${pend}건 (이 기기에는 저장됨)`;
 if(view==='admin'){
  drawQr();$('shB').hidden=!navigator.share;
  $('goS').hidden=!cfg?.view;if(cfg?.view)$('goS').href=cfg.view;
  $('prz').replaceChildren(...PRIZES.map(n=>{const s=A.find(s=>V[s.id]?.no===n);return el('li','',`${n}번째: ${s?`${s.c} ${label(s)} ${s.name} (${hm(V[s.id].t)})`:'아직 없음'}`)}));
  $('netS').textContent=netErr?`연결이 원활하지 않습니다. ${netErr} 기록은 이 기기에 보관했다가 자동으로 다시 보냅니다.`:`연결되어 있습니다.${lastSync?' 마지막 확인 '+hm(lastSync):''}`;
  const q=$('q').value.trim();
  const L=A.filter(s=>V[s.id]&&(s.c+' '+s.name).includes(q)).sort((a,b)=>V[b.id].t-V[a.id].t);
  $('vis').replaceChildren(...(L.length?L.map(s=>{const li=el('li','',`${hm(V[s.id].t)}  ${tag(s)}`),b=el('button','btn bad','취소');b.setAttribute('aria-label',s.name+' 방문 취소');
   b.onclick=()=>{if(confirm(`${s.c===TC?'':s.c+' '}${s.n==null?'':label(s)+' '}${who(s)}의 방문 기록과 방명록을 지울까요?`))remove(s.id,()=>say('방문을 취소했어요.'))};const c=el('button','btn','수정');c.setAttribute('aria-label',s.name+' 방명록 수정');c.onclick=()=>open(s,true);const r=el('span','two');r.append(c,b);li.append(r);return li}):[el('li','',q?'검색 결과가 없어요.':'아직 방문한 학생이 없어요.')]));
  const T=A.filter(s=>isT(s)&&V[s.id]).length;$('tchS').textContent=T?`지금까지 ${T}건 남겼습니다.`:'아직 남긴 글이 없습니다.';$('tchD').disabled=!T;
  $('added').replaceChildren(...S.added.filter(a=>!isT(a)).map(s=>{const li=el('li','',`${s.c} ${s.name}`),b=el('button','btn bad','빼기');
   b.onclick=()=>{if(confirm(`${who(s)}을 명단에서 뺄까요? 방문 기록도 함께 지워집니다.`))remove(s.id,()=>{safe(d=>{d.added=d.added.filter(a=>a.id!==s.id)});render()})};li.append(b);return li}));
 }
}

// 구글시트 연동: 요청을 한 줄로 세워 늦게 온 옛 응답이 새 기록을 덮지 않게 한다
let netErr='',lastSync=0,chain=Promise.resolve();
const clean=v=>({t:v.t,k:String(v.k||'t'+v.t).slice(0,40),e:String(v.e||'').slice(0,20),m:String(v.m||'').slice(0,60),s:/^[0-9a-z.]{0,16000}$/.test(v.s||'')?v.s||'':'',...(Number.isInteger(v.no)&&v.no>0?{no:v.no}:{})});
const ERR={sheet:'앱스스크립트가 응답하지 않습니다. 배포 주소와 액세스 권한(모든 사용자)을 확인해 주세요.',token:'SHEET_TOKEN과 앱스스크립트의 TOKEN이 다릅니다.',config:'Vercel 환경변수를 확인해 주세요.',teacher:'선생님 확인 시간이 지났습니다. 선생님 메뉴에 다시 들어가 주세요.',auth:'기기가 잠겼습니다.',password:'비밀번호가 맞지 않아요.'};
// 패드 전용 링크(#s=설정): 명단과 시트 정보를 링크에서 읽어 이 기기에만 둔다. # 뒤의 내용은 접속만으로는 서버에 전송되지 않는다.
// 형식: 1.시트ID.시트암호.비밀번호해시.반목록.글자표.이름.시트파일ID.탭ID (글자표와 이름은 base64url, 마지막 둘은 생략 가능)
const CFG=KEY+'-link';let cfg=null;
const unb=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const docUrl=(doc,gid)=>/^[\w-]{20,}$/.test(doc||'')?`https://docs.google.com/spreadsheets/d/${doc}/edit#gid=${/^\d+$/.test(gid)?gid:0}`:'';
// 시트 파일 주소가 없는 예전 링크로 연 기기용. 링크 안의 시트 암호가 있어야만 풀린다
const SEALED='jWAywbJay9BSZwZsZpFS_tg5xhNQpEJYGyUA3l4gZCUTWMkQ6e5_hMqOzIQkwcR-U8l_CQ0fbk4rWgdQgXQUUSEQXfx2G65AxBz8pYDdGIqN1A';
// 담임선생님 이름도 같은 방식으로 잠가 둔다
const SEALED_HOME='xuJ2lCAKf4H3J632vFquuNxbxhMKWxdldfxV7VWUcq6Q3vUY-wI911fe1c1jDFFCEIzD3ws3XC4Vhjtx8TgBJqY8_WG0BVoMcAovWm_zOpTFxH-pqqOkb-KRS7ZPn4f-MKKfoWcgd6JeJ9sDGEQj497xCrY3xrf61pnYPKd9qU1qRKki1FMFY_VqbPM7FDvLNTrepa3Km41L2CmzMYhjcAA6KM1JdiDWE-d2fNjrbD2xis5wS09hANIbVsBVDvcN7gIrVBw92lamGLwW1I-G6uRPCuNj2j07gO_K4cs5mR4ZP-icQsamhfRHoblZvPk5sNbekm5fJ4T8C8CHK3MJKny0Vqn2NIoWrkTnJXH-AEcLWcafZuLWyUu1a-oI71AGr-6Pq-x5oSB2fYZb7gwlwA2Rlt5mQ2k1ZP1zmTD0WvIAey5nXXQKihEAT5dhDmTtUCnewxA0-gE17qiGTz_R';
async function unseal(kind,token,text){const b=unb(text),k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode(kind+':'+token)),'AES-GCM',false,['decrypt']);
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12)))}
const oldView=async token=>docUrl(...(await unseal('view',token,SEALED)).split('.'));
function readCfg(raw){
 const[v,id,token,hash,cl,ab,nm,doc,gid]=raw.trim().split('.');if(v!=='1'||!/^[\w-]{20,}$/.test(id)||!token||!/^[0-9a-f]{64}$/.test(hash)||!nm)throw 0;
 const abc=[...new TextDecoder().decode(unb(ab))],roster={},keys=cl.split(',');let k=0,n=1,name='';
 for(const x of unb(nm)){if(x>1){if(!abc[x-2])throw 0;name+=abc[x-2]}else if(x===1){if(name)(roster[keys[k]]??=[]).push([n,name]);n++;name=''}else{k++;n=1}}
 if(k!==keys.length||Object.keys(roster).length!==k)throw 0;
 return{raw:raw.trim(),url:`https://script.google.com/macros/s/${id}/exec`,token,hash,roster,view:docUrl(doc,gid)}}
async function pwHash(pw,salt){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveBits']);
 return[...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(salt),iterations:200000},k,256))].map(x=>x.toString(16).padStart(2,'0')).join('')}
// 짧은 등록 링크(#p=등록코드): 전용 링크 전체를 등록 코드로 잠가 둔 것. 코드(100비트 가까운 무작위 값)는 저장소에 없다
const SEALED_PAD='I4APdgHKvOIBQOD5KvNDljtlRtu0dYAD99pKkzKUWfcivvqibGhzKa1IV0vY3fVF4QOBclbLJwMIfnUC4UfuWAIBABrubyyLXJvaq5Mgcrchi00a6WcsoRUYzoDxV6RodI94yH2wY1oEV-hc1CJRCIxHsTnHaYp0TMBZTe4cZUD5NVGgZjpvok_6f38cWmxckjWJv5YbQfop7AkCAWHKaMy9IaEYpQ_bOfmaEbaRKOiX9U5EY9reuuRlEuikMDNTus_anVFbRIQsShmMaMOBEdl84-gzBbzWx1wcjksmC4YdP8qDGmgJuhfHBY3FpLu1ewsw5rfZwDkFJbkZr-eS7Aa2f8TTcjq7kMuDQKtVPo4fKrcdRmPyfjISQQaYPZ05M1K2cMd-6aYa91CGN8GiyP8VOkhYk10DhSEqmxcG-MCA5exBAFcKRjuKHMi65s6qKjPqd14H5X9FmXcynsApJfauj4wZ0izBcMYlPm3B4pTkMLqZDei7qUbx0kj0PtwbR1i750HQkdpjmcJHFRMO_wwKiQLcGemrhhY8jBCyF5ceM8sNwq_zitjKzSQ6SN_2j0TLlgIUXbiA9iAErJIOgjxEO9XSLHmgYz5I9X_IYLceIZGE5RJijJWmAYmn6dlDdl3zuhIT9mRREBUrvG9V4j7gQJSm_cp0B7UHnUOw4r8Hzg1zfvyYU78Te5CUMzf4ZZWZKY-dKGx9ZXD_NKhl08JvRtgXtKHw8g2-Bcf7rYNEIobEexEuV4E5R9Q8UdlcCgpysrzyY9XA0RFm2LlG_Y28AfRV5pi8GKE1w1khAHSivbUQZeWnpJfxC-SDo1ekg79h-9W1JWxSBGAatF_ENt2iWlMLrTTtxHik3KlUzmUvsUoz4gGKY99cLvJ6zNTKAVT0GAlyVaBDOB3ia3WI-gPJqFi-t4jymStjC4lNbEnVyqGK99vnot6_LQ6WpoZWVqoWHDVj_WDejwSUwKJT8QBSh5GmphllhRmaWpOLEs875pBtzrl9Mb42O-aYzFEgUDzXhnEMM2Bs034AJCDup3Oy91STN1viKIMNFUKRZwZIv_99uYdbkU93X45Adhjl4oaVcNMWueMLcRakqBSNmstUxGfDWykMY9upEAjzwH_bz954wsN3PuYt1rrnroLWfRrichC8z2ZIvUGt8ANnbHVS2uuBbWF79G0wnDCoYI3TsQ8WG0BQg_wYw4GgHW8ASqiS5c6-0i_HC9yUcFDzh4LeHHuRNNtD012FC_81VtnLoWlVOnB6t_aqMIS-EEFlMWoxblVuy6bgiD9Bn5uWfrGULTdrleN9Crlwum-YBMbZ3XzEjdB4kBWX2Siq-4MZEv5WgCfz39a5YzkAXXXbVczfBYOxIApWaQqZZeueabRnM9hGAlZYJkGtT0BEKL6vzUf5pbZ8xMt8gaU6USt6qEAdqua8H14i91RetK4d6VKko3kdMoTG-h0HPFYl2SB4YNfaKNd4U-h0AtuQd3XgLV4z4MHnfj3yznN3NU7W7E5ZnaIhxJhdC4kd3rYnkNDgIT0pDlYSL3nu8jMmLn9J6pL4U3r6RTipwr2X4MxA_nhrkOJa37uQHqq115LwirwJUoKyfqGBx1DAH4Nn03EiqyvmNg1kwl_kIL6xtoRzInPCCCvoHNnyDwwl7tQJXgziv84SzSO9spFXKZ0ZHGq5ZRSEdvXjLJAlKEJCckI7eBDUhIcvuswi8PuxQortInBP3_5Rd3xYGlpvwX1NPEVtL3Kz6rowgTKpXM6P7sOojh7sEiKyydkR-ZXxwTEwF-UHxlmcpi8_6OpQirpyF5qJDiAvCTbtGqkxiA3HXGbJMzTwgL3cn8cdbRfx4hzLvz6FtLK9el2c8w2hm2vLgBMT0Qt2OAb7q-O5_ji5vsbwK5OC_sieTE4rN48cgQgBpAK2IDdIcCCK-sIdX0iZVqb_1IvntSUaitQ3MIv5tHTthbNnFRVqrU8xtCHeB5CKl_Cyt70qsJ7ZTZp7-CzThvS-q3gTpbkHNODhmWk5lGvhltMeJvsHhcAjvZs9Jw8mIlcN0HfjZd-d5RTrU7HR6GukaoTcQaXVoc0h8_xTJQazqrGjinkmRo7Hjc0Dvzu08yJNS7XJzFz-0gOtaVhPn_5wMuUEotaMrM1hFQW_ZoWoiwSczHkcHkOz_zvRjDeFN4NXVQL3b9l39R1h_ZRBL8Y7QBW1KcALGnu8loKqqicAM4qoT75pnK-1iwJoFdDHJ52wf3qAdWBqwTBxyH1uVxCnGvZJgf8-H_Ue4UzzLtwUgeCfCoHZzipmtnVhii_eI-a-7MVZM-FwLq-gxf43r8IteO-2dBtH1OqIjkzvrMX5BQa1he1bFg2x9XzwvjB1d_XNkDoUysAlJifbW0FdSDtAkhX9ImtaJPQ9y4aJzNzDfOXC5dTcy-36MojS2zqkBguNTs-Cm8utgRApI_6DuNPrO5q9AmisGrcqvJCkeVahduXbDKwshKX4LUplfpWhLDk1Xx47C-o1KqetTtRJfhDWKSP8T3UUQBUXqWLF9RE3THEBuKKXuLeY180IOtNOkpcuXzSgCcDcqR3q_RKwtWJBmXYL6M3LVQWTjVc3NUfVqScRQr9xZAZ5qNr2twSeBUgnC0VgpzdoPn1AopXNuJ0X2USGZ3EPiuT0UoMcmg6eA0iFrOTpxXJkCoeVLtSt0g5bJ5Mfexvv70OXDDGIpzs-1Sv31LxuMoRZokY0eZ4xUTEB3S_ZOBoEd_idFjElANn13eHLWeL-3crZvqwA07-bbvSkRK3SQzfpHLNxYZAxiDqzjHUpx1GVAgF54W3vfrwNflHnPCGy8pvkQVKC6Eqx7yQ6l5CCP_OqAQd1QcTbchlsK7D2FtKxXh9luF_xJDpw3_Gzp_JBaYcVunRXBYHSoaMhThX63wVQ7uYYYYLNNMso_2g-lnWHcFVtDCZ_taBbEhNHFw';
// 등록된 기기에서만 풀리는 등록 코드와 QR
const SEALED_SHARE='fXuSMOpL-xShQXi3iqPdV-GYggf6zHmM_-HcmV4LPxRHMUDzIvzlpjxeADqTVtumAoEQ9UGqjca5q117hsTG-_qY3nYNsxRr6a7cVhMO5C5KRbkk8uvSkfVPUUX1clnIHvYykbFe0rcqH_h2ap30XUfT2hP_-wkgUHpzGi-PhsgrNFVegtdjmYc2EX7rMJJxkUsXgRWSLWy8s7s71kyRgBTNNYeUh4bxMzFgqzs9iljIQJ0SQRC2lqL6uSb48dwVKrkkllVe7TQCTY47pN424XE537ddFtCpZ5A-rv_RFPqEq3TaQoGkk-jJ7i8x2U-1Yzjujz-PQUjqYD12vgZ1e-Z4DOOImJ17xi0yTH7qbSD3qpzpcUZidyGZ2QqIMc8ZM2PNqGdLZjWVtZutqabkhBbJnhw0Li0PlUherTxbNGrf_08BG9PcT-I9u23DFzOaDlEParw8yvwssbb_NQnztTpT8JY7phm6NaGbrEKwI5aO_FGHF4mr5mCstHZmERZlBkgjq6wbgvAoGaDBkP9LIZK1Mq_eHLA-QHzML0E1p5q0Fp97qcOy9LFWK294qi6jEzqQnbNasHQw1Yk0rC6lLWjnxOZzfsjhEi0svTw4Xw8UmqwAYfQgi1dskAoepqdUFPx_jr_E0g4aCkzV_d0FcUndJ0aFSt8Q_ENxt_TG7AFZd83ztCQNfv2MUZUGy-u_dOlP35J8-uBzajGregjhf5TNNyXJuKx5mgD22SObQUT1DO1z6Jn2cTBuNu1oHF45c6YQr9TZu29eIUZDQcMVafZv0f4HJ6A-qBI0EiqfN_ydBth16QGxNl6YinXYBLxe6_R4g2kXfifOc5K3hi5UvHi9_nf2wfc-0xum4PUKvziwmzNCkDw4KQwv-A1OYm7SRFBNen5GWohTtcvCLXyk-qVIALJR05AgoEbIJwsfjuns0in0Sm0VycNUcNalkbiP3wV8V5qxipCXZI5MDhtAiuftFzJZo7ahUkLGI4xCSNia91pFlvOirr_E6v6EDunpvnU44cIEsWZluDK8YSQWEmapN1PqZ6bOYATIpE8rduyG6N-XI86RHGLyOdmaR5MzjFfe2-NPDGuY1ezjI8T8xolEVnzqJq4ts2xByfIMnNWXN_GN3AvkXxmS1JRq0ZoHtswE-E5jwV1C72wMvF3p_z0O4t1yGDpMc_StSIBPp5N0LWsDIOYApYAmWjDST6iXAslhvdUtRV5zpRiozkwvX0xcrdnZoeJBCqG6Wrs_LArSJ-vqITF3CKfh8C8X3WM5QKI3YC_9yiHiQCFMBbfDkFjvgdrLNEGqAJ19E2h7QZ6FWL3rUdZvJj-P-CROvOYs-4RtZ4dvVikywNOLTrOh9MZDjlQKqd-COnb0CJi6uypxHTVD3ae7QOcWmlnwqRzbyoJxd7nKnb0rEyMgvPTm9K4ReXnhOOIKMop2p18xll_Qhicfv1MbKqCIrpDRGSz_znqQu704b1nZLpB5P6xwixjbSHqfn7XTS5jM9VkkoI_gyzQUtnupbvdsBmlZWjySv9GHrf_h-6JUx5U7KdOF2ig1_MgT12Zeq7ir50XJuEFaDkUMt2Ej9pusSF8YYuPq4Hj3uU43fhBbF4rinR6uZ9G9HOST7G4';
const plain=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
async function useCode(t){let raw;try{raw=await unseal('pad',plain(t),SEALED_PAD)}catch(e){throw Error('등록 코드가 올바르지 않아요. 다시 확인해 주세요.')}useLink(raw)}
let share=null;
const shareUrl=()=>location.origin+(share?'/#p='+share.code:cfg?'/#s='+cfg.raw:'/#k='+linkKey);
function drawQr(){$('qr').hidden=!share;$('shC').hidden=!share;if(!share||$('qr').firstChild)return;
 const N='http://www.w3.org/2000/svg',R=share.qr.split('\n'),g=document.createElementNS(N,'svg'),h=document.createElementNS(N,'path');
 g.setAttribute('viewBox',`-4 -4 ${R.length+8} ${R.length+8}`);g.setAttribute('role','img');g.setAttribute('aria-label','태블릿 등록 QR');g.setAttribute('shape-rendering','crispEdges');
 h.setAttribute('d',R.flatMap((r,y)=>[...r].map((c,x)=>c==='1'?`M${x} ${y}h1v1h-1z`:'')).join(''));g.append(h);$('qr').append(g);$('shC').textContent='등록 코드: '+share.code}
function useLink(raw){try{cfg=readCfg(raw)}catch(e){throw Error('부스 링크가 올바르지 않아요. 링크 전체를 다시 복사해 주세요.')}localStorage.setItem(CFG,cfg.raw)}
async function api(path,method='GET',body){
 if(cfg){
  if(path==='roster')return{ok:true,roster:cfg.roster};
  if(path==='login'&&method==='DELETE'){localStorage.removeItem(CFG);cfg=null;return{ok:true}}
  if(path==='login'){if(await pwHash(body.password||'',cfg.token)!==cfg.hash)throw Object.assign(Error(ERR.password),{code:'password'});return{ok:true}}
  if(path==='sheet')body={...body,sheet:{url:cfg.url,token:cfg.token}}}
 let r,j;
 try{r=await fetch('/api/'+path,{method,headers:body?{'Content-Type':'application/json'}:{},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(25000)});j=await r.json()}
 catch(e){throw Object.assign(Error('인터넷 연결을 확인해 주세요.'),{code:'net'})}
 if(!j.ok){if(j.error==='auth')lock();throw Object.assign(Error(j.missing?.length?`아직 열리지 않은 기기예요. 등록 코드 20자를 적거나 QR을 찍어 주세요.`:ERR[j.error]||'잠시 후 다시 해 주세요.'),{code:j.error})}
 return j}
function call(op,extra={}){const job=chain.then(()=>run(op,extra));chain=job.catch(()=>{});return job}
async function run(op,extra){
 if(!ready)return;const d0=load();
 const who=new Map([...Object.keys(ROSTER).flatMap(c=>[...homes(c).map(h=>[h.id,h]),...ROSTER[c].map(([n,name])=>[c+'-'+n,{c,n,name}])]),...d0.added.map(a=>[a.id,a])]);
 const sent=op==='edit'?Object.entries(d0.visits).filter(([id,v])=>id===extra.id&&v.ed&&who.has(id)):op==='sync'?Object.entries(d0.visits).filter(([id,v])=>v.p&&!v.ed&&who.has(id)).sort((a,b)=>a[1].t-b[1].t).slice(0,40):[];
 if(op==='edit'&&!sent.length)return;
 const have=Object.entries(d0.visits).filter(([,v])=>!v.p).map(([id,v])=>id+':'+v.k);
 let j;try{j=await api('sheet','POST',{op,...extra,have,records:sent.map(([id,v])=>{const w=who.get(id);return{id,c:w.c,n:w.n,name:w.name,t:v.t,k:v.k,e:v.e,m:v.m,s:v.s,no:v.no}})})}
 catch(e){netErr=e.message;render();throw e}
 netErr='';lastSync=Date.now();const wins=[];
 change(d=>{const next={};
  for(const r of j.visits){const id=String(r.id),o=d.visits[id];if(!Number.isFinite(r.t))continue;
   if(o?.ed&&op!=='reset'&&!(op==='edit'&&id===extra.id&&sent[0][1].k===o.k)){next[id]=o;continue} // 아직 보내지 못한 수정본은 옛 기록으로 덮지 않는다
   if(!who.has(id)&&!d.added.some(a=>a.id===id)){if(!ROSTER[r.c]&&r.c!==TC)continue;d.added.push({id,c:r.c,n:null,name:String(r.name||'')})}
   next[id]=clean(o&&o.k===r.k?{...o,no:r.no}:r);
   if(o&&o.p&&!o.no&&o.k===r.k&&PRIZES.includes(r.no))wins.push([id,r.no])}
  if(op!=='reset')for(const[id,v]of Object.entries(d.visits))if(v.p&&!next[id]&&!(op==='cancel'&&id===extra.id))next[id]=v;
  d.visits=next;d.ok=true;d.added=d.added.filter(a=>!isT(a)||next[a.id])});
 render();
 if(!$('sign').open)for(const[id,no]of wins){const s=all().find(s=>s.id===id);if(s)say(`${s.c} ${s.name} 학생이 ${no}번째 방문자예요. 젤리를 전해 주세요!`)}
}
const sync=()=>call('sync').then(async()=>{for(const[id,v]of Object.entries(S.visits))if(v.ed)await call('edit',{id});
 if(Object.values(S.visits).some(v=>v.p))setTimeout(tick,1000)});
let ticking=false;async function tick(){if(ticking||document.hidden||!ready)return;ticking=true;try{await sync()}catch(e){}ticking=false}
setInterval(tick,15000);addEventListener('online',tick);document.addEventListener('visibilitychange',tick);
async function remove(id,then){
 try{await call('cancel',{id})}catch(e){say('취소하지 못했어요. '+e.message);return}
 then();render()}

// 서명판
const cv=$('cv'),cx=cv.getContext('2d');let last=null;
const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
// 서명은 점 하나를 4글자(36진수 x, y)로 저장한다. 최대 3000점이라 전교생이 그려도 저장 한도(약 5MB) 안에 든다
let ink='',pts=0;const MAXP=3000,b36=n=>n.toString(36).padStart(2,'0'),clamp=(n,m)=>Math.max(0,Math.min(m,Math.round(n)));
function clearPad(){cx.clearRect(0,0,cv.width,cv.height);ink='';pts=0;last=null}
function dot(p){if(pts>=MAXP)return;p=[clamp(p[0],539),clamp(p[1],209)];if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<4)return;
 cx.lineWidth=5;cx.lineCap=cx.lineJoin='round';cx.strokeStyle='#2f2f2d';cx.beginPath();cx.moveTo(...(last||p));cx.lineTo(...p);cx.stroke();
 if(!last&&ink)ink+='.';ink+=b36(p[0])+b36(p[1]);pts++;last=p}
function drawing(s,name){const N='http://www.w3.org/2000/svg',g=document.createElementNS(N,'svg'),h=document.createElementNS(N,'path');
 g.setAttribute('viewBox','0 0 540 210');g.setAttribute('role','img');g.setAttribute('aria-label',name);
 h.setAttribute('d',s.split('.').map(k=>{const a=(k.match(/.{4}/g)||[]).map(q=>parseInt(q.slice(0,2),36)+' '+parseInt(q.slice(2),36));return a.length?'M'+a[0]+'L'+(a.length>1?a.slice(1):a).join('L'):''}).join(''));
 for(const[k,v]of Object.entries({fill:'none',stroke:'currentColor','stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'}))h.setAttribute(k,v);g.append(h);return g}
function redraw(s){clearPad();for(const k of s.split('.').filter(Boolean)){last=null;let p0=null;
  for(const q of k.match(/.{4}/g)||[]){const p=[parseInt(q.slice(0,2),36),parseInt(q.slice(2),36)];cx.lineWidth=5;cx.lineCap=cx.lineJoin='round';cx.strokeStyle='#2f2f2d';cx.beginPath();cx.moveTo(...(p0||p));cx.lineTo(...p);cx.stroke();p0=p;pts++}}ink=s}
cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);last=null;dot(pos(e))};
cv.onpointermove=e=>{if(last)dot(pos(e))};
cv.onpointerup=cv.onpointercancel=()=>last=null;
$('clr').onclick=clearPad;

$('moods').append(...MOODS.map(m=>{const l=el('label'),i=el('input');i.type='radio';i.name='mood';i.value=m;l.append(i,el('span','',m));return l}));
let editing=false,first='';
const draft=()=>JSON.stringify([new FormData($('signF')).get('mood')||'',$('txt').value.trim(),ink]);
function open(s,edit){
 S=load();const v=S.visits[s.id];
 if(edit&&!v){render();say('이미 지워진 방명록이에요.');return}
 if(v&&!edit){render();say(`${who(s)}은 ${hm(v.t)}에 이미 다녀갔어요. 한 사람당 한 번만 참여할 수 있어요.`);return}
 cur=s;editing=!!edit;$('signF').reset();clearPad();
 if(edit){$('txt').value=v.m||'';if(v.s)redraw(v.s);for(const i of document.querySelectorAll('[name=mood]'))i.checked=i.value===v.e}
 first=draft();setBusy(false);$('signE').textContent='';
 $('whoC').textContent=s.c===TC?'선생님 방명록':`${s.c.replace('-','학년 ')}반 ${label(s)}`;$('who').textContent=edit?who(s)+' 방명록 수정':who(s)+', 어서 '+(isT(s)?'오세요!':'와요!');$('sign').showModal();$('sign').scrollTop=0;
}
// 선생님 방명록: 이름만 적으면 바로 쓴다. 시험 삼아 여러 번 써도 된다
$('tch').onclick=()=>{$('tchF').reset();$('tchW').showModal()};
$('tchX').onclick=()=>$('tchW').close();
$('tchF').onsubmit=e=>{e.preventDefault();const n=$('tchN').value.trim().replace(/\s*(선생님|쌤|샘)$/,'').trim();if(!n){$('tchN').value='';$('tchN').focus();return}
 $('tchW').close();open({id:'0-0-x'+Date.now()+Math.floor(Math.random()*1000),c:TC,n:null,name:n+' 선생님'})};
$('tchD').onclick=async()=>{const L=all().filter(s=>isT(s)&&S.visits[s.id]);if(!L.length||!confirm(`선생님 방명록 ${L.length}건을 모두 지울까요? 학생 기록은 그대로 남습니다.`))return;
 $('tchD').disabled=true;try{for(const s of L)await call('cancel',{id:s.id});say('선생님 방명록을 모두 지웠어요.')}catch(x){say('지우지 못했어요. '+x.message)}render()};
let busy=false;
function setBusy(b){busy=b;$('go').disabled=$('no').disabled=b;$('go').textContent=b?'저장하는 중…':editing?'수정한 내용 저장':'방문 도장 찍기'}
$('no').onclick=()=>{if(draft()!==first&&!confirm('쓰던 내용은 저장되지 않아요. 나갈까요?'))return;$('sign').close()};
$('sign').oncancel=e=>{if(busy)e.preventDefault()};
const newK=()=>'k'+Date.now().toString(36)+Math.random().toString(36).slice(2,12);
// 글만 바꾸고 방문 시각과 순번은 그대로 둔다. 전송에 실패하면 ed 표시로 남아 자동으로 다시 보낸다
async function rewrite(s,to){let ok;
 try{ok=change(d=>{const v=d.visits[s.id];if(!v)return false;d.visits[s.id]={...v,...to,k:newK(),p:1,ed:1}})}catch(x){return null}
 S=load();if(!ok)return'이미 지워진 방명록이에요.';
 try{await call('edit',{id:s.id})}catch(x){}
 return S.visits[s.id]?.ed?'이 기기에 저장했어요. 인터넷이 연결되면 구글시트에도 반영돼요.':'방명록을 수정했어요.'}
async function erase(s){
 if(isT(s)){if(confirm(`${who(s)}의 방명록을 지울까요?`))remove(s.id,()=>say('방명록을 지웠어요.'));return}
 if(!confirm(`${who(s)}의 글과 서명을 지울까요? 방문 기록과 순번은 그대로 남습니다.`))return;
 const r=await rewrite(s,{e:'',m:'',s:''});render();say(r==='방명록을 수정했어요.'?'글을 삭제했어요.':r??'지우지 못했어요.')}
$('signF').onsubmit=async e=>{
 e.preventDefault();if(!cur||busy)return;const s=cur;let ok;
 if(editing){const[e,m,k]=JSON.parse(draft());setBusy(true);const r=await rewrite(s,{e,m,s:k});setBusy(false);if(r===null){$('signE').textContent='저장하지 못했어요. 선생님께 알려 주세요.';return}
  cur=null;$('sign').close();if(ready){render();say(r)}return}
 const rec={t:Date.now(),k:newK(),e:new FormData($('signF')).get('mood')||'',m:$('txt').value.trim(),s:ink,...(isT(s)?{no:teacherNo(S)}:{})};
 try{ok=change(d=>{if(d.visits[s.id])return false;if(s.c===TC)d.added.push(s);d.visits[s.id]={...rec,p:1}})}
 catch(x){$('signE').textContent='기록을 저장하지 못했어요. 선생님께 알려 주세요.';return}
 if(ok){setBusy(true);try{await call('sync')}catch(x){
  // 시트에 한 번도 연결된 적 없는 기기는 스스로 순번을 매겨 선물 안내를 하고, 연결되면 그 순번으로 올린다
  safe(d=>{const v=d.visits[s.id];if(d.ok||!v||v.no)return false;v.no=freeNo(d)})}setBusy(false);S=load();ok=S.visits[s.id]?.k===rec.k}
 cur=null;$('sign').close();if(!ready)return;
 if(!ok){S=load();render();say(who(s)+'은 이미 다녀갔어요.');return}
 if(view==='admin')view='book'; // 선생님 메뉴가 열린 채로 패드를 넘기지 않게 한다
 render();done(s,S.visits[s.id].no);
};
let okWho=null;function done(s,no){okWho=s;const win=PRIZES.includes(no);
 $('okDlg').classList.toggle('win',win);$('okS').hidden=win;$('okJ').toggleAttribute('hidden',!win);
 $('okT').textContent=win?`축하해요! ${no}번째 방문자예요`:who(s)+', '+(isT(s)?'고맙습니다!':'고마워요!');
 $('okP').textContent=win?`${s.name} 학생, 이 화면을 선생님께 보여 주고 젤리를 받아 가세요.`:isT(s)?'방명록을 남겼어요.':no?no+'번째 방문자로 기록했어요.':'이 기기에 저장했어요. 인터넷이 연결되면 순번이 정해져요.';
 $('okB').textContent=win?'젤리 받았어요':'다음 친구에게 넘기기';
 $('okDlg').showModal();$('okB').focus();clearTimeout(okTimer);if(!win)okTimer=setTimeout(()=>$('okDlg').close(),5000)}
$('okB').onclick=()=>$('okDlg').close();$('okDlg').onclose=()=>clearTimeout(okTimer);
$('okE').onclick=()=>{$('okDlg').close();if(okWho)open(okWho,true)};
$('okV').onclick=()=>{$('okDlg').close();view='book';render();scrollTo(0,0)};

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 if(b.dataset.v==='admin'&&view!=='admin'){pin(()=>{view='admin';S=load();$('q').value='';$('nameI').value=S.booth;render()});return}
 view=b.dataset.v;S=load();render()});
let pinThen=null;function pin(fn){pinThen=fn;$('pinG').reset();$('pinE').textContent='';$('pinD').showModal()}
$('pinX').onclick=()=>$('pinD').close();
$('pinG').onsubmit=async e=>{e.preventDefault();const g=$('pinGo');g.disabled=true;$('pinE').textContent='';
 try{linkKey=(await api('login','POST',{password:$('pinI').value})).key;$('pinD').close();const f=pinThen;pinThen=null;f?.()}
 catch(x){$('pinE').textContent=x.message;$('pinI').select()}g.disabled=false};
$('q').oninput=render;

const stampName=()=>{const d=new Date();return `${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}_${p2(d.getHours())}${p2(d.getMinutes())}`};
function save(name,text,type){const a=el('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('csv').onclick=()=>{S=load();
 const q=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 const rows=[['순번','선물','학년','반','번호','이름','방문','방문 시각','소감','한마디'],...all().map(s=>{const v=S.visits[s.id],[g,c]=s.c.split('-');return[isT(s)?'':v?.no,!isT(s)&&PRIZES.includes(v?.no)?'젤리':'',g,c,s.n??(isT(s)?'선생님':'추가'),s.name,v?'O':'',v?full(v.t):'',v?.e,v?.m]})];
 save(`부스방문기록_${stampName()}.csv`,'\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n'),'text/csv;charset=utf-8')};
$('bak').onclick=()=>{S=load();save(`부스백업_${stampName()}.json`,JSON.stringify({app:KEY,added:S.added,visits:S.visits}),'application/json')};
$('res').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let b;
 try{b=JSON.parse(await f.text());if(b.app!==KEY||!b.visits||!Array.isArray(b.added))throw 0}catch(x){say('이 부스의 백업 파일이 아니에요.');return}
 let n=0;if(safe(d=>{
  for(const a of b.added)if((ROSTER[a.c]||a.c===TC)&&!d.added.some(x=>x.id===a.id))d.added.push({id:String(a.id),c:a.c,n:null,name:String(a.name)});
  const ids=new Set([...Object.keys(ROSTER).flatMap(c=>[...homes(c).map(h=>h.id),...ROSTER[c].map(r=>c+'-'+r[0])]),...d.added.map(a=>a.id)]);
  for(const[id,v]of Object.entries(b.visits)){if(!ids.has(id)||!Number.isFinite(v?.t))continue;const o=d.visits[id];if(!o)n++;if(o)continue;
   const x=clean(v);if(!x.no||Object.values(d.visits).some(y=>y.no===x.no))x.no=/-x\d$|^0-0-/.test(id)?teacherNo(d):freeNo(d);x.p=1;d.visits[id]=x}
 })){render();say(`백업을 합쳤어요. 새 방문 기록 ${n}명.`);tick()}};
$('addF').onsubmit=e=>{e.preventDefault();const name=$('addN').value.trim(),c=$('addC').value;if(!name)return;
 if(isT({n:null,name})){say('선생님은 이 화면 위의 ‘선생님 방명록 쓰기’ 버튼으로 남겨 주세요.');return}
 if(people(c).some(s=>s.name===name)&&!confirm(`${c}에 ${who({n:null,name})}이 이미 있어요. 그래도 추가할까요?`))return;
 if(safe(d=>{d.added.push({id:c+'-x'+Date.now(),c,n:null,name})})){$('addN').value='';render();say(`${c}에 ${who({n:null,name})}을 추가했어요.`)}};
$('nameF').onsubmit=e=>{e.preventDefault();const v=$('nameI').value.trim();if(v&&safe(d=>{d.booth=v})){render();say('부스 이름을 바꿨어요.')}};
$('rstF').onsubmit=e=>{e.preventDefault();if($('rstI').value.trim()!=='초기화'){say('‘초기화’라고 정확히 적어 주세요.');return} if(!confirm('모든 기기와 구글시트의 방문 기록을 비울까요?'))return;
 call('reset').then(()=>{$('rstI').value='';render();say('방문 기록을 모두 지웠어요.')},x=>say('초기화하지 못했어요. '+x.message))};
$('netB').onclick=async()=>{$('netB').disabled=true;try{await sync();say('구글시트와 연결되어 있어요.')}catch(x){say(x.message)}$('netB').disabled=false};
addEventListener('storage',e=>{if(e.key===KEY||e.key===null){S=load();render()}});

// 기기 잠금: 로그인하기 전에는 명단을 받지도, 그리지도 않는다
function show(on){for(const i of['nav','count'])$(i).hidden=!on;$('lock').hidden=on;if(!on)for(const i of['v-list','v-book','v-admin'])$(i).hidden=true}
function lock(){ready=false;ROSTER={};HOME={};share=null;$('qr').replaceChildren();$('shC').textContent='';for(const i of['names','classes','book','vis','added','prz'])$(i).replaceChildren();
 for(const i of['sign','pinD','okDlg','tchW'])if($(i).open)$(i).close();$('reg').open=false;show(false)}
async function start(){const j=await api('roster');if(cfg&&!cfg.view)cfg.view=await oldView(cfg.token).catch(()=>'');
 share=cfg?await unseal('share',cfg.token,SEALED_SHARE).then(JSON.parse).catch(()=>null):null;
 HOME=cfg?await unseal('hr',cfg.token,SEALED_HOME).then(JSON.parse).catch(()=>({})):{};ROSTER=j.roster;cls=ROSTER[cls]?cls:Object.keys(ROSTER)[0];
 $('addC').replaceChildren(...Object.keys(ROSTER).map(c=>new Option(c,c)));view='list';ready=true;S=load();show(true);render();tick()}
$('lockF').onsubmit=async e=>{e.preventDefault();$('lockE').textContent='';$('lockB').disabled=true;
 try{const t=$('lockI').value,i=t.indexOf('#s=');const j=t.indexOf('#p=');if(i>=0)useLink(t.slice(i+3));else if(j>=0||plain(t).length===20)await useCode(j>=0?t.slice(j+3):t);else await api('login','POST',{password:t});$('lockI').value='';await start()}catch(x){$('lockE').textContent=x.message}$('lockB').disabled=false};
$('out').onclick=async()=>{const n=Object.values(S.visits).filter(v=>v.p).length;
 if(!confirm(n?`아직 구글시트로 보내지 못한 기록이 ${n}건 있습니다. 그래도 잠글까요?`:cfg?'이 기기에서 명단을 지우고 잠글까요? 다시 열려면 등록 QR이나 코드가 필요해요.':'이 기기를 잠글까요?'))return;
 try{await api('login','DELETE');if(!n)localStorage.removeItem(KEY);lock()}catch(x){say(x.message)}};
S=load();title();
$('shB').onclick=()=>navigator.share({title:'방명록 태블릿 등록',url:shareUrl()}).catch(()=>{});
$('linkB').onclick=async()=>{const u=shareUrl();try{await navigator.clipboard.writeText(u);say('등록 링크를 복사했어요.')}catch(e){prompt('이 링크를 복사하세요.',u)}};
// 부스 링크(#k=열쇠)로 들어오면 비밀번호 없이 연다. 학생이 열쇠를 옮겨 적지 못하게 주소창에서는 바로 지운다
async function boot(){const h=location.hash,k=new URLSearchParams(h.slice(1)).get('k');
 if(h.startsWith('#s=')){history.replaceState(null,'','/');useLink(h.slice(3))}
 else if(h.startsWith('#p=')){history.replaceState(null,'','/');await useCode(decodeURIComponent(h.slice(3)))}
 else if(!k&&localStorage.getItem(CFG))useLink(localStorage.getItem(CFG));
 if(k){history.replaceState(null,'','/');await api('login','POST',{key:k}).catch(x=>{throw x.code==='password'?Error('부스 링크가 올바르지 않아요.'):x})}
 await start()}
addEventListener('hashchange',()=>{if(/^#[ksp]=/.test(location.hash))location.reload()});
// 등록하지 않은 기기에는 부스 안내만 보인다. 링크나 코드가 틀렸을 때는 등록 칸을 펼쳐 알려 준다
boot().catch(x=>{lock();if(x.code!=='auth'&&x.code!=='config'){$('lockE').textContent=x.message;$('reg').open=true}});
