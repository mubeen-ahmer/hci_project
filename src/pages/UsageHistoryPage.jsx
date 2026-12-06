// talkboard/src/pages/UsageHistoryPage.jsx
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import Field from '../components/Field'
import StateBlock from '../components/StateBlock'
import LoginRequired from '../components/LoginRequired'
import { useAuthStore } from '../store/useAuthStore'
import { getWeeks } from '../lib/weeks'
import { flushUsage } from '../lib/usageQueue'
import { friendlyError } from '../lib/errors'
import * as api from '../lib/api'

function UsageHistory() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ur' ? 'ur' : 'en'
  const navigate = useNavigate()
  const weeks = useMemo(() => getWeeks(8, lang), [lang])
  const [week, setWeek] = useState(weeks[0].value)
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | empty | error
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      await flushUsage()
      const data = await api.fetchWeeklyUsage(week)
      setRows(data)
      setStatus(data.length ? 'ready' : 'empty')
    } catch (err) {
      setError(friendlyError(err))
      setStatus('error')
    }
  }, [week])

  useEffect(() => { load() }, [load])

  const total = rows.reduce((sum, r) => sum + r.uses, 0)

  return (
    <Screen title={t('history.title')} role={t('history.role')} onBack={() => navigate('/caregiver')}>
      <div className="stack" style={{ gap: 6 }}>
        <h2 className="section-title">{t('history.heading')}</h2>
        <p className="hint">{t('history.hint')}</p>
      </div>
      <Field as="select" label={t('history.week')} value={week} onChange={(e) => setWeek(e.target.value)}>
        {weeks.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
      </Field>

      {status === 'loading' && (
        <div aria-busy="true" aria-label={t('history.loading')}>
          <div className="stack" style={{ gap: 12 }}>
            <div className="skeleton" style={{ height: 76 }} />
            {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 52 }} />)}
          </div>
          <p className="caption" style={{ textAlign: 'center', marginTop: 12 }}>{t('history.loading')}</p>
        </div>
      )}

      {status === 'empty' && (
        <StateBlock kind="empty" title={t('history.emptyTitle')} text={t('history.emptyText')} />
      )}

      {status === 'error' && (
        <StateBlock kind={error?.kind === 'offline' ? 'offline' : 'error'} title={t('history.errorTitle')} text={error?.message}
          actionLabel={t('common.tryAgain')} onAction={load} />
      )}

      {status === 'ready' && (
        <>
          <div className="summary">
            <div><p className="summary__num">{total}</p><p className="summary__label">{t('history.spoken')}</p></div>
            <div><p className="summary__num">{rows.length}</p><p className="summary__label">{t('history.different')}</p></div>
          </div>
          <p className="overline">{t('history.most')}</p>
          <div className="card usage-list">
            {rows.map((r, i) => (
              <div className="usage-row" key={r.labelEn}>
                <span className="usage-rank">{String(i + 1).padStart(2, '0')}</span>
                <span className="usage-label">{lang === 'ur' ? r.labelUr : r.labelEn}</span>
                <span className="usage-count">{t('history.uses', { n: r.uses })}</span>
              </div>
            ))}
          </div>
          <p className="caption" style={{ textAlign: 'center' }}>{t('history.showing', { n: rows.length })}</p>
        </>
      )}
    </Screen>
  )
}

export default function UsageHistoryPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const guest = useAuthStore((s) => s.guest)
  if (!guest) return <UsageHistory />
  return (
    <Screen title={t('history.title')} role={t('history.role')} onBack={() => navigate('/caregiver')}>
      <LoginRequired text={t('guest.historyText')} />
    </Screen>
  )
}