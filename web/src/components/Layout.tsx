import { useState, type ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpenCheck, BrainCircuit, CalendarDays, ClipboardList, Cpu, CreditCard, Dumbbell, Gauge, LayoutDashboard, Menu, MessageSquareText, Moon, ScanLine, Settings, Sun, TrendingUp, Trophy, UtensilsCrossed,
} from 'lucide-react'
import { useStore, update } from '../lib/store'
import { useT, LANG_LABEL, type TKey } from '../lib/i18n'
import type { Lang, Role } from '../lib/types'
import { BRANCHES } from '../data/seed'

interface NavItem { to: string; key: TKey; icon: typeof Gauge; roles?: Role[] }

const MEMBER: NavItem[] = [
  { to: '/', key: 'nav.home', icon: Gauge },
  { to: '/train', key: 'nav.train', icon: Dumbbell },
  { to: '/nutrition', key: 'nav.nutrition', icon: UtensilsCrossed },
  { to: '/progress', key: 'nav.progress', icon: TrendingUp },
  { to: '/insights', key: 'nav.insights', icon: BrainCircuit },
  { to: '/classes', key: 'nav.classes', icon: CalendarDays },
  { to: '/coach', key: 'nav.coach', icon: MessageSquareText },
  { to: '/membership', key: 'nav.membership', icon: CreditCard },
  { to: '/community', key: 'nav.community', icon: Trophy },
  { to: '/form-check', key: 'nav.formcheck', icon: ScanLine },
]
const STUDIO: NavItem[] = [
  { to: '/trainer', key: 'nav.trainer', icon: ClipboardList, roles: ['trainer', 'admin'] },
  { to: '/library', key: 'nav.library', icon: BookOpenCheck, roles: ['trainer', 'admin'] },
  { to: '/admin', key: 'nav.admin', icon: LayoutDashboard, roles: ['admin'] },
]
const SYSTEM: NavItem[] = [
  { to: '/settings', key: 'nav.settings', icon: Settings },
  { to: '/settings/ai', key: 'nav.providers', icon: Cpu },
]

const TABS: Record<Role, string[]> = {
  member: ['/', '/train', '/nutrition', '/coach'],
  trainer: ['/trainer', '/library', '/classes', '/progress'],
  admin: ['/admin', '/trainer', '/classes', '/settings/ai'],
}

const ALL = [...MEMBER, ...STUDIO, ...SYSTEM]

export function Layout({ children }: { children: ReactNode }) {
  const t = useT()
  const role = useStore((s) => s.role)
  const theme = useStore((s) => s.theme)
  const lang = useStore((s) => s.lang)
  const branchId = useStore((s) => s.branchId)
  const nav = useNavigate()
  const loc = useLocation()
  const [sheet, setSheet] = useState(false)
  const current = [...ALL].sort((a, b) => b.to.length - a.to.length).find((n) => (n.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(n.to)))
  const wide = loc.pathname.startsWith('/admin') || loc.pathname.startsWith('/classes')

  const setRole = (r: Role) => {
    update((s) => { s.role = r })
    nav(r === 'member' ? '/' : r === 'trainer' ? '/trainer' : '/admin')
  }

  const link = (n: NavItem) => (
    <NavLink key={n.to} to={n.to} end={n.to === '/' || n.to === '/settings'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
      <n.icon strokeWidth={1.8} /> {t(n.key)}
    </NavLink>
  )

  return (
    <div className="shell">
      <aside className="sidenav">
        <div className="brand">
          <div className="brand-mark">F</div>
          <div className="brand-name">FitCognix</div>
        </div>
        <div className="nav-group">{t('nav.member')}</div>
        {MEMBER.map(link)}
        {role !== 'member' && <div className="nav-group">{t('nav.studio')}</div>}
        {STUDIO.filter((n) => n.roles!.includes(role)).map(link)}
        <div className="nav-group">{t('nav.settings')}</div>
        {SYSTEM.map(link)}
        <div className="sidenav-foot">
          FitCognix Vidyanagar<br />Hubballi, Karnataka
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-title">{current ? t(current.key) : 'FitCognix'}</div>
          <div className="topbar-right">
            {role === 'admin' && (
              <select className="select topbar-hide-m" style={{ width: 170, height: 32 }} value={branchId} onChange={(e) => update((s) => { s.branchId = e.target.value })} aria-label="Branch">
                <option value="all">All branches</option>
                {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}, {b.city}</option>)}
              </select>
            )}
            <select className="select" style={{ width: 'auto', height: 32 }} value={lang} onChange={(e) => update((s) => { s.lang = e.target.value as Lang })} aria-label={t('common.language')}>
              {(Object.keys(LANG_LABEL) as Lang[]).map((l) => <option key={l} value={l}>{LANG_LABEL[l]}</option>)}
            </select>
            <select className="select only-m" style={{ width: 'auto', height: 32 }} value={role} onChange={(e) => setRole(e.target.value as Role)} aria-label="Role">
              {(['member', 'trainer', 'admin'] as Role[]).map((r) => <option key={r} value={r}>{t(`role.${r}` as TKey)}</option>)}
            </select>
            <div className="seg topbar-hide-m" aria-label="Role">
              {(['member', 'trainer', 'admin'] as Role[]).map((r) => (
                <button key={r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>{t(`role.${r}` as TKey)}</button>
              ))}
            </div>
            <button className="btn ghost icon" aria-label="Toggle theme" onClick={() => update((s) => { s.theme = s.theme === 'dark' ? 'light' : 'dark' })}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>
        <main className={`content ${wide ? 'wide' : ''}`} key={loc.pathname}>
          <div className="fade-in">{children}</div>
        </main>
      </div>

      <nav className="tabbar">
        {TABS[role].map((to) => {
          const n = ALL.find((x) => x.to === to)!
          return (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              <n.icon strokeWidth={1.8} />{t(n.key)}
            </NavLink>
          )
        })}
        <button onClick={() => setSheet(true)}><Menu strokeWidth={1.8} />{t('nav.more')}</button>
      </nav>
      {sheet && (
        <>
          <div className="sheet-back" onClick={() => setSheet(false)} />
          <div className="sheet" onClick={() => setSheet(false)}>
            {[...MEMBER, ...STUDIO.filter((n) => n.roles!.includes(role)), ...SYSTEM].filter((n) => !TABS[role].includes(n.to)).map((n) => (
              <NavLink key={n.to} to={n.to}><n.icon strokeWidth={1.8} />{t(n.key)}</NavLink>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
