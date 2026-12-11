/* ===== BLAST! engine ===== */
const NOPE_MS=4000, BOMB_MS=20000, WAIT_MS=30000;
const ANIM=['camel','marmot','wolf','goat','eagle'];
const SETS={base:'Base',imp:'Time Bomb',str:'Armor',bark:'Twins',zom:'Revival',gve:'Good vs Evil',agg:'Aggro',peek:'Creepy',rage:'Rage'};
const TEAMS=[{n:'Red',c:'#e5484d'},{n:'Blue',c:'#3e8ef7'},{n:'Green',c:'#30a46c'},{n:'Yellow',c:'#f5b700'},{n:'Pink',c:'#d6409f'}];
// k: [name, colour, pack, count per 5 players, fixed count?, guide text (Mongolian)]
const K={
 bomb:['Bomb','#17151c','base',0,0,'Сугалбал тэснэ. Defuse-ээр тайлахгүй бол тоглоомоос хасагдана. Багийн гишүүн тань Defuse-ээ өгч аварч болно.'],
 defuse:['Defuse','#2f9e5b','base',0,0,'Bomb сугалахад хэрэглэнэ. Bomb-ийг овоонд буцааж хийх ба хаана хийхээ өөрөө сонгоно. Багийн гишүүндээ өгч ч болно.'],
 attack:['Attack 2x','#e5484d','base',4,0,'Карт сугалахгүйгээр ээлжээ дуусгана. Дараагийн хүн 2 удаа дараалан тоглоно.'],
 skip:['Skip','#3e8ef7','base',4,0,'Карт сугалахгүйгээр ээлжээ дуусгана.'],
 future:['See the Future 3x','#8e4ec6','base',5,0,'Овооны дээрх 3 картыг зөвхөн та харна.'],
 shuffle:['Shuffle','#a1724e','base',4,0,'Овоог холино.'],
 nope:['Nope','#c2185b','base',5,0,'Бусдын тоглосон картыг хүчингүй болгоно. Хэзээ ч тоглож болно. Bomb, Defuse, Twin, Revive-д хэрэглэж болохгүй.'],
 favor:['Favor','#64748b','base',4,0,'Нэг тоглогчийг сонгоно. Тэр өөрийн сонгосон 1 картаа танд өгнө.'],
 camel:['Camel','#a87a3d','base',4,0,'Амьтны карт. Ганцаараа юу ч хийхгүй. Ижил 2-ыг хамт тоглобол бусдаас санамсаргүй 1 карт авна. Ижил 3 бол хүссэн картаа нэрлэж авна. 5 өөр амьтан бол хаягдлаас 1 карт авна.'],
 marmot:['Marmot','#8d5f36','base',4,0,'Амьтны карт. Ижил 2 эсвэл 3-ыг хамт, эсвэл 5 өөр амьтныг хамт тоглоно (Camel-ийн тайлбарыг хар).'],
 wolf:['Wolf','#5d6773','base',4,0,'Амьтны карт. Ижил 2 эсвэл 3-ыг хамт, эсвэл 5 өөр амьтныг хамт тоглоно (Camel-ийн тайлбарыг хар).'],
 goat:['Goat','#6f8a3a','base',4,0,'Амьтны карт. Ижил 2 эсвэл 3-ыг хамт, эсвэл 5 өөр амьтныг хамт тоглоно (Camel-ийн тайлбарыг хар).'],
 eagle:['Eagle','#5a4632','base',4,0,'Амьтны карт. Ижил 2 эсвэл 3-ыг хамт, эсвэл 5 өөр амьтныг хамт тоглоно (Camel-ийн тайлбарыг хар).'],
 timebomb:['Time Bomb','#ff6b00','imp',1,1,'Эхний удаа сугалбал тэсрэхгүй: овоонд буцааж хийнэ, гэхдээ хаана байгааг бүгд харна. Хоёр дахь удаа сугалсан хүн шууд хасагдана, Defuse тус болохгүй.'],
 reverse:['Reverse','#0ea5a4','imp',4,0,'Тоглох дарааллыг эсрэг эргүүлнэ. Карт сугалахгүйгээр ээлжээ дуусгана.'],
 bottom:['Draw From the Bottom','#2563eb','imp',4,0,'Овооны хамгийн доороос 1 карт сугалж ээлжээ дуусгана.'],
 target:['Targeted Attack 2x','#b91c1c','imp',3,0,'Хүссэн тоглогчоо сонгоно. Тэр 2 удаа дараалан тоглоно. Та карт сугалахгүй.'],
 wild:['Wild Animal','#c2410c','imp',4,0,'Ямар ч амьтны карт болж чадна.'],
 alter:['Alter the Future 3x','#6d28d9','imp',4,0,'Овооны дээрх 3 картыг харж, дарааллыг нь өөрчилнө.'],
 share:['Share the Future 3x','#9333ea','imp',2,0,'Овооны дээрх 3 картыг харж, дарааллыг нь өөрчилнө. Дараа нь дараагийн тоглогчид харуулна.'],
 armor:['Armor','#475569','str',1,0,'Гартаа байхад Bomb сугалбал тэсрэхгүй, гартаа хадгалж болно. Armor-оо алдвал хадгалсан Bomb тэснэ.'],
 superskip:['Super Skip','#1d4ed8','str',1,0,'Карт сугалахгүйгээр үлдсэн бүх ээлжээ нэг дор дуусгана (Attack-аар олон ээлж авсан байсан ч).'],
 future5:['See the Future 5x','#7c3aed','str',1,0,'Овооны дээрх 5 картыг зөвхөн та харна.'],
 alter5:['Alter the Future 5x','#5b21b6','str',1,0,'Овооны дээрх 5 картыг харж, дарааллыг нь өөрчилнө.'],
 swap:['Swap Top and Bottom','#0891b2','str',3,0,'Овооны хамгийн дээрх, хамгийн доорх картын байрыг солино.'],
 bombrain:['Bomb Rain','#dc2626','str',1,0,'Овоонд байгаа бүх Bomb хамгийн дээр гарна. Та карт сугалахгүйгээр ээлжээ дуусгана, тэгэхээр дараагийн хүн аюулд орно!'],
 curse:['Blind Curse','#3f3f46','str',2,0,'Нэг тоглогчийг сохор болгоно: тэр картаа харж чадахгүй, карт тоглох үед санамсаргүй нэг нь тоглогдоно. Дараагийн удаа карт сугалмагц дахин хардаг болно.'],
 mark:['Mark','#be185d','str',3,0,'Нэг тоглогчийн санамсаргүй 1 картыг бүх хүнд харагддаг болгоно.'],
 garbage:['Garbage Collection','#57534e','str',1,0,'Хүн бүр (та ч мөн) гараасаа 1 карт сонгож овоонд хийнэ. Дараа нь овоог холино.'],
 bark:['Twin','#db2777','bark',2,1,'Нөгөө Twin картыг барьж байгаа хүн Defuse хэрэглэх ёстой, эс бөгөөс хасагдана. Хэн ч барихгүй бол карт таны өмнө үлдэж, хэн нэгэн нөгөөг нь тоглоход та бай болно. Хоёуланг нь барьвал хүссэн хүнээ сонгоно.'],
 bury:['Bury','#78716c','bark',2,0,'Овооны дээд картыг харж, овоонд хүссэн газраа буцааж хийнэ. Энэ нь таны карт сугалалтыг орлоно.'],
 tower:['Tower of Power','#ca8a04','bark',1,1,'Тоглосны дараа хэн нэгэн танаас карт авах гэвэл таны гараас биш, титэм доорх 6 нөөц картаас авна.'],
 personal:['Personal Attack 3x','#ea580c','bark',3,0,'Та өөрөө 3 удаа дараалан тоглоно (одоогийн ээлжийг оруулаад).'],
 potluck:['Potluck','#a16207','bark',2,0,'Тоглогч бүр (танаас эхлээд) гараасаа 1 карт сонгож овооны дээр тавина.'],
 itt:["I'll Take That",'#0f766e','bark',3,0,'Нэг тоглогчийг сонгоно. Тэр дараагийн удаа сугалсан картаа танд өгнө. Bomb байвал Bomb нь танд ирнэ!'],
 alternow:['Alter the Future 3x NOW','#4c1d95','bark',2,0,'Овооны дээрх 3 картыг харж, дарааллыг нь өөрчилнө. Бусдын ээлжинд ч тоглож болно.'],
 revive:['Revive','#16a34a','zom',3,0,'Bomb сугалах үед Defuse-ийн оронд хэрэглэнэ. Хасагдсан хүн байвал нэгийг нь буцааж тоглоомд оруулна. Дараа нь Bomb-ийг (амилуулсан бол 2 Bomb) овоонд нууж хийнэ.'],
 clone:['Clone','#0d9488','zom',2,0,'Хаягдлын хамгийн дээд картын үйлдлийг дахин хийнэ.'],
 dig:['Dig Deeper','#92400e','zom',2,0,'Овооны дээд картыг харна. Түүнийг авах эсвэл оронд нь дараагийн картыг авна. Ээлж дуусна.'],
 attackdead:['Attack of the Dead','#4d7c0f','zom',2,0,'Карт сугалахгүйгээр ээлжээ дуусгана. Дараагийн хүн хасагдсан хүн бүрийн тоогоор 3 удаа тоглоно. Хасагдсан хүн байхгүй бол тоглож болохгүй.'],
 feed:['Feed the Dead','#65a30d','zom',2,0,'Хасагдсан нэг хүнийг сонгоно. Танаас бусад хүн бүр түүнд 1 карт өгнө. Тэр амилбал эдгээр картаа ашиглана. Хэзээ ч тоглож болно.'],
 robber:['Grave Robber','#3f6212','zom',2,0,'Хасагдсан хүмүүсийн гарт байгаа картаас тус бүр 1-ийг овоонд хийж, овоог холино.'],
 clair:['Clairvoyance','#7e22ce','zom',2,0,'Хэн нэгэн Revive хэрэглэж Bomb нууж байх үед тоглоно. Bomb хаана нуугдсаныг та харна.'],
 heck:['Raising Heck','#b45309','zom',2,0,'Овооны хамгийн доод картыг харна. Түүнийг авах эсвэл овооны дээр тавина. Ээлж дуусна.'],
 shufflenow:['Shuffle NOW','#78350f','zom',2,0,'Овоог холино. Бусдын ээлжинд ч тоглож болно.'],
 armageddon:['Armageddon','#7f1d1d','gve',2,0,'Angel, Demon хоёр ширээн дээр байх үед тоглоно. Нэг хүнийг сонгоно: та хоёрын нэг нь Angel (сайн карт), нөгөө нь Demon (тэсэрнэ) авна. Тэр хүн өөрт ирсэн картыг солих эсэхээ сонгоно.'],
 angel:['Angel','#eab308','gve',0,0,'Хүссэн картынхаа үйлдлээр тоглоно (Nope-оос бусад). Тоглосны дараа ширээн дээр буцна.'],
 demon:['Demon','#450a0a','gve',0,0,'Үүнийг авсан хүн Defuse хэрэглэхгүй бол хасагдана.'],
 steal:['Steal','#be123c','agg',3,0,'Нэг тоглогчоос санамсаргүй 1 карт авна.'],
 wreck:['Wreck','#9f1239','agg',2,0,'Нэг тоглогчийн санамсаргүй 1 картыг хаягдалд хаяна.'],
 peek:['Peek','#4338ca','peek',3,0,'Нэг тоглогчийн бүх картыг нууцаар харна.'],
 reveal3:['Reveal the Future 3x','#4f46e5','peek',2,0,'Овооны дээрх 3 картыг бүх хүнд харуулна.'],
 boobytrap:['Booby Trap','#7f1d1d','rage',2,0,'Сугалахад аюулгүй, гартаа хадгална. Харин хэн нэгэн танаас үүнийг авбал түүн дээр тэснэ.']
};
const ACT=new Set(['attack','skip','future','shuffle','favor','reverse','bottom','target','alter','share','superskip','future5','alter5','swap','bombrain','curse','mark','garbage','bury','tower','personal','potluck','itt','alternow','clone','dig','attackdead','feed','robber','heck','shufflenow','armageddon','steal','wreck','peek','reveal3']);
const NOW=new Set(['alternow','shufflenow','feed']);
const NEEDT=new Set(['favor','target','steal','wreck','peek','pair','triple','curse','mark','itt','armageddon','bark2','feed']);
const CLONEABLE=new Set([...ACT].filter(k=>!['clone','tower','armageddon'].includes(k)));
const ANGEL_AS=[...ACT].filter(k=>!['clone','tower','armageddon'].includes(k));
const isBomb=k=>k==='bomb'||k==='timebomb';
const isAnim=k=>ANIM.includes(k)||k==='wild';
const rnd=n=>Math.floor(Math.random()*n);
function shuf(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const clean=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,16)||'Player';
const nm=(s,u)=>s.players[u]?s.players[u].name:'?';
const kn=k=>K[k]?K[k][0]:k;
const strip=c=>{delete c.m;return c};

function newGame(code,uid,name){
 return {v:2,code,host:uid,phase:'lobby',settings:{teams:2,short:1,exp:{imp:1,str:1,bark:1,zom:1,gve:1,agg:0,peek:0,rage:0}},
  players:{[uid]:{name:clean(name),team:0,alive:true,hand:[],j:1}},order:[],cur:0,turns:1,dir:1,deck:[],discard:[],
  tbUp:false,pending:null,waits:[],log:[],lastSeq:{},priv:{},winner:null,nid:2,rev:0,mat:null,stash:[],rage:null};
}
function log(s,m){s.log.push(m);if(s.log.length>60)s.log.splice(0,s.log.length-60)}
function teamCount(s,t){return Object.values(s.players).filter(p=>p.team===t).length}
function smallestTeam(s){let b=0;for(let t=1;t<s.settings.teams;t++)if(teamCount(s,t)<teamCount(s,b))b=t;return b}
function priv(s,u,title,cards){s.priv[u]={title,cards:cards.map(c=>c.k),r:s.rev+1}}
function bombOdds(s){const d=s.deck;if(!d.length)return 0;let b=0;for(const c of d)if(isBomb(c.k))b++;return b/d.length}
const deadList=s=>s.order.filter(u=>!s.players[u].alive);
const aliveList=s=>s.order.filter(u=>s.players[u].alive);

function start(s){
 const ids=Object.keys(s.players);
 const teams=[];for(let t=0;t<s.settings.teams;t++)teams.push(ids.filter(u=>s.players[u].team===t).sort((a,b)=>s.players[a].j-s.players[b].j));
 const used=teams.filter(t=>t.length);if(used.length<2)return false;
 const order=[];const mx=Math.max(...used.map(t=>t.length));
 for(let i=0;i<mx;i++)for(const t of used)if(t[i])order.push(t[i]);
 s.order=order;const n=order.length,sc=Math.ceil(n/5),e=s.settings.exp;
 const mk=k=>({i:s.nid++,k});let d=[];
 for(const k in K){const [, ,set,c,fixed]=K[k];if(!c||k==='timebomb')continue;if(set!=='base'&&!e[set])continue;const cnt=fixed?c:c*sc;for(let i=0;i<cnt;i++)d.push(mk(k))}
 shuf(d);
 const want=n*7+n*5+8+(d.some(c=>c.k==='tower')?6:0);
 if(s.settings.short!==0&&d.length>want){const keep=d.filter(c=>c.k==='bark'||c.k==='tower');d=[...keep,...d.filter(c=>c.k!=='bark'&&c.k!=='tower').slice(0,want-keep.length)];shuf(d)}
 for(const u of order){const p=s.players[u];Object.assign(p,{alive:true,blind:false,front:[],itt:null,tower:false,stash:[]});p.hand=[mk('defuse'),...d.splice(0,7)]}
 s.stash=[];if(d.some(c=>c.k==='tower'))for(let i=d.length-1;i>=0&&s.stash.length<6;i--)if(d[i].k!=='tower'&&d[i].k!=='bark')s.stash.push(d.splice(i,1)[0]);
 const extraDef=n<=3?2:Math.max(0,6*sc-n);for(let i=0;i<extraDef;i++)d.push(mk('defuse'));
 const tb=e.imp?1:0;for(let i=0;i<Math.max(1,n-1-tb);i++)d.push(mk('bomb'));if(tb)d.push(mk('timebomb'));
 s.deck=shuf(d);s.discard=[];s.phase='play';s.cur=0;s.turns=1;s.dir=1;s.tbUp=false;s.pending=null;s.waits=[];s.priv={};s.winner=null;s.log=[];
 s.mat=e.gve?{god:true,devil:true}:null;s.rage=e.rage?order[rnd(n)]:null;
 log(s,'Game started! '+n+' players, '+used.length+' teams. First turn: '+nm(s,order[0]));
 return true;
}
function nextIdx(s,i){const L=s.order.length;for(let k=1;k<=L;k++){const j=((i+s.dir*k)%L+L)%L;if(s.players[s.order[j]].alive)return j}return i}
function endTurn(s){s.turns--;if(s.turns<=0){s.cur=nextIdx(s,s.cur);s.turns=1}}
function passAttack(s,idx,add){const extra=s.turns>1?s.turns:0;s.cur=idx;s.turns=extra+add;log(s,nm(s,s.order[idx])+' must take '+s.turns+' turns')}
function pushWait(s,w,now){w.until=now+(w.t==='bomb'?BOMB_MS:WAIT_MS);s.waits.push(w)}
function finishWait(s,now){s.waits.shift();if(s.waits[0])s.waits[0].until=now+(s.waits[0].t==='bomb'?BOMB_MS:WAIT_MS)}
function checkWin(s){
 const alive=new Set(aliveList(s).map(u=>s.players[u].team));
 if(alive.size<=1&&s.phase==='play'){s.phase='over';s.winner=alive.size?[...alive][0]:-1;s.pending=null;s.waits=[];log(s,(s.winner>=0?TEAMS[s.winner].n+' team wins!':'Draw'))}
}
function eliminate(s,u){
 const p=s.players[u];if(!p.alive)return;p.alive=false;p.blind=false;
 for(const c of p.hand)if(!isBomb(c.k))s.discard.push(strip(c));else s.deck.splice(rnd(s.deck.length+1),0,c);p.hand=[];
 for(const c of p.front||[])s.discard.push({i:s.nid++,k:c});p.front=[];
 if(p.tower){s.discard.push(...(p.stash||[]));p.stash=[]}
 log(s,p.name+' EXPLODED and is out');
 if(s.rage===u){s.rage=s.order[nextIdx(s,s.order.indexOf(u))];log(s,'Rage token passes to '+nm(s,s.rage))}
 for(const q of Object.values(s.players))if(q.itt===u)q.itt=null;
 s.waits=s.waits.filter((w,i)=>i===0||w.who!==u);
 if(s.order[s.cur]===u){s.cur=nextIdx(s,s.cur);s.turns=1}
 checkWin(s);
}
function startBomb(s,u,card,end,now,extra){log(s,nm(s,u)+(card&&card.k==='bomb'?' drew a BOMB!':' must Defuse or explode!'));pushWait(s,Object.assign({t:'bomb',who:u,card,end},extra||{}),now)}
function booby(s,u,c,now){log(s,'It was a BOOBY TRAP! It explodes on '+nm(s,u));s.discard.push(c);startBomb(s,u,null,false,now,{booby:true})}
function receive(s,u,card,now){
 const p=s.players[u];strip(card);
 if(card.k==='bomb'){const has=p.hand.some(c=>c.k==='armor'),held=p.hand.some(c=>c.k==='bomb');
  if(has&&!held){p.hand.push(card);log(s,p.name+' wears Armor and keeps the Bomb in hand');return}
  startBomb(s,u,card,false,now);return}
 p.hand.push(card);
}
function checkArmor(s,u,now){
 const p=s.players[u];if(!p||!p.alive)return;if(p.hand.some(c=>c.k==='armor'))return;
 const bs=p.hand.filter(c=>c.k==='bomb');if(!bs.length)return;
 p.hand=p.hand.filter(c=>c.k!=='bomb');log(s,p.name+' lost their Armor!');for(const b of bs)startBomb(s,u,b,false,now);
}
// a steal from a player (tower of power redirects)
function pullFrom(s,from){const F=s.players[from];
 if(F.tower&&F.stash&&F.stash.length){log(s,'Tower of Power! The card comes from '+F.name+"'s crown");return F.stash.splice(rnd(F.stash.length),1)[0]}
 if(!F.hand.length)return null;return F.hand.splice(rnd(F.hand.length),1)[0];
}
function takeRandom(s,from,to,now){
 const c=pullFrom(s,from);if(!c){log(s,'No card to take');return}
 log(s,nm(s,to)+' took a card from '+nm(s,from));
 if(c.k==='boobytrap'){booby(s,to,c,now);checkArmor(s,from,now);return}
 priv(s,to,'You took',[c]);receive(s,to,c,now);checkArmor(s,from,now);
}
// handles a card that a player takes from the deck as their draw
function takeDrawn(s,u,card,now,endIt){
 const p=s.players[u];
 if(card.k==='bomb'){const ex={};if(p.hand.some(c=>c.k==='armor')&&!p.hand.some(c=>c.k==='bomb'))ex.canHold=true;startBomb(s,u,card,endIt,now,ex);return}
 if(card.k==='timebomb'){
  if(!s.tbUp){s.tbUp=true;log(s,nm(s,u)+' drew the Time Bomb! It goes back face up');pushWait(s,{t:'place',who:u,card,end:endIt,tb:true},now);return}
  log(s,nm(s,u)+' drew the face-up Time Bomb');if(!endIt&&s.order[s.cur]!==u){}eliminate(s,u);return}
 p.hand.push(card);priv(s,u,'You got',[card]);if(endIt)endTurn(s);
}
function deckOut(s){
 for(const u of s.order){const p=s.players[u];if(p.alive&&p.hand.some(c=>c.k==='bomb')){log(s,'Deck ran out while '+p.name+' was still holding a Bomb');p.hand=p.hand.filter(c=>c.k!=='bomb');eliminate(s,u)}}
 if(s.phase!=='play')return;s.deck=[];
 const cnt={};for(const u of s.order){const p=s.players[u];if(p.alive)cnt[p.team]=(cnt[p.team]||0)+1}
 const best=Math.max(...Object.values(cnt));const top=Object.keys(cnt).filter(t=>cnt[t]===best);
 s.phase='over';s.winner=top.length===1?+top[0]:-1;s.pending=null;s.waits=[];
 log(s,'The deck ran out! '+(s.winner>=0?TEAMS[s.winner].n+' team wins with the most players alive':'Draw: teams tied on players alive'));
}
function draw(s,u,idx,now){
 const card=s.deck.splice(idx,1)[0];if(!card){deckOut(s);return}
 const p=s.players[u];if(p.blind){p.blind=false;log(s,p.name+' can see again')}
 if(p.itt&&s.players[p.itt]&&s.players[p.itt].alive&&p.itt!==u){const to=p.itt;p.itt=null;s.discard.push({i:s.nid++,k:'itt'});
  log(s,p.name+" drew a card and must hand it over (I'll Take That) to "+nm(s,to));
  if(card.k==='timebomb'&&s.tbUp){log(s,nm(s,to)+' received the face-up Time Bomb');endTurn(s);eliminate(s,to);return}
  if(isBomb(card.k)){endTurn(s);takeDrawn(s,to,card,now,false);return}
  priv(s,to,'Handed to you',[card]);s.players[to].hand.push(card);log(s,p.name+' drew a card');endTurn(s);return}
 if(!isBomb(card.k))log(s,p.name+' drew a card');
 takeDrawn(s,u,card,now,true);
}
function classify(s,ks){
 if(ks.length===1){const k=ks[0];
  if(k==='clone'){const t=s.discard[s.discard.length-1];if(t&&CLONEABLE.has(t.k))return{kind:t.k,clone:true};return null}
  if(k==='bark')return{kind:'bark'};if(k==='angel')return{kind:'angel'};
  return ACT.has(k)?{kind:k}:null}
 if(ks.length===2&&ks[0]==='bark'&&ks[1]==='bark')return{kind:'bark2'};
 if(!ks.every(isAnim))return null;
 const real=ks.filter(k=>k!=='wild');
 if(ks.length===2||ks.length===3){if(new Set(real).size>1)return null;return{kind:ks.length===2?'pair':'triple'}}
 if(ks.length===5){if(new Set(real).size!==real.length)return null;return{kind:'five'}}
 return null;
}
function needsTarget(kind){return NEEDT.has(kind)}
function validTarget(s,u,kind,t){
 const T=s.players[t];if(!T||!s.order.includes(t))return false;
 if(kind==='feed')return !T.alive;
 if(kind==='itt'&&T.itt)return false;
 return T.alive&&t!==u;
}
function canPlayKind(s,u,kind){
 if(kind==='attackdead'||kind==='robber'||kind==='feed')return deadList(s).length>0;
 if(kind==='armageddon')return !!(s.mat&&s.mat.god&&s.mat.devil);
 return true;
}
function play(s,u,a,now){
 const p=s.players[u];if(!p||!p.alive||s.phase!=='play'||s.pending||s.waits.length)return;
 const ids=[...new Set(a.ids||[])];const cards=ids.map(i=>p.hand.find(c=>c.i===i));
 if(!cards.length||cards.some(c=>!c))return;
 let cl=classify(s,cards.map(c=>c.k));if(!cl)return;
 const myTurn=s.order[s.cur]===u;
 let kind=cl.kind,label;
 if(kind==='angel'){if(!ANGEL_AS.includes(a.as))return;kind=a.as;label='Angel as '+kn(kind)}
 if(!myTurn&&!NOW.has(kind))return;
 if(kind==='bark'&&p.front&&p.front.includes('bark'))kind='bark2';
 if(!canPlayKind(s,u,kind))return;
 if(needsTarget(kind)&&!validTarget(s,u,kind,a.target))return;
 if(kind==='triple'&&!K[a.named])return;
 p.hand=p.hand.filter(c=>!ids.includes(c.i));
 for(const c of cards){if(c.k==='angel'){if(s.mat)s.mat.god=true}else if(c.k!=='bark')s.discard.push(strip(c))}
 // Twin: cannot be Noped, resolves now, turn continues
 if(kind==='bark'||kind==='bark2'){
  if(kind==='bark2'){p.front=(p.front||[]).filter(k=>k!=='bark');s.discard.push({i:s.nid++,k:'bark'},{i:s.nid++,k:'bark'});log(s,p.name+' plays both Twins on '+nm(s,a.target));startBomb(s,a.target,null,false,now);return}
  let h=s.order.find(x=>x!==u&&s.players[x].alive&&(s.players[x].hand.some(c=>c.k==='bark')||(s.players[x].front||[]).includes('bark')));
  if(!h){p.front=[...(p.front||[]),'bark'];log(s,p.name+' plays a Twin. Nobody has the other, so it waits in front of '+p.name);return}
  const H=s.players[h];const bi=H.hand.findIndex(c=>c.k==='bark');if(bi>=0)H.hand.splice(bi,1);else H.front=H.front.filter(k=>k!=='bark');
  s.discard.push({i:s.nid++,k:'bark'},{i:s.nid++,k:'bark'});log(s,p.name+' plays a Twin: '+H.name+' holds the other one!');startBomb(s,h,null,false,now);return}
 label=label||(kind==='pair'?'Pair':kind==='triple'?'Three of a Kind':kind==='five'?'Five Different':(cl.clone?'Clone > ':'')+kn(kind));
 s.pending={by:u,kind,target:a.target||null,named:a.named||null,nopes:0,until:now+NOPE_MS,label};
 log(s,p.name+': '+label+(a.target?' > '+nm(s,a.target):'')+(a.named?' (asks for '+kn(a.named)+')':''));
 checkArmor(s,u,now);
}
function blindPlay(s,u,now){
 const p=s.players[u];if(!p||!p.alive||!p.blind||s.phase!=='play'||s.pending||s.waits.length||s.order[s.cur]!==u||!p.hand.length)return;
 const c=p.hand[rnd(p.hand.length)];log(s,p.name+' (Blind) plays a random card: '+kn(c.k));
 let cl=classify(s,[c.k]);let kind=cl&&cl.kind;
 if(kind==='angel'){kind=ANGEL_AS[rnd(ANGEL_AS.length)]}
 if(!cl||kind==='bark'||kind==='bark2'||!canPlayKind(s,u,kind)){p.hand=p.hand.filter(x=>x!==c);if(c.k==='angel'){if(s.mat)s.mat.god=true}else if(c.k!=='bark')s.discard.push(strip(c));else p.front=[...(p.front||[]),'bark'];if(!cl||kind!=='bark')log(s,'It does nothing');checkArmor(s,u,now);return}
 let target=null;if(needsTarget(kind)){const opts=s.order.filter(t=>validTarget(s,u,kind,t));if(!opts.length){p.hand=p.hand.filter(x=>x!==c);s.discard.push(strip(c));log(s,'No valid target; it does nothing');return}target=opts[rnd(opts.length)]}
 play(s,u,{ids:[c.i],target,named:kind==='triple'?'defuse':null,as:c.k==='angel'?kind:null},now);
}
function nope(s,u,now){
 const p=s.players[u];if(!s.pending||!p||!p.alive)return;
 const i=p.hand.findIndex(c=>c.k==='nope');if(i<0)return;
 s.discard.push(strip(p.hand.splice(i,1)[0]));s.pending.nopes++;s.pending.until=now+NOPE_MS;
 log(s,p.name+': NOPE!'+(s.pending.nopes%2?'':' (Yup)'));
}
function effect(s,pd,now){
 const by=pd.by,P=s.players[by],T=pd.target?s.players[pd.target]:null;
 if(!P.alive)return;
 if(T&&pd.kind!=='feed'&&!T.alive)return;
 switch(pd.kind){
  case 'skip':endTurn(s);break;
  case 'reverse':s.dir*=-1;log(s,'Direction reversed');endTurn(s);break;
  case 'superskip':s.turns=1;endTurn(s);break;
  case 'attack':passAttack(s,nextIdx(s,s.cur),2);break;
  case 'target':passAttack(s,s.order.indexOf(pd.target),2);break;
  case 'attackdead':{const d=deadList(s).length;passAttack(s,nextIdx(s,s.cur),3*Math.max(1,d));break}
  case 'personal':s.turns+=2;log(s,P.name+' must take '+s.turns+' turns');break;
  case 'future':priv(s,by,'Top 3 cards (1 = top)',s.deck.slice(0,3));break;
  case 'future5':priv(s,by,'Top 5 cards (1 = top)',s.deck.slice(0,5));break;
  case 'reveal3':log(s,'Top 3 cards revealed: '+(s.deck.slice(0,3).map((c,i)=>(i+1)+'. '+kn(c.k)).join(', ')||'empty'));for(const u of s.order)priv(s,u,'Revealed top 3 (1 = top)',s.deck.slice(0,3));break;
  case 'shuffle':case 'shufflenow':shuf(s.deck);log(s,'Deck shuffled');break;
  case 'favor':{const F=s.players[pd.target];if(F.tower&&F.stash.length){takeRandom(s,pd.target,by,now);break}if(F.hand.length)pushWait(s,{t:'give',who:pd.target,to:by},now);break}
  case 'bottom':draw(s,by,s.deck.length-1,now);break;
  case 'alter':case 'alternow':if(s.deck.length)pushWait(s,{t:'arrange',who:by,n:Math.min(3,s.deck.length)},now);break;
  case 'alter5':if(s.deck.length)pushWait(s,{t:'arrange',who:by,n:Math.min(5,s.deck.length)},now);break;
  case 'share':if(s.deck.length)pushWait(s,{t:'arrange',who:by,n:Math.min(3,s.deck.length),share:true},now);break;
  case 'swap':if(s.deck.length>1){const L=s.deck.length-1;[s.deck[0],s.deck[L]]=[s.deck[L],s.deck[0]]}log(s,'Top and bottom cards swapped');break;
  case 'bombrain':{const b=s.deck.filter(c=>isBomb(c.k)),r=shuf(s.deck.filter(c=>!isBomb(c.k)));s.deck=[...shuf(b),...r];log(s,'All Bombs are now on top of the deck!');endTurn(s);break}
  case 'bury':if(s.deck.length)pushWait(s,{t:'bury',who:by,card:s.deck.shift()},now);else endTurn(s);break;
  case 'curse':T.blind=true;shuf(T.hand);log(s,T.name+' is Blind until they draw!');break;
  case 'mark':{const ok=T.hand.filter(c=>!c.m);if(!ok.length){log(s,'Nothing to mark');break}const c=ok[rnd(ok.length)];c.m=true;log(s,T.name+"'s "+kn(c.k)+' is now marked face out');break}
  case 'garbage':{const need=aliveList(s).filter(u=>s.players[u].hand.length);if(need.length)pushWait(s,{t:'garbage',who:null,need},now);break}
  case 'tower':P.tower=true;P.stash=s.stash;s.stash=[];log(s,P.name+' wears the Tower of Power ('+P.stash.length+' cards in the crown)');break;
  case 'potluck':{const ord=[];let i=s.order.indexOf(by);for(let k=0;k<s.order.length;k++){const u=s.order[((i+s.dir*k)%s.order.length+s.order.length)%s.order.length];if(s.players[u].alive&&s.players[u].hand.length)ord.push(u)}
   if(ord.length)pushWait(s,{t:'potluck',who:ord[0],rest:ord.slice(1)},now);break}
  case 'itt':T.itt=by;log(s,"I'll Take That is placed in front of "+T.name);break;
  case 'feed':{const need=aliveList(s).filter(u=>u!==by&&s.players[u].hand.length);if(need.length)pushWait(s,{t:'feed',who:null,need,to:pd.target},now);break}
  case 'robber':{const need=deadList(s).filter(u=>s.players[u].hand.length);if(need.length)pushWait(s,{t:'rob',who:null,need},now);else log(s,'No dead player holds cards');break}
  case 'heck':if(s.deck.length){const c=s.deck.pop();priv(s,by,'Bottom card',[c]);pushWait(s,{t:'heck',who:by,card:c},now)}else endTurn(s);break;
  case 'dig':if(s.deck.length){priv(s,by,'Top card',[s.deck[0]]);pushWait(s,{t:'dig',who:by},now)}else endTurn(s);break;
  case 'armageddon':if(!(s.mat&&s.mat.god&&s.mat.devil))break;s.mat.god=false;s.mat.devil=false;log(s,'ARMAGEDDON! '+P.name+' takes Angel and Demon');pushWait(s,{t:'arma1',who:by,target:pd.target},now);break;
  case 'steal':case 'pair':takeRandom(s,pd.target,by,now);break;
  case 'wreck':{const ok=T.hand.filter(c=>!isBomb(c.k));if(!ok.length){log(s,'No card to discard');break}const c=ok[rnd(ok.length)];T.hand=T.hand.filter(x=>x!==c);s.discard.push(strip(c));log(s,T.name+' lost '+kn(c.k));checkArmor(s,pd.target,now);break}
  case 'peek':priv(s,by,T.name+"'s hand",T.hand);break;
  case 'triple':{if(T.tower&&T.stash.length){takeRandom(s,pd.target,by,now);break}
   const i=T.hand.findIndex(c=>c.k===pd.named);if(i<0){log(s,T.name+' has no '+kn(pd.named));break}
   const c=T.hand.splice(i,1)[0];log(s,P.name+' took '+kn(c.k)+' from '+T.name);if(c.k==='boobytrap'){booby(s,by,c,now);checkArmor(s,pd.target,now);break}receive(s,by,c,now);checkArmor(s,pd.target,now);break}
  case 'five':if(s.discard.length)pushWait(s,{t:'pick',who:by},now);break;
 }
}
function useDefuse(s,giver,now){
 const w=s.waits[0];const G=s.players[giver];const i=G.hand.findIndex(c=>c.k==='defuse');if(i<0)return false;
 s.discard.push(strip(G.hand.splice(i,1)[0]));
 log(s,giver===w.who?nm(s,w.who)+' defused it':G.name+' saved teammate '+nm(s,w.who)+' with a Defuse!');
 if(!w.card){finishWait(s,now);if(w.end)endTurn(s);return true}
 s.waits[0]={t:'place',who:w.who,card:w.card,end:w.end,until:now+WAIT_MS};return true;
}
function placeCard(s,w,pos,now){
 pos=Math.max(0,Math.min(s.deck.length,pos|0));s.deck.splice(pos,0,w.card);
 if(w.tb)log(s,'Time Bomb is face up at position '+(pos+1)+' from the top');
 else if(w.t==='place')log(s,nm(s,w.who)+' secretly put the Bomb back');else log(s,nm(s,w.who)+' buried a card');
 for(const x of w.watch||[])priv(s,x,'Clairvoyance: a Bomb was hidden at position '+(pos+1)+' from the top',[w.card]);
 finishWait(s,now);
 if(w.second){s.waits.unshift({t:'place',who:w.who,card:w.second,end:w.end,rev:true,watch:w.watch,until:now+WAIT_MS});return}
 if(w.end||w.t==='bury')endTurn(s);
}
function respond(s,u,a,now){
 const w=s.waits[0];if(!w||s.phase!=='play')return;const p=s.players[u];if(!p)return;
 if(w.t==='bomb'){
  if(a.t==='defuse'&&u===w.who)useDefuse(s,u,now);
  else if(a.t==='givedef'&&u!==w.who&&p.alive&&p.team===s.players[w.who].team)useDefuse(s,u,now);
  else if(a.t==='hold'&&!w.booby&&w.card&&w.card.k==='bomb'&&u===w.who&&p.hand.some(c=>c.k==='armor')&&!p.hand.some(c=>c.k==='bomb')){p.hand.push(w.card);log(s,p.name+' keeps the Bomb in hand thanks to Armor');finishWait(s,now);if(w.end)endTurn(s)}
  else if(a.t==='zombie'&&u===w.who&&w.card&&w.card.k==='bomb'){
   const i=p.hand.findIndex(c=>c.k==='revive');if(i<0)return;const dead=deadList(s);
   let t=null;if(dead.length){if(!dead.includes(a.target))return;t=a.target}
   s.discard.push(strip(p.hand.splice(i,1)[0]));log(s,p.name+' plays Revive instead of exploding'+(t?' and brings back '+nm(s,t)+'!':''));
   let second=null;if(t){const T=s.players[t];T.alive=true;T.blind=false;second={i:s.nid++,k:'bomb'};checkWin(s)}
   s.waits[0]={t:'place',who:u,card:w.card,second,end:w.end,rev:true,watch:[],until:now+WAIT_MS};
  }
  return;
 }
 if(a.t==='clair'){if(w.t!=='place'||!w.rev||u===w.who||!p.alive)return;const i=p.hand.findIndex(c=>c.k==='clair');if(i<0)return;s.discard.push(strip(p.hand.splice(i,1)[0]));w.watch=[...(w.watch||[]),u];log(s,p.name+' plays Clairvoyance and watches closely');return}
 if(a.t!=='resp')return;
 if(w.t==='garbage'||w.t==='feed'||w.t==='rob'){
  if(!w.need.includes(u))return;const i=p.hand.findIndex(c=>c.i===a.id);if(i<0)return;const c=strip(p.hand.splice(i,1)[0]);
  if(w.t==='feed'){s.players[w.to].hand.push(c);log(s,p.name+' feeds '+nm(s,w.to)+' a card')}else s.deck.push(c);
  w.need=w.need.filter(x=>x!==u);checkArmor(s,u,now);
  if(!w.need.length){if(w.t!=='feed'){shuf(s.deck);log(s,w.t==='rob'?'The graves were robbed; deck shuffled':'Garbage collected, deck shuffled')}finishWait(s,now)}
  return;
 }
 if(u!==w.who)return;
 switch(w.t){
  case 'place':case 'bury':placeCard(s,w,a.pos,now);break;
  case 'give':{const i=p.hand.findIndex(c=>c.i===a.id);if(i<0)return;const c=strip(p.hand.splice(i,1)[0]);finishWait(s,now);log(s,p.name+' gave a card to '+nm(s,w.to));priv(s,w.to,'You received',[c]);receive(s,w.to,c,now);checkArmor(s,u,now);break}
  case 'potluck':{const i=p.hand.findIndex(c=>c.i===a.id);if(i<0)return;const c=strip(p.hand.splice(i,1)[0]);s.deck.unshift(c);log(s,p.name+' puts a card on top (Potluck)');checkArmor(s,u,now);
   const rest=w.rest.filter(x=>s.players[x].alive&&s.players[x].hand.length);finishWait(s,now);if(rest.length){s.waits.unshift({t:'potluck',who:rest[0],rest:rest.slice(1),until:now+WAIT_MS})}break}
  case 'arrange':{const o=a.order;const n=w.n;if(!Array.isArray(o)||o.length!==n||new Set(o).size!==n||o.some(x=>!(x>=0&&x<n)))return;
   const top=s.deck.slice(0,n);s.deck.splice(0,n,...o.map(x=>top[x]));finishWait(s,now);
   if(w.share){const nx=s.order[nextIdx(s,s.cur)];priv(s,nx,'Top cards shared by '+nm(s,u),s.deck.slice(0,n));log(s,p.name+' shared the future with '+nm(s,nx))}else log(s,p.name+' altered the future');break}
  case 'dig':finishWait(s,now);if(a.choice==='next'&&s.deck.length>1){const first=s.deck.shift();const c=s.deck.shift();s.deck.unshift(first);log(s,p.name+' digs deeper');takeDrawn(s,u,c,now,true)}else draw(s,u,0,now);break;
  case 'heck':finishWait(s,now);if(a.choice==='top'){s.deck.unshift(w.card);log(s,p.name+' put the bottom card on top');endTurn(s)}else{log(s,p.name+' keeps the bottom card');takeDrawn(s,u,w.card,now,true)}break;
  case 'pick':{const i=s.discard.findIndex(c=>c.i===a.id);if(i<0)return;const c=s.discard.splice(i,1)[0];finishWait(s,now);log(s,p.name+' took '+kn(c.k)+' from the discard pile');receive(s,u,c,now);break}
  case 'arma1':{if(a.give!=='angel'&&a.give!=='demon')return;finishWait(s,now);s.waits.unshift({t:'arma2',who:w.target,by:u,gave:a.give,until:now+WAIT_MS});log(s,p.name+' places a hidden card in front of '+nm(s,w.target));break}
  case 'arma2':{const tGets=a.choice==='swap'?(w.gave==='angel'?'demon':'angel'):w.gave;const bGets=tGets==='angel'?'demon':'angel';
   finishWait(s,now);log(s,p.name+(a.choice==='swap'?' swaps!':' keeps the card.')+' '+p.name+' gets '+kn(tGets)+', '+nm(s,w.by)+' gets '+kn(bGets));
   const godU=tGets==='angel'?u:w.by,devU=tGets==='demon'?u:w.by;
   s.players[godU].hand.push({i:s.nid++,k:'angel'});s.mat.devil=true;
   if(s.order[s.cur]===w.by)endTurn(s);
   startBomb(s,devU,null,false,now,{demon:true});break}
 }
}
function autoWait(s,now){
 const w=s.waits[0];const p=w.who?s.players[w.who]:null;
 switch(w.t){
  case 'bomb':if(p.hand.some(c=>c.k==='defuse'))useDefuse(s,w.who,now);else{finishWait(s,now);eliminate(s,w.who)}break;
  case 'place':case 'bury':placeCard(s,w,rnd(s.deck.length+1),now);break;
  case 'give':case 'potluck':if(p.hand.length)respond(s,w.who,{t:'resp',id:p.hand[rnd(p.hand.length)].i},now);else{const rest=w.rest||[];finishWait(s,now);if(w.t==='potluck'&&rest.length)s.waits.unshift({t:'potluck',who:rest[0],rest:rest.slice(1),until:now+WAIT_MS})}break;
  case 'arrange':respond(s,w.who,{t:'resp',order:[...Array(w.n).keys()]},now);break;
  case 'dig':respond(s,w.who,{t:'resp',choice:'keep'},now);break;
  case 'heck':respond(s,w.who,{t:'resp',choice:'top'},now);break;
  case 'pick':respond(s,w.who,{t:'resp',id:s.discard[rnd(s.discard.length)].i},now);break;
  case 'arma1':respond(s,w.who,{t:'resp',give:Math.random()<.5?'angel':'demon'},now);break;
  case 'arma2':respond(s,w.who,{t:'resp',choice:'keep'},now);break;
  case 'garbage':case 'feed':case 'rob':for(const u of [...w.need]){const h=s.players[u].hand;if(h.length)respond(s,u,{t:'resp',id:h[rnd(h.length)].i},now);else w.need=w.need.filter(x=>x!==u)}
   if(s.waits[0]===w){if(w.t!=='feed')shuf(s.deck);finishWait(s,now)}break;
 }
}
function tick(s,now){
 let ch=false;
 for(let g=0;g<20&&s.phase==='play';g++){
  const w=s.waits[0];
  if(w&&w.who&&!s.players[w.who].alive&&w.t!=='rob'){finishWait(s,now);ch=true;continue}
  if(w&&now>=w.until){autoWait(s,now);ch=true;continue}
  if(!w&&s.pending&&now>=s.pending.until){const pd=s.pending;s.pending=null;
   if(pd.nopes%2)log(s,pd.label+' was Noped');else effect(s,pd,now);ch=true;continue}
  break;
 }
 return ch;
}
function apply(s,u,a,now){
 const p=s.players[u];
 switch(a.t){
  case 'join':if(s.phase!=='lobby'){if(p)p.name=clean(a.name);return}
   if(!p){s.players[u]={name:clean(a.name),team:smallestTeam(s),alive:true,hand:[],j:s.nid++};log(s,clean(a.name)+' joined')}else p.name=clean(a.name);return;
  case 'team':if(s.phase==='lobby'&&p&&a.team>=0&&a.team<s.settings.teams)p.team=a.team|0;return;
  case 'kick':if(u===s.host&&s.phase==='lobby'&&a.who!==s.host)delete s.players[a.who];return;
  case 'settings':if(u!==s.host||s.phase!=='lobby')return;
   s.settings.teams=Math.max(2,Math.min(5,a.teams|0||2));for(const k in SETS)if(k!=='base')s.settings.exp[k]=a.exp&&a.exp[k]?1:0;s.settings.short=a.short?1:0;
   for(const q of Object.values(s.players))if(q.team>=s.settings.teams)q.team=q.team%s.settings.teams;return;
  case 'start':if(u===s.host&&s.phase==='lobby')start(s);return;
  case 'restart':if(u===s.host&&s.phase==='over'){s.phase='lobby';s.order=[];s.deck=[];s.discard=[];s.waits=[];s.pending=null;s.priv={};for(const q of Object.values(s.players)){q.hand=[];q.alive=true}}return;
  case 'play':play(s,u,a,now);return;
  case 'blindplay':blindPlay(s,u,now);return;
  case 'nope':nope(s,u,now);return;
  case 'rage':if(p&&s.phase==='play'&&!s.pending&&!s.waits.length&&s.order[s.cur]===u&&s.rage===u&&validTarget(s,u,'steal',a.target)){log(s,p.name+' unleashes RAGE on '+nm(s,a.target)+' (cannot be Noped)');s.rage=a.target;takeRandom(s,a.target,u,now)}return;
  case 'draw':if(s.phase==='play'&&!s.pending&&!s.waits.length&&s.order[s.cur]===u)draw(s,u,0,now);return;
  default:respond(s,u,a,now);
 }
}
if(typeof module!=='undefined')module.exports={K,ACT,NOW,SETS,TEAMS,ANIM,ANGEL_AS,newGame,apply,tick,classify,needsTarget,validTarget,canPlayKind,bombOdds,nextIdx,isAnim,isBomb,deadList};
