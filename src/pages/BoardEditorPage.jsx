// talkboard/src/pages/BoardEditorPage.jsx
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors,
} from '@dnd-kit/core'
import Screen from '../components/Screen'
import Button from '../components/Button'
import Dialog from '../components/Dialog'
import Notice from '../components/Notice'
import StateBlock from '../components/StateBlock'
import SymbolCard from '../components/SymbolCard'
import { IconPlus, IconTrash } from '../components/Icons'
import { useBoardStore } from '../store/useBoardStore'
import { useAuthStore } from '../store/useAuthStore'
import { useUiStore } from '../store/useUiStore'
import { boardName, symbolLabel } from '../lib/boardText'

const clone = (v) => JSON.parse(JSON.stringify(v))
const signature = (list) => JSON.stringify(list.map((b) => [b.key, b.symbols.map((s) => s.id)]))

function BoardTab({ board, active, dragging, lang, onSelect }) {
  const { setNodeRef, isOver } = useDroppable({ id: `tab:${board.key}` })
  const cls = `tab${active ? ' tab--active' : ''}${dragging && !active ? ' tab--drop' : ''}${isOver && !active ? ' tab--over' : ''}`
  return (
    <button ref={setNodeRef} type="button" role="tab" aria-selected={active} className={cls} onClick={onSelect}>
      {boardName(board, lang)}
    </button>
  )
}

function DraggableSymbol({ symbol, lang, deleteLabel, onDelete }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: symbol.id })
  return (
    <div className="drag-item">
      <div ref={setNodeRef} {...attributes} {...listeners} className={isDragging ? 'is-ghost' : ''}>
        <SymbolCard interactive={false} symbol={symbol} lang={lang} />
      </div>
      <button type="button" className="delete-btn" aria-label={deleteLabel} onClick={onDelete}><IconTrash size={20} /></button>
    </div>
  )
}

export default function BoardEditorPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ur' ? 'ur' : 'en'
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const boards = useBoardStore((s) => s.boards)
  const status = useBoardStore((s) => s.status)
  const saveAll = useBoardStore((s) => s.saveAll)
  const guest = useAuthStore((s) => s.guest)
  const showToast = useUiStore((s) => s.showToast)

  const [draft, setDraft] = useState(() => clone(boards))
  const [activeKey, setActiveKey] = useState(params.get('board') || 'home-main')
  const [dragId, setDragId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (!draft.length && boards.length) setDraft(clone(boards))
  }, [boards, draft.length])

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  )
  const dirty = useMemo(() => signature(draft) !== signature(boards), [draft, boards])
  const active = draft.find((b) => b.key === activeKey) || draft[0]

  if (status !== 'ready' || !active) {
    return <div className="screen"><StateBlock kind="loading" title={t('common.loading')} /></div>
  }
  const dragSymbol = dragId ? active.symbols.find((s) => s.id === dragId) : null

  function move(symbolId, toKey) {
    if (toKey === active.key) return
    const target = draft.find((b) => b.key === toKey)
    if (!target) return
    if (target.symbols.length >= 24) {
      showToast(t('editor.boardFull'), { kind: 'error' })
      return
    }
    const moved = active.symbols.find((s) => s.id === symbolId)
    if (!moved) return
    setDraft((d) => d.map((b) => {
      if (b.key === active.key) return { ...b, symbols: b.symbols.filter((s) => s.id !== symbolId) }
      if (b.key === toKey) return { ...b, symbols: [...b.symbols, moved] }
      return b
    }))
    showToast(t('editor.moved', { name: symbolLabel(moved, lang), board: boardName(target, lang) }), { kind: 'success' })
  }

  function onDragEnd(e) {
    setDragId(null)
    const over = e.over?.id
    if (typeof over === 'string' && over.startsWith('tab:')) move(String(e.active.id), over.slice(4))
  }

  function confirmDelete() {
    const { symbol, index, boardKey } = pendingDelete
    setDraft((d) => d.map((b) => (b.key === boardKey ? { ...b, symbols: b.symbols.filter((s) => s.id !== symbol.id) } : b)))
    setPendingDelete(null)
    showToast(t('editor.deleted', { name: symbolLabel(symbol, lang) }), {
      actionLabel: t('board.undo'),
      onAction: () => setDraft((d) => d.map((b) => (
        b.key === boardKey ? { ...b, symbols: [...b.symbols.slice(0, index), symbol, ...b.symbols.slice(index)] } : b
      ))),
    })
  }

  async function save() {
    setSaving(true)
    const res = await saveAll(draft)
    setSaving(false)
    setNotice(res.synced
      ? { title: t('editor.saved'), text: guest ? t('editor.savedGuestText') : t('editor.savedText') }
      : { title: t('editor.savedLocal'), text: t('editor.savedLocalText') })
    setTimeout(() => setNotice(null), 5000)
  }

  const goBack = () => (dirty ? setLeaveOpen(true) : navigate('/caregiver'))

  return (
    <>
      <Screen title={t('editor.title')} role={t('common.caregiver')} onBack={goBack}
        footer={
          <>
            <div className="footer-actions">
              <Button variant="secondary" icon={<IconPlus size={20} />} onClick={() => navigate(`/caregiver/add-symbol?board=${active.key}`)}>{t('editor.add')}</Button>
              <Button loading={saving} onClick={save}>{t('editor.save')}</Button>
            </div>
            <p className="footer-note">{t('editor.helper')}</p>
          </>
        }>
        <DndContext sensors={sensors} onDragStart={(e) => setDragId(String(e.active.id))} onDragEnd={onDragEnd} onDragCancel={() => setDragId(null)}>
          <div className="stack" style={{ gap: 6 }}>
            <h2 className="section-title">{t('editor.heading')}</h2>
            <p className="hint" aria-live="polite">{dragId ? t('editor.dragHint') : t('editor.hint')}</p>
          </div>
          {notice && <Notice kind="success" title={notice.title}>{notice.text}</Notice>}
          <div className="tabs" role="tablist" aria-label={t('editor.boards')}>
            {draft.map((b) => (
              <BoardTab key={b.key} board={b} lang={lang} active={b.key === active.key} dragging={Boolean(dragId)} onSelect={() => setActiveKey(b.key)} />
            ))}
          </div>
          <div className="section-head" style={{ padding: 0 }}>
            <h3 className="section-title" style={{ fontSize: 18 }}>{boardName(active, lang)}</h3>
            <span className="caption">{t('editor.symbolsCount', { n: active.symbols.length })}</span>
          </div>
          {active.symbols.length ? (
            <div className="drag-grid">
              {active.symbols.map((s, index) => (
                <DraggableSymbol key={s.id} symbol={s} lang={lang} deleteLabel={t('editor.deleteAria', { name: symbolLabel(s, lang) })}
                  onDelete={() => setPendingDelete({ symbol: s, index, boardKey: active.key })} />
              ))}
            </div>
          ) : (
            <StateBlock kind="empty" title={t('editor.emptyTitle')} text={t('editor.emptyText')} />
          )}
          <DragOverlay>{dragSymbol ? <SymbolCard interactive={false} symbol={dragSymbol} lang={lang} /> : null}</DragOverlay>
        </DndContext>
      </Screen>
      <Dialog open={Boolean(pendingDelete)} kind="warning"
        title={t('editor.deleteTitle', { name: pendingDelete ? symbolLabel(pendingDelete.symbol, lang) : '' })}
        primary={{ label: t('editor.deleteConfirm'), variant: 'danger', onClick: confirmDelete }}
        secondary={{ label: t('editor.deleteKeep'), onClick: () => setPendingDelete(null) }}>
        {pendingDelete && t('editor.deleteText', { name: symbolLabel(pendingDelete.symbol, lang), board: boardName(active, lang) })}
      </Dialog>
      <Dialog open={leaveOpen} kind="warning" title={t('editor.leaveTitle')}
        primary={{ label: t('editor.leaveConfirm'), variant: 'danger', onClick: () => navigate('/caregiver') }}
        secondary={{ label: t('editor.leaveKeep'), onClick: () => setLeaveOpen(false) }}>
        {t('editor.leaveText')}
      </Dialog>
    </>
  )
}