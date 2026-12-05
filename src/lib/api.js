// talkboard/src/lib/api.js
// Every call to Supabase lives here, so screens never talk to the database directly.
import { supabase } from './supabaseClient'
import { newId } from './ids'

const BUCKET = 'symbol-photos'

const PROFILE_COLUMNS = {
  displayName: 'display_name',
  role: 'role',
  ageGroup: 'age_group',
  language: 'language',
  highContrast: 'high_contrast',
  buttonScale: 'button_scale',
  setupComplete: 'setup_complete',
}

const mapProfile = (r) => ({
  id: r.id,
  displayName: r.display_name || '',
  role: r.role,
  ageGroup: r.age_group,
  language: r.language,
  highContrast: r.high_contrast,
  buttonScale: Number(r.button_scale),
  hasPin: r.has_pin,
  setupComplete: r.setup_complete,
})

/* ---------- profile ---------- */
export async function fetchProfile() {
  const { data, error } = await supabase.from('profiles').select('*').maybeSingle()
  if (error) throw error
  return data ? mapProfile(data) : null
}

export async function createProfile(userId) {
  const { error } = await supabase.from('profiles').insert({ id: userId })
  if (error && error.code !== '23505') throw error
  return fetchProfile()
}

export async function updateProfile(userId, patch) {
  const row = {}
  Object.keys(patch).forEach((k) => {
    if (PROFILE_COLUMNS[k]) row[PROFILE_COLUMNS[k]] = patch[k]
  })
  if (!Object.keys(row).length) return fetchProfile()
  const { data, error } = await supabase.from('profiles').update(row).eq('id', userId).select().single()
  if (error) throw error
  return mapProfile(data)
}

export async function saveCalibration(r) {
  const { error } = await supabase
    .from('calibration_results')
    .insert({ accuracy: r.accuracy, avg_ms: r.avgMs, misses: r.misses, button_scale: r.scale })
  if (error) throw error
}

/* ---------- PIN (checked on the server, never in the app) ---------- */
export async function setPin(pin) {
  const { error } = await supabase.rpc('set_pin', { p_pin: pin })
  if (error) throw error
}

export async function verifyPin(pin) {
  const { data, error } = await supabase.rpc('verify_pin', { p_pin: pin })
  if (error) throw error
  return data // { ok, attempts_left, locked_seconds }
}

/* ---------- boards and symbols ---------- */
export async function signedUrls(paths) {
  try {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(paths, 604800)
    if (error) throw error
    const out = {}
    ;(data || []).forEach((d) => {
      if (d.signedUrl) out[d.path] = d.signedUrl
    })
    return out
  } catch {
    return {}
  }
}

export async function fetchBoards() {
  const { data, error } = await supabase
    .from('boards')
    .select('id,key,name_en,name_ur,context,kind,position,symbols(id,label_en,label_ur,phrase_en,phrase_ur,icon,image_path,opens_board,position)')
    .order('position')
  if (error) throw error
  const boards = (data || []).map((b) => ({
    id: b.id,
    key: b.key,
    nameEn: b.name_en,
    nameUr: b.name_ur,
    context: b.context,
    kind: b.kind,
    symbols: (b.symbols || [])
      .sort((a, c) => a.position - c.position)
      .map((s) => ({
        id: s.id,
        labelEn: s.label_en,
        labelUr: s.label_ur,
        phraseEn: s.phrase_en,
        phraseUr: s.phrase_ur,
        icon: s.icon,
        imagePath: s.image_path,
        opensBoard: s.opens_board,
        image: null,
      })),
  }))
  const paths = boards.flatMap((b) => b.symbols.map((s) => s.imagePath)).filter(Boolean)
  if (paths.length) {
    const urls = await signedUrls(paths)
    boards.forEach((b) => b.symbols.forEach((s) => {
      if (s.imagePath) s.image = urls[s.imagePath] || null
    }))
  }
  return boards
}

// Sends the whole board set; the save_boards() database function validates it and replaces the old set.
export async function saveBoards(boards) {
  const p_boards = boards.map((b) => ({
    id: b.id,
    key: b.key,
    nameEn: b.nameEn,
    nameUr: b.nameUr,
    context: b.context,
    kind: b.kind,
    symbols: b.symbols.map((s) => ({
      id: s.id,
      labelEn: s.labelEn,
      labelUr: s.labelUr,
      phraseEn: s.phraseEn || '',
      phraseUr: s.phraseUr || '',
      icon: s.icon || 'dots',
      imagePath: s.imagePath || null,
      opensBoard: s.opensBoard || null,
    })),
  }))
  const { error } = await supabase.rpc('save_boards', { p_boards })
  if (error) throw error
}

export async function uploadSymbolPhoto(userId, blob) {
  const path = `${userId}/${newId()}.jpg`
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: false })
  if (error) throw error
  return path
}

/* ---------- usage history ---------- */
export async function logUsage(events) {
  const rows = events.map((e) => ({
    symbol_label: e.labelEn,
    symbol_label_ur: e.labelUr || null,
    spoken_at: e.at,
  }))
  const { error } = await supabase.from('usage_events').insert(rows)
  if (error) throw error
}

export async function fetchWeeklyUsage(weekStart) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const { data, error } = await supabase.rpc('weekly_usage', { p_week_start: weekStart, p_tz: tz })
  if (error) throw error
  return (data || []).map((r) => ({ labelEn: r.label_en, labelUr: r.label_ur || r.label_en, uses: Number(r.uses) }))
}
