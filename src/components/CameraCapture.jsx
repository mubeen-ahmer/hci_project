// talkboard/src/components/CameraCapture.jsx
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from './Button'
import { IconCamera } from './Icons'

// Live camera view. Calls onCapture(blob) with a JPEG, or onError() if the camera cannot be used.
export default function CameraCapture({ onCapture, onError }) {
  const { t } = useTranslation()
  const videoRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stream
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((track) => track.stop())
          return
        }
        stream = s
        videoRef.current.srcObject = s
      })
      .catch(() => { if (!cancelled) onError() })
    return () => {
      cancelled = true
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  function capture() {
    const video = videoRef.current
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    canvas.toBlob((blob) => blob && onCapture(blob), 'image/jpeg', 0.92)
  }

  return (
    <>
      <video ref={videoRef} className="camera" autoPlay playsInline muted onLoadedMetadata={() => setReady(true)} />
      <Button full disabled={!ready} icon={<IconCamera size={20} />} onClick={capture}>{t('add.takePhoto')}</Button>
    </>
  )
}