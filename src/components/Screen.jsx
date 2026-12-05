// talkboard/src/components/Screen.jsx
// Shared page shell: header (back button + title), scrolling body, optional footer.
import { useTranslation } from 'react-i18next'
import { IconBack } from './Icons'

export default function Screen({ title, role, onBack, children, footer, headerRight }) {
  const { t } = useTranslation()
  return (
    <div className="screen">
      <header className="screen-header">
        {onBack && (
          <button type="button" className="icon-btn" onClick={onBack} aria-label={t('common.back')}>
            <IconBack className="flip" />
          </button>
        )}
        <div className="screen-header__text">
          <h1 className="screen-title">{title}</h1>
          {role && <p className="screen-role">{role}</p>}
        </div>
        {headerRight}
      </header>
      <main className="screen-body">{children}</main>
      {footer && <footer className="screen-footer">{footer}</footer>}
    </div>
  )
}
