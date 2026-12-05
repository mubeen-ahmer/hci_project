// talkboard/src/lib/boardText.js
export const symbolLabel = (s, lang) => (lang === 'ur' ? s.labelUr : s.labelEn)
export const symbolPhrase = (s, lang) => (lang === 'ur' ? s.phraseUr || s.labelUr : s.phraseEn || s.labelEn)
export const boardName = (b, lang) => (lang === 'ur' ? b.nameUr : b.nameEn)
