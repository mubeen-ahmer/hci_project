// talkboard/src/components/SentenceStrip.jsx
import { useTranslation } from 'react-i18next'
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { IconBackspace, IconClose } from './Icons'

function Chip({ word, last }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: word.uid })
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 2 : undefined }
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}
      className={`word${last ? ' word--last' : ''}${isDragging ? ' word--drag' : ''}`}>
      {word.text}
    </div>
  )
}

export default function SentenceStrip({ words, onClear, onRemoveLast, onReorder }) {
  const { t } = useTranslation()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const from = words.findIndex((w) => w.uid === active.id)
    const to = words.findIndex((w) => w.uid === over.id)
    if (from > -1 && to > -1) onReorder(from, to)
  }
  return (
    <section className="strip" aria-label={t('board.yourMessage')}>
      <div className="strip__head">
        <span className="strip__title">{t('board.yourMessage')}</span>
        <span className="strip__status" aria-live="polite">{words.length ? t('board.ready') : ''}</span>
      </div>
      <div className="strip__row">
        <div className="strip__words">
          {words.length === 0 && <span className="strip__empty">{t('board.emptyMessage')}</span>}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={words.map((w) => w.uid)} strategy={horizontalListSortingStrategy}>
              {words.map((w, i) => <Chip key={w.uid} word={w} last={i === words.length - 1} />)}
            </SortableContext>
          </DndContext>
        </div>
        <button type="button" className="strip__btn" onClick={onRemoveLast} disabled={!words.length} aria-label={t('board.removeLast')}>
          <IconBackspace size={22} />
        </button>
        <button type="button" className="strip__btn" onClick={onClear} disabled={!words.length} aria-label={t('board.clear')}>
          <IconClose size={22} />
        </button>
      </div>
    </section>
  )
}
