// talkboard/src/store/useMessageStore.js
import { create } from 'zustand'
import { arrayMove } from '@dnd-kit/sortable'
import { newId } from '../lib/ids'
import { symbolPhrase } from '../lib/boardText'

// A "group" is everything one symbol added to the message (a phrase is split into word chips).
function buildGroup(symbol, lang) {
  const group = newId()
  const parts = symbolPhrase(symbol, lang).split(/\s+/).filter(Boolean)
  const items = parts.map((text) => ({
    uid: newId(),
    text,
    group,
    symbolId: symbol.id,
    labelEn: symbol.labelEn,
    labelUr: symbol.labelUr,
  }))
  return { group, items }
}

export const useMessageStore = create((set, get) => ({
  words: [],
  pendingGroup: null, // the group a sub-board choice will replace

  // Every tap on the home board starts a new message. A symbol that opens a sub-board keeps its own word
  // until a sub-board choice replaces it.
  addSymbol: (symbol, lang, { opensBoard = false } = {}) => {
    const { group, items } = buildGroup(symbol, lang)
    set({ words: items, pendingGroup: opensBoard ? group : null })
  },

  chooseFromSub: (symbol, lang) => {
    const { words, pendingGroup } = get()
    const { group, items } = buildGroup(symbol, lang)
    if (pendingGroup && words.some((w) => w.group === pendingGroup)) {
      const index = words.findIndex((w) => w.group === pendingGroup)
      const rest = words.filter((w) => w.group !== pendingGroup)
      rest.splice(index, 0, ...items)
      set({ words: rest, pendingGroup: group })
    } else {
      set({ words: [...words, ...items], pendingGroup: group })
    }
  },

  removeLast: () => {
    const { words } = get()
    if (!words.length) return
    const lastGroup = words[words.length - 1].group
    set({ words: words.filter((w) => w.group !== lastGroup), pendingGroup: null })
  },

  clear: () => set({ words: [], pendingGroup: null }),
  setWords: (words) => set({ words, pendingGroup: null }),
  reorder: (from, to) => set((s) => ({ words: arrayMove(s.words, from, to) })),
}))