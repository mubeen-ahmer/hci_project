// talkboard/src/pages/AddSymbolPage.jsx
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import Button from '../components/Button'
import Field from '../components/Field'
import Dialog from '../components/Dialog'
import CropView from '../components/CropView'
import CameraCapture from '../components/CameraCapture'
import LoginRequired from '../components/LoginRequired'
import StateBlock from '../components/StateBlock'
import { IconCamera, IconGallery } from '../components/Icons'
import { useBoardStore } from '../store/useBoardStore'
import { useAuthStore } from '../store/useAuthStore'
import * as api from '../lib/api'
import { newId } from '../lib/ids'
import { friendlyError } from '../lib/errors'
import { boardName } from '../lib/boardText'

const MAX_BYTES = 15 * 1024 * 1024

function AddSymbol() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ur' ? 'ur' : 'en'
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const boards = useBoardStore((s) => s.boards)
  const status = useBoardStore((s) => s.status)
  const saveAll = useBoardStore((s) => s.saveAll)
  const userId = useAuthStore((s) => s.session?.user?.id)

  const cameraInput = useRef(null)
  const galleryInput = useRef(null)
  const [step, setStep] = useState('form')
  const [photoSrc, setPhotoSrc] = useState(null)
  const [cropped, setCropped] = useState(null)
  const [label, setLabel] = useState('')
  const [boardKey, setBoardKey] = useState(params.get('board') || 'home-main')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [camDenied, setCamDenied] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [done, setDone] = useState(null)

  useEffect(() => () => { if (photoSrc) URL.revokeObjectURL(photoSrc) }, [photoSrc])

  if (status !== 'ready') return <div className="screen"><StateBlock kind="loading" title={t('common.loading')} /></div>

  async function openCamera() {
    setCamDenied(false)
    try {
      const p = await navigator.permissions?.query({ name: 'camera' })
      if (p?.state === 'denied') { setCamDenied(true); return }
    } catch { /* browser cannot report camera permission: just open the camera */ }
    if (navigator.mediaDevices?.getUserMedia) setStep('camera')
    else cameraInput.current?.click()
  }

  function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_BYTES) {
      setErrors((x) => ({ ...x, photo: t('add.tooBig') }))
      return
    }
    setPhotoSrc(URL.createObjectURL(file))
    setStep('crop')
  }

  async function save() {
    const name = label.trim()
    const e = {}
    if (!cropped) e.photo = t('add.errPhoto')
    if (!name) e.label = t('add.errLabel')
    setErrors(e)
    if (Object.keys(e).length) return
    const target = boards.find((b) => b.key === boardKey)
    if (!target || target.symbols.length >= 24) {
      setDialog({ kind: 'error', title: t('editor.boardFullTitle'), text: t('editor.boardFull') })
      return
    }
    setSaving(true)
    try {
      const path = await api.uploadSymbolPhoto(userId, cropped.blob)
      const symbol = {
        id: newId(), labelEn: name, labelUr: name, phraseEn: name, phraseUr: name,
        icon: 'dots', imagePath: path, image: cropped.dataUrl, opensBoard: null,
      }
      await saveAll(boards.map((b) => (b.key === boardKey ? { ...b, symbols: [...b.symbols, symbol] } : b)))
      setDone({ name, board: boardName(target, lang) })
    } catch (err) {
      const f = friendlyError(err)
      setDialog({ kind: f.kind === 'offline' ? 'offline' : 'error', title: t('add.uploadFailTitle'), text: f.kind === 'offline' ? t('add.uploadOffline') : f.message })
    } finally {
      setSaving(false)
    }
  }

  function addAnother() {
    setDone(null); setCropped(null); setLabel(''); setErrors({})
  }

  if (step === 'camera') {
    return (
      <Screen title={t('add.camera')} onBack={() => setStep('form')}>
        <CameraCapture
          onCapture={(blob) => { setPhotoSrc(URL.createObjectURL(blob)); setStep('crop') }}
          onError={() => { setStep('form'); setCamDenied(true) }} />
      </Screen>
    )
  }

  if (step === 'crop') {
    return (
      <Screen title={t('add.cropTitle')} onBack={() => setStep('form')}>
        <CropView src={photoSrc} onDone={(res) => { setCropped(res); setErrors((x) => ({ ...x, photo: undefined })); setStep('form') }} />
      </Screen>
    )
  }

  return (
    <>
      <Screen title={t('add.title')} role={t('common.caregiver')} onBack={() => navigate(`/caregiver/editor?board=${boardKey}`)}
        footer={<Button full loading={saving} onClick={save}>{t('add.save')}</Button>}>
        <div className="stack" style={{ gap: 6 }}>
          <h2 className="section-title">{t('add.heading')}</h2>
          <p className="hint">{t('add.hint')}</p>
        </div>
        <button type="button" className={`photo-preview${cropped ? '' : ' photo-preview--empty'}`}
          onClick={() => (photoSrc ? setStep('crop') : galleryInput.current?.click())}
          aria-label={cropped ? t('add.photoReady') : t('add.noPhoto')}>
          {cropped ? <img src={cropped.dataUrl} alt="" /> : <IconCamera size={36} />}
        </button>
        <p className="photo-caption">{cropped ? t('add.photoReady') : t('add.noPhoto')}</p>
        {errors.photo && <p className="field__error" role="alert">{errors.photo}</p>}
        <div className="photo-actions">
          <Button variant="secondary" icon={<IconCamera size={20} />} onClick={openCamera}>{t('add.camera')}</Button>
          <Button variant="secondary" icon={<IconGallery size={20} />} onClick={() => galleryInput.current?.click()}>{t('add.gallery')}</Button>
        </div>
        <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
        <input ref={galleryInput} type="file" accept="image/*" hidden onChange={onFile} />
        <Field label={t('add.label')} value={label} maxLength={30} placeholder={t('add.labelPh')} error={errors.label}
          onChange={(e) => { setLabel(e.target.value); setErrors((x) => ({ ...x, label: undefined })) }} />
        <Field as="select" label={t('add.toBoard')} value={boardKey} onChange={(e) => setBoardKey(e.target.value)}>
          {boards.map((b) => <option key={b.key} value={b.key}>{boardName(b, lang)}</option>)}
        </Field>
        <p className="hint">{t('add.privacy')}</p>
      </Screen>

      <Dialog open={camDenied} kind="warning" title={t('add.camOffTitle')}
        primary={{ label: t('common.tryAgain'), onClick: openCamera }}
        secondary={{ label: t('add.chooseGallery'), onClick: () => { setCamDenied(false); galleryInput.current?.click() } }}
        onClose={() => setCamDenied(false)}>
        {t('add.camOffText')}
      </Dialog>
      <Dialog open={Boolean(dialog)} kind={dialog?.kind || 'error'} title={dialog?.title}
        primary={{ label: t('common.close'), onClick: () => setDialog(null) }}>
        {dialog?.text}
      </Dialog>
      <Dialog open={Boolean(done)} kind="success" title={t('add.doneTitle')}
        primary={{ label: t('add.viewBoard'), onClick: () => navigate(`/caregiver/editor?board=${boardKey}`) }}
        secondary={{ label: t('add.another'), onClick: addAnother }}>
        {done && t('add.doneText', { name: done.name, board: done.board })}
      </Dialog>
    </>
  )
}

export default function AddSymbolPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const guest = useAuthStore((s) => s.guest)
  if (!guest) return <AddSymbol />
  return (
    <Screen title={t('add.title')} role={t('common.caregiver')} onBack={() => navigate('/caregiver/editor')}>
      <LoginRequired text={t('guest.photoText')} />
    </Screen>
  )
}