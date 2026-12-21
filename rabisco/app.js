{
/* ---------- text ---------- */
const T={
pt:{tag:'Todos os celulares da sala ficam da cor de quem está desenhando.',yourname:'Seu nome',nameph:'Nome',yourcol:'Sua cor',create:'Criar sala',tojoin:'Tenho um código',joincode:c=>`Entrar na ${c}`,other:'English',
back:'Voltar',entercode:'Digite o código da sala',codehelp:'São 4 letras. Estão na tela de quem criou a sala, embaixo do QR code.',retry:'Tentar de novo',
joining:c=>`Entrando na ${c}`,joinwait:'Só um segundo.',opening:'Abrindo a sala',none:c=>`Não achei a sala ${c}`,nonep:'Confira as letras com quem criou a sala. A sala precisa estar aberta no celular dessa pessoa.',
blocked:'A conexão não passou',blockedp:'Coloque os dois celulares no mesmo Wi-Fi e tire a VPN, se tiver. Continuo tentando.',offline:'Você está sem internet',offlinep:'Ligue o Wi-Fi ou os dados móveis. Continuo tentando.',full:'A sala está cheia',fullp:'Cabem 12 pessoas por sala.',nonet:'O jogo não carregou inteiro. Confira a internet e recarregue a página.',
scan:'Aponte a câmera para entrar',ortype:'ou digite',invite:'Mandar link',invitemsg:'Vem jogar Rabisco! Sala',copied:'Link copiado',change:'Mudar',you:'você',yourband:'Trocar cor',host:'abriu a sala',gone:'reconectando',
start:n=>`Começar com ${n}`,need2:'Falta pelo menos mais 1',hoststarts:n=>`${n} começa o jogo`,setline:s=>`${s.r} ${s.r===1?'rodada':'rodadas'}, ${s.t} s, ${s.w==='en'?'inglês':'português'}, ${['fácil','médio','difícil'][s.d]}`,lastgame:'Desenhos do último jogo',see:'Ver',
settings:'Como vai ser o jogo',rounds:'Rodadas',time:'Segundos por desenho',words:'Palavras em',diff:'Dificuldade',d:['Fácil','Médio','Difícil'],cats:'Categorias',done:'Pronto',
round:(a,b)=>`Rodada ${a} de ${b}`,pick:'Escolha o que você vai desenhar',picking:'está escolhendo uma palavra',isdraw:n=>`${n} está desenhando`,taphere:'Toque nos traços para adivinhar',guess:'Adivinhar',gotit:n=>`${n} acertou`,yours:'Você acertou!',near:'Quase!',noguess:'Ninguém adivinhou ainda',
eraser:'Borracha',undo:'Desfazer',clear:'Limpar',sure:'Tudo?',sizes:['Fino','Médio','Grosso'],
mysec:(n,p)=>`Você acertou em ${n} s: +${p}`,drewfor:p=>p?`Seu desenho valeu +${p}`:'Ninguém descobriu seu desenho',nobody:'Ninguém acertou essa',missed:'Essa passou',nextup:n=>`${n} desenha agora`,nextme:'Você desenha agora',nextend:'Agora, o placar final',
won:n=>`ganhou. ${n===1?'1 desenho':n+' desenhos'} para guardar.`,wonone:'ganhou o jogo.',tie:'e mais alguém empataram.',again:'Jogar de novo',saveall:'Guardar tudo',againby:n=>`${n} pode começar outra`,save:'Guardar',next:'Próximo',by:n=>`Desenho de ${n}`,hold:'Segure a imagem para guardar',saved:'Imagem guardada',
sndon:'Som ligado',sndoff:'Som desligado',how:'Como se joga',menu:'Menu',leave:'Sair do jogo',lang:'Idioma',close:'Fechar',
rules:['Uma pessoa cria a sala. O resto aponta a câmera para o QR code.','Na sua vez, escolha uma palavra e desenhe.','Os outros digitam o que acham que é. Quem acerta antes ganha mais pontos, e quem desenha ganha 25 por acerto.'],
tvline:'Mostrar na TV',tvon:'TV conectada',tvh:'O desenho vai para a TV',tv1:'Na TV, ou num computador ligado nela, abra',tv2:'e digite',tv3:'Quem adivinha usa o celular só para digitar. Se a TV cair, o desenho volta para os celulares.',how2:'Como faz',
look:'Olhe para a TV',here:'Ver aqui também',ontv:'Só na TV',tvscan:'Aponte a câmera do celular para jogar',tvnone:'Quem entrar aparece aqui',tvhave:'Já tem uma sala no celular? Digite o código:',tvsound:'Aperte qualquer tecla para ligar o som',tvstart:n=>`${n} começa pelo celular`,tvone:'Falta mais uma pessoa',letters:n=>`${n} letras`,
reconn:'Reconectando…',waitfor:n=>`Esperando ${n} voltar`,newhost:'Agora é você quem comanda a sala',needname:'Escreva seu nome primeiro',
cn:['Azul','Vermelho','Amarelo','Rosa','Verde','Laranja','Roxo','Céu','Marrom','Menta','Vinho','Grafite'],
rx:['Rindo','Chocado','Fogo','Desconfiado','Amei'],pc:{1:'Preto',3:'Vermelho',4:'Laranja',5:'Amarelo',6:'Verde',12:'Azul claro',7:'Azul',8:'Roxo',9:'Rosa',10:'Marrom',11:'Bege'}},
en:{tag:'Every phone in the room turns the color of whoever is drawing.',yourname:'Your name',nameph:'Name',yourcol:'Your color',create:'Start a room',tojoin:'Join with code',joincode:c=>`Join ${c}`,other:'Português',
back:'Back',entercode:'Type the room code',codehelp:'It’s 4 letters, next to the QR code on the phone that started the room.',retry:'Try again',
joining:c=>`Joining ${c}`,joinwait:'One second.',opening:'Opening the room',none:c=>`There’s no room ${c}`,nonep:'Check the letters with whoever started it. The room has to be open on their phone.',
blocked:'The phones can’t connect',blockedp:'Put both phones on the same Wi-Fi, and turn off any VPN. Still trying.',offline:'You’re offline',offlinep:'Turn on Wi-Fi or mobile data. Still trying.',full:'The room is full',fullp:'A room fits 12 people.',nonet:'The game didn’t load completely. Check your internet and reload the page.',
scan:'Point your camera here to join',ortype:'or type',invite:'Send link',invitemsg:'Come play Rabisco! Room',copied:'Link copied',change:'Change',you:'you',yourband:'Change color',host:'started the room',gone:'reconnecting',
start:n=>`Start with ${n}`,need2:'Waiting for 1 more',hoststarts:n=>`${n} starts the game`,setline:s=>`${s.r} ${s.r===1?'round':'rounds'}, ${s.t} s, ${s.w==='en'?'English':'Portuguese'}, ${['easy','medium','hard'][s.d]}`,lastgame:'Drawings from the last game',see:'See them',
settings:'Set up the game',rounds:'Rounds',time:'Seconds per drawing',words:'Words in',diff:'Difficulty',d:['Easy','Medium','Hard'],cats:'Categories',done:'Done',
round:(a,b)=>`Round ${a} of ${b}`,pick:'Pick what you’ll draw',picking:'is picking a word',isdraw:n=>`${n} is drawing`,taphere:'Tap the lines to guess',guess:'Guess',gotit:n=>`${n} got it`,yours:'You got it!',near:'So close!',noguess:'No guesses yet',
eraser:'Eraser',undo:'Undo',clear:'Clear',sure:'All of it?',sizes:['Thin','Medium','Thick'],
mysec:(n,p)=>`You got it in ${n} s: +${p}`,drewfor:p=>p?`Your drawing earned +${p}`:'Nobody figured out your drawing',nobody:'Nobody got this one',missed:'This one got away',nextup:n=>`${n} draws next`,nextme:'You draw next',nextend:'Final scores next',
won:n=>`won. ${n===1?'1 drawing':n+' drawings'} to keep.`,wonone:'won the game.',tie:'',again:'Play again',saveall:'Save all',againby:n=>`${n} can start another`,save:'Save',next:'Next',by:n=>`Drawn by ${n}`,hold:'Press and hold the picture to save it',saved:'Picture saved',
sndon:'Sound on',sndoff:'Sound off',how:'How to play',menu:'Menu',leave:'Leave the game',lang:'Language',close:'Close',
rules:['One person starts a room. Everyone else points their camera at the QR code.','On your turn, pick a word and draw it.','The others type what they think it is. Faster answers score more, and the artist gets 25 for each one.'],
tvline:'Show on a TV',tvon:'TV connected',tvh:'Put the drawing on a TV',tv1:'On the TV, or a computer plugged into it, open',tv2:'and type',tv3:'Everyone guessing uses their phone just to type. If the TV drops out, the drawing goes back to the phones.',how2:'How',
look:'Eyes on the TV',here:'Show it here too',ontv:'Only on the TV',tvscan:'Point your phone’s camera here to play',tvnone:'Players show up here',tvhave:'Already have a room on a phone? Type its code:',tvsound:'Press any key to turn on the sound',tvstart:n=>`${n} starts it from their phone`,tvone:'Waiting for one more person',letters:n=>`${n} letters`,
reconn:'Reconnecting…',waitfor:n=>`Waiting for ${n} to come back`,newhost:'You’re running the room now',needname:'Type your name first',
cn:['Blue','Red','Yellow','Pink','Green','Orange','Purple','Sky','Brown','Mint','Wine','Graphite'],
rx:['Laughing','Shocked','Fire','Suspicious','Love it'],pc:{1:'Black',3:'Red',4:'Orange',5:'Yellow',6:'Green',12:'Light blue',7:'Blue',8:'Purple',9:'Pink',10:'Brown',11:'Tan'}}
};

/* ---------- helpers ---------- */
const $=id=>document.getElementById(id);
const store=s=>({get(k){try{return s().getItem(k)}catch(e){return null}},set(k,v){try{s().setItem(k,v)}catch(e){}}});
const ls=store(()=>localStorage),ss=store(()=>sessionStorage);
const rid=n=>{const a='abcdefghjkmnpqrstuvwxyz23456789';let s='';for(let i=0;i<n;i++)s+=a[Math.random()*a.length|0];return s};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').replace(/\s+/g,' ').trim().slice(0,n):'';
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>1)return 9;const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j}return d[a.length][b.length]};
const bytes=o=>new TextEncoder().encode(JSON.stringify(o)).length;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const put=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h;return true}return false};       // only touch the page when something changed
const text=(el,s)=>{if(el._h!==s){el._h=s;el.textContent=s;return true}return false};
/* set a line of type as large as it fits */
function fit(el,max,min){el.style.fontSize=max+'px';const w=el.clientWidth-parseFloat(getComputedStyle(el).paddingLeft)-parseFloat(getComputedStyle(el).paddingRight);const r=document.createRange();r.selectNodeContents(el);const n=r.getBoundingClientRect().width;if(n>w&&n)el.style.fontSize=Math.max(min||20,Math.floor(max*w/n*.985))+'px'}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- colour ---------- */
const PC=[['#2545c4',1],['#cc3321',1],['#f2c230',0],['#f4a9c4',0],['#1d6b4f',1],['#f08a24',0],['#6b3fa0',1],['#8ccbec',0],['#6e4323',1],['#a5dcb8',0],['#7d1f45',1],['#3c4248',1]];
const mix=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const pc=i=>{const [c,l]=PC[(i|0)%PC.length]||PC[0];return{c,f:l?'#ffffff':'#1a1a1a',d:mix(c,l?.7:.86),e:mix(c,l?.5:.3)}};
const paintIn=i=>{const k=pc(i);return `background:${k.c};color:${k.f}`};
let roomCol=-1;
function wear(i){if(roomCol===i)return;roomCol=i;const k=pc(i),s=document.documentElement.style;s.setProperty('--c',k.c);s.setProperty('--f',k.f);s.setProperty('--d',k.d);s.setProperty('--e',k.e)}
function bar(c){if($('tc').content!==c)$('tc').content=c}

/* ink */
const COLORS=['#ffffff','#1b1726','#8a8a8a','#e0382a','#f28a1c','#f5cb2e','#2f9150','#2746d8','#8e44d9','#f07aa8','#8b5a2b','#f2c29b','#7cc4ee'];
const PAL=[1,3,4,5,6,12,7,8,9,10,11];
const WID=[8,20,46,84],ERASE=3;
const EMO=['😂','😱','🔥','🤨','❤️'];

let L=ls.get('rb.lang')||((navigator.language||'').toLowerCase().startsWith('pt')?'pt':'en');if(!T[L])L='en';
const tx=(k,...a)=>{const v=T[L][k];return typeof v==='function'?v(...a):v};
const me={pid:ls.get('rb.pid')||rid(10),n:clean(ls.get('rb.name')||'',12),c:(+(ls.get('rb.col2')||(Math.random()*PC.length|0))|0)%PC.length};
ls.set('rb.pid',me.pid);ls.set('rb.col2',me.c);            // keep the colour through a refresh, even a random one

const TV=!!window.RB_TV||/[?&]tv\b/.test(location.search);   // this screen is the room's TV, not a player
/* ---------- state ---------- */
let R=null,code='',unsub=[];
let isHost=false,hs=null,holdAt=0,goneAt=new Map();      // host-only authoritative state
let st=null,lastSt=null,hostSeen=0,joinedAt=0;
let localEnd=0,lastRemSent=-1,lastTick=0;
let myP={},guesses=[],gseq=0,myAt=0;
let screen='home',joinMode='',tvOn=false,tvHere=ss.get('rb.here')==='1';
/* drawing */
const cv=$('cv'),cx=cv.getContext('2d');
let strokes=new Map(),inkT=-1,clrFrom=0,dead=new Set();  // receiver + drawer shared view
let myInk={n:0,a:0};
let cur=null,col=1,wid=1,eraser=false,sendTimer=0;
let missSince=0,resent=new Map();
let gallery=[],lastGallery=[];                           // [{w,name,c,dr,items:[{c,w,p}]}]

/* ---------- language ---------- */
function applyLang(){
 document.documentElement.lang=L==='pt'?'pt-BR':'en';
 document.querySelectorAll('[data-t]').forEach(e=>{const v=T[L][e.dataset.t];if(typeof v==='string')e.textContent=v});
 $('name').placeholder=tx('nameph');$('hlang').textContent=tx('other');$('hlang').lang=L==='pt'?'en':'pt-BR';
 $('code').setAttribute('aria-label',tx('entercode'));$('gm').setAttribute('aria-label',tx('menu'));$('cv').setAttribute('aria-label',L==='pt'?'Desenho':'Drawing');
 for(const id of ['acts','racts'])$(id).innerHTML=EMO.map((e,i)=>`<button type="button" data-e="${i}" aria-label="${esc(T[L].rx[i])}">${e}</button>`).join('');
 $('tools')._h=$('pal')._h=null;
 renderMute();renderHome();if(TV){$('tv')._k='';document.title='Rabisco TV'}render();if(screen==='join')renderJoin();
}
function setLang(l){L=l;ls.set('rb.lang',L);applyLang()}

/* ---------- toast ---------- */
let toastT=0;
function toast(m){const e=$('toast');e.textContent=m;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,2600)}

/* ---------- screens ---------- */
function show(s){
 if(screen!==s){screen=s;scrollTo(0,0)}
 for(const id of ['home','join','room','game','end','tv'])$(id).hidden=id!==s;
 document.body.dataset.s=s;
 if(s==='home'){wear(me.c);bar(pc(me.c).c);fit($('logo'),150,60)}
 if(s==='game')requestAnimationFrame(sizeCanvas);
 awake();
}
let lock=null;
async function awake(){                                  // a phone that falls asleep drops out of the room, so keep it on while playing
 const want=['room','game','tv'].includes(screen)&&document.visibilityState==='visible';
 try{if(want&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}else if(!want&&lock){lock.release();lock=null}}catch(e){lock=null}
}
document.addEventListener('visibilitychange',awake);

/* ---------- home ---------- */
const linkCode=()=>{const m=/^#r-([a-z]{4})$/i.exec(location.hash);return m?m[1].toUpperCase():''};
function renderHome(){
 put($('cols'),PC.map((c,i)=>`<button type="button" data-c="${i}" style="background:${c[0]}" aria-label="${esc(T[L].cn[i])}" aria-pressed="${i===me.c}"></button>`).join(''));
 const c=linkCode();$('hb2').hidden=!!c;$('joinlink').hidden=!c;if(c)$('joinlink').textContent=tx('joincode',c);
}
$('cols').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;me.c=+b.dataset.c;ls.set('rb.col2',me.c);renderHome();wear(me.c);bar(pc(me.c).c)};
$('hlang').onclick=()=>setLang(L==='pt'?'en':'pt');
$('name').value=me.n;
$('name').addEventListener('input',()=>{const l=[...$('name').value].length;$('name').style.fontSize=l>8?Math.max(44,Math.floor(76*8.4/l))+'px':''});
$('name').addEventListener('keydown',e=>{if(e.key==='Enter')$('name').blur()});
function nameOk(){const n=clean($('name').value,12);if(!n){toast(tx('needname'));$('name').focus();return false}me.n=n;ls.set('rb.name',n);return true}
function newCode(){let c='';const a='ABCDEFGHJKLMNPRSTUVWXYZ';for(let i=0;i<4;i++)c+=a[Math.random()*a.length|0];return c}
$('create').onclick=()=>{if(nameOk())enter(newCode(),'create')};
$('tojoin').onclick=()=>{if(!nameOk())return;joinMode='type';$('code').value='';show('join');renderJoin();$('code').focus()};
$('joinlink').onclick=()=>{if(nameOk())enter(linkCode(),'join')};

/* ---------- joining ---------- */
function renderJoin(){
 const s=joinMode;$('jtype').hidden=s!=='type';$('jretry').hidden=!['none','full'].includes(s);
 text($('jh'),s==='type'?tx('entercode'):s==='opening'?tx('opening'):s==='connecting'?tx('joining',code):s==='none'?tx('none',code):tx(s));
 text($('jp'),s==='type'?tx('codehelp'):s==='opening'||s==='connecting'?tx('joinwait'):tx(s+'p'));
 if(s==='type')renderCode();
 wear(me.c);bar(pc(me.c).c);
}
function renderCode(){const v=[...$('code').value.toUpperCase().replace(/[^A-Z]/g,'')];put($('cslots'),'<div class="sl" style="justify-content:flex-start">'+[0,1,2,3].map(i=>`<span class="s${v[i]?' on':i===v.length?' now':''}" style="max-width:84px">${esc(v[i]||'')}</span>`).join('')+'</div>')}
$('code').addEventListener('input',()=>{const v=$('code').value.toUpperCase().replace(/[^A-Z]/g,'');if($('code').value!==v)$('code').value=v;renderCode();if(v.length===4){$('code').blur();enter(v,'join')}});
$('jback').onclick=()=>{if(joinMode==='type')show('home');else leave()};
$('jretry').onclick=()=>{if(joinMode==='none'){const c=code;leave(true).then(()=>{joinMode='type';$('code').value='';show('join');renderJoin();$('code').focus();void c})}else enter(code,'join')};

async function enter(c,mode){
 if(!window.rabiscoNet){toast(tx('nonet'));return}
 if(R)await leave(true);
 code=c;R=window.rabiscoNet.join(c.toLowerCase(),mode);
 if(mode==='create')ss.set('rb.host',c);
 try{history.replaceState(null,'','#r-'+c.toLowerCase())}catch(e){try{location.hash='r-'+c.toLowerCase()}catch(_){}}
 st=null;lastSt=null;hostSeen=0;joinedAt=Date.now();isHost=false;hs=null;goneAt=new Map();guesses=[];gallery=[];lastGallery=[];seenFi=-1;
 try{const k=JSON.parse(ss.get('rb.gal')||'null');if(k&&k.code===c)gallery=k.g.map(d=>({...d,items:d.items.map(([c,w,p])=>({c,w,p:dec(p)||[]}))}))}catch(e){}
 joinMode=mode==='join'?'connecting':'opening';if(TV)renderTV();else{show('join');renderJoin()}
 myP={};resetInk(-1);myP=TV?{tv:1}:{pid:me.pid,n:me.n,c:me.c,g:[]};
 R.presence(myP).catch(()=>{});
 unsub=[R.onPeers(onPeers),R.on('ink',onInk),R.on('rx',onRx),R.onConnection(onConn),R.onStatus(onStatus),R.onMoved(()=>{isHost=false;hs=null;lastSt=null;setP({h:null})})];   // rejoining the bigger half of a split room: its game is the real one
 if(mode==='create'&&!TV)becomeHost(null,true);
}
function onStatus(s){
 if(TV){if(s==='taken')enter(newCode(),'create');else if(['none','full'].includes(s)){toast(tx(s==='none'?'none':'full',code));enter(newCode(),'create')}else renderTV();return}
 if(s==='taken'){enter(newCode(),'create');return}
 if(!st&&['none','blocked','offline','full'].includes(s)){joinMode=s;show('join');renderJoin()}
 else if(s==='in')render();
}
let connT=0;
function onConn(v){document.body.dataset.net=v?'on':'off';clearTimeout(connT);if(v){renderNet();return}connT=setTimeout(renderNet,1500)}
function renderNet(){
 const n=$('net');let m='';
 if(R&&st&&!R.connected())m=tx('reconn');
 else if(st?.hd){const p=st.pl.find(x=>x.id===st.hd);m=tx('waitfor',p?p.n:'…')}
 n.hidden=!m;if(m)text(n,m);
}
async function leave(quiet){
 clearTimeout(connT);unsub.forEach(u=>{try{u()}catch(e){}});unsub=[];
 const r=R;R=null;isHost=false;hs=null;st=null;$('net').hidden=true;
 for(const d of ['dset','dmenu'])if($(d).open)$(d).close();
 if(r){try{await r.leave()}catch(e){}}
 if(quiet)return;
 ss.set('rb.host','');try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 renderHome();show('home');
}
function shareBase(){return window.RB_BASE||location.origin+location.pathname}
function link(){return shareBase()+'#r-'+code.toLowerCase()}
$('inv').onclick=()=>{const url=link();
 if(navigator.share){navigator.share({title:'Rabisco',text:tx('invitemsg')+' '+code,url}).catch(()=>{});return}
 try{navigator.clipboard.writeText(url).then(()=>toast(tx('copied')),()=>toast(url))}catch(e){toast(url)}};
function setP(patch){for(const k in patch){if(patch[k]===null)delete myP[k];else myP[k]=patch[k]}if(R)R.presence(patch).catch(()=>{})}

/* ---------- host election & state sync ---------- */
function validSt(h){return h&&typeof h==='object'&&typeof h.ph==='string'&&Array.isArray(h.pl)&&Array.isArray(h.fd)&&typeof h.tn==='number'}
function onPeers(){
 if(!R)return;
 const ps=R.peers();let best=null;
 for(const p of ps){const h=p.presence?.h;if(!validSt(h))continue;
  if(!best||h.ep>best.h.ep||(h.ep===best.h.ep&&p.peer<best.peer))best={peer:p.peer,h,isMe:p.isMe}}
 if(isHost&&best&&!best.isMe){isHost=false;hs=null;setP({h:null})}
 if(best){hostSeen=Date.now();if(!isHost)setSt(best.h)}
 if(isHost)hostSync();
 if(st&&st.ph==='draw'&&st.dr===me.pid)serveMisses(ps);
 checkMissing();render();
}
function setSt(h){
 const prev=st;st=h;lastSt=h;
 if(prev&&['draw','reveal'].includes(prev.ph)&&(h.tn!==prev.tn||!['draw','reveal'].includes(h.ph)))keep(prev);
 if(h.ph==='pick'&&prev&&['lobby','end'].includes(prev.ph)){if(gallery.length)lastGallery=gallery;gallery=[];saveGal()}
 if(h.ph==='lobby'&&gallery.length){lastGallery=gallery;gallery=[];saveGal()}
 const a=prev?.pl.find(p=>p.id===me.pid),b=h.pl.find(p=>p.id===me.pid);
 if(b?.g&&!a?.g)myAt=Math.max(1,Math.round((h.tot-h.rem)/1000));
 events(prev,h);
 if(!prev||prev.rem!==h.rem||prev.ph!==h.ph||prev.tn!==h.tn)localEnd=Date.now()+(+h.rem||0);
 if(h.tn!==inkT)resetInk(h.tn);
 if(!prev||prev.ph!==h.ph||prev.tn!==h.tn){$('guess').value='';if(h.ph!=='draw')$('guess').blur();if(h.ph==='pick'&&h.dr===me.pid){col=1;wid=1;eraser=false;buzz([60,50,60])}}
}
setInterval(()=>{
 if(!R)return;
 if(isHost){hostTick();return}
 const now=Date.now();
 if(!R.connected()){hostSeen=now;joinedAt=now;return}
 if(R.peers().some(p=>validSt(p.presence?.h)))hostSeen=now;       // a quiet host is still a host
 if(TV)return;                                                     // the TV watches, it never runs the game
 if(now-Math.max(hostSeen,joinedAt)>(lastSt?2500:1200)){
  // no host: the lowest peer label among players takes over
  const ps=R.peers().filter(p=>p.presence&&typeof p.presence.pid==='string');
  ps.sort((a,b)=>a.peer<b.peer?-1:1);
  if(!ps.length||ps[0].isMe){const had=!!lastSt;becomeHost(lastSt);if(had)toast(tx('newhost'))}
 }
},500);
function freshState(){return {v:2,ep:0,ph:'lobby',set:{r:3,t:80,w:L,c:[0,1,2,3,4,5,6],d:1},pl:[],rd:0,tn:0,dr:'',q:[],ch:[],w:-1,hint:[],rem:0,tot:0,fd:[],fi:0,used:[]}}
function becomeHost(prev,create){
 const ok=prev&&validSt(prev);
 hs=ok?JSON.parse(JSON.stringify(prev)):freshState();
 hs.ep=ok?(hs.ep|0)+1:create?1:0;isHost=true;lastTick=Date.now();holdAt=0;
 hostSync();publish();
}
function freeCol(want,pid){const t=new Set(hs.pl.filter(p=>p.id!==pid).map(p=>p.c));if(!t.has(want))return want;for(let i=1;i<PC.length;i++){const k=(want+i)%PC.length;if(!t.has(k))return k}return want}
function hostSync(){
 if(!isHost||!R)return;
 const present=new Map(),now=Date.now();
 for(const p of R.peers()){const pr=p.presence;if(pr&&typeof pr.pid==='string'&&/^[a-z0-9]{4,16}$/.test(pr.pid))present.set(pr.pid,pr)}
 present.set(me.pid,myP);                                // count me even before my presence echoes back
 let changed=false;
 for(const [pid,pr] of present){
  let pl=hs.pl.find(x=>x.id===pid);
  const n=clean(pr.n,12)||'?',c=Math.abs(+pr.c|0)%PC.length;
  if(!pl){if(hs.pl.length>=12)continue;pl={id:pid,n,c:freeCol(c,pid),k:c,s:0,tp:0,g:0,a:1,q:0};
   if(Array.isArray(pr.g))for(const g of pr.g)if(Array.isArray(g)&&g[0]>pl.q)pl.q=g[0];
   hs.pl.push(pl);if(pid!==me.pid)feed('join',pid);changed=true}
  else{
   if(pl.k!==c){pl.k=c;const t=freeCol(c,pid);if(t===c||hs.ph==='lobby')pl.c=t;changed=true}
   if(pl.n!==n||!pl.a){pl.n=n;pl.a=1;changed=true}
  }
  goneAt.delete(pid);
 }
 for(const pl of hs.pl)if(!present.has(pl.id)){if(pl.a){pl.a=0;changed=true}if(!goneAt.has(pl.id))goneAt.set(pl.id,now)}
 if(hs.ph==='lobby'){const k=hs.pl.length;hs.pl=hs.pl.filter(p=>p.a||now-(goneAt.get(p.id)||0)<12000);if(k!==hs.pl.length)changed=true}
 for(const [pid,pr] of present){
  const pl=hs.pl.find(x=>x.id===pid);if(!pl||!Array.isArray(pr.g))continue;
  const gs=pr.g.filter(g=>Array.isArray(g)&&typeof g[0]==='number').sort((a,b)=>a[0]-b[0]);
  for(const [sq,txt] of gs)if(sq>pl.q){pl.q=sq;guess(pl,clean(txt,40));changed=true}
 }
 if(hs.ph==='pick'){const pr=present.get(hs.dr);const pk=pr?.pk;if(Array.isArray(pk)&&pk[0]===hs.tn&&pk[1]>=0&&pk[1]<hs.ch.length){startDraw(pk[1]);changed=true}}
 if(changed)publish();
}
function hostTick(){
 const now=Date.now(),dt=Math.min(2000,now-lastTick);lastTick=now;
 hostSync();if(!isHost)return;
 const live=['pick','draw','reveal'].includes(hs.ph);
 const active=hs.pl.filter(p=>p.a),drawer=hs.pl.find(p=>p.id===hs.dr);
 // someone the turn needs dropped out: stop the clock and give them a moment to come back
 const need=live?(hs.ph!=='reveal'&&drawer&&!drawer.a?drawer.id:active.length<2?(hs.pl.find(p=>!p.a)||{}).id||'?':''):'';
 if(need){
  if(!holdAt)holdAt=now;
  if(now-holdAt<15000){if(hs.hd!==need){hs.hd=need;publish()}return}
 }else holdAt=0;
 if(hs.hd){delete hs.hd;publish()}
 if(live)hs.rem=Math.max(0,hs.rem-dt);
 if(live&&active.length<2){endGame();return publish()}
 if(hs.ph==='pick'){
  if(!drawer||!drawer.a){holdAt=0;nextTurn();return publish()}
  if(hs.rem<=0){startDraw(0);return publish()}
 }else if(hs.ph==='draw'){
  if(!drawer||!drawer.a){holdAt=0;endTurn();return publish()}
  const others=active.filter(p=>p.id!==hs.dr);
  if(hs.rem<=0||(others.length&&others.every(p=>p.g))){endTurn();return publish()}
  const word=wordOf(hs,hs.w),slots=[...word].map((ch,i)=>/[\s-]/.test(ch)?-1:i).filter(i=>i>=0);
  const el=1-hs.rem/hs.tot,want=(el>=.5&&slots.length>=4?1:0)+(el>=.75&&slots.length>=6?1:0);
  if(hs.hint.length<want){const left=slots.filter(i=>!hs.hint.includes(i));if(left.length>1){hs.hint.push(left[Math.random()*left.length|0]);return publish()}}
 }else if(hs.ph==='reveal'&&hs.rem<=0){nextTurn();return publish()}
 if(live&&Math.ceil(hs.rem/1000)!==lastRemSent)publish();
}
function publish(){
 if(!isHost||!R)return;
 lastRemSent=Math.ceil(hs.rem/1000);
 while(bytes({...myP,h:hs})>3800&&hs.fd.length>2)hs.fd.shift();
 while(bytes({...myP,h:hs})>3800&&hs.used.length>10)hs.used.splice(0,10);
 const snap=JSON.parse(JSON.stringify(hs));
 setP({h:snap});setSt(snap);render();
}
function feed(k,pid,t){hs.fi++;const it=[k,pid||'',hs.fi];if(t!==undefined)it.push(t);hs.fd.push(it);if(hs.fd.length>16)hs.fd.shift()}
function wordOf(h,i){return WORDS[i]?.[h.set.w==='en'?1:0]||''}
function guess(pl,t){
 if(!t||hs.ph!=='draw'||pl.id===hs.dr||pl.g)return;
 const w=norm(wordOf(hs,hs.w)),g=norm(t);
 if(g&&g===w){
  const order=hs.pl.filter(p=>p.g).length;
  const pts=Math.max(10,Math.round(100*hs.rem/hs.tot))+(order===0?20:order===1?10:0);
  pl.g=1;pl.s+=pts;pl.tp=pts;
  const d=hs.pl.find(p=>p.id===hs.dr);if(d){d.s+=25;d.tp+=25}
  feed('ok',pl.id,hs.w);return
 }
 feed(g.length>=4&&lev(g,w)===1?'near':'msg',pl.id,t);
}
function pickWords(n){
 const d=hs.set.d??1,inCat=i=>hs.set.c.includes(WORDS[i][2]);
 const take=(hard,k,out)=>{
  let src=WORDS.map((w,i)=>i).filter(i=>inCat(i)&&WORDS[i][3]===hard&&!hs.used.includes(i)&&!out.includes(i));
  if(src.length<k)src=WORDS.map((w,i)=>i).filter(i=>inCat(i)&&WORDS[i][3]===hard&&!out.includes(i));
  while(k-->0&&src.length)out.push(src.splice(Math.random()*src.length|0,1)[0]);
 };
 const out=(window.RB_WORDS&&window.RB_WORDS(hs))||[];
 if(out.length)return out;
 if(d===0)take(0,n,out);else if(d===2)take(1,n,out);else{take(0,1,out);take(1,n-1,out)}
 if(out.length<n)take(d===0?1:0,n-out.length,out);
 return out.sort(()=>Math.random()-.5);
}
function startGame(){
 const act=hs.pl.filter(p=>p.a);if(act.length<2)return;
 hs.pl=act;hs.pl.forEach(p=>{p.s=0;p.tp=0;p.g=0});
 hs.rd=1;hs.q=act.map(p=>p.id);hs.used=[];hs.fd=[];nextTurn();publish();
}
function nextTurn(){
 const act=()=>hs.pl.filter(p=>p.a);
 if(act().length<2)return endGame();
 let next='';
 for(let guard=0;!next&&guard<40;guard++){
  if(!hs.q.length){hs.rd++;if(hs.rd>hs.set.r)return endGame();hs.q=act().map(p=>p.id)}
  const id=hs.q.shift();if(hs.pl.find(p=>p.id===id&&p.a))next=id;
 }
 if(!next)return endGame();
 hs.tn++;hs.dr=next;hs.ph='pick';hs.ch=pickWords(3);hs.w=-1;hs.hint=[];hs.rem=15000;hs.tot=15000;hs.pl.forEach(p=>{p.g=0;p.tp=0});
}
function startDraw(i){hs.w=hs.ch[i];hs.used.push(hs.w);if(hs.used.length>80)hs.used.shift();hs.ch=[];hs.ph='draw';hs.rem=hs.tot=hs.set.t*1000;hs.hint=[];feed('draws',hs.dr)}
function endTurn(){hs.ph='reveal';hs.rem=hs.tot=8000;feed('word','',hs.w)}
function endGame(){hs.ph='end';hs.rem=0;hs.dr='';hs.ch=[];hs.q=[];hs.rd=Math.min(hs.rd,hs.set.r)}
function toLobby(){hs.ph='lobby';hs.rd=0;hs.dr='';hs.ch=[];hs.w=-1;hs.q=[];hs.fd=[];hs.pl=hs.pl.filter(p=>p.a);hs.pl.forEach(p=>{p.s=0;p.tp=0;p.g=0})}
$('start').onclick=()=>{if(isHost)startGame()};
$('again').onclick=()=>{if(isHost){toLobby();publish()}};

/* ---------- guessing ---------- */
const canGuess=()=>st&&st.ph==='draw'&&st.dr!==me.pid&&!st.pl.find(p=>p.id===me.pid)?.g;
function sendGuess(){
 const t=clean($('guess').value,40);if(!t||!R||!canGuess())return;
 gseq=Math.max(Date.now(),gseq+1);
 guesses.push([gseq,t]);if(guesses.length>4)guesses.shift();
 setP({g:guesses.slice()});
 $('guess').value='';renderGuess();
}
$('say').addEventListener('submit',e=>{e.preventDefault();sendGuess()});
$('send').addEventListener('pointerdown',e=>e.preventDefault());   // keep the keyboard open
$('send').onclick=sendGuess;
$('guess').addEventListener('input',()=>renderGuess());
for(const id of ['guess','code'])for(const ev of ['focus','click'])$(id).addEventListener(ev,()=>{const i=$(id);setTimeout(()=>{const n=i.value.length;try{i.setSelectionRange(n,n)}catch(e){}},0);setTimeout(layout,60)});
$('guess').addEventListener('blur',()=>setTimeout(layout,60));
function shake(){const s=$('gslots');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake')}

/* the letters you type land in the blanks of the word */
function renderGuess(){
 if(!st||st.ph!=='draw'||st.dr===me.pid)return;
 const el=$('gslots'),w=wordOf(st,st.w),mine=st.pl.find(p=>p.id===me.pid),got=mine?.g,raw=$('guess').value;
 const chars=[...w],n=chars.filter(c=>!/[\s-]/.test(c)).length,typed=[...raw.replace(/[\s-]/g,'')];
 const kb=$('game').classList.contains('kb'),W=Math.min(innerWidth,620)-28;
 $('guess').disabled=!!got;$('guess').setAttribute('aria-label',L==='pt'?`Seu palpite, ${n} letras`:`Your guess, ${n} letters`);
 $('send').hidden=!!got||!raw.trim();$('acts').hidden=!$('send').hidden;
 if(typed.length>n){el.classList.add('free');el.style.setProperty('--sh',(kb?50:78)+'px');put(el,`<span>${esc(raw)}</span>`);el.style.fontSize=Math.min(kb?50:70,W/(raw.length*.5))+'px';return}
 el.classList.remove('free');el.style.fontSize='';
 const rows=[[]];
 if(chars.length>12){let len=0;const parts=w.split(/(?<=[\s-])/);const lim=Math.max(11,...parts.map(p=>p.length));let i=0;for(const p of parts){if(len&&len+p.length>lim+1){rows.push([]);len=0}for(const c of p)rows[rows.length-1].push([c,i++]);len+=p.length}}
 else chars.forEach((c,i)=>rows[0].push([c,i]));
 const most=Math.max(...rows.map(r=>r.length)),sw=Math.min(64,(W-7*(most-1))/most),base=kb?52:78,sh=rows.length>1?Math.max(34,base*(rows.length>2?.5:.68)):base;
 el.style.setProperty('--sh',sh+'px');el.style.setProperty('--sf',Math.min(sh*1.02,sw*1.42)+'px');
 let k=0;const focus=document.activeElement===$('guess');
 put(el,rows.map(r=>'<div class="sl">'+r.map(([c,i])=>{
  if(/\s/.test(c))return '<span class="s gap"></span>';if(c==='-')return '<span class="s dash">-</span>';
  const t=typed[k],now=k===typed.length;k++;
  if(got)return `<span class="s on">${esc(c)}</span>`;
  if(t)return `<span class="s on">${esc(t.toLowerCase())}</span>`;
  if(st.hint.includes(i))return `<span class="s h">${esc(c.toLowerCase())}</span>`;
  return `<span class="s${now?' now':''}"></span>`}).join('')+'</div>').join(''));
 void focus;
}

/* ---------- reactions ---------- */
let rxAt=0;
addEventListener('click',e=>{const b=e.target.closest?.('[data-e]');if(!b||!R)return;const now=Date.now();if(now-rxAt<220)return;rxAt=now;R.emit('rx',{e:+b.dataset.e}).catch(()=>{})});
for(const id of ['acts','racts'])$(id).addEventListener('pointerdown',e=>e.preventDefault());
function onRx(m){
 const i=m.data?.e;if(!Number.isInteger(i)||!EMO[i]||!st||!['game','tv'].includes(screen))return;
 const pr=R?.peers().find(p=>p.peer===m.peer)?.presence,p=m.isMe?st.pl.find(x=>x.id===me.pid):st.pl.find(x=>x.id===pr?.pid);if(!p)return;
 const fx=$('fx');while(fx.children.length>12)fx.firstChild.remove();
 const s=document.createElement('span'),t=document.createElement('small');s.textContent=EMO[i];t.textContent=p.n;t.style.cssText=paintIn(p.c);s.append(t);
 s.style.left=(m.isMe?10+i*18:TV?4+Math.random()*48:canDraw()?(Math.random()<.5?1:80)+Math.random()*4:12+Math.random()*68)+'%';fx.append(s);s.addEventListener('animationend',()=>s.remove());
 if(!m.isMe)sfx('pop');
}

/* ---------- drawing ---------- */
function drawStroke(g,s,lim){
 const p=s.p;if(!p||!p.length)return;const N=lim===undefined?p.length:Math.min(p.length,lim);if(N<1)return;
 g.strokeStyle=g.fillStyle=COLORS[s.c]||'#000';g.lineWidth=WID[s.w]||20;
 if(N===1){g.beginPath();g.arc(p[0][0],p[0][1],g.lineWidth/2,0,7);g.fill();return}
 g.beginPath();g.moveTo(p[0][0],p[0][1]);
 for(let i=1;i<N-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;g.quadraticCurveTo(p[i][0],p[i][1],mx,my)}
 const l=p[N-1];g.lineTo(l[0],l[1]);g.stroke();
}
function setup(g,px,x,y){g.setTransform(px/1000,0,0,px/1000,x||0,y||0);g.lineCap='round';g.lineJoin='round'}
const live=()=>[...strokes.keys()].sort((a,b)=>a-b).filter(i=>i>=clrFrom&&!dead.has(i)).map(i=>strokes.get(i));
function paintItems(c,items,px,upto){                    // whole drawing on its own canvas
 if(c.width!==px){c.width=c.height=px}const g=c.getContext('2d');
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillRect(0,0,px,px);setup(g,px);
 let left=upto===undefined?Infinity:upto;for(const s of items){if(left<=0)break;drawStroke(g,s,left);left-=s.p.length}
}
function sizeCanvas(){
 const r=$('sq').getBoundingClientRect();if(!r.width)return;
 const px=Math.round(r.width*Math.min(window.devicePixelRatio||1,2.5));
 if(cv.width!==px){cv.width=cv.height=px}redraw();
}
new ResizeObserver(sizeCanvas).observe($('sq'));
let rq=0;
function redraw(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;paint()})}
function paint(){
 if(TV){tvPaint();return}
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);setup(cx,cv.width);
 for(const s of live())drawStroke(cx,s);
 if(cur&&!strokes.has(cur.i))drawStroke(cx,cur);
 if(st?.ph==='reveal'&&!$('rev').hidden)paintReveal();
}
function paintReveal(){const w=$('rcv').parentNode.clientWidth;if(w)paintItems($('rcv'),live(),Math.round(w*Math.min(devicePixelRatio||1,2.5)))}
new ResizeObserver(()=>{if(st?.ph==='reveal')paintReveal()}).observe($('rpaper'));
const b36=n=>Math.max(0,Math.min(999,n|0)).toString(36).padStart(2,'0');
const enc=p=>p.map(([x,y])=>b36(x)+b36(y)).join('');
function dec(s){if(typeof s!=='string'||s.length%4||s.length>2000)return null;const o=[];for(let i=0;i<s.length;i+=4){const x=parseInt(s.slice(i,i+2),36),y=parseInt(s.slice(i+2,i+4),36);if(!(x>=0&&x<=999&&y>=0&&y<=999))return null;o.push([x,y])}return o}
function resetInk(t){inkT=t;strokes=new Map();clrFrom=0;dead=new Set();myInk={n:0,a:0};cur=null;missSince=0;resent=new Map();setP({miss:null,ink:null,pk:null});
 if(t>=0&&st?.dr===me.pid){try{const k=JSON.parse(ss.get('rb.ink')||'null');if(k&&k.code===code&&k.t===t){strokes=new Map(k.s.map(([i,c,w,p,j])=>[i,{i,c,w,p:dec(p)||[],f:1,j}]));dead=new Set(k.d);clrFrom=k.c;myInk.n=k.n;pushInkState()}}catch(e){}}
 redraw()}
function saveInk(){if(canDraw())ss.set('rb.ink',JSON.stringify({code,t:st.tn,n:myInk.n,c:clrFrom,d:[...dead],s:[...strokes.values()].filter(s=>s.i>=clrFrom&&!dead.has(s.i)).map(s=>[s.i,s.c,s.w,enc(s.p),s.j])}))}
function canDraw(){return st&&st.ph==='draw'&&st.dr===me.pid}
function pt(e){const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(999,Math.round((e.clientX-r.left)/r.width*999))),Math.max(0,Math.min(999,Math.round((e.clientY-r.top)/r.height*999)))]}
cv.addEventListener('pointerdown',e=>{
 if(!canDraw()||cur)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
 cur={i:myInk.n++,id:e.pointerId,c:eraser?0:col,w:eraser?ERASE:wid,p:[pt(e)],f:0};myInk.a=1;pushInkState();queueSend();redraw();
});
cv.addEventListener('pointermove',e=>{
 if(!cur||e.pointerId!==cur.id)return;e.preventDefault();
 let list=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!list.length)list=[e];
 for(const ev of list){const q=pt(ev),l=cur.p[cur.p.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])<4)continue;cur.p.push(q);
  if(cur.p.length>=220){const last=cur.p[cur.p.length-1],o=cur;finishStroke();cur={i:myInk.n++,id:o.id,c:o.c,w:o.w,p:[last],f:0,j:1};pushInkState()}}
 queueSend();redraw();
});
function endPtr(e){if(!cur||(e&&e.pointerId!==cur.id))return;finishStroke();myInk.a=0;pushInkState();redraw()}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(ev,endPtr);
cv.addEventListener('touchstart',e=>{if(canDraw())e.preventDefault()},{passive:false});
function finishStroke(){cur.f=1;strokes.set(cur.i,{i:cur.i,c:cur.c,w:cur.w,p:cur.p.slice(),f:1,j:cur.j});sendStroke(cur.i);cur=null}
function queueSend(){if(sendTimer)return;sendTimer=setTimeout(()=>{sendTimer=0;if(cur)sendStroke(cur.i,cur)},60)}
function sendStroke(i,now){
 if(!R||!st)return;const s=now||strokes.get(i);if(!s)return;
 R.emit('ink',dead.has(i)?{t:st.tn,i,x:1}:{t:st.tn,i,c:s.c,w:s.w,p:enc(s.p),f:s.f?1:0}).catch(()=>{});
}
function pushInkState(){if(!st)return;if(!myInk.a)saveInk();setP({ink:{t:st.tn,n:myInk.n,c:clrFrom,a:myInk.a,d:[...dead].filter(i=>i>=clrFrom).slice(-40)}})}
function undo(){
 if(!canDraw())return;let ids=[...strokes.keys()].filter(i=>i>=clrFrom&&!dead.has(i)).sort((a,b)=>b-a);if(!ids.length)return;
 for(const i of ids){dead.add(i);sendStroke(i);if(!strokes.get(i).j)break}      // a very long line is stored in pieces: take back all of them
 pushInkState();redraw();
}
let clearArm=0;
function clearAll(){if(!canDraw())return;if(Date.now()-clearArm>2200){clearArm=Date.now();renderTools();setTimeout(renderTools,2300);return}clearArm=0;clrFrom=myInk.n;pushInkState();redraw();renderTools()}
/* receivers */
function onInk(m){
 if(m.sameTab||!st)return;
 const d=m.data;if(!d||typeof d!=='object'||d.t!==st.tn||!Number.isInteger(d.i)||d.i<0||d.i>5000)return;
 const drawer=R?.peers().find(p=>p.peer===m.peer);
 if(!drawer||drawer.presence?.pid!==st.dr)return;         // only the current artist draws
 if(d.x){dead.add(d.i);redraw();return}
 const p=dec(d.p);if(!p)return;
 const old=strokes.get(d.i);if(old&&old.f&&!d.f)return;
 strokes.set(d.i,{i:d.i,c:(d.c|0)%COLORS.length,w:(d.w|0)%WID.length,p,f:d.f?1:0});redraw();
}
function drawerInk(){if(!st||!R)return null;const d=R.peers().find(p=>p.presence?.pid===st.dr);const k=d?.presence?.ink;return k&&k.t===st.tn?k:null}
function checkMissing(){
 if(!st||!R||st.dr===me.pid||!['draw','reveal'].includes(st.ph))return;
 const k=drawerInk();if(!k)return;
 const c=+k.c|0;if(c!==clrFrom){clrFrom=c;redraw()}
 if(Array.isArray(k.d))for(const i of k.d)if(Number.isInteger(i)&&!dead.has(i)){dead.add(i);redraw()}
 const n=Math.min(+k.n|0,5000),miss=[];
 for(let i=clrFrom;i<n&&miss.length<12;i++){if(dead.has(i))continue;const s=strokes.get(i);if(s&&s.f)continue;if(i===n-1&&k.a)continue;miss.push(i)}
 if(miss.length){if(!missSince)missSince=Date.now();if(Date.now()-missSince>700){const q=myP.miss;if(!q||q[0]!==st.tn||q[1].join()!==miss.join())setP({miss:[st.tn,miss]})}}
 else{missSince=0;if(myP.miss)setP({miss:null})}
}
setInterval(()=>{checkMissing();if(st&&['draw','reveal'].includes(st.ph)&&st.dr===me.pid&&R)serveMisses(R.peers())},400);
function serveMisses(ps){
 const want=new Set();
 for(const p of ps){const m=p.presence?.miss;if(Array.isArray(m)&&m[0]===st.tn&&Array.isArray(m[1]))for(const i of m[1].slice(0,12))if(Number.isInteger(i))want.add(i)}
 let sent=0;const now=Date.now();
 for(const i of [...want].sort((a,b)=>a-b)){if(sent>=6)break;if(now-(resent.get(i)||0)<1200)continue;if(!strokes.has(i)&&!dead.has(i))continue;resent.set(i,now);sendStroke(i);sent++}
}
/* tools */
function renderTools(){
 const arm=Date.now()-clearArm<2200;
 put($('tools'),[0,1,2].map(i=>`<button type="button" class="z" data-w="${i}" aria-label="${esc(T[L].sizes[i])}" aria-pressed="${!eraser&&wid===i}"><i style="width:${[8,17,31][i]}px;height:${[8,17,31][i]}px"></i></button>`).join('')+
  `<button type="button" class="t" data-a="e" aria-pressed="${eraser}">${esc(tx('eraser'))}</button><button type="button" data-a="u">${esc(tx('undo'))}</button><button type="button" data-a="c" class="${arm?'arm':''}">${esc(tx(arm?'sure':'clear'))}</button>`);
 put($('pal'),PAL.map(i=>`<button type="button" data-k="${i}" style="background:${COLORS[i]}" aria-label="${esc(T[L].pc[i])}" aria-pressed="${!eraser&&col===i}"></button>`).join(''));
}
$('tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(b.dataset.w){wid=+b.dataset.w;eraser=false}else if(a==='e')eraser=!eraser;else if(a==='u')undo();else if(a==='c'){clearAll();return}renderTools()};
$('pal').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(b){col=+b.dataset.k;eraser=false;renderTools()}});
$('pal').onclick=e=>{const b=e.target.closest('[data-k]');if(b){col=+b.dataset.k;eraser=false;renderTools()}};

/* ---------- render ---------- */
const player=id=>st?.pl.find(x=>x.id===id);
const pname=id=>player(id)?.n||'?';
function hostPid(){if(isHost)return me.pid;if(!R)return'';let best=null;for(const p of R.peers()){const h=p.presence?.h;if(validSt(h)&&(!best||h.ep>best.ep||(h.ep===best.ep&&p.peer<best.peer)))best={ep:h.ep,peer:p.peer,pid:p.presence.pid}}return best?.pid||''}
function render(){
 if(TV){renderTV();return}
 if(!R||!st||(!R.connected()&&screen==='join'))return;
 renderNet();tvOn=R.peers().some(p=>p.presence?.tv);
 const ph=st.ph,target=ph==='lobby'?'room':ph==='end'?'end':'game';
 if(screen!==target){if(!$('view').hidden)closeView();show(target)}
 if(target==='room')renderRoom();else if(target==='end')renderEnd();else renderGame();
 if(ph!=='lobby'&&$('dset').open)$('dset').close();
}
function renderRoom(){
 bar('#ffffff');
 if(text($('bigcode'),code))$('qr').innerHTML=qrSvg(link());
 const ul=$('plist'),hp=hostPid(),seen=new Set();
 ul.style.setProperty('--ps',st.pl.length>5?'44px':'62px');
 for(const p of st.pl){
  seen.add(p.id);let li=ul.querySelector(`[data-id="${CSS.escape(p.id)}"]`);if(!li){li=document.createElement('li');li.dataset.id=p.id;ul.append(li)}
  li.style.cssText=paintIn(p.c);li.className=p.a?'':'off';
  put(li,`<span class="n">${esc(p.n)}</span>`+(!p.a?`<span>${esc(tx('gone'))}</span>`:p.id===me.pid?`<button type="button" id="mycol">${esc(tx('yourband'))}</button>`:p.id===hp?`<span>${esc(tx('host'))}</span>`:'<span></span>'));
 }
 for(const li of [...ul.children])if(!seen.has(li.dataset.id))li.remove();
 text($('settxt'),tx('setline',{...st.set,d:st.set.d??1}));$('setch').hidden=!isHost;$('setline').disabled=!isHost;
 $('last').hidden=!lastGallery.length;text($('tvtxt'),tx(tvOn?'tvon':'tvline'));$('tvhow').hidden=tvOn;$('tvline').classList.toggle('on',tvOn);
 const n=st.pl.filter(p=>p.a).length,b=$('start');b.disabled=!isHost||n<2;text(b,!isHost?tx('hoststarts',pname(hp)):n<2?tx('need2'):tx('start',n));
 if($('dset').open)renderSet();
}
$('plist').onclick=e=>{
 if(!e.target.closest('#mycol')||!st)return;const mine=player(me.pid);let k=mine?mine.c:me.c;const taken=new Set(st.pl.filter(p=>p.id!==me.pid).map(p=>p.c));
 for(let i=1;i<=PC.length;i++){const t=(k+i)%PC.length;if(!taken.has(t)){k=t;break}}me.c=k;ls.set('rb.col2',k);renderHome();setP({c:k});if(isHost)hostSync();
};

/* settings and menu sheets */
function renderSet(){
 const s=st.set,g=(k,vals,cur,lab)=>`<div><p class="lab w9">${esc(lab)}</p><div class="seg">${vals.map(([v,t])=>`<button type="button" data-s="${k}" data-v="${v}" aria-pressed="${Array.isArray(cur)?cur.includes(v):cur===v}">${esc(t)}</button>`).join('')}</div></div>`;
 put($('dset'),`<div class="sh"><h2>${esc(tx('settings'))}</h2>`+g('r',[1,2,3,4,5].map(v=>[v,v]),s.r,tx('rounds'))+g('t',[45,60,80,100,120].map(v=>[v,v]),s.t,tx('time'))+g('w',[['pt','Português'],['en','English']],s.w,tx('words'))+g('d',T[L].d.map((t,i)=>[i,t]),s.d??1,tx('diff'))+g('c',CATS.map((c,i)=>[i,L==='pt'?c[0]:c[1]]),s.c,tx('cats'))+`</div><button type="button" class="cta blk" data-x style="width:100%">${esc(tx('done'))}</button>`);
}
$('setline').onclick=()=>{if(!isHost)return;renderSet();$('dset').showModal()};
$('dset').onclick=e=>{
 if(e.target===$('dset')||e.target.closest('[data-x]')){$('dset').close();return}
 const b=e.target.closest('[data-s]');if(!b||!isHost)return;const k=b.dataset.s,v=k==='w'?b.dataset.v:+b.dataset.v;
 if(k==='c'){const c=new Set(hs.set.c);if(c.has(v)){if(c.size>1)c.delete(v)}else c.add(v);hs.set.c=[...c].sort((a,b)=>a-b)}else hs.set[k]=v;
 publish();$('dset').querySelector(`[data-s="${k}"][data-v="${b.dataset.v}"]`)?.focus({preventScroll:true});
};
function renderMenu(){put($('dmenu'),`<div class="sh"><h2>${esc(tx('how'))}</h2><ol>${T[L].rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ol><div class="menu"><button type="button" data-m="s"><span>${esc(tx(muted?'sndoff':'sndon'))}</span><u>${esc(tx('change'))}</u></button><button type="button" data-m="l"><span>${L==='pt'?'Português':'English'}</span><u>${esc(tx('change'))}</u></button><button type="button" data-m="q">${esc(tx('leave'))}</button></div></div><button type="button" class="cta blk" data-m="x" style="width:100%">${esc(tx('close'))}</button>`)}
$('gm').onclick=()=>{renderMenu();$('dmenu').showModal()};
$('dmenu').onclick=e=>{const m=e.target===$('dmenu')?'x':e.target.closest('[data-m]')?.dataset.m;if(m==='s'){setMute(!muted);renderMenu()}else if(m==='l'){setLang(L==='pt'?'en':'pt');renderMenu()}else if(m==='q'){$('dmenu').close();leave()}else if(m==='x')$('dmenu').close()};

$('tvline').onclick=()=>{if(tvOn)return;$('dmenu')._h=null;put($('dmenu'),`<div class="sh"><h2>${esc(tx('tvh'))}</h2><p class="tvs">${esc(tx('tv1'))} <b>${esc(shareBase().replace(/^https?:\/\/(www\.)?/,'').replace(/(index\.html)?$/,''))}tv</b> ${esc(tx('tv2'))} <b>${esc(code)}</b></p><p>${esc(tx('tv3'))}</p></div><button type="button" class="cta blk" data-m="x" style="width:100%">${esc(tx('done'))}</button>`);$('dmenu').showModal()};
$('tvhere').onclick=()=>{tvHere=true;ss.set('rb.here','1');render();sizeCanvas()};
$('tvback').onclick=()=>{tvHere=false;ss.set('rb.here','0');render()};

/* the game itself */
let shownWord='';
function renderGame(){
 const ph=st.ph,mine=st.dr===me.pid,a=player(st.dr),mePl=player(me.pid),w=wordOf(st,st.w),col0=a?a.c:0;
 wear(col0);const k=pc(col0);bar(ph==='reveal'||ph==='pick'?k.c:k.c);
 const draw=ph==='draw',my=draw&&mine,g=$('game');
 if(g.classList.contains('drawing')!==my){g.classList.toggle('drawing',my);requestAnimationFrame(sizeCanvas)}
 tickTimer();const key=top=>top+my+innerWidth+$('secs').textContent.length;
 // top line
 const top=my?w:draw?tx('isdraw',pname(st.dr)):tx('round',Math.min(st.rd,st.set.r),st.set.r);
 $('gw').className=my?'big':'';if(text($('gw'),top)||shownWord!==key(top)){shownWord=key(top);if(my)fit($('gw'),66,24);else{$('gw').style.fontSize='';const r=$('gw');if(r.scrollWidth>r.clientWidth)fit(r,30,18)}}
 // artist: what the others are saying
 $('strip').hidden=!my;$('tools').hidden=$('pal').hidden=!my;
 let since=st.fd.map(i=>i[0]).lastIndexOf('draws');const talk=st.fd.slice(since+1).filter(i=>i[0]==='msg'||i[0]==='near');
 if(my){renderTools();const got=st.pl.filter(p=>p.g);
  put($('strip'),got.map(p=>`<mark style="${paintIn(p.c)}">${esc(p.n)}</mark>`).join('')+(talk.length?talk.slice(-5).reverse().map(i=>`<span><b>${esc(pname(i[1]))}</b> ${esc(i[3])}</span>`).join(''):got.length?'':`<span>${esc(tx('noguess'))}</span>`))}
 // everyone else: the drawing (unless it's on the TV), the last guesses, the blanks
 const gs=draw&&!mine,away=tvOn&&!tvHere;
 if(g.classList.contains('ontv')!==(gs&&away)){g.classList.toggle('ontv',gs&&away);requestAnimationFrame(sizeCanvas)}
 $('tvp').hidden=!(gs&&away);$('tvback').hidden=!(gs&&tvOn&&tvHere);rvTV(away);
 if(gs&&away){const l=$('tvl');if(text(l,tx('look')))fit(l,96,40);put($('tvf'),talk.filter(i=>i[0]==='msg'||i[1]===me.pid).slice(g.classList.contains('kb')?-2:-4).map(i=>`<div><b>${esc(pname(i[1]))}</b> ${esc(i[3])}</div>`).join(''))}
$('say').hidden=!gs;if(!gs){$('send').hidden=true;$('acts').hidden=true}else renderGuess();
 put($('feed'),gs?talk.filter(i=>i[0]==='msg'||i[1]===me.pid).slice(g.classList.contains('kb')?-2:-4).map(i=>`<div><b>${esc(pname(i[1]))}</b> ${esc(i[3])}</div>`).join(''):'');
 if(gs){const box=$('got'),ids=new Set();for(const p of st.pl)if(p.g){ids.add(p.id);if(![...box.children].some(c=>c.dataset.id===p.id)){const s=document.createElement('span');s.dataset.id=p.id;s.style.cssText=paintIn(p.c);s.textContent=p.id===me.pid?tx('yours'):tx('gotit',p.n);box.append(s)}}for(const c of [...box.children])if(!ids.has(c.dataset.id))c.remove()}else if($('got').children.length)$('got').innerHTML='';
 // choosing a word
 const pk=$('pick'),wt=$('wait');pk.hidden=!(ph==='pick'&&mine);wt.hidden=!(ph==='pick'&&!mine);
 if(!pk.hidden){if(put(pk,`<p class="ask">${esc(tx('pick'))}</p>`+st.ch.map((i,n)=>`<button type="button" class="opt" data-pk="${n}"><span class="big">${esc(wordOf(st,i))}</span></button>`).join('')))pk.querySelectorAll('.opt span').forEach(s=>fit(s,96,30))}else pk._h=null;
 if(!wt.hidden){if(put(wt,`<div class="who big">${esc(pname(st.dr))}</div><p>${esc(tx('picking'))}</p>`))fit(wt.firstChild,170,50)}else wt._h=null;
 // the answer
 const rv=$('rev');const was=rv.hidden;rv.hidden=ph!=='reveal';
 if(ph==='reveal'){
  if(text($('rword'),w)||was)fit($('rword'),150,34);
  const others=st.pl.filter(p=>p.a&&p.id!==st.dr),got=others.filter(p=>p.g).length;
  text($('rmsg'),mine?tx('drewfor',mePl?.tp|0):mePl?.g?tx('mysec',myAt,mePl.tp|0):got?tx('missed'):tx('nobody'));
  rows($('rrows'),st.pl,true);
  const nx=nextUp();text($('rnext'),!nx?tx('nextend'):nx===me.pid?tx('nextme'):tx('nextup',pname(nx)));
  if(was)requestAnimationFrame(paintReveal);
 }else $('rword')._h=null;
 tickTimer();
}
function rvTV(a){$('rev').classList.toggle('ontv',a)}
function nextUp(){const on=id=>player(id)?.a;const q=(st.q||[]).find(on);if(q)return q;return st.rd<st.set.r?st.pl.find(p=>p.a)?.id:''}
function rows(el,pl,plus){
 const n=pl.length;el.style.setProperty('--rh',(n<=5?44:n<=8?36:27)-(innerHeight<620&&n>4?8:0)+'px');
 put(el,[...pl].sort((a,b)=>b.s-a.s).map(p=>`<li style="${paintIn(p.c)}"><span class="n">${esc(p.n)}</span>${plus&&p.tp?`<span class="p">+${p.tp|0}</span>`:''}<span class="t">${p.s|0}</span></li>`).join(''));
}
$('pick').onclick=e=>{const b=e.target.closest('[data-pk]');if(!b||!st)return;setP({pk:[st.tn,+b.dataset.pk]});if(isHost)hostSync()};
let lastSec=-1;
function tickTimer(){
 if(!st||!['game','tv'].includes(screen))return;
 const left=st.hd?+st.rem||0:Math.max(0,localEnd-Date.now()),tot=st.tot||1,sec=Math.ceil(left/1000);
 if(st.ph==='draw'&&sec<=5&&sec>0&&sec!==lastSec)sfx('tick');lastSec=sec;
 if(TV){tvTime(left,tot,sec);return}
 text($('secs'),String(sec));$('drain').style.transform=`scaleX(${Math.max(0,Math.min(1,left/tot)).toFixed(4)})`;
 $('gh').classList.toggle('low',st.ph==='draw'&&left<10000);
}
setInterval(tickTimer,250);

/* keep the drawing above the keyboard: follow the part of the page you can really see */
const vv=window.visualViewport;
function layout(){
 const typing=['guess','code'].includes(document.activeElement?.id),h=window.RB_VH?window.RB_VH(typing):vv?vv.height:innerHeight,t=vv&&!window.RB_VH?vv.offsetTop:0,s=document.documentElement.style;
 const kb=typing&&h<Math.max(560,screenH()*.7);
 s.setProperty('--vh',h+'px');s.setProperty('--vt',(screen==='game'?t:0)+'px');
 const g=$('game');if(g.classList.contains('kb')!==(kb&&screen==='game')){g.classList.toggle('kb',kb&&screen==='game');if(st)render()}
 g.classList.toggle('tiny',kb&&h<430);
}
const screenH=()=>Math.max(window.screen?.height||0,innerHeight);
if(vv){vv.addEventListener('resize',layout);vv.addEventListener('scroll',layout)}
addEventListener('resize',()=>{if(TV){$('tv').querySelectorAll('[data-fit]').forEach(e=>e._h=null);$('tv')._k='';renderTV();redraw();return}layout();shownWord='';$('pick')._h=$('wait')._h=$('rword')._h=$('ewho')._h=null;if(screen==='home')fit($('logo'),150,60);render()});

/* ---------- drawings to keep ---------- */
function saveGal(){ss.set('rb.gal',JSON.stringify({code,g:gallery.map(d=>({...d,items:d.items.map(s=>[s.c,s.w,enc(s.p)])}))}))}
function keep(h){
 const items=live().map(s=>({c:s.c,w:s.w,p:s.p}));if(!items.length||h.w<0)return;
 const p=h.pl.find(x=>x.id===h.dr);if(gallery.some(d=>d.tn===h.tn))return;
 gallery.push({tn:h.tn,w:wordOf(h,h.w),n:p?p.n:'?',c:p?p.c:0,items});saveGal();
}
function renderEnd(){
 const r=[...st.pl].sort((a,b)=>b.s-a.s),win=r[0];if(!win)return;
 wear(win.c);bar(pc(win.c).c);
 const tie=r.filter(p=>p.s===win.s),nm=tie.length>1&&tie.length<4?tie.map(p=>p.n).join(' + '):win.n;
 if(text($('ewho'),`${nm} ${win.s|0}`))fit($('ewho'),140,40);
 const n=gallery.length;text($('esub'),n?tx('won',n):tx('wonone'));
 rows($('erows'),r.slice(1));
 const key=gallery.map(d=>d.tn).join();const G=$('gal');
 if(G._k!==key+L){G._k=key+L;G.innerHTML=gallery.map((d,i)=>`<button type="button" data-i="${i}"><canvas aria-hidden="true"></canvas><span class="cap" style="${paintIn(d.c)}"><b>${esc(d.w)}</b><span>${esc(d.n)}</span></span></button>`).join('');G.querySelectorAll('canvas').forEach((c,i)=>paintItems(c,gallery[i].items,420))}
 $('again').hidden=!isHost;$('endnote').hidden=isHost;text($('endnote'),tx('againby',pname(hostPid())));$('saveall').hidden=!n;
}
$('gal').onclick=e=>{const b=e.target.closest('[data-i]');if(b)openView(gallery,+b.dataset.i)};
$('last').onclick=()=>openView(lastGallery,0);
let vList=[],vi=0,vraf=0,back=null;
function openView(list,i){if(!list.length)return;vList=list;back=document.activeElement;$('view').hidden=false;document.body.style.overflow='hidden';showDrawing(i);$('vback').focus({preventScroll:true})}
function closeView(){cancelAnimationFrame(vraf);$('view').hidden=true;document.body.style.overflow='';back?.focus?.({preventScroll:true})}
function dress(c){const k=pc(c);$('view').style.setProperty('--vc',k.c);$('view').style.setProperty('--vf',k.f)}
function showDrawing(i){                                   // plays the drawing back, stroke by stroke
 cancelAnimationFrame(vraf);vi=(i+vList.length)%vList.length;const d=vList[vi];dress(d.c);
 text($('vword'),d.w);fit($('vword'),130,34);$('vby').className='';text($('vby'),tx('by',d.n));$('vsave').hidden=false;$('vnext').hidden=vList.length<2;
 const c=document.createElement('canvas');$('vp').replaceChildren(c);
 const px=Math.round(Math.min($('vp').clientWidth,$('vp').clientHeight)*Math.min(devicePixelRatio||1,2.5))||800,total=d.items.reduce((a,s)=>a+s.p.length,0),dur=Math.min(3200,700+total*7),t0=performance.now();
 if(calm()){paintItems(c,d.items,px);return}
 const step=t=>{const q=Math.min(1,(t-t0)/dur);paintItems(c,d.items,px,Math.ceil(total*q));if(q<1)vraf=requestAnimationFrame(step)};step(t0);
}
$('vback').onclick=closeView;$('vnext').onclick=()=>showDrawing(vi+1);
$('view').addEventListener('keydown',e=>{if(e.key==='Escape')closeView();else if(e.key==='ArrowRight')showDrawing(vi+1);else if(e.key==='ArrowLeft')showDrawing(vi-1)});
const FONT='"Darker Grotesque","Arial Narrow",sans-serif';
function label(g,s,x,y,max,size,w){g.font=`${w||900} ${size}px ${FONT}`;const m=g.measureText(s).width;if(m>max)g.font=`${w||900} ${Math.floor(size*max/m)}px ${FONT}`;g.fillText(s,x,y)}
function poster(d){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),k=pc(d.c);
 g.fillStyle=k.c;g.fillRect(0,0,1080,1350);const p=document.createElement('canvas');paintItems(p,d.items,1080);g.drawImage(p,0,0);
 g.fillStyle=k.f;g.textBaseline='alphabetic';g.letterSpacing='-7px';label(g,d.w,44,1224,992,170);g.letterSpacing='0px';label(g,d.n,48,1304,600,56,700);g.textAlign='right';label(g,'rabisco',1036,1304,380,56);return c;
}
function wall(){
 const n=gallery.length,cols=n<=4?2:3,cell=Math.floor(1260/cols),cap=66,rowsN=Math.ceil(n/cols),head=250,W=cell*cols,c=document.createElement('canvas');c.width=W;c.height=head+rowsN*(cell+cap);
 const g=c.getContext('2d'),win=[...st.pl].sort((a,b)=>b.s-a.s)[0],k=pc(win.c);g.fillStyle=k.c;g.fillRect(0,0,W,c.height);g.fillStyle=k.f;g.letterSpacing='-9px';label(g,`${win.n} ${win.s}`,36,184,W-72,220);g.letterSpacing='0px';
 gallery.forEach((d,i)=>{const x=i%cols*cell,y=head+(i/cols|0)*(cell+cap),q=pc(d.c),p=document.createElement('canvas');paintItems(p,d.items,cell);g.drawImage(p,x,y);g.fillStyle=q.c;g.fillRect(x,y+cell,cell,cap);g.fillStyle=q.f;g.textAlign='left';label(g,d.w,x+18,y+cell+46,cell*.6,42);g.textAlign='right';label(g,d.n,x+cell-18,y+cell+46,cell*.32,38,700)});
 return c;
}
async function savePic(c,name){
 const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return;
 const f=new File([blob],name+'.png',{type:'image/png'});
 try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e?.name==='AbortError')return}
 let framed=true;try{framed=window.self!==window.top}catch(e){}
 const url=URL.createObjectURL(blob);
 if(!framed){const a=document.createElement('a');a.href=url;a.download=f.name;document.body.append(a);a.click();a.remove();toast(tx('saved'));setTimeout(()=>URL.revokeObjectURL(url),20000);return}
 const i=new Image();i.src=url;i.alt=name;i.style.objectFit='contain';cancelAnimationFrame(vraf);$('vp').replaceChildren(i);$('vby').className='hold';text($('vby'),tx('hold'));$('vsave').hidden=true;
}
$('vsave').onclick=()=>{const d=vList[vi];savePic(poster(d),'rabisco-'+norm(d.w))};
$('saveall').onclick=()=>{const c=wall();let framed=true;try{framed=window.self!==window.top}catch(e){}if(framed){openView(gallery,0);text($('vword'),'rabisco')}savePic(c,'rabisco')};

/* ---------- sounds (made in the browser, no files) ---------- */
let actx=null,muted=ls.get('rb.mute')==='1',seenFi=-1;
const SPK='<path d="M3 9h5l6-5v16l-6-5H3z" fill="currentColor"/>';
function unlockAudio(){
 try{if(!actx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=new AC()}
  if(actx.state!=='running')actx.resume().catch(()=>{});
  const b=actx.createBuffer(1,1,22050),s=actx.createBufferSource();s.buffer=b;s.connect(actx.destination);s.start(0)}catch(e){}   // a silent blip lets iPhone Safari start audio from this tap
}
for(const ev of ['pointerdown','keydown','touchend'])addEventListener(ev,()=>{if(actx?.state!=='running')unlockAudio()},true);
function tone(f,at,dur,type,vol,to){
 const t=actx.currentTime+at,o=actx.createOscillator(),g=actx.createGain();
 o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.15,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur+.03);
}
const SFX={
 mine:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.08,i===3?.45:.2,'triangle',.22)),
 ok:()=>{tone(880,0,.14,'sine',.16);tone(1320,.09,.25,'sine',.13)},
 turn:()=>{tone(392,0,.12,'square',.07);tone(523,.12,.12,'square',.07);tone(784,.24,.35,'square',.08)},
 go:()=>tone(520,0,.18,'triangle',.12,780),
 near:()=>{tone(700,0,.09,'sine',.12);tone(700,.12,.09,'sine',.12)},
 tick:()=>tone(1250,0,.05,'square',.04),
 up:()=>tone(520,0,.55,'triangle',.15,210),
 end:()=>[523,523,659,784,659,784].forEach((f,i)=>tone(f,i*.13,i===5?.7:.15,'triangle',.18)),
 join:()=>tone(600,0,.12,'sine',.1,950),
 msg:()=>tone(1500,0,.04,'sine',.035),
 pop:()=>tone(420,0,.09,'sine',.09,760)
};
function sfx(k){if(tvOn&&!TV&&!['mine','turn','near'].includes(k))return;if(muted||!actx||actx.state!=='running')return;try{SFX[k]()}catch(e){}}
let yayT=0;
function yay(w,p){const y=$('yay'),mine=player(me.pid);clearTimeout(yayT);y.style.cssText=paintIn(mine?mine.c:0);y.innerHTML=`<b class="big">${esc(w)}</b><p>+${p|0}</p>`;y.hidden=true;void y.offsetWidth;y.hidden=false;fit(y.firstChild,170,40);yayT=setTimeout(()=>y.hidden=true,1450)}
function events(prev,h){
 if(seenFi<0||!prev||h.fi<seenFi){seenFi=h.fi|0;return}
 let fx='';const rank={msg:1,join:2,near:3,ok:4,mine:5};
 for(const it of h.fd){if(!Array.isArray(it)||it[2]<=seenFi)continue;const [k,pid,,t]=it,mine=pid===me.pid;
  if(k==='ok'&&mine){$('guess').blur();buzz(120);const p=h.pl.find(x=>x.id===me.pid);yay(wordOf(h,t),p?.tp)}
  if(k==='near'&&mine){toast(tx('near'));shake();buzz(40)}else if(k==='msg'&&mine)shake();
  const e=k==='ok'?(mine?'mine':'ok'):k==='near'&&mine?'near':k==='join'?'join':k==='msg'&&!mine?'msg':'';
  if(e&&(!fx||rank[e]>rank[fx]))fx=e}
 seenFi=Math.max(seenFi,h.fi|0);
 if(prev.tn!==h.tn||prev.ph!==h.ph){
  if(h.ph==='pick'&&h.dr===me.pid)fx='turn';
  else if(h.ph==='draw'&&h.dr!==me.pid&&!fx)fx='go';
  else if(h.ph==='reveal'&&fx!=='mine')fx='up';
  else if(h.ph==='end')fx='end';
 }
 if(fx)sfx(fx);
}
function renderMute(){const b=$('hsnd');b.innerHTML=`<svg viewBox="0 0 26 24" aria-hidden="true">${SPK}${muted?'<path d="M17 8.500l7 7M24 8.500l-7 7" stroke="currentColor" stroke-width="3"/>':'<path d="M17 8q3.500 4 0 8M20.500 4.500q6 7.500 0 15" fill="none" stroke="currentColor" stroke-width="3"/>'}</svg>`;b.setAttribute('aria-label',tx(muted?'sndoff':'sndon'))}
function setMute(v){muted=v;ls.set('rb.mute',muted?'1':'0');renderMute();unlockAudio();if(!muted)setTimeout(()=>sfx('ok'),60)}
$('hsnd').onclick=()=>setMute(!muted);

/* ---------- the TV ----------
   Joins the room as a screen, not a player. It opens a room of its own so
   phones can scan straight from it, or moves to a phone's room when someone
   types that room's code. */
const qrSvg=u=>{const q=QRG.default(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code ${code}"><path d="${d}" fill="#1a1a1a"/></svg>`};
const tfit=(el,s,u)=>{if(text(el,s)){const px=parseFloat(getComputedStyle($('tv')).getPropertyValue('--px'))||innerWidth/100;fit(el,u*px,20)}};
let tvShow=0,tvShowT=0,tvRaf=0;
function bootTV(){
 show('tv');addEventListener('keydown',e=>{if(e.target.id!=='tvcode'&&/^[a-z]$/i.test(e.key)&&!e.metaKey&&!e.ctrlKey&&(!st||st.ph==='lobby'))$('tvcode').focus();unlockAudio();setTimeout(renderTV,300)});
 $('tvcode').addEventListener('input',()=>{const i=$('tvcode'),v=i.value.toUpperCase().replace(/[^A-Z]/g,'');i.value=v;if(v.length===4){i.value='';i.blur();if(v!==code)enter(v,'join')}});
 const c=linkCode(),had=ss.get('rb.tv');if(c&&c!==had)enter(c,'join');else if(had)enter(had,'back');else enter(newCode(),'create');
}
function tvLayer(k){const t=$('tv');for(const e of t.children)if(e.dataset.l)e.hidden=e.dataset.l!==k}
function tvBands(el,pl,plus){
 const n=Math.max(1,pl.length);el.style.setProperty('--n',n);
 put(el,pl.map(p=>`<li class="${p.a?'':'off'}" style="${paintIn(p.c)}"><span class="n">${esc(p.n)}</span>${plus?(p.tp?`<span class="p">+${p.tp|0}</span>`:'')+`<span class="t">${p.s|0}</span>`:''}</li>`).join(''));
}
function renderTV(){
 if(screen!=='tv')show('tv');if(!R)return;
 const w=innerWidth,h=innerHeight,px=Math.min(w/100,h/56.25);$('tv').style.setProperty('--px',px+'px');
 if(R.connected())ss.set('rb.tv',code);renderNet();
 const ph=st&&st.pl.some(p=>p.a||st.ph!=='lobby')?st.ph:'lobby';
 if(ph!=='end'){clearTimeout(tvShowT);tvShowT=0;cancelAnimationFrame(tvRaf)}
 if(ph==='lobby'){
  tvLayer('lobby');wear(st?.pl[0]?.c??0);
  text($('tvscan'),tx('tvscan'));if(text($('tvbig'),code))$('tvqr').innerHTML=qrSvg(link());text($('tvor'),tx('ortype'));text($('tvurl'),shareBase().replace(/^https?:\/\/(www\.)?/,'').replace(/(index\.html)?$/,'').replace(/\/$/,''));
  const pl=st?.pl||[],n=pl.filter(p=>p.a).length;tvBands($('tvpl'),pl);$('tvnone').hidden=pl.length>0;text($('tvnone'),R.connected()?tx('tvnone'):tx('opening'));
  text($('tvfoot'),!pl.length?'':n<2?tx('tvone'):tx('tvstart',pname(hostPid())));$('tvhave').hidden=pl.length>0;text($('tvhl'),tx('tvhave'));$('tvcode').setAttribute('aria-label',tx('entercode'));
  $('tvsnd').hidden=actx?.state==='running';text($('tvsnd'),tx('tvsound'));return;
 }
 if(ph==='end'){tvEnd();return}
 const a=player(st.dr);wear(a?a.c:0);
 if(ph==='pick'){tvLayer('pick');tfit($('tvwho'),pname(st.dr),26);text($('tvpk'),tx('picking'));text($('tvrd'),tx('round',Math.min(st.rd,st.set.r),st.set.r));tvBands($('tvpr'),[...st.pl].sort((x,y)=>y.s-x.s),true);tickTimer();return}
 tvLayer('draw');const rev=ph==='reveal',word=wordOf(st,st.w);
 $('tvdraw').hidden=rev;$('tvrev').hidden=!rev;
 if(rev){tfit($('tvword'),word,13);tvBands($('tvrk'),[...st.pl].sort((x,y)=>y.s-x.s),true);const nx=nextUp();text($('tvnx'),nx?tx('nextup',pname(nx)):tx('nextend'))}
 else{
  text($('tvis'),tx('isdraw',pname(st.dr)));
  const parts=word.split(/(?<=[\s-])/),most=Math.max(...parts.map(q=>q.length)),rows=[''];for(const q of parts){const c=rows.length-1;if(rows[c]&&rows[c].length+q.length>Math.max(12,most))rows.push(q);else rows[c]+=q}
  let i=0;$('tvsl').style.setProperty('--m',Math.max(...rows.map(q=>q.length)));
  put($('tvsl'),rows.map(q=>'<div class="sl">'+[...q].map(c=>{const k=i++;return /\s/.test(c)?'<span class="s gap"></span>':c==='-'?'<span class="s dash">-</span>':`<span class="s${st.hint.includes(k)?' on':''}">${st.hint.includes(k)?esc(c.toLowerCase()):''}</span>`}).join('')+'</div>').join(''));
  const since=st.fd.map(q=>q[0]).lastIndexOf('draws'),talk=st.fd.slice(since+1).filter(q=>q[0]==='msg');
  put($('tvgot'),st.pl.filter(p=>p.g).map(p=>`<span style="${paintIn(p.c)}">${esc(tx('gotit',p.n))}</span>`).join(''));
  put($('tvfd'),talk.slice(-6).reverse().map(q=>`<div><b>${esc(pname(q[1]))}</b> ${esc(q[3])}</div>`).join(''));
 }
 tickTimer();
}
function tvTime(left,tot,sec){const f=Math.max(0,Math.min(1,left/tot)).toFixed(4);for(const e of document.querySelectorAll('.tvsec'))text(e,String(sec));$('tvdrain').style.transform=`scaleY(${f})`;$('tv').classList.toggle('low',st.ph==='draw'&&left<10000)}
function tvPaint(){const c=$('tvcv'),w=c.parentNode.clientWidth;if(w&&st&&['draw','reveal'].includes(st.ph))paintItems(c,live(),Math.min(1600,Math.round(w*Math.min(devicePixelRatio||1,2))))}
new ResizeObserver(()=>{if(TV)redraw()}).observe($('tvcv').parentNode);
function tvEnd(){                                        // the winner, and the night's drawings playing back one after another
 tvLayer('end');const r=[...st.pl].sort((a,b)=>b.s-a.s),win=r[0];if(!win)return;wear(win.c);
 tfit($('tvwin'),win.n,17);text($('tvws'),String(win.s|0));tvBands($('tvel'),r.slice(1).map(p=>({...p,tp:0})),true);
 const go=i=>{if(!gallery.length||st?.ph!=='end')return;const d=gallery[i%gallery.length];text($('tvcw'),d.w);text($('tvca'),d.n);$('tvcap').style.cssText=paintIn(d.c);
  const c=$('tvgc'),q=Math.min(1400,Math.round(c.parentNode.clientWidth*Math.min(devicePixelRatio||1,2)))||900,total=d.items.reduce((a,s)=>a+s.p.length,0),dur=Math.min(3500,900+total*8),t0=performance.now();cancelAnimationFrame(tvRaf);
  if(calm())paintItems(c,d.items,q);else{const step=t=>{const f=Math.min(1,(t-t0)/dur);paintItems(c,d.items,q,Math.ceil(total*f));if(f<1)tvRaf=requestAnimationFrame(step)};step(t0)}
  tvShowT=setTimeout(()=>go(i+1),dur+2600)};
 if(!tvShowT)go(0);
}

/* ---------- start ---------- */
addEventListener('hashchange',()=>{const c=linkCode();if(!TV&&c&&(!R||c!==code)){if(me.n)enter(c,'join');else renderHome()}});
applyLang();if(TV)bootTV();else{show('home');layout()}
document.fonts?.ready.then(()=>{if(screen==='home')fit($('logo'),150,60)});
if(!TV){const c=linkCode();if(c&&me.n)enter(c,ss.get('rb.host')===c?'back':'join')}
if(!window.rabiscoNet)toast(tx('nonet'));
}
