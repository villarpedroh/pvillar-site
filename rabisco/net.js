/* Rabisco network layer for the stand-alone site.
   It offers the same small "room" API the game uses (join, presence, peers,
   onPeers, emit, on, leave), carried over WebRTC with PeerJS.
   One phone in each room is the hub: it holds the room's PeerJS id and relays
   presence and drawing messages to the others. If the hub leaves, the
   remaining phones race to take over the id, and the game moves its host role
   by itself. */
(function(){
 const PREFIX='rabisco-pv-';
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const OPTS={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}]}};
 const okObj=o=>o&&typeof o==='object'&&!Array.isArray(o);
 const size=o=>{try{return JSON.stringify(o).length}catch(e){return 1e9}};

 function makeRoom(name){
  const code=String(name).replace(/^rb-/,'').toLowerCase();
  const hubId=PREFIX+code;
  let peer=null,conn=null,isHub=false,me='',left=false,connected=false,gen=0;
  let mine={};
  const members=new Map(); // label -> {p, at, conn}
  const L={peers:new Set(),conn:new Set(),topics:new Map()};
  let snap=Object.freeze([]),nT=0,pT=0;

  function rebuild(){
   snap=Object.freeze([...members].map(([label,m])=>Object.freeze({peer:label,by:null,isMe:label===me,sameTab:label===me,kind:'viewer',guest:false,presence:Object.freeze(m.p),updatedAt:m.at})));
   if(!nT)nT=setTimeout(()=>{nT=0;const ch={peers:snap,joined:[],left:[],updated:[]};L.peers.forEach(f=>{try{f(ch)}catch(e){console.warn(e)}})},16);
  }
  function setConn(v){if(connected===v)return;connected=v;L.conn.forEach(f=>{try{f(v)}catch(e){}})}
  function deliver(topic,data,from){
   const fs=L.topics.get(topic);if(!fs)return;
   const msg={topic,data,peer:from,by:null,isMe:from===me,sameTab:from===me,kind:'viewer',guest:false};
   fs.forEach(f=>{try{f(msg)}catch(e){console.warn(e)}});
  }
  function selfIn(){if(me){members.set(me,{p:mine,at:Date.now(),conn:null});rebuild()}}

  /* hub side */
  function bcast(msg,except){for(const [l,m] of members)if(m.conn&&l!==except){try{m.conn.send(msg)}catch(e){}}}
  function onHubConn(c){
   c.on('open',()=>{
    if(members.size>=16){try{c.close()}catch(e){}return}
    members.set(c.peer,{p:{},at:Date.now(),conn:c});
    c.send({k:'hello',you:c.peer,all:[...members].map(([l,m])=>[l,m.p])});
    bcast({k:'pp',peer:c.peer,p:{}},c.peer);rebuild();
   });
   c.on('data',d=>{
    if(!okObj(d))return;const m=members.get(c.peer);if(!m||m.conn!==c)return;
    if(d.k==='p'&&okObj(d.p)&&size(d.p)<=6000){m.p=d.p;m.at=Date.now();bcast({k:'pp',peer:c.peer,p:d.p},c.peer);rebuild()}
    else if(d.k==='e'&&typeof d.t==='string'&&size(d.d)<=6000){bcast({k:'e',t:d.t,d:d.d,peer:c.peer},c.peer);deliver(d.t,d.d,c.peer)}
   });
   const drop=()=>{const m=members.get(c.peer);if(m&&m.conn===c){members.delete(c.peer);bcast({k:'gone',peer:c.peer});rebuild()}};
   c.on('close',drop);c.on('error',drop);
  }
  /* client side */
  function onClientData(d){
   if(!okObj(d))return;
   if(d.k==='hello'&&typeof d.you==='string'&&Array.isArray(d.all)){
    me=d.you;members.clear();
    for(const x of d.all)if(Array.isArray(x)&&typeof x[0]==='string'&&okObj(x[1]))members.set(x[0],{p:x[1],at:Date.now(),conn:null});
    selfIn();setConn(true);sendMine(true);
   }else if(d.k==='pp'&&typeof d.peer==='string'&&okObj(d.p)){if(d.peer!==me){members.set(d.peer,{p:d.p,at:Date.now(),conn:null});rebuild()}}
   else if(d.k==='gone'&&typeof d.peer==='string'){if(members.delete(d.peer))rebuild()}
   else if(d.k==='e'&&typeof d.t==='string'&&typeof d.peer==='string'){deliver(d.t,d.d,d.peer)}
  }
  function sendMine(now){
   const go=()=>{pT=0;if(!connected)return;
    if(isHub)bcast({k:'pp',peer:me,p:mine});else if(conn&&conn.open){try{conn.send({k:'p',p:mine})}catch(e){}}};
   if(now){clearTimeout(pT);go()}else if(!pT)pT=setTimeout(go,33);
  }

  function cleanup(){
   gen++;setConn(false);
   const p=peer;peer=null;conn=null;isHub=false;
   if(p){try{p.destroy()}catch(e){}}
   members.clear();me&&members.set(me,{p:mine,at:Date.now(),conn:null});rebuild();
  }
  function lost(g){if(g!==gen||left)return;cleanup();loop()}

  function tryHub(){
   return new Promise(res=>{
    const g=gen;let done=false;let p;
    try{p=new window.Peer(hubId,OPTS)}catch(e){return res(false)}
    const t=setTimeout(()=>{if(!done){done=true;try{p.destroy()}catch(e){}res(false)}},9000);
    p.on('open',()=>{
     if(done)return;done=true;clearTimeout(t);
     if(left||g!==gen){try{p.destroy()}catch(e){}return res(true)}
     peer=p;isHub=true;me=hubId;members.clear();selfIn();
     p.on('connection',onHubConn);
     p.on('disconnected',()=>{if(!left&&peer===p)setTimeout(()=>{try{if(!p.destroyed)p.reconnect()}catch(e){}},1000)});
     p.on('close',()=>lost(g));
     setConn(true);res(true);
    });
    p.on('error',e=>{
     if(!done){done=true;clearTimeout(t);try{p.destroy()}catch(_){}res(false);return}
     if(peer===p&&['network','server-error','socket-error','socket-closed'].includes(e?.type)){/* signaling hiccup: links already made keep working */}
    });
   });
  }
  function tryClient(){
   return new Promise(res=>{
    const g=gen;let done=false;let p;
    try{p=new window.Peer(OPTS)}catch(e){return res(false)}
    const fail=()=>{if(done)return;done=true;clearTimeout(t);try{p.destroy()}catch(_){}res(false)};
    const t=setTimeout(fail,10000);
    p.on('error',e=>{if(!done)fail();else if(peer===p&&e?.type==='peer-unavailable')lost(g)});
    p.on('open',()=>{
     if(done)return;
     const c=p.connect(hubId,{reliable:true,serialization:'json'});
     c.on('data',d=>{if(!done&&okObj(d)&&d.k==='hello'){if(left||g!==gen){fail();return}done=true;clearTimeout(t);peer=p;conn=c;isHub=false;onClientData(d);res(true);return}if(done&&conn===c)onClientData(d)});
     c.on('close',()=>{if(!done)fail();else lost(g)});
     c.on('error',()=>{if(!done)fail();else lost(g)});
    });
    p.on('disconnected',()=>{if(done&&peer===p&&!left)setTimeout(()=>{try{if(!p.destroyed)p.reconnect()}catch(e){}},1000)});
   });
  }
  async function loop(){
   const g=gen;
   for(let i=0;!left&&g===gen;i++){
    if(await tryHub())return;
    if(left||g!==gen)return;
    if(await tryClient())return;
    await sleep(Math.min(4000,600+i*500)+Math.random()*800);
   }
  }
  loop();

  return {
   name,
   emit(topic,data){
    if(!/^[a-z][a-z0-9_.-]{0,47}$/.test(topic))return Promise.reject({code:'invalid_argument',message:'topic'});
    if(size(data)>4096)return Promise.reject({code:'invalid_argument',message:'too big'});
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
   onPeers(fn){const w=c=>fn(c);L.peers.add(w);setTimeout(()=>{if(L.peers.has(w))fn({peers:snap,joined:snap,left:[],updated:[]})},0);return()=>L.peers.delete(w)},
   connected(){return connected},
   onConnection(fn){const w=v=>fn(v);L.conn.add(w);setTimeout(()=>{if(L.conn.has(w))fn(connected)},0);return()=>L.conn.delete(w)},
   leave(){left=true;gen++;const p=peer;peer=null;if(p){try{p.destroy()}catch(e){}}L.peers.clear();L.conn.clear();L.topics.clear();return Promise.resolve()}
  };
 }

 const lobby={
  peers:()=>Object.freeze([]),onPeers:()=>()=>{},presence:()=>Promise.resolve(),
  emit:()=>Promise.resolve(),on:()=>()=>{},connected:()=>true,onConnection:()=>()=>{},
  async join(name){if(!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(name))throw {code:'invalid_argument'};return makeRoom(name)}
 };
 window.claude={use:async n=>n==='room'&&typeof window.Peer==='function'?lobby:null};
})();
