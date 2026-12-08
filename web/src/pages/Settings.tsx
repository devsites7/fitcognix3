import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Cpu, Database, RotateCcw, ShieldCheck, UserRound } from 'lucide-react'
import { resetDemo, update, useStore } from '../lib/store'
import { LANG_LABEL, useT } from '../lib/i18n'
import { PageHead, Seg, Switch, toast } from '../components/ui'
import type { Lang } from '../lib/types'

export default function Settings() {
  const t = useT()
  const nav = useNavigate()
  const s = useStore((x) => x)
  const [p, setP] = useState({ name: s.profile.name, phone: s.profile.phone, targetKcal: s.profile.targetKcal, targetProtein: s.profile.targetProtein, waterGoal: s.profile.waterGoal })
  return (
    <div>
      <PageHead eyebrow="Account" title={t('nav.settings')} />
      <div className="grid g12">
        <div className="card span-7">
          <div className="card-title mb"><UserRound /> Profile & targets</div>
          <div className="grid g2">
            <label className="field"><span className="label">{t('onb.name')}</span><input className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
            <label className="field"><span className="label">{t('onb.phone')}</span><input className="input" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></label>
            <label className="field"><span className="label">Daily calories</span><input className="input" type="number" step={50} value={p.targetKcal} onChange={(e) => setP({ ...p, targetKcal: +e.target.value })} /></label>
            <label className="field"><span className="label">Daily protein (g)</span><input className="input" type="number" value={p.targetProtein} onChange={(e) => setP({ ...p, targetProtein: +e.target.value })} /></label>
            <label className="field"><span className="label">Water goal (glasses)</span><input className="input" type="number" min={4} max={16} value={p.waterGoal} onChange={(e) => setP({ ...p, waterGoal: +e.target.value })} /></label>
          </div>
          <button className="btn primary mt" onClick={() => { update((x) => { Object.assign(x.profile, p) }); toast('Saved') }}>{t('common.save')}</button>
        </div>
        <div className="card span-5">
          <div className="card-title mb">App</div>
          <div className="stack">
            <div className="row between"><span>{t('common.language')}</span><Seg<Lang> value={s.lang} onChange={(l) => update((x) => { x.lang = l })} options={(Object.keys(LANG_LABEL) as Lang[]).map((l) => ({ v: l, label: LANG_LABEL[l] }))} /></div>
            <div className="row between"><span>{t('common.theme')}</span><Seg value={s.theme} onChange={(v) => update((x) => { x.theme = v })} options={[{ v: 'dark', label: 'Dark' }, { v: 'light', label: 'Light' }]} /></div>
          </div>
          <div className="divider" />
          <Link to="/settings/ai" className="row between" style={{ padding: '6px 0' }}><span className="row"><Cpu size={18} /> AI providers & failover</span><ArrowRight size={16} /></Link>
        </div>
        <div className="card span-7">
          <div className="card-title mb"><ShieldCheck /> Privacy</div>
          <p className="muted">In this demo everything — logs, measurements, progress photos — stays in this browser. Nothing is uploaded except the text you send to the AI coach (and a food photo, if you use photo logging) to the provider you enabled.</p>
          <div className="row between mt"><span>Health-data consent <span className="faint small">· device sync (steps, sleep, resting HR)</span></span><Switch on={!!s.healthConsent} onChange={(v) => { update((x) => { x.healthConsent = v; if (!v) x.wearables = [] }); toast(v ? 'Consent recorded' : 'Consent withdrawn — device data deleted') }} /></div>
          {s.profile.doctorFlag && <div className="note warn mt"><ShieldCheck />Your health questionnaire asked us to check with a doctor first. Your trainer can see this.</div>}
        </div>
        <div className="card span-5">
          <div className="card-title mb"><Database /> Demo data</div>
          <div className="stack">
            <button className="btn" onClick={() => { update((x) => { x.profile.onboarded = false }); nav('/welcome') }}>Run onboarding as a new member</button>
            <button className="btn danger" onClick={() => { if (confirm('Reset all demo data on this device?')) { resetDemo(); toast('Demo data restored') } }}><RotateCcw /> Reset demo data</button>
          </div>
        </div>
      </div>
    </div>
  )
}
