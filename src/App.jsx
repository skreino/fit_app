import { useMemo, useState } from 'react'
import {
  Apple, ArrowLeft, ArrowRight, CalendarDays, Check, ChevronRight,
  CircleUserRound, Database, Droplets, Flame, Home, Leaf, LoaderCircle, Minus, NotebookPen,
  Pencil, Plus, RotateCcw, Salad, Scale, Search, Sparkles, Target, Trash2, TrendingDown,
  X
} from 'lucide-react'
import { AppProvider, calculateCalories, useApp } from './store'
import { searchFoods } from './services/foodApi'

const tabs = [
  ['home', 'Home', Home],
  ['diary', 'Diario', NotebookPen],
  ['diet', 'Dieta', Salad],
  ['progress', 'Progressi', TrendingDown],
  ['profile', 'Profilo', CircleUserRound],
]
const meals = ['Colazione', 'Pranzo', 'Cena', 'Spuntini']
const dietMeals = ['Colazione', 'Spuntino mattina', 'Pranzo', 'Spuntino pomeriggio', 'Cena']
const today = () => new Date().toISOString().slice(0, 10)
const clamp = (n, min, max) => Math.min(Math.max(n, min), max)
const formatDay = (date) => new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`))
const shiftDay = (date, by) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() + by); return d.toISOString().slice(0, 10) }

function Card({ children, className = '' }) { return <section className={`card ${className}`}>{children}</section> }
function IconButton({ children, className = '', ...props }) { return <button className={`icon-btn ${className}`} {...props}>{children}</button> }
function ProgressBar({ value, color = 'bg-sage' }) { return <div className="h-2 overflow-hidden rounded-full bg-mist"><div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${clamp(value, 0, 100)}%` }} /></div> }
function Tag({ children }) { return <span className="rounded-full bg-mist px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-forest/65">{children}</span> }
function Empty({ children }) { return <p className="rounded-2xl border border-dashed border-sage/30 px-4 py-5 text-center text-sm text-forest/45">{children}</p> }

function Sheet({ title, children, onClose }) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-forest/25 backdrop-blur-[2px]" onMouseDown={onClose}>
    <section className="sheet max-h-[90vh] w-full max-w-[480px] overflow-y-auto" onMouseDown={(e) => e.stopPropagation()}>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-forest/5 bg-cream/95 px-5 py-4 backdrop-blur">
        <h2 className="font-display text-xl font-bold text-forest">{title}</h2>
        <IconButton onClick={onClose}><X size={18} /></IconButton>
      </div>
      <div className="p-5">{children}</div>
    </section>
  </div>
}

function Field({ label, ...props }) {
  return <label className="block"><span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.14em] text-forest/50">{label}</span><input className="input" {...props} /></label>
}
function SelectField({ label, children, ...props }) {
  return <label className="block"><span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.14em] text-forest/50">{label}</span><select className="input" {...props}>{children}</select></label>
}

function Header({ eyebrow, title, action }) {
  return <header className="mb-6 flex items-end justify-between">
    <div><p className="eyebrow">{eyebrow}</p><h1 className="font-display text-[30px] font-bold leading-none text-forest">{title}</h1></div>{action}
  </header>
}

function Ring({ value, consumed, target }) {
  const pct = clamp((value / target) * 100, 0, 100)
  return <div className="relative grid h-[178px] w-[178px] place-items-center">
    <svg className="-rotate-90" width="178" height="178" viewBox="0 0 178 178">
      <circle cx="89" cy="89" r="76" fill="none" stroke="#e8ecdf" strokeWidth="13" />
      <circle cx="89" cy="89" r="76" fill="none" stroke="#789477" strokeWidth="13" strokeLinecap="round" pathLength="100" strokeDasharray={`${pct} 100`} />
    </svg>
    <div className="absolute text-center"><Flame className="mx-auto mb-1 text-citrus" size={20} fill="currentColor" /><p className="font-display text-[38px] font-bold leading-none text-forest">{Math.max(target - consumed, 0)}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[.2em] text-forest/45">kcal rimaste</p></div>
  </div>
}

function calcTotals(log) {
  return Object.values(log?.meals || {}).flat().reduce((a, f) => ({
    calories: a.calories + Number(f.calories || 0), protein: a.protein + Number(f.protein || 0),
    carbs: a.carbs + Number(f.carbs || 0), fat: a.fat + Number(f.fat || 0)
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 })
}

function Dashboard({ setTab, openOnboarding }) {
  const { state, dispatch } = useApp()
  const log = state.dailyLogs[today()] || { meals: {}, water: 0 }
  const totals = calcTotals(log)
  const target = calculateCalories(state.profile)
  const latest = state.weightEntries.at(-1)?.weight || state.profile.weight
  const water = log.water || 0
  const macro = [{ name: 'Proteine', value: totals.protein, goal: 120, color: 'bg-sage' }, { name: 'Carbo', value: totals.carbs, goal: 220, color: 'bg-citrus' }, { name: 'Grassi', value: totals.fat, goal: 65, color: 'bg-clay' }]
  return <>
    <div className="mb-7 flex items-center justify-between">
      <div><p className="eyebrow capitalize">{formatDay(today())}, oggi</p><h1 className="font-display text-[32px] font-bold leading-tight text-forest">Ciao, {state.profile.name}</h1><p className="text-sm text-forest/55">Ogni pasto conta.</p></div>
      <div className="grid h-12 w-12 place-items-center rounded-full bg-sage text-cream shadow-soft"><Leaf size={20} /></div>
    </div>
    {state.isDemo && <button onClick={openOnboarding} className="demo-banner mb-5 text-left">
      <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-forest/50">Modalità anteprima</p><p className="mt-1 font-display text-lg font-bold text-forest">Rendi FitDiet davvero tua</p><p className="text-xs text-forest/60">Imposta il tuo obiettivo in meno di 2 minuti.</p></div><ChevronRight size={20} />
    </button>}
    <Card className="relative mb-4 overflow-hidden p-5">
      <div className="absolute -right-14 -top-14 h-36 w-36 rounded-full bg-lime/25 blur-2xl" />
      <div className="mb-4 flex items-center justify-between"><div><Tag>Bilancio di oggi</Tag><p className="mt-3 text-sm text-forest/55"><b className="text-forest">{totals.calories}</b> di {target} kcal consumate</p></div><Target className="text-sage" size={24} /></div>
      <div className="flex justify-center"><Ring value={totals.calories} consumed={totals.calories} target={target} /></div>
      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-forest/5 pt-4 text-center">
        <div><p className="metric">{totals.calories}</p><p className="micro">consumate</p></div><div><p className="metric">{target}</p><p className="micro">obiettivo</p></div><div><p className="metric">{Math.max(target - totals.calories, 0)}</p><p className="micro">rimaste</p></div>
      </div>
    </Card>
    <div className="mb-4 grid grid-cols-3 gap-2">
      {macro.map(m => <Card key={m.name} className="p-3"><p className="mb-2 text-[11px] font-bold text-forest/60">{m.name}</p><p className="font-display text-xl font-bold text-forest">{m.value}<span className="text-xs text-forest/40">g</span></p><ProgressBar value={m.value / m.goal * 100} color={m.color} /></Card>)}
    </div>
    <div className="mb-4 grid grid-cols-2 gap-3">
      <Card className="p-4"><div className="mb-3 flex items-center justify-between"><Droplets className="text-water" size={22} /><div className="flex gap-1"><button aria-label="Rimuovi un bicchiere" onClick={() => dispatch({ type: 'SET_WATER', date: today(), water: water - 250 })} className="mini-add !px-2"><Minus size={14} /></button><button onClick={() => dispatch({ type: 'SET_WATER', date: today(), water: water + 250 })} className="mini-add"><Plus size={14} /> bicchiere</button></div></div><p className="font-display text-2xl font-bold text-forest">{water / 1000}<span className="text-sm text-forest/40"> / 2 L</span></p><ProgressBar value={water / 20} color="bg-water" /></Card>
      <Card className="p-4"><div className="mb-4 flex items-center justify-between"><Scale className="text-clay" size={22} /><span className="micro">peso attuale</span></div><p className="font-display text-2xl font-bold text-forest">{latest}<span className="text-sm text-forest/40"> kg</span></p><button onClick={() => setTab('progress')} className="mt-2 text-xs font-bold text-sage">Vedi progressi</button></Card>
    </div>
    <Card className="relative overflow-hidden bg-forest p-5 text-cream">
      <Sparkles className="absolute right-4 top-4 text-lime/70" size={22} /><p className="eyebrow !text-lime/70">Promemoria gentile</p><p className="mt-2 max-w-[230px] font-display text-[22px] font-bold leading-tight">Piccoli progressi, grande risultato.</p><p className="mt-2 text-xs text-cream/60">La costanza vale più della perfezione.</p>
    </Card>
  </>
}

function FoodSearch({ onSelect, onManual }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle')
  const runSearch = async (e) => {
    e.preventDefault()
    if (query.trim().length < 3) return setStatus('short')
    setStatus('loading')
    try {
      const foods = await searchFoods(query)
      setResults(foods)
      setStatus(foods.length ? 'ready' : 'empty')
    } catch {
      setStatus('error')
    }
  }
  return <div>
    <div className="mb-4 rounded-2xl bg-mist/70 p-4"><div className="mb-2 flex items-center gap-2 text-sage"><Database size={17} /><p className="text-xs font-bold uppercase tracking-widest">Libreria alimenti</p></div><p className="text-xs leading-relaxed text-forest/55">Cerca un prodotto e compila calorie e macro automaticamente. Potrai correggere ogni valore prima di salvarlo.</p></div>
    <form className="flex gap-2" onSubmit={runSearch}><input autoFocus className="input" value={query} onChange={e => setQuery(e.target.value)} placeholder="es. yogurt greco, pasta, avena..." /><button aria-label="Cerca alimento" className="primary !px-4"><Search size={18} /></button></form>
    {status === 'short' && <p className="mt-3 text-xs text-clay">Scrivi almeno 3 caratteri per iniziare la ricerca.</p>}
    {status === 'loading' && <div className="flex items-center justify-center gap-2 py-8 text-sm text-sage"><LoaderCircle className="animate-spin" size={18} /> Cerco nella libreria...</div>}
    {status === 'empty' && <Empty>Nessun prodotto trovato. Prova una ricerca più semplice.</Empty>}
    {status === 'error' && <p className="mt-4 rounded-xl bg-clay/10 p-3 text-xs text-clay">La libreria non è raggiungibile in questo momento. Puoi continuare manualmente.</p>}
    {results.length > 0 && <div className="mt-4 max-h-[42vh] space-y-2 overflow-y-auto pr-1">{results.map(food => <button key={food.id} type="button" onClick={() => onSelect(food)} className="food-result">
      {food.image ? <img src={food.image} alt="" className="h-12 w-12 rounded-xl object-contain bg-white" /> : <div className="grid h-12 w-12 place-items-center rounded-xl bg-lime/35"><Apple size={18} className="text-sage" /></div>}
      <div className="min-w-0 flex-1 text-left"><p className="truncate text-sm font-bold text-forest">{food.name}</p><p className="truncate text-xs text-forest/45">{food.brand || food.source} · {food.calories} kcal / 100 g</p></div><ChevronRight size={16} className="shrink-0 text-sage" />
    </button>)}</div>}
    <button onClick={onManual} type="button" className="secondary mt-4 w-full">Inserisci manualmente</button>
    <p className="mt-3 text-center text-[10px] text-forest/35">Prodotti da <a className="underline" href="https://world.openfoodfacts.org" target="_blank" rel="noreferrer">Open Food Facts</a> · <a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL</a></p>
  </div>
}

function FoodForm({ initial, meal, date, onClose }) {
  const { dispatch } = useApp()
  const [form, setForm] = useState(initial || { name: '', quantity: '', calories: '', protein: '', carbs: '', fat: '' })
  const [mode, setMode] = useState(initial ? 'form' : 'search')
  const [libraryFood, setLibraryFood] = useState(null)
  const set = (k, v) => {
    if (k === 'quantity' && libraryFood) {
      const grams = Number.parseFloat(v) || 0
      const scaled = key => Math.round((libraryFood[key] * grams / 100) * 10) / 10
      return setForm({ ...form, quantity: v, calories: Math.round(scaled('calories')), protein: scaled('protein'), carbs: scaled('carbs'), fat: scaled('fat') })
    }
    setForm({ ...form, [k]: v })
  }
  const selectFood = (food) => {
    setLibraryFood(food)
    setForm({ name: food.name, quantity: '100', calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat, source: food.source })
    setMode('form')
  }
  const submit = (e) => { e.preventDefault(); dispatch({ type: initial ? 'EDIT_FOOD' : 'ADD_FOOD', date, meal, food: { ...form, quantity: `${form.quantity}${libraryFood && !String(form.quantity).includes('g') ? ' g' : ''}`, id: initial?.id || crypto.randomUUID() } }); onClose() }
  if (mode === 'search') return <FoodSearch onSelect={selectFood} onManual={() => setMode('form')} />
  return <form className="space-y-3" onSubmit={submit}>
    {!initial && <button type="button" onClick={() => setMode('search')} className="mb-1 flex items-center gap-2 text-xs font-bold text-sage"><ArrowLeft size={14} /> Torna alla libreria</button>}
    <Field label="Alimento" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="es. Yogurt greco" />
    <div className="grid grid-cols-2 gap-3"><Field label="Quantità" required value={form.quantity} onChange={e => set('quantity', e.target.value)} placeholder="es. 150 g" /><Field label="Calorie" required type="number" value={form.calories} onChange={e => set('calories', e.target.value)} /></div>
    <div className="grid grid-cols-3 gap-3"><Field label="Proteine" type="number" step=".1" value={form.protein} onChange={e => set('protein', e.target.value)} /><Field label="Carbo" type="number" step=".1" value={form.carbs} onChange={e => set('carbs', e.target.value)} /><Field label="Grassi" type="number" step=".1" value={form.fat} onChange={e => set('fat', e.target.value)} /></div>
    <button className="primary w-full">{initial ? 'Salva modifiche' : 'Aggiungi al diario'}</button>
  </form>
}

function Diary() {
  const { state, dispatch } = useApp()
  const [date, setDate] = useState(today())
  const [editing, setEditing] = useState(null)
  const log = state.dailyLogs[date] || { meals: {}, water: 0 }
  const totals = calcTotals(log)
  return <>
    <Header eyebrow="Il tuo ritmo quotidiano" title="Diario" action={<CalendarDays className="text-sage" />} />
    <div className="mb-5 flex items-center justify-between rounded-2xl bg-white/70 p-2 shadow-soft"><IconButton onClick={() => setDate(shiftDay(date, -1))}><ArrowLeft size={17} /></IconButton><div className="text-center"><p className="text-sm font-bold capitalize text-forest">{date === today() ? 'Oggi' : formatDay(date)}</p><p className="micro">{totals.calories} kcal registrate</p></div><IconButton disabled={date === today()} onClick={() => setDate(shiftDay(date, 1))}><ArrowRight size={17} /></IconButton></div>
    <Card className="mb-4 flex justify-between p-4"><div><p className="micro">Calorie</p><p className="metric">{totals.calories}</p></div><div><p className="micro">Proteine</p><p className="metric">{totals.protein}g</p></div><div><p className="micro">Carbo</p><p className="metric">{totals.carbs}g</p></div><div><p className="micro">Grassi</p><p className="metric">{totals.fat}g</p></div></Card>
    <div className="space-y-3">{meals.map(meal => {
      const foods = log.meals?.[meal] || []
      return <Card key={meal} className="p-4">
        <div className="mb-3 flex items-center justify-between"><div><p className="font-display text-lg font-bold text-forest">{meal}</p><p className="micro">{foods.reduce((n, f) => n + Number(f.calories), 0)} kcal</p></div><IconButton onClick={() => setEditing({ meal, date })}><Plus size={17} /></IconButton></div>
        {foods.length ? <div className="space-y-2">{foods.map(f => <div key={f.id} className="group flex items-center justify-between rounded-xl bg-mist/55 p-3"><div><p className="text-sm font-bold text-forest">{f.name}</p><p className="text-xs text-forest/45">{f.quantity} · {f.calories} kcal</p></div><div className="flex gap-1"><button onClick={() => setEditing({ ...f, meal, date })} className="food-action"><Pencil size={13} /></button><button onClick={() => dispatch({ type: 'DELETE_FOOD', date, meal, id: f.id })} className="food-action text-clay"><Trash2 size={13} /></button></div></div>)}</div> : <Empty>Nessun alimento aggiunto</Empty>}
      </Card>
    })}</div>
    {editing && <Sheet title={editing.id ? 'Modifica alimento' : `Aggiungi a ${editing.meal}`} onClose={() => setEditing(null)}><FoodForm initial={editing.id ? editing : null} meal={editing.meal} date={editing.date} onClose={() => setEditing(null)} /></Sheet>}
  </>
}

function DietPlan() {
  const { state, dispatch } = useApp()
  const [adding, setAdding] = useState(null)
  const [text, setText] = useState('')
  const add = (e) => { e.preventDefault(); if (text.trim()) dispatch({ type: 'ADD_PLAN_ITEM', meal: adding, text: text.trim() }); setText(''); setAdding(null) }
  return <>
    <Header eyebrow="La tua guida flessibile" title="Piano dieta" action={<Apple className="text-sage" />} />
    <p className="mb-5 text-sm leading-relaxed text-forest/55">Una traccia semplice per le tue giornate. Modificala liberamente: il piano deve adattarsi alla tua vita.</p>
    <div className="space-y-3">{dietMeals.map((meal, i) => <Card key={meal} className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-forest/5 px-4 py-3"><div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-lime/35 font-display text-sm font-bold text-forest">{String(i + 1).padStart(2, '0')}</span><p className="font-display text-lg font-bold text-forest">{meal}</p></div><IconButton onClick={() => setAdding(meal)}><Plus size={16} /></IconButton></div>
      <div className="space-y-1 p-3">{state.dietPlan[meal]?.map(item => <div key={item.id} className="flex items-center justify-between rounded-xl px-2 py-2 hover:bg-mist/50"><div className="flex items-center gap-2"><Check className="text-sage" size={15} /><p className="text-sm text-forest/70">{item.text}</p></div><button onClick={() => dispatch({ type: 'DELETE_PLAN_ITEM', meal, id: item.id })} className="food-action text-clay"><Trash2 size={13} /></button></div>)}</div>
    </Card>)}</div>
    {adding && <Sheet title={`Aggiungi a ${adding}`} onClose={() => setAdding(null)}><form onSubmit={add}><Field autoFocus label="Alimento o nota" value={text} onChange={e => setText(e.target.value)} placeholder="es. Frutta fresca di stagione" /><button className="primary mt-4 w-full">Aggiungi al piano</button></form></Sheet>}
  </>
}

function WeightChart({ entries }) {
  if (entries.length < 2) return <Empty>Aggiungi almeno due pesate per vedere il trend</Empty>
  const width = 320, height = 130, pad = 12, weights = entries.map(e => Number(e.weight)), min = Math.min(...weights) - .5, max = Math.max(...weights) + .5
  const points = weights.map((w, i) => `${pad + i * (width - pad * 2) / (weights.length - 1)},${pad + (max - w) * (height - pad * 2) / (max - min)}`).join(' ')
  return <svg className="w-full overflow-visible" viewBox={`0 0 ${width} ${height}`}><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#a8bf85" stopOpacity=".35" /><stop offset="1" stopColor="#a8bf85" stopOpacity="0" /></linearGradient></defs><polyline points={`${pad},${height - pad} ${points} ${width - pad},${height - pad}`} fill="url(#area)" stroke="none" /><polyline points={points} fill="none" stroke="#789477" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />{points.split(' ').map((p, i) => { const [cx, cy] = p.split(','); return <circle key={i} cx={cx} cy={cy} r="4" fill="#fffdf8" stroke="#789477" strokeWidth="3" /> })}</svg>
}

function Progress() {
  const { state, dispatch } = useApp()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ date: today(), weight: '' })
  const entries = state.weightEntries
  const initial = entries[0]?.weight || state.profile.weight, current = entries.at(-1)?.weight || initial, goal = state.profile.goalWeight
  const lost = (Number(initial) - Number(current)).toFixed(1)
  const submit = (e) => { e.preventDefault(); dispatch({ type: 'ADD_WEIGHT', entry: { ...form, id: crypto.randomUUID(), weight: Number(form.weight) } }); setOpen(false); setForm({ date: today(), weight: '' }) }
  return <>
    <Header eyebrow="La costanza prende forma" title="Progressi" action={<IconButton onClick={() => setOpen(true)}><Plus size={18} /></IconButton>} />
    <Card className="mb-4 overflow-hidden bg-forest p-5 text-cream"><p className="eyebrow !text-lime/70">Il tuo percorso</p><div className="mt-3 flex items-end gap-2"><p className="font-display text-5xl font-bold">{current}</p><p className="mb-1 text-sm text-cream/55">kg attuali</p></div><p className="mt-3 text-sm text-cream/70">{Number(lost) >= 0 ? `${lost} kg persi dall'inizio. Continua così.` : `${Math.abs(lost)} kg guadagnati dall'inizio.`}</p></Card>
    <div className="mb-4 grid grid-cols-3 gap-2"><Card className="p-3"><p className="micro">Inizio</p><p className="metric">{initial} kg</p></Card><Card className="p-3"><p className="micro">Ora</p><p className="metric">{current} kg</p></Card><Card className="p-3"><p className="micro">Obiettivo</p><p className="metric">{goal} kg</p></Card></div>
    <Card className="mb-4 p-4"><div className="mb-3 flex items-center justify-between"><p className="font-display text-lg font-bold text-forest">Andamento</p><Tag>ultime pesate</Tag></div><WeightChart entries={entries} /></Card>
    <Card className="p-4"><p className="mb-3 font-display text-lg font-bold text-forest">Storico pesate</p><div className="space-y-2">{[...entries].reverse().map(e => <div key={e.id} className="flex items-center justify-between rounded-xl bg-mist/55 p-3"><p className="text-sm capitalize text-forest/60">{formatDay(e.date)}</p><div className="flex items-center gap-3"><b className="text-sm text-forest">{e.weight} kg</b><button onClick={() => dispatch({ type: 'DELETE_WEIGHT', id: e.id })} className="food-action text-clay"><Trash2 size={13} /></button></div></div>)}</div></Card>
    {open && <Sheet title="Registra il peso" onClose={() => setOpen(false)}><form className="space-y-3" onSubmit={submit}><Field label="Data" type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /><Field label="Peso in kg" type="number" step=".1" required value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} placeholder="es. 68.5" /><button className="primary w-full">Salva pesata</button></form></Sheet>}
  </>
}

function Profile({ openOnboarding }) {
  const { state, dispatch } = useApp()
  const p = state.profile
  const rows = [['Età', `${p.age} anni`], ['Sesso', p.sex === 'male' ? 'Uomo' : 'Donna'], ['Altezza', `${p.height} cm`], ['Peso obiettivo', `${p.goalWeight} kg`], ['Obiettivo', p.goal], ['Attività', p.activity], ['Pasti al giorno', p.meals]]
  return <>
    <Header eyebrow="Il tuo spazio personale" title="Profilo" action={<CircleUserRound className="text-sage" />} />
    <Card className="mb-4 flex items-center gap-4 p-5"><div className="grid h-16 w-16 place-items-center rounded-full bg-lime/45 font-display text-2xl font-bold text-forest">{p.name.charAt(0)}</div><div><h2 className="font-display text-2xl font-bold text-forest">{p.name}</h2><p className="text-sm text-forest/50">{state.isDemo ? 'Profilo dimostrativo' : 'Il tuo profilo FitDiet'}</p></div></Card>
    <Card className="mb-4 p-4"><div className="mb-3 flex items-center justify-between"><p className="font-display text-lg font-bold text-forest">I tuoi dati</p><button onClick={openOnboarding} className="text-xs font-bold text-sage">Modifica</button></div>{rows.map(([a, b]) => <div key={a} className="flex justify-between border-t border-forest/5 py-3 text-sm"><span className="text-forest/45">{a}</span><b className="capitalize text-forest">{b}</b></div>)}</Card>
    <Card className="mb-4 p-4"><p className="font-display text-lg font-bold text-forest">Target stimato</p><p className="mt-1 font-display text-3xl font-bold text-sage">{calculateCalories(p)} <span className="text-sm">kcal</span></p><p className="mt-2 text-xs leading-relaxed text-forest/45">Stima orientativa basata sui dati del profilo. Non sostituisce il parere di un professionista.</p></Card>
    <button onClick={() => { if (confirm('Vuoi davvero ripristinare i dati demo?')) dispatch({ type: 'RESET' }) }} className="flex w-full items-center justify-center gap-2 py-4 text-sm font-bold text-clay"><RotateCcw size={16} /> Ripristina dati demo</button>
  </>
}

function Onboarding({ onClose }) {
  const { state, dispatch } = useApp()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ ...state.profile })
  const set = (key, value) => setForm({ ...form, [key]: value })
  const done = () => { dispatch({ type: 'SAVE_PROFILE', profile: { ...form, age: +form.age, height: +form.height, weight: +form.weight, goalWeight: +form.goalWeight, meals: +form.meals } }); onClose() }
  return <div className="fixed inset-0 z-50 overflow-y-auto bg-cream">
    <div className="mx-auto min-h-full max-w-[480px] px-5 py-7">
      <div className="mb-8 flex justify-between"><div className="flex gap-1.5">{[0, 1, 2].map(i => <span key={i} className={`h-1.5 w-10 rounded-full ${i <= step ? 'bg-sage' : 'bg-mist'}`} />)}</div><button onClick={onClose} className="text-xs font-bold text-forest/50">Chiudi</button></div>
      <div className="mb-7 grid h-14 w-14 place-items-center rounded-2xl bg-sage text-cream shadow-soft"><Leaf size={25} /></div>
      {step === 0 && <><p className="eyebrow">Partiamo da te</p><h1 className="onboarding-title">Come possiamo chiamarti?</h1><p className="onboarding-copy">Pochi dati ci aiutano a creare una stima adatta al tuo percorso.</p><div className="mt-8 space-y-4"><Field label="Il tuo nome" value={form.name} onChange={e => set('name', e.target.value)} /><div className="grid grid-cols-2 gap-3"><Field label="Età" type="number" value={form.age} onChange={e => set('age', e.target.value)} /><SelectField label="Sesso" value={form.sex} onChange={e => set('sex', e.target.value)}><option value="female">Donna</option><option value="male">Uomo</option></SelectField></div><Field label="Altezza in cm" type="number" value={form.height} onChange={e => set('height', e.target.value)} /></div></>}
      {step === 1 && <><p className="eyebrow">Il tuo traguardo</p><h1 className="onboarding-title">Dove vuoi arrivare?</h1><p className="onboarding-copy">Niente corse. Scegliamo una direzione sostenibile.</p><div className="mt-8 space-y-4"><div className="grid grid-cols-2 gap-3"><Field label="Peso attuale kg" type="number" step=".1" value={form.weight} onChange={e => set('weight', e.target.value)} /><Field label="Peso obiettivo kg" type="number" step=".1" value={form.goalWeight} onChange={e => set('goalWeight', e.target.value)} /></div><SelectField label="Obiettivo" value={form.goal} onChange={e => set('goal', e.target.value)}><option value="dimagrire">Dimagrire</option><option value="mantenere">Mantenere</option><option value="aumentare massa">Aumentare massa</option></SelectField></div></>}
      {step === 2 && <><p className="eyebrow">Ultimi dettagli</p><h1 className="onboarding-title">Costruiamo il tuo ritmo.</h1><p className="onboarding-copy">La stima resterà sempre modificabile dal profilo.</p><div className="mt-8 space-y-4"><SelectField label="Livello attività" value={form.activity} onChange={e => set('activity', e.target.value)}><option value="sedentario">Sedentario</option><option value="leggero">Leggero</option><option value="medio">Medio</option><option value="alto">Alto</option></SelectField><SelectField label="Pasti al giorno" value={form.meals} onChange={e => set('meals', e.target.value)}>{[3, 4, 5, 6].map(n => <option key={n}>{n}</option>)}</SelectField><Card className="mt-5 bg-mist/70 p-4"><p className="micro">La tua stima giornaliera</p><p className="mt-1 font-display text-3xl font-bold text-sage">{calculateCalories(form)} kcal</p><p className="mt-2 text-xs text-forest/45">Valore orientativo, non è una prescrizione medica.</p></Card></div></>}
      <div className="mt-10 flex gap-3">{step > 0 && <button onClick={() => setStep(step - 1)} className="secondary flex-1">Indietro</button>}<button onClick={() => step < 2 ? setStep(step + 1) : done()} className="primary flex-1">{step < 2 ? 'Continua' : 'Inizia ora'}</button></div>
    </div>
  </div>
}

function AppContent() {
  const [tab, setTab] = useState('home')
  const [onboarding, setOnboarding] = useState(false)
  const screen = useMemo(() => ({ home: <Dashboard setTab={setTab} openOnboarding={() => setOnboarding(true)} />, diary: <Diary />, diet: <DietPlan />, progress: <Progress />, profile: <Profile openOnboarding={() => setOnboarding(true)} /> })[tab], [tab])
  return <main className="app-shell"><div className="content">{screen}</div><nav className="bottom-nav">{tabs.map(([id, label, Icon]) => <button key={id} onClick={() => setTab(id)} className={`nav-item ${tab === id ? 'active' : ''}`}><Icon size={19} strokeWidth={tab === id ? 2.8 : 2} /><span>{label}</span></button>)}</nav>{onboarding && <Onboarding onClose={() => setOnboarding(false)} />}</main>
}

export default function App() { return <AppProvider><AppContent /></AppProvider> }
