/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useReducer } from 'react'

const KEY = 'fitdiet:v1'
const id = () => crypto.randomUUID()
const day = () => new Date().toISOString().slice(0, 10)
const offsetDay = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
const food = (name, quantity, calories, protein, carbs, fat) => ({ id: id(), name, quantity, calories, protein, carbs, fat })
const line = text => ({ id: id(), text })

export function calculateCalories(p) {
  const base = p.sex === 'male' ? 10 * p.weight + 6.25 * p.height - 5 * p.age + 5 : 10 * p.weight + 6.25 * p.height - 5 * p.age - 161
  const multiplier = { sedentario: 1.2, leggero: 1.375, medio: 1.55, alto: 1.725 }[p.activity] || 1.375
  const adjustment = { dimagrire: -400, mantenere: 0, 'aumentare massa': 300 }[p.goal] || 0
  return Math.max(1200, Math.round((base * multiplier + adjustment) / 10) * 10)
}

export function createFreshState() {
  const profile = { name: 'Giulia', age: 31, sex: 'female', height: 168, weight: 68.4, goalWeight: 62, goal: 'dimagrire', activity: 'leggero', meals: 5 }
  return {
    profile, settings: { waterGoal: 2000, glassSize: 250 }, isDemo: true,
    dailyLogs: { [day()]: { water: 1250, meals: {
      Colazione: [food('Yogurt greco e mirtilli', '180 g', 210, 18, 24, 5), food('Caffè macchiato', '1 tazza', 35, 2, 3, 2)],
      Pranzo: [food('Bowl di farro e verdure', '320 g', 485, 22, 64, 16)],
      Cena: [], Spuntini: [food('Mandorle', '20 g', 116, 4, 4, 10)]
    } } },
    dietPlan: {
      'Colazione': [line('Yogurt greco con avena'), line('Frutta fresca di stagione')],
      'Spuntino mattina': [line('Una manciata di frutta secca')],
      'Pranzo': [line('Cereali integrali e verdure'), line('Una fonte proteica leggera')],
      'Spuntino pomeriggio': [line('Frutta o yogurt naturale')],
      'Cena': [line('Proteine magre con verdure'), line('Pane integrale o patate')]
    },
    weightEntries: [{ id: id(), date: offsetDay(-18), weight: 70.2 }, { id: id(), date: offsetDay(-12), weight: 69.7 }, { id: id(), date: offsetDay(-7), weight: 69.1 }, { id: id(), date: day(), weight: 68.4 }]
  }
}
function emptyLog() { return { water: 0, meals: { Colazione: [], Pranzo: [], Cena: [], Spuntini: [] } } }
function ensureLog(state, date) { return state.dailyLogs[date] || emptyLog() }
function reducer(state, action) {
  switch (action.type) {
    case 'SET_WATER': return { ...state, dailyLogs: { ...state.dailyLogs, [action.date]: { ...ensureLog(state, action.date), water: Math.max(0, action.water) } } }
    case 'ADD_FOOD': { const log = ensureLog(state, action.date); return { ...state, dailyLogs: { ...state.dailyLogs, [action.date]: { ...log, meals: { ...log.meals, [action.meal]: [...(log.meals[action.meal] || []), action.food] } } } } }
    case 'EDIT_FOOD': { const log = ensureLog(state, action.date); return { ...state, dailyLogs: { ...state.dailyLogs, [action.date]: { ...log, meals: { ...log.meals, [action.meal]: log.meals[action.meal].map(f => f.id === action.food.id ? action.food : f) } } } } }
    case 'DELETE_FOOD': { const log = ensureLog(state, action.date); return { ...state, dailyLogs: { ...state.dailyLogs, [action.date]: { ...log, meals: { ...log.meals, [action.meal]: log.meals[action.meal].filter(f => f.id !== action.id) } } } } }
    case 'ADD_PLAN_ITEM': return { ...state, dietPlan: { ...state.dietPlan, [action.meal]: [...(state.dietPlan[action.meal] || []), line(action.text)] } }
    case 'DELETE_PLAN_ITEM': return { ...state, dietPlan: { ...state.dietPlan, [action.meal]: state.dietPlan[action.meal].filter(x => x.id !== action.id) } }
    case 'ADD_WEIGHT': return { ...state, weightEntries: [...state.weightEntries.filter(e => e.date !== action.entry.date), action.entry].sort((a, b) => a.date.localeCompare(b.date)) }
    case 'DELETE_WEIGHT': return { ...state, weightEntries: state.weightEntries.filter(e => e.id !== action.id) }
    case 'SAVE_PROFILE': return state.isDemo
      ? { ...createFreshState(), profile: action.profile, isDemo: false, dailyLogs: {}, weightEntries: [{ id: id(), date: day(), weight: action.profile.weight }] }
      : { ...state, profile: action.profile }
    case 'RESET': return createFreshState()
    default: return state
  }
}
const Context = createContext()
function load() { try { const saved = localStorage.getItem(KEY); return saved ? JSON.parse(saved) : createFreshState() } catch { return createFreshState() } }
export function AppProvider({ children }) { const [state, dispatch] = useReducer(reducer, undefined, load); useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* Storage can be unavailable in private contexts. */ } }, [state]); return <Context.Provider value={{ state, dispatch }}>{children}</Context.Provider> }
export function useApp() { return useContext(Context) }
