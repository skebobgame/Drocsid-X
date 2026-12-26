import { useMemo, useState } from 'react'
import { Activity, Bell, Hash, Headphones, Inbox, Mic, MicOff, MoreHorizontal, Plus, Search, Send, Settings, Smile, Sparkles, Volume2, Wifi, X } from 'lucide-react'

type Message = { id: number; user: string; initials: string; color: string; time: string; text: string; }
type Channel = { name: string; unread?: boolean }
const initialMessages: Message[] = [
  { id: 1, user: 'Mika', initials: 'MK', color: '#8b7cf6', time: '10:24', text: 'Welcome to the first look at Drocsid X 👋' },
  { id: 2, user: 'alex.exe', initials: 'AX', color: '#45b6a5', time: '10:26', text: 'The layout is clean. What should we build first?' },
  { id: 3, user: 'Mika', initials: 'MK', color: '#8b7cf6', time: '10:28', text: 'Text chat today, voice rooms next. One step at a time.' },
]
const channels: Channel[] = [{ name: 'welcome' }, { name: 'general', unread: true }, { name: 'share-your-setup' }, { name: 'ideas-and-feedback' }]
const people = [{ name: 'Mika', status: 'Online', color: '#8b7cf6' }, { name: 'alex.exe', status: 'Online', color: '#45b6a5' }, { name: 'nora', status: 'Away', color: '#e5a65b' }, { name: 'Jules', status: 'Do not disturb', color: '#d47ba5' }]
function App() {
  const [active, setActive] = useState('general')
  const [messages, setMessages] = useState<Record<string, Message[]>>({ general: initialMessages, welcome: [{ id: 4, user: 'Mika', initials: 'MK', color: '#8b7cf6', time: '09:10', text: 'This is the welcome channel. Say hi!' }], 'share-your-setup': [], 'ideas-and-feedback': [] })
  const [draft, setDraft] = useState('')
  const [muted, setMuted] = useState(false)
  const [deafened, setDeafened] = useState(false)
  const [search, setSearch] = useState('')
  const [showMembers, setShowMembers] = useState(true)
  const [notice, setNotice] = useState('')
  const currentMessages = messages[active] ?? []
  const filteredPeople = useMemo(() => people.filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [search])
  function sendMessage() {
    const text = draft.trim()
    if (!text) return
    const next: Message = { id: Date.now(), user: 'You', initials: 'YO', color: '#d49b64', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), text }
    setMessages(old => ({ ...old, [active]: [...(old[active] ?? []), next] }))
    setDraft('')
  }
  function toast(text: string) { setNotice(text); window.setTimeout(() => setNotice(''), 2600) }
  return <div className="app-shell">
    <aside className="server-rail">
      <div className="brand-mark">D<span>X</span></div>
      <div className="rail-divider" />
      <button className="server-icon selected" title="Drocsid HQ">D</button>
      <button className="server-icon alt" title="Game Lounge" onClick={() => toast('More communities are coming soon.')}>G</button>
      <button className="add-server" title="Add a server" onClick={() => toast('Server creation will be added with accounts.') }><Plus size={21}/></button>
      <div className="rail-bottom"><button className="icon-button" title="Activity"><Activity size={19}/></button></div>
    </aside>
    <aside className="channel-sidebar">
      <button className="workspace-switch"><span><span className="workspace-glyph">D</span> Drocsid HQ</span><MoreHorizontal size={19}/></button>
      <div className="sidebar-scroll">
        <div className="side-label">YOUR SPACE <button onClick={() => toast('Invite links are coming with the backend.')}><Plus size={15}/></button></div>
        <div className="channel-list">{channels.map(c => <button key={c.name} className={active === c.name ? 'channel active' : 'channel'} onClick={() => setActive(c.name)}><Hash size={17}/><span>{c.name}</span>{c.unread && active !== c.name && <i/>}</button>)}</div>
        <div className="side-label voice-label">VOICE ROOMS <button onClick={() => toast('Voice rooms are planned for the next milestone.')}><Plus size={15}/></button></div>
        <button className="voice-channel" onClick={() => toast('Voice chat is not connected yet. WebRTC is planned next.')}><Volume2 size={16}/> The Hangout</button>
        <div className="voice-hint"><span className="live-dot"/> Voice rooms arrive next</div>
      </div>
      <div className="profile-card"><div className="avatar me">YO<span className="status-dot"/></div><div className="profile-meta"><b>You</b><small>Just exploring</small></div><button className="icon-button" title="Settings" onClick={() => toast('Settings will be available with accounts.')}><Settings size={17}/></button></div>
    </aside>
    <main className="chat-panel">
      <header className="topbar"><div className="channel-heading"><Hash size={20}/><b>{active}</b><span className="topbar-separator"/><span className="channel-topic">A place for good conversations.</span></div><div className="top-actions"><button className="icon-button" title="Notifications" onClick={() => toast('You are all caught up.')}><Bell size={19}/></button><button className="icon-button" title="Toggle members" onClick={() => setShowMembers(v => !v)}><Inbox size={19}/></button><div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a member"/></div></div></header>
      <section className="messages-area"><div className="channel-intro"><div className="intro-hash"><Hash size={27}/></div><h1>Welcome to #{active}</h1><p>This is the beginning of the <b>#{active}</b> channel.</p><span className="intro-line"/></div>
        <div className="message-list">{currentMessages.map(m => <article className="message" key={m.id}><div className="avatar" style={{ background: m.color }}>{m.initials}</div><div className="message-body"><div className="message-meta"><b>{m.user}</b><time>{m.time}</time></div><p>{m.text}</p></div></article>)}</div>
      </section>
      <form className="composer" onSubmit={e => { e.preventDefault(); sendMessage() }}><button type="button" className="composer-plus" onClick={() => toast('File uploads will be added after authentication.')}><Plus size={20}/></button><input value={draft} onChange={e => setDraft(e.target.value)} placeholder={`Message #${active}`} aria-label="Write a message"/><button type="button" className="composer-tool" title="Emoji" onClick={() => setDraft(v => v + ' ✨')}><Smile size={19}/></button><button type="submit" className="send-button" disabled={!draft.trim()} title="Send message"><Send size={17}/></button></form>
      <div className="demo-note"><Sparkles size={13}/> Preview mode · messages are currently stored in this browser session</div>
    </main>
    {showMembers && <aside className="members-sidebar"><div className="members-title">MEMBERS — {filteredPeople.length}</div><div className="member-group">ONLINE — {filteredPeople.filter(p => p.status === 'Online').length}</div>{filteredPeople.map(p => <div className="member" key={p.name}><div className="avatar small" style={{ background: p.color }}>{p.name.slice(0,2).toUpperCase()}<span className={p.status === 'Online' ? 'status-dot' : 'status-dot away'}/></div><span>{p.name}</span><span className="member-status">{p.status}</span></div>)}{filteredPeople.length === 0 && <p className="empty-search">No members found.</p>}<div className="member-footer"><Wifi size={14}/> Community preview</div></aside>}
    <div className="voice-dock"><div className="voice-state"><span className="live-dot"/> Not connected to voice</div><div className="voice-controls"><button className={muted ? 'dock-btn active' : 'dock-btn'} onClick={() => setMuted(v => !v)} title="Toggle microphone">{muted ? <MicOff size={17}/> : <Mic size={17}/>}</button><button className={deafened ? 'dock-btn active' : 'dock-btn'} onClick={() => setDeafened(v => !v)} title="Toggle audio"><Headphones size={17}/></button><button className="dock-btn" onClick={() => toast('Voice connection is not implemented yet.')} title="Disconnect"><X size={17}/></button></div></div>
    {notice && <div className="toast">{notice}</div>}
  </div>
}
export default App