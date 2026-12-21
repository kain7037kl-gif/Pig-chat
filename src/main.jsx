import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import {Room, RoomEvent} from 'livekit-client';
import {Mic, Video, PhoneOff, Send, Plus, Users, Settings, Search, Hash, Volume2, Sparkles} from 'lucide-react';
import './style.css';

const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase=url&&key?createClient(url,key):null;
const demoMessages=[
 {id:1,name:'Milo',body:'Welcome to Pig Chat 🐷',time:'12:40',mine:false},
 {id:2,name:'You',body:'Hey everyone!',time:'12:41',mine:true},
 {id:3,name:'Nina',body:'Voice room is ready 🎙️',time:'12:42',mine:false}
];
function App(){
 const [name,setName]=useState(localStorage.getItem('pig-name')||'Guest');
 const [editingName,setEditingName]=useState(!localStorage.getItem('pig-name'));
 const [channel,setChannel]=useState('general');
 const [messages,setMessages]=useState(demoMessages);
 const [draft,setDraft]=useState('');
 const [online,setOnline]=useState([]);
 const [roomStatus,setRoomStatus]=useState('Not connected');
 const [muted,setMuted]=useState(false),[camera,setCamera]=useState(false);
 const [notice,setNotice]=useState('Demo mode — connect Supabase and LiveKit to enable online chat and calls.');
 const roomRef=useRef(null), feedRef=useRef(null);
 const channels=['general','gaming','music','random'];
 useEffect(()=>{if(!supabase)return;let alive=true;
   supabase.from('messages').select('*').eq('channel',channel).order('created_at').then(({data,error})=>{if(alive&&data&&!error)setMessages(data.map(m=>({id:m.id,name:m.sender,body:m.body,time:new Date(m.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),mine:m.sender===name})))});
   const sub=supabase.channel('messages-'+channel).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:`channel=eq.${channel}`},({new:m})=>setMessages(old=>[...old,{id:m.id,name:m.sender,body:m.body,time:new Date(m.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),mine:m.sender===name}])).subscribe();
   return()=>{alive=false;supabase.removeChannel(sub)};
 },[channel,name]);
 useEffect(()=>{feedRef.current?.scrollTo({top:feedRef.current.scrollHeight,behavior:'smooth'})},[messages]);
 async function send(e){e?.preventDefault();if(!draft.trim())return;const body=draft.trim();setDraft('');
   if(supabase){const {error}=await supabase.from('messages').insert({channel,sender:name,body});if(error)setNotice('Message failed: '+error.message)}
   else setMessages(old=>[...old,{id:Date.now(),name,body,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),mine:true}]);
 }
 async function joinCall(withVideo=false){
   const endpoint=import.meta.env.VITE_TOKEN_ENDPOINT, lk=import.meta.env.VITE_LIVEKIT_URL;
   if(!endpoint||!lk){setNotice('Voice/video needs a LiveKit URL and secure token endpoint. See SETUP.md.');return}
   try{
    setRoomStatus('Connecting…');const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room:channel,identity:name})});
    if(!res.ok)throw new Error('Token server returned '+res.status);const {token}=await res.json();if(!token)throw new Error('Missing access token');
    const room=new Room();roomRef.current=room;
    room.on(RoomEvent.Disconnected,()=>setRoomStatus('Not connected'));
    room.on(RoomEvent.ParticipantConnected,p=>setOnline(old=>[...old,p.identity]));
    room.on(RoomEvent.ParticipantDisconnected,p=>setOnline(old=>old.filter(x=>x!==p.identity)));
    await room.connect(lk,token);await room.localParticipant.setMicrophoneEnabled(true);
    if(withVideo)await room.localParticipant.setCameraEnabled(true);
    setCamera(withVideo);setRoomStatus('Connected to '+channel);
   }catch(err){setRoomStatus('Not connected');setNotice('Call could not start: '+err.message)}
 }
 async function leave(){if(roomRef.current){roomRef.current.disconnect();roomRef.current=null}setRoomStatus('Not connected');setCamera(false);setMuted(false)}
 function saveName(){const n=name.trim()||'Guest';setName(n);localStorage.setItem('pig-name',n);setEditingName(false)}
 return <div className="app">
  <aside className="sidebar"><div className="brand"><div className="pig">🐷</div><div><b>Pig Chat</b><small>hang out together</small></div></div>
   <div className="profile"><div className="avatar">{name.slice(0,1).toUpperCase()}</div><div className="who"><b>{name}</b><small><i/> Online</small></div><button className="iconbtn" title="Edit name" onClick={()=>setEditingName(true)}><Settings size={17}/></button></div>
   <div className="sidehead">YOUR CHANNELS <button className="iconbtn"><Plus size={16}/></button></div>
   <nav>{channels.map(c=><button key={c} className={'channel '+(channel===c?'active':'')} onClick={()=>setChannel(c)}><Hash size={17}/>{c}<span>{c==='general'?'3':''}</span></button>)}</nav>
   <div className="voicebox"><div className="voice-title"><Volume2 size={16}/> Voice room</div><b>🔊 {channel}</b><small>{roomStatus}</small><div className="voice-actions"><button onClick={()=>joinCall(false)}><Mic size={16}/> Join voice</button><button onClick={()=>joinCall(true)}><Video size={16}/> Video</button></div>{roomRef.current&&<button className="leave" onClick={leave}><PhoneOff size={15}/> Leave call</button>}</div>
   <div className="sidefoot"><Sparkles size={15}/> Made for friends</div>
  </aside>
  <main className="main"><header><div><div className="crumb">CHANNEL / <b>{channel.toUpperCase()}</b></div><h1><Hash size={23}/>{channel}</h1><p>A cozy place to chat, share and have fun.</p></div><div className="headright"><div className="onlinepill"><i/> {online.length+1} online</div><button className="round"><Search size={18}/></button></div></header>
   <div className="notice">{notice}</div>
   <section className="messages" ref={feedRef}>{messages.map((m,i)=><article className={'message '+(m.mine?'mine':'')} key={m.id??i}><div className="avatar">{(m.name||'?').slice(0,1).toUpperCase()}</div><div className="bubble"><div className="meta"><b>{m.name}</b><time>{m.time}</time></div><p>{m.body}</p></div></article>)}</section>
   <form className="composer" onSubmit={send}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={'Message #'+channel+'…'} /><button className="send" type="submit"><Send size={18}/></button></form>
  </main>
  <aside className="rightbar"><div className="righthead"><Users size={18}/> MEMBERS <span>{online.length+1}</span></div><div className="member"><div className="avatar">Y</div><div><b>{name}</b><small><i/> online</small></div><span className="you">YOU</span></div>{online.map(n=><div className="member" key={n}><div className="avatar alt">{n.slice(0,1)}</div><div><b>{n}</b><small><i/> online</small></div></div>)}<div className="call-card"><div className="call-icon"><Video size={22}/></div><b>Make it a video hangout</b><p>Jump into a room and catch up face to face.</p><button onClick={()=>joinCall(true)}>Start video call</button></div><div className="tips"><b>Quick tip</b><p>Allow microphone and camera access when your browser asks.</p></div></aside>
  {editingName&&<div className="modal"><div className="dialog"><div className="pig big">🐷</div><h2>Welcome to Pig Chat</h2><p>Choose a display name to get started.</p><input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&saveName()} autoFocus/><button onClick={saveName}>Enter chat</button></div></div>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);