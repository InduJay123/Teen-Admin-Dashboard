import {useCallback,useEffect,useMemo,useState} from 'react'
import {CalendarClock,ChevronLeft,ChevronRight,Globe2,LoaderCircle,LogOut,MessageCircle,MessagesSquare,Phone,RefreshCw,Search,Users} from 'lucide-react'
import {supabase} from './lib/supabase'
import logo from './assets/logo.jpeg'

const fmt=v=>v?new Intl.DateTimeFormat('en-LK',{dateStyle:'medium',timeStyle:'short'}).format(new Date(v)):'—'
const statusClass={pending:'bg-amber-50 text-amber-700',confirmed:'bg-blue-50 text-blue-700',completed:'bg-emerald-50 text-emerald-700',cancelled:'bg-rose-50 text-rose-700'}

function Login(){
  const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[busy,setBusy]=useState(false);const[error,setError]=useState('')
  async function submit(e){e.preventDefault();setBusy(true);setError('');const{error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)setError(error.message);setBusy(false)}
  return <main className="flex min-h-screen items-center justify-center bg-slate-950 p-4"><form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"><p className="text-sm font-bold uppercase tracking-[.2em] text-indigo-600">Teen Academy</p><h1 className="mt-2 text-3xl font-bold">Admin dashboard</h1><p className="mt-2 text-sm text-slate-500">Sign in to view conversations and meetings.</p><label className="mt-7 block text-sm font-medium">Email<input className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label className="mt-4 block text-sm font-medium">Password<input className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<button disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white disabled:opacity-60">{busy&&<LoaderCircle className="animate-spin" size={18}/>}Sign in</button></form></main>
}

function Stat({label,value,icon:Icon}){return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div><div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><Icon size={22}/></div></div></div>}

function Conversations({rows,loading}){
  const[q,setQ]=useState('');const[selected,setSelected]=useState(null);const[messages,setMessages]=useState([]);const[busy,setBusy]=useState(false);const[error,setError]=useState('')
  const filtered=useMemo(()=>{const x=q.toLowerCase().trim();return !x?rows:rows.filter(r=>[r.contact_name,r.phone_number,r.summary,r.latest_user_message].filter(Boolean).some(v=>String(v).toLowerCase().includes(x)))},[rows,q])
  useEffect(()=>{if(!selected&&rows[0])setSelected(rows[0].phone_number)},[rows,selected])
  useEffect(()=>{let stop=false;async function run(){if(!selected)return;setBusy(true);setError('');const{data,error}=await supabase.from('chat_messages').select('id,user_message,bot_reply,created_at').eq('phone_number',selected).order('created_at',{ascending:true});if(!stop){if(error)setError(error.message);else setMessages(data||[]);setBusy(false)}}run();return()=>{stop=true}},[selected])
  const current=rows.find(r=>r.phone_number===selected)
  return (
  <div className="grid min-h-[620px] overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-[360px_1fr]">
    <aside className="border-b lg:border-b-0 lg:border-r">
      <div className="border-b p-4">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3">
          <Search size={17} className="text-slate-400"/>
          <input className="w-full bg-transparent py-2.5 text-sm outline-none" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search conversations"/>
        </div>
      </div>
      <div className="max-h-[560px] overflow-y-auto">{loading?<div className="flex justify-center p-8">
        <LoaderCircle className="animate-spin"/>
        </div>:filtered.map(r=>
          <button key={r.phone_number} onClick={()=>setSelected(r.phone_number)} className={`w-full border-b p-4 text-left ${selected===r.phone_number?'bg-indigo-50':'hover:bg-slate-50'}`}>
            <div className="flex justify-between gap-3">
              <div className="min-w-0"><p className="truncate font-semibold">{r.contact_name||(r.channel==='website'?'Website visitor':r.phone_number)}</p>
                <p className="truncate text-xs text-slate-400">{r.phone_number}</p>
              </div>
              <span className="flex h-fit items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs">{r.channel==='website'?<Globe2 size={12}/>:<Phone size={12}/>} {r.channel||'whatsapp'}</span>
            </div>
            <p className="mt-3 line-clamp-2 text-sm text-slate-600">{r.summary||r.latest_user_message||'No summary yet'}</p>
            <p className="mt-2 text-xs text-slate-400">{fmt(r.last_message_at)}</p>
          </button>)}
      </div></aside><section className="flex min-w-0 flex-col">{!current?<div className="flex flex-1 items-center justify-center text-slate-400">Select a conversation</div>:<><header className="border-b p-5"><h2 className="text-lg font-bold">{current.contact_name||(current.channel==='website'?'Website visitor':current.phone_number)}</h2><p className="text-sm text-slate-500">{current.phone_number}</p><div className="mt-4 rounded-xl bg-amber-50 p-4"><p className="text-xs font-bold uppercase text-amber-700">Conversation summary</p><p className="mt-2 text-sm leading-6">{current.summary||'No summary available'}</p></div></header><div className="flex-1 overflow-y-auto bg-slate-50 p-5">{busy?<div className="flex justify-center p-8"><LoaderCircle className="animate-spin"/></div>:error?<p className="rounded-xl bg-rose-50 p-3 text-rose-700">{error}</p>:<div className="space-y-5">{messages.map(m=><div key={m.id} className="space-y-3"><div className="ml-auto max-w-[82%] rounded-2xl rounded-br-md bg-indigo-600 px-4 py-3 text-sm leading-6 text-white">{m.user_message}</div><div className="max-w-[82%] whitespace-pre-wrap rounded-2xl rounded-bl-md border bg-white px-4 py-3 text-sm leading-6">{m.bot_reply}</div><p className="text-center text-xs text-slate-400">{fmt(m.created_at)}</p></div>)}</div>}</div></>}</section></div>
  )
}

function Meetings({ rows, onUpdate, loading }) {
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  const pageSize = 20;

  const filtered = useMemo(() => {
    const searchText = q.toLowerCase().trim();

    return rows.filter((row) => {
      const matchesSearch =
        !searchText ||
        [
          row.student_name,
          row.contact_name,
          row.contact_phone,
          row.whatsapp_phone,
          row.preferred_time_text,
          row.status,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchText),
          );

      const matchesStatus =
        statusFilter === 'all' || row.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [rows, q, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize),
  );

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    return filtered.slice(start, end);
  }, [filtered, page]);

  useEffect(() => {
    setPage(1);
  }, [q, statusFilter]);

  async function change(id, status) {
    setBusy(id);
    setError('');

    const { data, error } = await supabase
      .from('meeting_requests')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      setError(error.message);
    } else {
      onUpdate(data);
    }

    setBusy(null);
  }

  function sourceLabel(row) {
    return row.whatsapp_phone?.startsWith('web:')
      ? 'Website'
      : 'WhatsApp';
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Scheduled meetings
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review and update meeting requests.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3">
            <Search size={17} className="text-slate-400" />

            <input
              className="w-full bg-transparent py-2.5 text-sm outline-none sm:w-64"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search meetings"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="m-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex justify-center p-12 text-slate-400">
          <LoaderCircle className="animate-spin" />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-[1100px] w-full border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Student
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Age
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Contact
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Coordinator name
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Preferred time
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Source
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Created
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-900">
                        {row.student_name || 'Not provided'}
                      </div>

                      <div className="mt-1 max-w-52 truncate text-xs text-slate-400">
                        {row.whatsapp_phone}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {row.student_age || '—'}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      <a
                        href={`tel:${row.contact_phone}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {row.contact_phone || '—'}
                      </a>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {row.contact_name || '—'}
                    </td>

                    <td className="max-w-64 px-4 py-4 text-sm text-slate-700">
                      <div className="line-clamp-2">
                        {row.preferred_time_text || '—'}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          sourceLabel(row) === 'Website'
                            ? 'bg-violet-50 text-violet-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {sourceLabel(row)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">
                      {fmt(row.created_at)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex min-w-40 items-center gap-2">
                        <select
                          disabled={busy === row.id}
                          value={row.status}
                          onChange={(event) =>
                            change(row.id, event.target.value)
                          }
                          className={`w-full rounded-xl border px-3 py-2 text-sm font-medium capitalize outline-none focus:ring-4 ${
                            statusClass[row.status] ||
                            'border-slate-200 bg-slate-100 text-slate-700'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">
                            Confirmed
                          </option>
                          <option value="completed">
                            Completed
                          </option>
                          <option value="cancelled">
                            Cancelled
                          </option>
                        </select>

                        {busy === row.id && (
                          <LoaderCircle
                            className="shrink-0 animate-spin text-indigo-600"
                            size={18}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="p-12 text-center text-sm text-slate-500">
              No meeting requests found.
            </div>
          )}

          {filtered.length > 0 && (
            <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing{' '}
                <span className="font-semibold text-slate-700">
                  {(page - 1) * pageSize + 1}
                </span>{' '}
                to{' '}
                <span className="font-semibold text-slate-700">
                  {Math.min(page * pageSize, filtered.length)}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-slate-700">
                  {filtered.length}
                </span>{' '}
                meetings
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() =>
                    setPage((current) =>
                      Math.max(1, current - 1),
                    )
                  }
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1),
                    )
                  }
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default function App(){
  const[session,setSession]=useState(null),[authLoading,setAuthLoading]=useState(true),[view,setView]=useState('conversations'),[conversations,setConversations]=useState([]),[meetings,setMeetings]=useState([]),[counts,setCounts]=useState({conversations:0,messages:0,pending:0,meetings:0}),[loading,setLoading]=useState(false),[error,setError]=useState('')
  useEffect(()=>{supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthLoading(false)});
  const{data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>{setSession(s);setAuthLoading(false)});return()=>subscription.unsubscribe()},[])
  const load=useCallback(async()=>{if(!session)return;setLoading(true);setError('');
    const [c,m,cc,mc,pc]=await Promise.all([supabase.from('chat_conversations').select('*').order('last_message_at',{ascending:false}),supabase.from('meeting_requests').select('*').order('created_at',{ascending:false}),supabase.from('chat_conversations').select('*',{count:'exact',head:true}),supabase.from('chat_messages').select('*',{count:'exact',head:true}),supabase.from('meeting_requests').select('*',{count:'exact',head:true}).eq('status','pending')]);const e=c.error||m.error||cc.error||mc.error||pc.error;if(e)setError(e.message);else{setConversations(c.data||[]);setMeetings(m.data||[]);setCounts({conversations:cc.count||0,messages:mc.count||0,pending:pc.count||0,meetings:(m.data||[]).length})}setLoading(false)},[session])
  useEffect(()=>{load()},[load])
  useEffect(()=>{if(!session)return;
    const ch=supabase.channel('admin-live').on('postgres_changes',{event:'*',schema:'public',table:'chat_conversations'},load).on('postgres_changes',{event:'*',schema:'public',table:'meeting_requests'},load).subscribe();return()=>supabase.removeChannel(ch)},[session,load])
  if(authLoading)return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
    <LoaderCircle className="animate-spin"/>
  </div>
  if(!session)return <Login/>
  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-slate-950 text-white lg:block">
        <div className="border-b border-white/10 p-6 text-center">
          <img
            src={logo}
            alt="Teen Academy"
            className="mx-auto h-16 w-auto object-contain"
          />

          <h1 className="mt-4 text-xl font-bold">
            Admin dashboard
          </h1>
        </div>
        <nav className="space-y-2 p-4">
          <button onClick={()=>setView('conversations')} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 ${view==='conversations'?'bg-indigo-600':'hover:bg-white/10'}`}>
            <MessagesSquare size={18}/> Conversations
          </button>
          <button onClick={()=>setView('meetings')} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 ${view==='meetings'?'bg-indigo-600':'hover:bg-white/10'}`}>
            <CalendarClock size={18}/> Meetings
          </button>
        </nav>
        <button onClick={()=>supabase.auth.signOut()} className="absolute bottom-4 left-4 right-4 flex items-center gap-2 rounded-xl px-4 py-3 text-slate-300 hover:bg-white/10">
          <LogOut size={18}/> Sign out
        </button>
        </aside>
        <div className="lg:pl-64">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-sm text-slate-500">Teen Master of Business Programme</p>
              <h2 className="text-xl font-bold">{view==='conversations'?'Conversation centre':'Meeting requests'}</h2>
            </div>
            <div className="flex gap-2">
              <button className="rounded-xl border p-2 lg:hidden" onClick={()=>setView('conversations')}>
                <MessageCircle size={18}/>
              </button>
              <button className="rounded-xl border p-2 lg:hidden" onClick={()=>setView('meetings')}>
                <CalendarClock size={18}/>
              </button>
              <button onClick={load} className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm">
                <RefreshCw size={17} className={loading?'animate-spin':''}/> Refresh
              </button>
            </div>
          </header>
          <main className="space-y-6 p-4 sm:p-6 lg:p-8">{error&&<p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Conversations" value={counts.conversations} icon={Users}/>
            <Stat label="Messages" value={counts.messages} icon={MessagesSquare}/>
            <Stat label="Pending meetings" value={counts.pending} icon={CalendarClock}/>
            <Stat label="All meetings" value={counts.meetings} icon={CalendarClock}/>
          </section>{view==='conversations'?<Conversations rows={conversations} loading={loading}/>:<Meetings rows={meetings} loading={loading} onUpdate={u=>{setMeetings(x=>x.map(r=>r.id===u.id?u:r));load()}}/>}
        </main>
      </div>
    </div>)
}
