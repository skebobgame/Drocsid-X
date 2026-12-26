import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  Activity, Bell, BellRing, Check, ChevronDown, Hash, Headphones, Inbox, Mic, MicOff,
  MoreHorizontal, Palette, Plus, Search, Send, Settings, Shield, Smile, Sparkles,
  Trash2, UserRound, Volume2, Wifi, X, MessageSquare, Copy, Pin, Pencil, Languages
} from 'lucide-react'

type Message = { id: number; user: string; initials: string; color: string; time: string; text: string; local?: boolean; reactions?: string[] }
type Workspace = { id: string; name: string; topic: string; channels: string[] }
type UserProfile = { name: string; status: string; customStatus: string; color: string }
type Preferences = {
  theme: 'midnight' | 'oled' | 'light'; accent: string; compact: boolean; showMembers: boolean
  desktopNotifications: boolean; soundEffects: boolean; showActivity: boolean; reduceMotion: boolean
  language: 'en' | 'ru' | 'lt'; timeFormat: '24h' | '12h'
}
type SettingsTab = 'profile' | 'appearance' | 'language' | 'notifications' | 'privacy'

const defaultWorkspaces: Workspace[] = [
  { id: 'drocsid-hq', name: 'Drocsid HQ', topic: 'A place for good conversations.', channels: ['welcome', 'general', 'share-your-setup', 'ideas-and-feedback'] },
]
const initialMessages: Record<string, Message[]> = {
  'drocsid-hq:general': [
    { id: 1, user: 'Mika', initials: 'MK', color: '#8b7cf6', time: '10:24', text: 'Welcome to the first look at Drocsid X 👋' },
    { id: 2, user: 'alex.exe', initials: 'AX', color: '#45b6a5', time: '10:26', text: 'The layout is clean. What should we build first?' },
    { id: 3, user: 'Mika', initials: 'MK', color: '#8b7cf6', time: '10:28', text: 'Text chat today, voice rooms next. One step at a time.' },
  ],
  'drocsid-hq:welcome': [
    { id: 4, user: 'Mika', initials: 'MK', color: '#8b7cf6', time: '09:10', text: 'This is the welcome channel. Say hi!' },
  ],
}
const defaultProfile: UserProfile = { name: 'You', status: 'Online', customStatus: 'Just exploring', color: '#b27d54' }
const defaultPreferences: Preferences = {
  theme: 'midnight', accent: '#7667dc', compact: false, showMembers: true,
  desktopNotifications: false, soundEffects: false, showActivity: true, reduceMotion: false,
  language: 'ru', timeFormat: '24h',
}
const accentChoices = ['#7667dc', '#398bd8', '#1ca68a', '#d17b45', '#d45b88', '#8b9b45']
const emojiChoices = ['😀', '😂', '🥹', '😍', '🔥', '❤️', '👍', '👀', '🎮', '✨', '💀', '🚀']

const translations = {
  en: {
    userSettings:'USER SETTINGS', myProfile:'My profile', appearance:'Appearance', languageRegion:'Language & region', notifications:'Notifications', privacyActivity:'Privacy & activity', preview:'PREVIEW', settings:'SETTINGS', profile:'Profile', statusOnline:'Online', statusAway:'Away', statusDnd:'Do not disturb', statusInvisible:'Invisible', noSearchResults:'No messages match your search.',
    displayName:'DISPLAY NAME', customStatus:'CUSTOM STATUS', status:'STATUS', avatarColor:'AVATAR COLOR', localProfileHelp:'These profile details are local to this browser. Other users cannot see them yet.', savedOnDevice:'saved on this device',
    theme:'Theme', themeHelp:'Choose how Drocsid X looks on this device.', midnight:'Midnight', oled:'OLED black', light:'Light', accentColor:'Accent color', accentHelp:'Change the highlight color across the interface.', compactLayout:'Compact layout', compactHelp:'Reduce spacing between channels and messages.', reduceMotion:'Reduce motion', reduceMotionHelp:'Turn off most interface animations.',
    notificationOptions:'Choose how this browser should behave.', desktopNotifications:'Desktop notifications', desktopNotificationsHelp:'Allow browser notifications when the site is open.', soundEffects:'Sound effects', soundEffectsHelp:'Notification sounds will be used when messaging is connected.', notificationHelp:'Real conversation alerts require connected accounts and a messaging server. This preview does not receive messages from other people.',
    privacyControls:'Privacy controls', privacyHelp:'Control what is shown in this local preview.', showMemberList:'Show member list', showMemberListHelp:'Display the member column beside the chat.', showActivityButton:'Show activity button', showActivityHelp:'Keep the activity shortcut in the server rail.', noAccount:'No account is connected', noAccountDetails:'Your profile, preferences, servers and messages are stored only in this browser. Clearing site data removes them.',
    autoSave:'Changes save automatically on this device.', done:'Done', textChannels:'TEXT CHANNELS', voiceRooms:'VOICE ROOMS', voicePreview:'Voice preview · not connected', members:'MEMBERS', online:'ONLINE', demoMembers:'Demo members · local preview', localPreviewNote:'Local preview · messages and settings are saved in this browser',
    noMessages:'No messages yet', startConversation:'Start the conversation in', searchMembers:'Find a member', searchMessages:'Search messages', newServer:'Create a server', serverSettings:'Server settings', newChannel:'Create a text channel',
    channelName:'CHANNEL NAME', newWorkspace:'Create a server', serverName:'SERVER NAME', serverDescription:'SERVER DESCRIPTION', cancel:'Cancel', create:'Create', deleteServer:'Delete server', saveChanges:'Save changes',
    languageLabel:'INTERFACE LANGUAGE', languageHelp:'Choose the language used by menus, settings and interface labels.', interfaceLanguage:'Interface language', timeFormat:'Time format', twentyFour:'24-hour clock', twelve:'12-hour clock',
    pinnedMessages:'Pinned messages', pin:'Pin', unpin:'Unpin', edit:'Edit', copy:'Copy', delete:'Delete', addReaction:'Add reaction', saveEdit:'Save edit', cancelEdit:'Cancel edit', quickSwitcher:'Quick switcher', shortcuts:'Keyboard shortcuts', shortcutsHelp:'Use these shortcuts anywhere in Drocsid X.', voiceNotConnected:'Not connected to voice',
    createChannelHelp:'Use letters, numbers, hyphens or underscores. The channel is saved in this browser.', createServerHelp:'Creates a local workspace with #general and #off-topic. It will not be visible to other people until accounts and a server are connected.',
    serverLocalHelp:'Server changes apply only to this browser. A shared server needs a backend.', yourSpace:'YOUR SPACE', workspace:'WORKSPACE', newWorkspaceKicker:'NEW WORKSPACE', newChannelKicker:'NEW CHANNEL',
    welcome:'Welcome to', channelBeginning:'This is the beginning of the', attachmentsHelp:'File uploads need connected storage and accounts.', microphonePreview:'Microphone preview mute', audioPreview:'Audio preview mute', findChannelOrServer:'Search servers and channels',
  },
  ru: {
    userSettings:'НАСТРОЙКИ ПОЛЬЗОВАТЕЛЯ', myProfile:'Мой профиль', appearance:'Внешний вид', languageRegion:'Язык и регион', notifications:'Уведомления', privacyActivity:'Приватность и активность', preview:'ПРЕДПРОСМОТР', settings:'НАСТРОЙКИ', profile:'Профиль', statusOnline:'В сети', statusAway:'Неактивен', statusDnd:'Не беспокоить', statusInvisible:'Невидимый', noSearchResults:'Ничего не найдено по этому запросу.',
    displayName:'ОТОБРАЖАЕМОЕ ИМЯ', customStatus:'ПОЛЬЗОВАТЕЛЬСКИЙ СТАТУС', status:'СТАТУС', avatarColor:'ЦВЕТ АВАТАРА', localProfileHelp:'Эти данные профиля сохранены только в этом браузере. Другие пользователи их пока не видят.', savedOnDevice:'сохранено на этом устройстве',
    theme:'Тема', themeHelp:'Выберите оформление Drocsid X на этом устройстве.', midnight:'Тёмная', oled:'Чёрная OLED', light:'Светлая', accentColor:'Акцентный цвет', accentHelp:'Изменить цвет выделения элементов интерфейса.', compactLayout:'Компактный интерфейс', compactHelp:'Уменьшить расстояние между каналами и сообщениями.', reduceMotion:'Уменьшить анимацию', reduceMotionHelp:'Отключить большую часть анимаций интерфейса.',
    notificationOptions:'Настройте поведение уведомлений в этом браузере.', desktopNotifications:'Уведомления браузера', desktopNotificationsHelp:'Разрешить уведомления, когда сайт открыт.', soundEffects:'Звуковые эффекты', soundEffectsHelp:'Звуки уведомлений будут использоваться после подключения чата.', notificationHelp:'Уведомления о настоящих разговорах требуют аккаунтов и сервера сообщений. Эта демоверсия не получает сообщения от других людей.',
    privacyControls:'Настройки приватности', privacyHelp:'Управление элементами, которые видны в локальной демоверсии.', showMemberList:'Показывать список участников', showMemberListHelp:'Отображать колонку участников рядом с чатом.', showActivityButton:'Показывать кнопку активности', showActivityHelp:'Оставить кнопку активности на панели серверов.', noAccount:'Аккаунт не подключён', noAccountDetails:'Профиль, настройки, серверы и сообщения хранятся только в этом браузере. Очистка данных сайта удалит их.',
    autoSave:'Изменения автоматически сохраняются на этом устройстве.', done:'Готово', textChannels:'ТЕКСТОВЫЕ КАНАЛЫ', voiceRooms:'ГОЛОСОВЫЕ КАНАЛЫ', voicePreview:'Голосовой просмотр · не подключено', members:'УЧАСТНИКИ', online:'В СЕТИ', demoMembers:'Демо-участники · локальный режим', localPreviewNote:'Локальный режим · сообщения и настройки сохраняются в этом браузере',
    noMessages:'Сообщений пока нет', startConversation:'Начни общение в канале', searchMembers:'Найти участника', searchMessages:'Поиск сообщений', newServer:'Создать сервер', serverSettings:'Настройки сервера', newChannel:'Создать текстовый канал',
    channelName:'НАЗВАНИЕ КАНАЛА', newWorkspace:'Создать сервер', serverName:'НАЗВАНИЕ СЕРВЕРА', serverDescription:'ОПИСАНИЕ СЕРВЕРА', cancel:'Отмена', create:'Создать', deleteServer:'Удалить сервер', saveChanges:'Сохранить',
    languageLabel:'ЯЗЫК ИНТЕРФЕЙСА', languageHelp:'Выберите язык меню, настроек и элементов интерфейса.', interfaceLanguage:'Язык интерфейса', timeFormat:'Формат времени', twentyFour:'24-часовой формат', twelve:'12-часовой формат',
    pinnedMessages:'Закреплённые сообщения', pin:'Закрепить', unpin:'Открепить', edit:'Изменить', copy:'Копировать', delete:'Удалить', addReaction:'Добавить реакцию', saveEdit:'Сохранить изменения', cancelEdit:'Отменить редактирование', quickSwitcher:'Быстрое переключение', shortcuts:'Горячие клавиши', shortcutsHelp:'Эти сочетания работают в любой части Drocsid X.', voiceNotConnected:'Не подключено к голосовому чату',
    createChannelHelp:'Используй буквы, цифры, дефисы или подчёркивания. Канал сохранится в этом браузере.', createServerHelp:'Создаётся локальный сервер с каналами #general и #off-topic. Другие люди его не увидят без аккаунтов и сервера.',
    serverLocalHelp:'Изменения сервера доступны только в этом браузере. Для общего сервера нужен backend.', yourSpace:'ТВОЁ ПРОСТРАНСТВО', workspace:'СЕРВЕР', newWorkspaceKicker:'НОВЫЙ СЕРВЕР', newChannelKicker:'НОВЫЙ КАНАЛ',
    welcome:'Добро пожаловать в', channelBeginning:'Это начало канала', attachmentsHelp:'Загрузка файлов появится после подключения хранилища и аккаунтов.', microphonePreview:'Отключить микрофон (предпросмотр)', audioPreview:'Отключить звук (предпросмотр)', findChannelOrServer:'Поиск серверов и каналов',
  },
  lt: {
    userSettings:'NAUDOTOJO NUSTATYMAI', myProfile:'Mano profilis', appearance:'Išvaizda', languageRegion:'Kalba ir regionas', notifications:'Pranešimai', privacyActivity:'Privatumas ir veikla', preview:'PERŽIŪRA', settings:'NUSTATYMAI', profile:'Profilis', statusOnline:'Prisijungęs', statusAway:'Atsitraukęs', statusDnd:'Netrukdyti', statusInvisible:'Nematomas', noSearchResults:'Pagal šią paiešką žinučių nėra.',
    displayName:'RODOMAS VARDAS', customStatus:'TINKINTA BŪSENA', status:'BŪSENA', avatarColor:'AVATARO SPALVA', localProfileHelp:'Šis profilio aprašas saugomas tik šioje naršyklėje. Kiti naudotojai jo dar nemato.', savedOnDevice:'išsaugota šiame įrenginyje',
    theme:'Tema', themeHelp:'Pasirinkite Drocsid X išvaizdą šiame įrenginyje.', midnight:'Tamsi', oled:'OLED juoda', light:'Šviesi', accentColor:'Akcento spalva', accentHelp:'Pakeiskite sąsajos paryškinimo spalvą.', compactLayout:'Kompaktiškas išdėstymas', compactHelp:'Sumažinkite tarpus tarp kanalų ir žinučių.', reduceMotion:'Mažiau animacijos', reduceMotionHelp:'Išjunkite daugumą sąsajos animacijų.',
    notificationOptions:'Pasirinkite, kaip ši naršyklė turėtų veikti.', desktopNotifications:'Naršyklės pranešimai', desktopNotificationsHelp:'Leisti pranešimus, kai svetainė atidaryta.', soundEffects:'Garso efektai', soundEffectsHelp:'Pranešimų garsai bus naudojami prijungus susirašinėjimą.', notificationHelp:'Tikriems pokalbių pranešimams reikia paskyrų ir pranešimų serverio. Ši peržiūra negauna kitų žmonių žinučių.',
    privacyControls:'Privatumo valdikliai', privacyHelp:'Pasirinkite, kas rodoma šioje vietinėje peržiūroje.', showMemberList:'Rodyti narių sąrašą', showMemberListHelp:'Rodyti narių stulpelį šalia pokalbio.', showActivityButton:'Rodyti veiklos mygtuką', showActivityHelp:'Palikti veiklos nuorodą serverių juostoje.', noAccount:'Paskyra neprijungta', noAccountDetails:'Profilis, nuostatos, serveriai ir žinutės saugomi tik šioje naršyklėje. Išvalius svetainės duomenis jie bus pašalinti.',
    autoSave:'Pakeitimai automatiškai išsaugomi šiame įrenginyje.', done:'Atlikta', textChannels:'TEKSTO KANALAI', voiceRooms:'BALSO KANALAI', voicePreview:'Balso peržiūra · neprijungta', members:'NARIAI', online:'PRISIJUNGĘ', demoMembers:'Demo nariai · vietinė peržiūra', localPreviewNote:'Vietinė peržiūra · žinutės ir nustatymai saugomi šioje naršyklėje',
    noMessages:'Žinučių dar nėra', startConversation:'Pradėkite pokalbį kanale', searchMembers:'Rasti narį', searchMessages:'Ieškoti žinučių', newServer:'Sukurti serverį', serverSettings:'Serverio nustatymai', newChannel:'Sukurti teksto kanalą',
    channelName:'KANALO PAVADINIMAS', newWorkspace:'Sukurti serverį', serverName:'SERVERIO PAVADINIMAS', serverDescription:'SERVERIO APRAŠYMAS', cancel:'Atšaukti', create:'Sukurti', deleteServer:'Ištrinti serverį', saveChanges:'Išsaugoti',
    languageLabel:'SĄSAJOS KALBA', languageHelp:'Pasirinkite meniu, nustatymų ir sąsajos elementų kalbą.', interfaceLanguage:'Sąsajos kalba', timeFormat:'Laiko formatas', twentyFour:'24 valandų formatas', twelve:'12 valandų formatas',
    pinnedMessages:'Prisegtos žinutės', pin:'Prisegti', unpin:'Atsegti', edit:'Redaguoti', copy:'Kopijuoti', delete:'Ištrinti', addReaction:'Pridėti reakciją', saveEdit:'Išsaugoti pakeitimą', cancelEdit:'Atšaukti redagavimą', quickSwitcher:'Greitas perjungimas', shortcuts:'Spartieji klavišai', shortcutsHelp:'Šie klavišai veikia visoje Drocsid X sąsajoje.', voiceNotConnected:'Neprisijungta prie balso pokalbio',
    createChannelHelp:'Naudokite raides, skaičius, brūkšnelius arba pabraukimus. Kanalas bus išsaugotas šioje naršyklėje.', createServerHelp:'Sukuriama vietinė darbo sritis su #general ir #off-topic. Kiti žmonės jos nematys, kol nebus prijungtos paskyros ir serveris.',
    serverLocalHelp:'Serverio pakeitimai taikomi tik šiai naršyklei. Bendram serveriui reikia backend.', yourSpace:'JŪSŲ ERDVĖ', workspace:'SERVERIS', newWorkspaceKicker:'NAUJAS SERVERIS', newChannelKicker:'NAUJAS KANALAS',
    welcome:'Sveiki atvykę į', channelBeginning:'Tai kanalo pradžia', attachmentsHelp:'Failų įkėlimui reikės prijungtos saugyklos ir paskyrų.', microphonePreview:'Nutildyti mikrofoną (peržiūra)', audioPreview:'Nutildyti garsą (peržiūra)', findChannelOrServer:'Ieškoti serverių ir kanalų',
  },
} as const

function useStoredState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key)
      if (!stored) return fallback
      const parsed = JSON.parse(stored) as T
      return (Array.isArray(fallback) ? parsed : { ...(fallback as object), ...(parsed as object) }) as T
    } catch { return fallback }
  })
  useEffect(() => {
    try { window.localStorage.setItem(key, JSON.stringify(value)) } catch { /* Storage can be disabled. */ }
  }, [key, value])
  return [value, setValue] as const
}

function App() {
  const [workspaces, setWorkspaces] = useStoredState<Workspace[]>('drocsid-x-workspaces-v2', defaultWorkspaces)
  const [messages, setMessages] = useStoredState<Record<string, Message[]>>('drocsid-x-messages-v2', initialMessages)
  const [profile, setProfile] = useStoredState<UserProfile>('drocsid-x-profile-v2', defaultProfile)
  const [preferences, setPreferences] = useStoredState<Preferences>('drocsid-x-preferences-v2', defaultPreferences)
  const [activeWorkspaceId, setActiveWorkspaceId] = useState('drocsid-hq')
  const [activeChannel, setActiveChannel] = useState('general')
  const [draft, setDraft] = useState('')
  const [muted, setMuted] = useState(false)
  const [deafened, setDeafened] = useState(false)
  const [search, setSearch] = useState('')
  const [showMembers, setShowMembers] = useState(preferences.showMembers)
  const [notice, setNotice] = useState('')
  const [modal, setModal] = useState<'settings' | 'server' | 'create-channel' | 'create-server' | null>(null)
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('profile')
  const [channelNameDraft, setChannelNameDraft] = useState('')
  const [serverNameDraft, setServerNameDraft] = useState('')
  const [serverTopicDraft, setServerTopicDraft] = useState('')
  const [newServerDraft, setNewServerDraft] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [messageSearch, setMessageSearch] = useState('')
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null)
  const [pinnedMessages, setPinnedMessages] = useStoredState<Record<string, number[]>>('drocsid-x-pins-v1', {})
  const [showPinned, setShowPinned] = useState(false)
  const [quickSwitcherOpen, setQuickSwitcherOpen] = useState(false)
  const [quickSwitcherQuery, setQuickSwitcherQuery] = useState('')
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [reactionPickerFor, setReactionPickerFor] = useState<number | null>(null)

  const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId) ?? workspaces[0]
  const messageKey = activeWorkspace ? `${activeWorkspace.id}:${activeChannel}` : ''
  const currentMessages = activeWorkspace ? (messages[messageKey] ?? []) : []
  const visibleMessages = useMemo(() => currentMessages.filter(m => !messageSearch.trim() || `${m.user} ${m.text}`.toLowerCase().includes(messageSearch.toLowerCase())), [currentMessages, messageSearch])
  const currentPins = activeWorkspace ? (pinnedMessages[messageKey] ?? []) : []
  const pinnedItems = currentMessages.filter(m => currentPins.includes(m.id))
  const t = (key: keyof typeof translations.en) => translations[preferences.language][key]
  const people = useMemo(() => [
    { name: profile.name || 'You', status: profile.status, color: profile.color },
    { name: 'Mika', status: 'Online', color: '#8b7cf6' },
    { name: 'alex.exe', status: 'Online', color: '#45b6a5' },
    { name: 'nora', status: 'Away', color: '#e5a65b' },
    { name: 'Jules', status: 'Do not disturb', color: '#d47ba5' },
  ], [profile])
  const filteredPeople = useMemo(() => people.filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [people, search])

  useEffect(() => {
    if (activeWorkspace && !activeWorkspace.channels.includes(activeChannel)) {
      setActiveChannel(activeWorkspace.channels[0] ?? 'general')
    }
  }, [activeWorkspace, activeChannel])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); setQuickSwitcherOpen(true); setQuickSwitcherQuery('')
      }
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'm') {
        event.preventDefault(); updatePreferences('showMembers', !showMembers)
      }
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === '?') {
        event.preventDefault(); setShortcutsOpen(true)
      }
      if (event.key === 'Escape') {
        setModal(null); setQuickSwitcherOpen(false); setShortcutsOpen(false); setShowEmojiPicker(false); setShowPinned(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showMembers, preferences.showMembers])

  function toast(text: string) {
    setNotice(text)
    window.setTimeout(() => setNotice(''), 2800)
  }
  function openSettings(tab: SettingsTab = 'profile') {
    setSettingsTab(tab)
    setModal('settings')
  }
  function sendMessage() {
    const text = draft.trim()
    if (!text || !activeWorkspace) return
    const key = `${activeWorkspace.id}:${activeChannel}`
    if (editingMessageId !== null) {
      setMessages(old => ({ ...old, [key]: (old[key] ?? []).map(m => m.id === editingMessageId ? { ...m, text } : m) }))
      setEditingMessageId(null)
      setDraft('')
      toast('Message updated')
      return
    }
    const now = new Date()
    const next: Message = {
      id: Date.now(), user: profile.name || 'You', initials: (profile.name || 'You').slice(0, 2).toUpperCase(),
      color: profile.color, time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: preferences.timeFormat === '12h' }), text, local: true,
    }
    setMessages(old => ({ ...old, [key]: [...(old[key] ?? []), next] }))
    setDraft('')
  }
  function editMessage(message: Message) {
    setDraft(message.text)
    setEditingMessageId(message.id)
    toast('Editing your message')
  }
  async function copyMessage(message: Message) {
    try { await navigator.clipboard.writeText(message.text); toast('Message copied') }
    catch { toast('Clipboard access is unavailable in this browser') }
  }
  function togglePin(message: Message) {
    const key = messageKey
    const alreadyPinned = (pinnedMessages[key] ?? []).includes(message.id)
    setPinnedMessages(old => ({ ...old, [key]: alreadyPinned ? (old[key] ?? []).filter(id => id !== message.id) : [...(old[key] ?? []), message.id] }))
    toast(alreadyPinned ? 'Message unpinned' : 'Message pinned in this browser')
  }
  function toggleReaction(messageId: number, emoji: string) {
    const key = messageKey
    setMessages(old => ({ ...old, [key]: (old[key] ?? []).map(m => {
      if (m.id !== messageId) return m
      const reactions = m.reactions ?? []
      return { ...m, reactions: reactions.includes(emoji) ? reactions.filter(item => item !== emoji) : [...reactions, emoji] }
    }) }))
    setReactionPickerFor(null)
  }
  function jumpToChannel(workspaceId: string, channel: string) {
    setActiveWorkspaceId(workspaceId); setActiveChannel(channel); setQuickSwitcherOpen(false); setQuickSwitcherQuery(''); setEditingMessageId(null); setDraft('')
  }
  function createChannel() {
    if (!activeWorkspace) return
    const clean = channelNameDraft.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
    if (!clean) { toast('Enter a channel name first.'); return }
    if (activeWorkspace.channels.includes(clean)) { toast('That channel already exists.'); return }
    setWorkspaces(old => old.map(w => w.id === activeWorkspace.id ? { ...w, channels: [...w.channels, clean] } : w))
    setActiveChannel(clean)
    setChannelNameDraft('')
    setModal(null)
    toast(`#${clean} created`)
  }
  function removeChannel(name: string) {
    if (!activeWorkspace) return
    if (activeWorkspace.channels.length <= 1) { toast('A server must keep at least one text channel.'); return }
    if (!window.confirm(`Delete #${name}? Messages in this local channel will no longer be shown.`)) return
    setWorkspaces(old => old.map(w => w.id === activeWorkspace.id ? { ...w, channels: w.channels.filter(c => c !== name) } : w))
    if (activeChannel === name) setActiveChannel(activeWorkspace.channels.find(c => c !== name) ?? 'general')
    toast(`#${name} deleted`)
  }
  function createWorkspace() {
    const name = newServerDraft.trim()
    if (!name) { toast('Enter a server name first.'); return }
    const next: Workspace = { id: `server-${Date.now()}`, name, topic: 'A new place to talk.', channels: ['general', 'off-topic'] }
    setWorkspaces(old => [...old, next])
    setActiveWorkspaceId(next.id)
    setActiveChannel('general')
    setNewServerDraft('')
    setModal(null)
    toast(`${name} created on this device`)
  }
  function saveWorkspaceSettings() {
    if (!activeWorkspace) return
    const name = serverNameDraft.trim()
    if (!name) { toast('Server name cannot be empty.'); return }
    setWorkspaces(old => old.map(w => w.id === activeWorkspace.id ? { ...w, name, topic: serverTopicDraft.trim() || 'A place to talk.' } : w))
    setModal(null)
    toast('Server settings saved')
  }
  function deleteWorkspace() {
    if (!activeWorkspace || workspaces.length <= 1) { toast('Keep at least one server in your workspace list.'); return }
    if (!window.confirm(`Delete "${activeWorkspace.name}" from this browser?`)) return
    const remaining = workspaces.filter(w => w.id !== activeWorkspace.id)
    setWorkspaces(remaining)
    setActiveWorkspaceId(remaining[0].id)
    setActiveChannel(remaining[0].channels[0] ?? 'general')
    setModal(null)
    toast('Server removed from this device')
  }
  function deleteMessage(messageId: number) {
    if (!activeWorkspace) return
    const key = `${activeWorkspace.id}:${activeChannel}`
    setMessages(old => ({ ...old, [key]: (old[key] ?? []).filter(m => m.id !== messageId) }))
    setPinnedMessages(old => ({ ...old, [key]: (old[key] ?? []).filter(id => id !== messageId) }))
  }
  function updateProfile<K extends keyof UserProfile>(key: K, value: UserProfile[K]) {
    setProfile(old => ({ ...old, [key]: value }))
  }
  function updatePreferences<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setPreferences(old => ({ ...old, [key]: value }))
    if (key === 'showMembers') setShowMembers(Boolean(value))
  }

  return <div
    className={`app-shell theme-${preferences.theme}${preferences.compact ? ' compact' : ''}${preferences.reduceMotion ? ' reduce-motion' : ''}${showMembers ? '' : ' no-members'}`}
    style={{ ['--accent' as string]: preferences.accent } as CSSProperties}
  >
    <aside className="server-rail">
      <div className="brand-mark">D<span>X</span></div>
      <div className="rail-divider" />
      {workspaces.map(workspace => <button
        key={workspace.id}
        className={`server-icon${activeWorkspace?.id === workspace.id ? ' selected' : ''}`}
        title={workspace.name}
        onClick={() => { setActiveWorkspaceId(workspace.id); setActiveChannel(workspace.channels[0] ?? 'general') }}
      >{workspace.name.slice(0, 1).toUpperCase()}</button>)}
      <button className="add-server" title={t('newServer')} onClick={() => setModal('create-server')}><Plus size={21}/></button>
      {preferences.showActivity && <div className="rail-bottom"><button className="icon-button" title="Activity and privacy" onClick={() => openSettings('privacy')}><Activity size={19}/></button></div>}
    </aside>

    <aside className="channel-sidebar">
      <button className="workspace-switch" onClick={() => {
        if (activeWorkspace) {
          setServerNameDraft(activeWorkspace.name)
          setServerTopicDraft(activeWorkspace.topic)
          setModal('server')
        }
      }}>
        <span><span className="workspace-glyph">{activeWorkspace?.name.slice(0, 1).toUpperCase() ?? 'D'}</span> {activeWorkspace?.name ?? 'Drocsid'}</span>
        <ChevronDown size={17}/>
      </button>
      <div className="sidebar-scroll">
        <div className="side-label">{t('textChannels')} <button title="Create channel" onClick={() => setModal('create-channel')}><Plus size={15}/></button></div>
        <div className="channel-list">{activeWorkspace?.channels.map(channel => <div className={`channel-row${activeChannel === channel ? ' selected' : ''}`} key={channel}>
          <button className={activeChannel === channel ? 'channel active' : 'channel'} onClick={() => setActiveChannel(channel)}>
            <Hash size={17}/><span>{channel}</span>
          </button>
          <button className="channel-delete" title={`Delete ${channel}`} onClick={() => removeChannel(channel)}><X size={13}/></button>
        </div>)}</div>
        <div className="side-label voice-label">{t('voiceRooms')} <button title="Voice rooms" onClick={() => toast('Voice rooms need a real-time voice server.')}><Plus size={15}/></button></div>
        <button className="voice-channel" onClick={() => toast('Voice chat is not connected yet. A voice server is still required.')}><Volume2 size={16}/> The Hangout</button>
        <div className="voice-hint"><span className="live-dot"/> {t('voicePreview')}</div>
      </div>
      <button className="profile-card" onClick={() => openSettings('profile')}>
        <div className="avatar me" style={{ background: profile.color }}>{(profile.name || 'You').slice(0, 2).toUpperCase()}<span className="status-dot"/></div>
        <div className="profile-meta"><b>{profile.name || 'You'}</b><small>{profile.customStatus || profile.status}</small></div>
        <Settings size={17} className="profile-settings-icon"/>
      </button>
    </aside>

    <main className="chat-panel">
      <header className="topbar">
        <div className="channel-heading"><Hash size={20}/><b>{activeChannel}</b><span className="topbar-separator"/><span className="channel-topic">{activeWorkspace?.topic}</span></div>
        <div className="top-actions">
          <button className="icon-button" title={t('notifications')} onClick={() => openSettings('notifications')}><Bell size={19}/></button>
          <button className="icon-button" title={t('showMemberList')} onClick={() => updatePreferences('showMembers', !showMembers)}><Inbox size={19}/></button>
          <button className="icon-button" title={t('quickSwitcher')} onClick={() => { setQuickSwitcherOpen(true); setQuickSwitcherQuery('') }}><Search size={19}/></button>
          <button className="icon-button" title={t('pinnedMessages')} onClick={() => setShowPinned(v => !v)}><Pin size={18}/></button>
          <div className="search-box message-search-box"><Search size={16}/><input value={messageSearch} onChange={e => setMessageSearch(e.target.value)} placeholder={t('searchMessages')} aria-label={t('searchMessages')}/></div>
          <div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchMembers')} aria-label={t('searchMembers')}/></div>
        </div>
      </header>
      <section className="messages-area">
        <div className="channel-intro">
          <div className="intro-hash"><Hash size={27}/></div>
          <h1>{t('welcome')} #{activeChannel}</h1>
          <p>{t('channelBeginning')} <b>#{activeChannel}</b>.</p>
          <span className="intro-line"/>
        </div>
        {showPinned && <div className="pinned-panel"><div className="pinned-panel-title"><Pin size={14}/> {t('pinnedMessages')} <button onClick={() => setShowPinned(false)}><X size={14}/></button></div>{pinnedItems.length === 0 ? <p>{t('noMessages')}</p> : pinnedItems.map(m => <button className="pinned-item" key={m.id} onClick={() => setShowPinned(false)}><b>{m.user}</b><span>{m.text}</span></button>)}</div>}
        <div className="message-list">
          {visibleMessages.map(message => <article className="message" key={message.id}>
            <div className="avatar" style={{ background: message.color }}>{message.initials}</div>
            <div className="message-body">
              <div className="message-meta"><b>{message.user}</b><time>{message.time}</time>
                <div className="message-actions">
                  <button title={t('copy')} onClick={() => void copyMessage(message)}><Copy size={13}/></button>
                  <button title={t('addReaction')} onClick={() => setReactionPickerFor(reactionPickerFor === message.id ? null : message.id)}><Smile size={13}/></button>
                  <button title={currentPins.includes(message.id) ? t('unpin') : t('pin')} onClick={() => togglePin(message)}><Pin size={13}/></button>
                  {message.local && <><button title={t('edit')} onClick={() => editMessage(message)}><Pencil size={13}/></button><button title={t('delete')} onClick={() => deleteMessage(message.id)}><Trash2 size={13}/></button></>}
                </div>
              </div>
              <p>{message.text}</p>
              {(message.reactions?.length ?? 0) > 0 && <div className="message-reactions">{message.reactions?.map(emoji => <button key={emoji} onClick={() => toggleReaction(message.id, emoji)}>{emoji}</button>)}</div>}
              {reactionPickerFor === message.id && <div className="emoji-picker reaction-picker">{emojiChoices.map(emoji => <button type="button" key={emoji} onClick={() => toggleReaction(message.id, emoji)}>{emoji}</button>)}</div>}
            </div>
          </article>)}
          {visibleMessages.length === 0 && <div className="empty-channel"><MessageSquare size={25}/><b>{messageSearch.trim() ? t('noSearchResults') : t('noMessages')}</b><span>{messageSearch.trim() ? t('searchMessages') : `${t('startConversation')} #${activeChannel}.`}</span></div>}
        </div>
      </section>
      {editingMessageId !== null && <div className="editing-banner"><span>{t('edit')} · #{activeChannel}</span><button type="button" onClick={() => { setEditingMessageId(null); setDraft('') }}>{t('cancelEdit')}</button></div>}
      <form className="composer" onSubmit={e => { e.preventDefault(); sendMessage() }}>
        <button type="button" className="composer-plus" title="Attachments" onClick={() => toast('File uploads will be added when storage and accounts are connected.')}><Plus size={20}/></button>
        <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={`Message #${activeChannel}`} aria-label="Write a message"/>
        <div className="emoji-anchor">
          <button type="button" className="composer-tool" title="Emoji" onClick={() => setShowEmojiPicker(v => !v)}><Smile size={19}/></button>
          {showEmojiPicker && <div className="emoji-picker">{emojiChoices.map(emoji => <button type="button" key={emoji} onClick={() => { setDraft(v => v + emoji); setShowEmojiPicker(false) }}>{emoji}</button>)}</div>}
        </div>
        <button type="submit" className="send-button" disabled={!draft.trim()} title={editingMessageId !== null ? t('saveEdit') : 'Send message'}>{editingMessageId !== null ? <Check size={17}/> : <Send size={17}/>}</button>
      </form>
      <div className="demo-note"><Sparkles size={13}/> {t('localPreviewNote')}</div>
    </main>

    {showMembers && <aside className="members-sidebar">
      <div className="members-title">{t('members')} — {filteredPeople.length}</div>
      <div className="member-group">{t('online')} — {filteredPeople.filter(p => p.status === 'Online').length}</div>
      {filteredPeople.map((person, index) => <div className="member" key={`${person.name}-${index}`}>
        <div className="avatar small" style={{ background: person.color }}>{person.name.slice(0, 2).toUpperCase()}<span className={`status-dot${person.status === 'Away' ? ' away' : ''}`}/></div>
        <span>{person.name}</span><span className="member-status">{person.status === 'Online' ? t('statusOnline') : person.status === 'Away' ? t('statusAway') : person.status === 'Do not disturb' ? t('statusDnd') : t('statusInvisible')}</span>
      </div>)}
      {filteredPeople.length === 0 && <p className="empty-search">No members found.</p>}
      <div className="member-footer"><Wifi size={14}/> {t('demoMembers')}</div>
    </aside>}

    <div className="voice-dock">
      <div className="voice-state"><span className="live-dot"/> {t('voiceNotConnected')}</div>
      <div className="voice-controls">
        <button className={muted ? 'dock-btn active' : 'dock-btn'} onClick={() => { setMuted(v => !v); toast(muted ? 'Microphone visual mute turned off.' : 'Microphone visual mute turned on. No voice connection is active.') }} title={t('microphonePreview')}>{muted ? <MicOff size={17}/> : <Mic size={17}/>}</button>
        <button className={deafened ? 'dock-btn active' : 'dock-btn'} onClick={() => { setDeafened(v => !v); toast(deafened ? 'Audio preview turned on.' : 'Audio preview muted. No voice connection is active.') }} title={t('audioPreview')}><Headphones size={17}/></button>
        <button className="dock-btn" onClick={() => toast('You are not connected to a voice room.')} title="Disconnect"><X size={17}/></button>
      </div>
    </div>

    {modal === 'settings' && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null) }}>
      <section className="settings-window" role="dialog" aria-modal="true" aria-label="User settings">
        <aside className="settings-nav">
          <div className="settings-nav-title">{t('userSettings')}</div>
          <button className={settingsTab === 'profile' ? 'settings-nav-item active' : 'settings-nav-item'} onClick={() => setSettingsTab('profile')}><UserRound size={16}/> {t('myProfile')}</button>
          <button className={settingsTab === 'appearance' ? 'settings-nav-item active' : 'settings-nav-item'} onClick={() => setSettingsTab('appearance')}><Palette size={16}/> {t('appearance')}</button>
          <button className={settingsTab === 'language' ? 'settings-nav-item active' : 'settings-nav-item'} onClick={() => setSettingsTab('language')}><Languages size={16}/> {t('languageRegion')}</button>
          <button className={settingsTab === 'notifications' ? 'settings-nav-item active' : 'settings-nav-item'} onClick={() => setSettingsTab('notifications')}><BellRing size={16}/> {t('notifications')}</button>
          <button className={settingsTab === 'privacy' ? 'settings-nav-item active' : 'settings-nav-item'} onClick={() => setSettingsTab('privacy')}><Shield size={16}/> {t('privacyActivity')}</button>
          <button className="settings-shortcut-link" onClick={() => setShortcutsOpen(true)}>{t('shortcuts')} · Ctrl + Shift + ?</button><div className="settings-nav-foot">DROCSID X · {t('preview')}</div>
        </aside>
        <div className="settings-content">
          <div className="settings-header"><div><span className="settings-kicker">{t('settings')}</span><h2>{settingsTab === 'profile' ? t('myProfile') : settingsTab === 'appearance' ? t('appearance') : settingsTab === 'language' ? t('languageRegion') : settingsTab === 'notifications' ? t('notifications') : t('privacyActivity')}</h2></div><button className="modal-close" onClick={() => setModal(null)} title="Close settings"><X size={19}/></button></div>
          {settingsTab === 'profile' && <div className="settings-section">
            <div className="profile-preview"><div className="profile-big-avatar" style={{ background: profile.color }}>{(profile.name || 'You').slice(0, 2).toUpperCase()}</div><div><b>{profile.name || 'You'}</b><span>{profile.status === 'Online' ? t('statusOnline') : profile.status === 'Away' ? t('statusAway') : profile.status === 'Do not disturb' ? t('statusDnd') : t('statusInvisible')} · {t('savedOnDevice')}</span></div></div>
            <label className="field-label">{t('displayName')}<input maxLength={24} value={profile.name} onChange={e => updateProfile('name', e.target.value)} placeholder="Your name"/></label>
            <label className="field-label">{t('customStatus')}<input maxLength={50} value={profile.customStatus} onChange={e => updateProfile('customStatus', e.target.value)} placeholder="What are you up to?"/></label>
            <label className="field-label">{t('status')}<select value={profile.status} onChange={e => updateProfile('status', e.target.value)}><option value="Online">{t('statusOnline')}</option><option value="Away">{t('statusAway')}</option><option value="Do not disturb">{t('statusDnd')}</option><option value="Invisible">{t('statusInvisible')}</option></select></label>
            <div className="field-label">{t('avatarColor')}<div className="avatar-colors">{['#b27d54', '#7667dc', '#398bd8', '#1ca68a', '#d45b88', '#d17b45'].map(color => <button type="button" key={color} aria-label={`Set avatar color ${color}`} className={profile.color === color ? 'avatar-color selected' : 'avatar-color'} style={{ background: color }} onClick={() => updateProfile('color', color)} />)}</div></div>
            <p className="settings-help">{t('localProfileHelp')}</p>
          </div>}
          {settingsTab === 'appearance' && <div className="settings-section">
            <div className="setting-block"><b>{t('theme')}</b><span>{t('themeHelp')}</span><div className="theme-choices">
              <button className={preferences.theme === 'midnight' ? 'theme-choice selected' : 'theme-choice'} onClick={() => updatePreferences('theme', 'midnight')}><span className="theme-swatch midnight-swatch"/>{t('midnight')}</button>
              <button className={preferences.theme === 'oled' ? 'theme-choice selected' : 'theme-choice'} onClick={() => updatePreferences('theme', 'oled')}><span className="theme-swatch oled-swatch"/>{t('oled')}</button>
              <button className={preferences.theme === 'light' ? 'theme-choice selected' : 'theme-choice'} onClick={() => updatePreferences('theme', 'light')}><span className="theme-swatch light-swatch"/>{t('light')}</button>
            </div></div>
            <div className="setting-block"><b>{t('accentColor')}</b><span>{t('accentHelp')}</span><div className="accent-choices">{accentChoices.map(color => <button type="button" key={color} aria-label={`Set accent ${color}`} className={preferences.accent === color ? 'accent-choice selected' : 'accent-choice'} style={{ background: color }} onClick={() => updatePreferences('accent', color)}>{preferences.accent === color && <Check size={15}/>}</button>)}</div></div>
            <label className="setting-toggle"><span><b>{t('compactLayout')}</b><small>{t('compactHelp')}</small></span><input type="checkbox" checked={preferences.compact} onChange={e => updatePreferences('compact', e.target.checked)}/><i/></label>
            <label className="setting-toggle"><span><b>{t('reduceMotion')}</b><small>{t('reduceMotionHelp')}</small></span><input type="checkbox" checked={preferences.reduceMotion} onChange={e => updatePreferences('reduceMotion', e.target.checked)}/><i/></label>
          </div>}
          {settingsTab === 'language' && <div className="settings-section">
            <div className="setting-block"><b>{t('interfaceLanguage')}</b><span>{t('languageHelp')}</span></div>
            <label className="field-label">{t('languageLabel')}<select value={preferences.language} onChange={e => updatePreferences('language', e.target.value as Preferences['language'])}><option value="en">English</option><option value="ru">Русский</option><option value="lt">Lietuvių</option></select></label>
            <label className="field-label">{t('timeFormat')}<select value={preferences.timeFormat} onChange={e => updatePreferences('timeFormat', e.target.value as Preferences['timeFormat'])}><option value="24h">{t('twentyFour')}</option><option value="12h">{t('twelve')}</option></select></label>
            <p className="settings-help">Drocsid X · English, Russian and Lithuanian are available in this preview.</p>
          </div>}
          {settingsTab === 'notifications' && <div className="settings-section">
            <div className="setting-block"><b>{t('notifications')}</b><span>{t('notificationOptions')}</span></div>
            <label className="setting-toggle"><span><b>{t('desktopNotifications')}</b><small>{t('desktopNotificationsHelp')}</small></span><input type="checkbox" checked={preferences.desktopNotifications} onChange={async e => {
              if (e.target.checked && 'Notification' in window) {
                const permission = await window.Notification.requestPermission()
                updatePreferences('desktopNotifications', permission === 'granted')
                if (permission !== 'granted') toast('Browser notification permission was not granted.')
              } else updatePreferences('desktopNotifications', false)
            }}/><i/></label>
            <label className="setting-toggle"><span><b>{t('soundEffects')}</b><small>{t('soundEffectsHelp')}</small></span><input type="checkbox" checked={preferences.soundEffects} onChange={e => updatePreferences('soundEffects', e.target.checked)}/><i/></label>
            <p className="settings-help">{t('notificationHelp')}</p>
          </div>}
          {settingsTab === 'privacy' && <div className="settings-section">
            <div className="setting-block"><b>{t('privacyControls')}</b><span>{t('privacyHelp')}</span></div>
            <label className="setting-toggle"><span><b>{t('showMemberList')}</b><small>{t('showMemberListHelp')}</small></span><input type="checkbox" checked={preferences.showMembers} onChange={e => updatePreferences('showMembers', e.target.checked)}/><i/></label>
            <label className="setting-toggle"><span><b>{t('showActivityButton')}</b><small>{t('showActivityHelp')}</small></span><input type="checkbox" checked={preferences.showActivity} onChange={e => updatePreferences('showActivity', e.target.checked)}/><i/></label>
            <div className="privacy-note"><Shield size={18}/><span><b>{t('noAccount')}</b><small>{t('noAccountDetails')}</small></span></div>
          </div>}
          <div className="settings-footer"><span>{t('autoSave')}</span><button className="primary-button" onClick={() => setModal(null)}>{t('done')}</button></div>
        </div>
      </section>
    </div>}

    {modal === 'server' && activeWorkspace && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null) }}>
      <section className="simple-modal" role="dialog" aria-modal="true" aria-label="Server settings">
        <div className="simple-modal-header"><div><span className="settings-kicker">{t('workspace')}</span><h2>{t('serverSettings')}</h2></div><button className="modal-close" onClick={() => setModal(null)}><X size={19}/></button></div>
        <label className="field-label">{t('serverName')}<input maxLength={32} value={serverNameDraft} onChange={e => setServerNameDraft(e.target.value)}/></label>
        <label className="field-label">{t('serverDescription')}<input maxLength={90} value={serverTopicDraft} onChange={e => setServerTopicDraft(e.target.value)}/></label>
        <div className="simple-modal-actions"><button className="danger-button" onClick={deleteWorkspace}>{t('deleteServer')}</button><button className="primary-button" onClick={saveWorkspaceSettings}>{t('saveChanges')}</button></div>
        <p className="settings-help">{t('serverLocalHelp')}</p>
      </section>
    </div>}

    {modal === 'create-channel' && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null) }}>
      <section className="simple-modal" role="dialog" aria-modal="true" aria-label="Create channel">
        <div className="simple-modal-header"><div><span className="settings-kicker">{t('newChannelKicker')}</span><h2>{t('newChannel')}</h2></div><button className="modal-close" onClick={() => setModal(null)}><X size={19}/></button></div>
        <label className="field-label">{t('channelName')}<input autoFocus maxLength={32} value={channelNameDraft} onChange={e => setChannelNameDraft(e.target.value)} placeholder="e.g. clips-and-memes"/></label>
        <p className="settings-help">{t('createChannelHelp')}</p>
        <div className="simple-modal-actions"><button className="secondary-button" onClick={() => setModal(null)}>{t('cancel')}</button><button className="primary-button" onClick={createChannel}>{t('create')}</button></div>
      </section>
    </div>}

    {modal === 'create-server' && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null) }}>
      <section className="simple-modal" role="dialog" aria-modal="true" aria-label="Create server">
        <div className="simple-modal-header"><div><span className="settings-kicker">{t('newWorkspaceKicker')}</span><h2>{t('newWorkspace')}</h2></div><button className="modal-close" onClick={() => setModal(null)}><X size={19}/></button></div>
        <label className="field-label">{t('serverName')}<input autoFocus maxLength={32} value={newServerDraft} onChange={e => setNewServerDraft(e.target.value)} placeholder="My community"/></label>
        <p className="settings-help">{t('createServerHelp')}</p>
        <div className="simple-modal-actions"><button className="secondary-button" onClick={() => setModal(null)}>{t('cancel')}</button><button className="primary-button" onClick={createWorkspace}>{t('create')}</button></div>
      </section>
    </div>}

    {quickSwitcherOpen && <div className="quick-switcher-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setQuickSwitcherOpen(false) }}>
      <section className="quick-switcher" role="dialog" aria-modal="true" aria-label={t('quickSwitcher')}>
        <div className="quick-switcher-input"><Search size={18}/><input autoFocus value={quickSwitcherQuery} onChange={e => setQuickSwitcherQuery(e.target.value)} placeholder={t('findChannelOrServer')}/><kbd>ESC</kbd></div>
        <div className="quick-switcher-results">{workspaces.flatMap(workspace => workspace.channels.map(channel => ({ workspace, channel }))).filter(item => (item.workspace.name + ' ' + item.channel).toLowerCase().includes(quickSwitcherQuery.toLowerCase())).map(item => <button key={item.workspace.id + ':' + item.channel} onClick={() => jumpToChannel(item.workspace.id, item.channel)}><span className="quick-result-glyph">#</span><span><b>{item.channel}</b><small>{item.workspace.name}</small></span></button>)}</div>
      </section>
    </div>}
    {shortcutsOpen && <div className="quick-switcher-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShortcutsOpen(false) }}>
      <section className="shortcuts-dialog" role="dialog" aria-modal="true" aria-label={t('shortcuts')}>
        <div className="simple-modal-header"><div><span className="settings-kicker">DROCSID X</span><h2>{t('shortcuts')}</h2></div><button className="modal-close" onClick={() => setShortcutsOpen(false)}><X size={19}/></button></div>
        <p className="settings-help">{t('shortcutsHelp')}</p>
        <div className="shortcut-row"><span>{t('quickSwitcher')}</span><kbd>Ctrl</kbd><b>+</b><kbd>K</kbd></div>
        <div className="shortcut-row"><span>{t('showMemberList')}</span><kbd>Ctrl</kbd><b>+</b><kbd>Shift</kbd><b>+</b><kbd>M</kbd></div>
        <div className="shortcut-row"><span>{t('shortcuts')}</span><kbd>Ctrl</kbd><b>+</b><kbd>Shift</kbd><b>+</b><kbd>?</kbd></div>
        <div className="simple-modal-actions"><button className="primary-button" onClick={() => setShortcutsOpen(false)}>{t('done')}</button></div>
      </section>
    </div>}
    {notice && <div className="toast">{notice}</div>}
  </div>
}

export default App
