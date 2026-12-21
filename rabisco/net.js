/* Rabisco network layer.
   Phones in a room talk directly to each other over WebRTC (PeerJS).
   One device is the hub: it holds the room and relays everything to the others.
   A room owns a short row of ids (rabisco-vz-abcd-0, -1, -2...). When a hub
   disappears its id can stay reserved on the PeerJS server for a while, so the
   next hub takes the next id instead of waiting; newcomers try the whole row at
   once. If a room ever splits in two, the smaller half moves to the bigger. */
(function(){
 /* Phones on different networks sometimes can't reach each other directly and
    need a relay (TURN) server. PeerJS runs small public ones, used here as a
    fallback. To add your own, append its { urls, username, credential }. */
 const ICE=[
  {urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:global.stun.twilio.com:3478']},
  {urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}
 ];
 const PREFIX='rabisco-vz-';
 const OPTS={debug:0,config:{iceServers:ICE,sdpSemantics:'unified-plan'},...(window.RB_PEER||{})};
 const BEAT=1500,QUIET=6000,ROW=6;
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const okObj=o=>o&&typeof o==='object'&&!Array.isArray(o);
 const size=o=>{try{return JSON.stringify(o).length}catch(e){return 1e9}};

 /* mode: 'create' (open a new room), 'back' (the host reloading), 'join' */
 function makeRoom(name,mode){
  const hubId=i=>PREFIX+String(name).toLowerCase()+'-'+i,ALL=[...Array(ROW).keys()];
  let spot=-1,born=0,peak=1,probing=false,probeAt=0,sleptAt=0;     // which id the room is on
  let peer=null,conn=null,isHub=false,me='',left=false,connected=false,gen=0,heard=0,beat=0;
  let everIn=mode!=='join';           // only phones that have been in the room may take it over
  let mine={},status='connecting';
  const members=new Map();            // label -> {p, at, conn}
  const L={peers:new Set(),conn:new Set(),status:new Set(),moved:new Set(),topics:new Map()};
  let snap=Object.freeze([]),nT=0,pT=0;

  function setStatus(s){if(status===s)return;status=s;L.status.forEach(f=>{try{f(s)}catch(e){}})}
  function rebuild(){
   snap=Object.freeze([...members].map(([label,m])=>Object.freeze({peer:label,isMe:label===me,sameTab:label===me,presence:Object.freeze(m.p)})));
   if(!nT)nT=setTimeout(()=>{nT=0;L.peers.forEach(f=>{try{f({peers:snap})}catch(e){console.warn(e)}})},16);
  }
  function setConn(v){if(v){everIn=true;setStatus('in')}if(connected===v)return;connected=v;if(!v)setStatus('connecting');L.conn.forEach(f=>{try{f(v)}catch(e){}})}
  function deliver(topic,data,from){
   const fs=L.topics.get(topic);if(!fs)return;
   const msg={topic,data,peer:from,isMe:from===me,sameTab:from===me};
   fs.forEach(f=>{try{f(msg)}catch(e){console.warn(e)}});
  }
  function selfIn(){if(me){members.set(me,{p:mine,at:Date.now(),conn:null});rebuild()}}

  /* hub side */
  function bcast(msg,except){for(const [l,m] of members)if(m.conn&&l!==except){try{m.conn.send(msg)}catch(e){}}}
  function onHubConn(c){
   c.on('open',()=>{
    if(members.size>=16){try{c.send({k:'full'});setTimeout(()=>c.close(),300)}catch(e){}return}
    members.set(c.peer,{p:{},at:Date.now(),conn:c});
    c.send({k:'hello',you:c.peer,all:[...members].map(([l,m])=>[l,m.p]),spot,born});peak=Math.max(peak,members.size);
    bcast({k:'pp',peer:c.peer,p:{}},c.peer);rebuild();
   });
   c.on('data',d=>{
    if(!okObj(d))return;const m=members.get(c.peer);if(!m||m.conn!==c)return;
    m.at=Date.now();
    if(d.k==='bye'){c.drop();return}
    if(d.k==='p'&&okObj(d.p)&&size(d.p)<=6000){m.p=d.p;bcast({k:'pp',peer:c.peer,p:d.p},c.peer);rebuild()}
    else if(d.k==='e'&&typeof d.t==='string'&&size(d.d)<=6000){bcast({k:'e',t:d.t,d:d.d,peer:c.peer},c.peer);deliver(d.t,d.d,c.peer)}
   });
   const drop=()=>{const m=members.get(c.peer);if(m&&m.conn===c){members.delete(c.peer);bcast({k:'gone',peer:c.peer});rebuild()}};
   c.drop=drop;c.on('close',drop);c.on('error',drop);
  }
  /* client side */
  function onClientData(d){
   if(!okObj(d))return;heard=Date.now();
   if(d.k==='bye'){lost(gen);return}
   if(d.k==='hello'&&typeof d.you==='string'&&Array.isArray(d.all)){
    me=d.you;members.clear();spot=Number.isInteger(d.spot)?d.spot:spot;peak=Math.max(2,d.all.length);
    for(const x of d.all)if(Array.isArray(x)&&typeof x[0]==='string'&&okObj(x[1]))members.set(x[0],{p:x[1],at:Date.now(),conn:null});
    selfIn();setConn(true);sendMine(true);
   }else if(d.k==='pp'&&typeof d.peer==='string'&&okObj(d.p)){if(d.peer!==me){members.set(d.peer,{p:d.p,at:Date.now(),conn:null});rebuild()}}
   else if(d.k==='gone'&&typeof d.peer==='string'){if(members.delete(d.peer))rebuild()}
   else if(d.k==='e'&&typeof d.t==='string'&&typeof d.peer==='string')deliver(d.t,d.d,d.peer);
  }
  function sendMine(now){
   const go=()=>{pT=0;if(!connected)return;
    if(isHub)bcast({k:'pp',peer:me,p:mine});else if(conn&&conn.open){try{conn.send({k:'p',p:mine})}catch(e){}}};
   if(now){clearTimeout(pT);go()}else if(!pT)pT=setTimeout(go,33);
  }

  /* heartbeat: notice a dead link in seconds, not the half minute browsers take */
  function tick(){
   if(left)return;const now=Date.now();
   const slept=now-beat>BEAT*2.5;if(slept){sleptAt=now;heard=now;for(const m of members.values())m.at=now}   // this phone was asleep: give the others a moment
   beat=now;if(!connected)return;
   if(isHub){bcast({k:'hb'});for(const m of [...members.values()])if(m.conn&&now-m.at>QUIET){const c=m.conn;c.drop&&c.drop();try{c.close()}catch(e){}}
    if((slept||members.size<peak)&&now-probeAt>5000)probe()}
   else{if(conn&&conn.open){try{conn.send({k:'hb'})}catch(e){}}if(now-heard>QUIET)lost(gen)}
  }
  beat=Date.now();const beatT=setInterval(tick,BEAT);
  const bye=()=>{try{if(isHub)bcast({k:'bye'});else conn?.send({k:'bye'})}catch(e){}};
  addEventListener('pagehide',bye);
  const wake=()=>{if(document.visibilityState==='visible'&&!left){tick();if(connected&&!isHub&&conn&&!conn.open)lost(gen)}};
  document.addEventListener('visibilitychange',wake);

  function cleanup(){
   gen++;setConn(false);
   const p=peer;peer=null;conn=null;isHub=false;
   if(p){try{p.destroy()}catch(e){}}
   members.clear();if(me)members.set(me,{p:mine,at:Date.now(),conn:null});rebuild();
  }
  function lost(g,to){
   if(g!==gen||left)return;const now=Date.now();
   const slept=now-sleptAt<12000||now-beat>BEAT*2.5;      // was it us who went away? then the room is still out there: look before opening another
   cleanup();loop(to||(slept?ALL:null));
  }

  function tryHub(i){
   return new Promise(res=>{
    const g=gen;let done=false,p;
    try{p=new window.Peer(hubId(i),OPTS)}catch(e){return res('fail')}
    const end=v=>{if(done)return;done=true;clearTimeout(t);if(v!=='ok'){try{p.destroy()}catch(_){}}res(v)};
    const t=setTimeout(()=>end('fail'),8000);
    p.on('open',()=>{
     if(done)return;
     if(left||g!==gen){end('stop');return}
     end('ok');peer=p;isHub=true;spot=i;born=Date.now();me=hubId(i)+'.'+born.toString(36);members.clear();selfIn();
     p.on('connection',onHubConn);
     p.on('disconnected',()=>{if(!left&&peer===p)setTimeout(()=>{try{if(!p.destroyed&&p.disconnected)p.reconnect()}catch(e){}},1000)});
     p.on('close',()=>lost(g));
     setConn(true);
    });
    p.on('error',e=>{
     if(!done){end(e?.type==='unavailable-id'?'taken':'fail');return}
     if(peer===p&&e?.type==='unavailable-id')lost(g);   // someone took this id over while the device slept
    });
   });
  }
  /* knock on several ids at once and go with the fullest room that answers */
  function tryClient(spots,better){
   return new Promise(res=>{
    const g=gen;let done=false,p,none=0,step='server',best=null,pick=0;const conns=[];
    try{p=new window.Peer(OPTS)}catch(e){return res('fail')}
    const end=v=>{if(done)return;done=true;clearTimeout(t);clearTimeout(pick);if(v!=='ok'){try{p.destroy()}catch(_){}}res(v)};
    const t=setTimeout(()=>end(step==='server'?'fail':'blocked'),spots.length>1?11000:7000);
    const go=()=>{
     if(done)return;if(left||g!==gen){end('stop');return}
     if(better&&!better(best.d)){end('stay');return}
     for(const c of conns)if(c!==best.c){try{c.send({k:'bye'});c.close()}catch(e){}}
     const {c,d,q}=best;if(better){end('better');L.moved.forEach(f=>f());lost(g,[d.spot]);return}
     end('ok');peer=p;conn=c;isHub=false;onClientData(d);q.forEach(onClientData);
    };
    p.on('error',e=>{
     if(done){return}
     if(e?.type==='peer-unavailable'){if(++none>=spots.length&&!best)end('none')}else end('fail')});
    p.on('open',()=>{
     if(done)return;step='link';
     for(const i of spots){
      const c=p.connect(hubId(i),{reliable:true,serialization:'json'});conns.push(c);let mine=null;
      c.on('data',d=>{
       if(done){if(conn===c)onClientData(d);return}
       if(!okObj(d))return;
       if(d.k==='full'){end('full');return}
       if(d.k!=='hello'||!Array.isArray(d.all)){mine&&mine.q.push(d);return}
       mine={c,d,q:[]};
       if(!best||d.all.length>best.d.all.length||(d.all.length===best.d.all.length&&(d.born||0)>(best.d.born||0)))best=mine;
       if(!pick)pick=setTimeout(go,spots.length>1?350:0)});
      const gone=()=>{if(done){if(conn===c)lost(g)}else if(best?.c===c)best=null;else if(spots.length===1)end('blocked')};
      c.on('close',gone);c.on('error',gone);
     }
    });
    p.on('disconnected',()=>{if(done&&peer===p&&!left)setTimeout(()=>{try{if(!p.destroyed&&p.disconnected)p.reconnect()}catch(e){}},1000)});
   });
  }
  /* a hub that woke up, or lost people, checks whether the room moved on without it */
  async function probe(){
   if(probing||!isHub)return;probing=true;probeAt=Date.now();const n=members.size;
   const v=await tryClient(ALL.filter(i=>i!==spot),d=>isHub&&(d.all.length-1>members.size||(d.all.length-1===members.size&&(d.born||0)>born)));
   probing=false;if(v==='none'&&Date.now()-probeAt<20000&&isHub&&members.size===n)peak=Math.max(1,members.size);
  }
  async function loop(first){
   const g=gen,from=spot;let bad=0;
   for(let i=0;!left&&g===gen;i++){
    let c='';
    if(first||!everIn||mode==='back'&&!me||(i&&i%2===0)){   // look for the room before opening one
     c=await tryClient(first||ALL);first=null;if(c==='ok')return;
     if(left||g!==gen)return;
     if(!everIn){
      if(c==='full'){setStatus('full');return}
      if(c==='none'){setStatus('none');return}
      if(++bad)setStatus(navigator.onLine===false?'offline':'blocked');   // keeps trying in the background
     }
    }
    if(everIn){
     const next=(from+1+(i>>1))%ROW,h=await tryHub(next);if(h==='ok')return;
     if(left||g!==gen)return;
     if(h==='taken'){
      if(mode==='create'&&!me){setStatus('taken');return}
      c=await tryClient([next]);if(c==='ok')return;if(left||g!==gen)return;
     }
    }
    await sleep(Math.min(3000,300+i*400)+Math.random()*500);
   }
  }
  loop();

  return {
   name,
   emit(topic,data){
    if(!/^[a-z][a-z0-9_.-]{0,47}$/.test(topic)||size(data)>4096)return Promise.reject({code:'invalid_argument'});
    if(!connected)return Promise.resolve();
    deliver(topic,data,me);
    if(isHub)bcast({k:'e',t:topic,d:data,peer:me});else if(conn&&conn.open){try{conn.send({k:'e',t:topic,d:data})}catch(e){}}
    return Promise.resolve();
   },
   on(topic,fn){if(!L.topics.has(topic))L.topics.set(topic,new Set());const s=L.topics.get(topic),w=m=>fn(m);s.add(w);return()=>s.delete(w)},
   presence(patch){
    if(!okObj(patch))return Promise.reject({code:'invalid_argument'});
    const m={...mine};for(const k in patch){if(patch[k]===null)delete m[k];else m[k]=patch[k]}
    if(size(m)>4096)return Promise.reject({code:'invalid_argument',message:'presence too big'});
    mine=JSON.parse(JSON.stringify(m));
    if(me){const x=members.get(me);if(x){x.p=mine;x.at=Date.now()}else members.set(me,{p:mine,at:Date.now(),conn:null});rebuild()}
    sendMine(false);return Promise.resolve();
   },
   peers(){return snap},
   onPeers(fn){const w=c=>fn(c);L.peers.add(w);setTimeout(()=>{if(L.peers.has(w))fn({peers:snap})},0);return()=>L.peers.delete(w)},
   connected(){return connected},
   onConnection(fn){const w=v=>fn(v);L.conn.add(w);setTimeout(()=>{if(L.conn.has(w))fn(connected)},0);return()=>L.conn.delete(w)},
   status(){return status},
   onStatus(fn){const w=v=>fn(v);L.status.add(w);return()=>L.status.delete(w)},
   onMoved(fn){L.moved.add(fn);return()=>L.moved.delete(fn)},
   leave(){bye();left=true;gen++;clearInterval(beatT);removeEventListener('pagehide',bye);document.removeEventListener('visibilitychange',wake);const p=peer;peer=null;if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},60);for(const k of ['peers','conn','status','moved','topics'])L[k].clear();return Promise.resolve()}
  };
 }
 window.rabiscoNet=typeof window.Peer==='function'?{join:makeRoom}:null;
})();
