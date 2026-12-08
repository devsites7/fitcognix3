import type { Diet } from '../data/foods'
import type { Goal, Level } from '../data/programmes'

export type Lang = 'en' | 'hi' | 'kn'
export type Role = 'member' | 'trainer' | 'admin'
export type Gender = 'male' | 'female' | 'other'
export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner'

export interface Profile {
  id: string
  name: string
  phone: string
  gender: Gender
  age: number
  heightCm: number
  weightKg: number
  goal: Goal
  level: Level
  diet: Diet
  parq: Record<string, boolean>
  doctorFlag: boolean
  onboarded: boolean
  memberCode: string
  branchId: string
  joined: string
  programmeId: string
  trainerId: string
  targetKcal: number
  targetProtein: number
  waterGoal: number
}

export interface SetEntry { reps: number; kg: number }
export interface WorkoutLog {
  id: string
  date: string
  programmeId: string
  dayName: string
  minutes: number
  entries: { ex: string; sets: SetEntry[] }[]
}

export interface MealLog { id: string; date: string; slot: MealSlot; foodId: string; qty: number }

export interface BodyEntry {
  date: string
  weightKg: number
  waistCm?: number
  neckCm?: number
  hipCm?: number
  chestCm?: number
  armCm?: number
  thighCm?: number
}

export interface Photo { id: string; date: string; label: string; dataUrl: string }

export type ClassType = 'Yoga' | 'Zumba' | 'Dance' | 'Karate' | 'Kickboxing' | 'CrossFit' | 'HIIT' | 'Cardio' | 'PT'
export interface ClassSession {
  id: string
  type: ClassType
  title: string
  trainerId: string
  weekday: number
  time: string
  minutes: number
  capacity: number
  booked: string[]
  waitlist: string[]
  room: string
  /** studio | online | hybrid — online/hybrid classes have a live video room (Phase 4) */
  mode?: import('./live').ClassMode
}

export interface Trainer { id: string; name: string; speciality: string; branchId: string; rating: number; years: number }
export interface Branch { id: string; name: string; city: string }

export interface Plan { id: string; name: string; months: number; price: number; kind: 'membership' | 'pt'; sessions?: number; perks: string[] }
export interface Payment { id: string; date: string; planId: string; amount: number; method: string; ref: string; status: 'paid' | 'failed'; invoiceNo: string }
export interface Membership { planId: string; start: string; end: string; status: 'active' | 'frozen' | 'expired'; frozenFrom?: string; frozenDays?: number; ptLeft: number }

export interface RosterMember {
  id: string
  name: string
  phone: string
  gender: Gender
  goal: Goal
  planId: string
  joined: string
  expires: string
  lastVisit: string
  visits30: number
  trainerId: string
  branchId: string
  due: number
  startWeight: number
  currentWeight: number
  programmeId?: string
  targetKcal?: number
  targetProtein?: number
}

export interface AIPlan {
  id: string
  kind: 'workout' | 'diet'
  memberId: string
  title: string
  content: string
  createdAt: string
  provider: string
  review: 'pending' | 'approved' | 'changes'
  /** Set when the plan was assigned from the plan library */
  templateId?: string
  reviewer?: string
  note?: string
}

export interface ChatMsg { role: 'user' | 'assistant'; text: string; ts: string; provider?: string; flags?: string[] }
export interface SessionNote { id: string; trainerId: string; memberId: string; date: string; kind: string; notes: string }
export interface Challenge { id: string; days: number; title: string; metric: string; joinedOn?: string; doneDays: number; lastCheck?: string }

export interface ReadinessCheckin { date: string; sleepH: number; soreness: number; energy: number; stress: number }
export interface ProgressReport { id: string; date: string; provider: string; text: string; score: number; shared?: boolean }

export interface State {
  version: number
  role: Role
  lang: Lang
  theme: 'dark' | 'light'
  profile: Profile
  workouts: WorkoutLog[]
  meals: MealLog[]
  water: Record<string, number>
  body: BodyEntry[]
  classes: ClassSession[]
  membership: Membership
  payments: Payment[]
  roster: RosterMember[]
  aiPlans: AIPlan[]
  chat: ChatMsg[]
  sessions: SessionNote[]
  challenges: Challenge[]
  checkins: string[]
  branchId: string
  /** Daily readiness check-ins (Phase 3). Optional so v4 saves keep working. */
  readiness?: ReadinessCheckin[]
  /** AI-written progress reports (Phase 3). */
  reports?: ProgressReport[]
  /** Trainer-approved plan library (Phase 3). Seeded from data/library.ts when missing. */
  library?: import('../data/library').PlanTemplate[]
  /** Consent to process health data (DPDP). Device sync only runs while this is true. */
  healthConsent?: boolean
  /** Camera form-check sessions (Phase 4) */
  formSessions?: FormSessionLog[]
  /** Daily device data (Health Connect / Apple Health / file import) */
  wearables?: import('./wearables').WearableDay[]
}

export interface FormSessionLog {
  id: string
  date: string
  exercise: import('./formEngine').FormExerciseId
  reps: number
  goodReps: number
  avgTempoS: number | null
  holdS: number
  topFault: string | null
}
