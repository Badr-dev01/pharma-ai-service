import fs from 'fs'
import { parse } from 'csv-parse/sync'
import client, { MODELS } from './openaiClient.js'

const DATA_PATH = new URL('../../data/medicaments.csv', import.meta.url).pathname

let rows = []
let indexById = new Map()
let embeddings = [] // {id, vec}

export function loadMedicaments() {
  if (!fs.existsSync(DATA_PATH)) return []
  const raw = fs.readFileSync(DATA_PATH, 'utf8')
  rows = parse(raw, { columns: true, skip_empty_lines: true })
  rows.forEach((r, i) => indexById.set(i, r))
  return rows
}

export function filterMedicaments({ specialite, forme, classe }) {
  if (!rows.length) loadMedicaments()
  return rows.filter(r => {
    return (!specialite || (r['SPECIALITE']||'').toLowerCase().includes(specialite.toLowerCase())) &&
           (!forme || (r['FORME']||'').toLowerCase().includes(forme.toLowerCase())) &&
           (!classe || (r['CLASSE THERAPEUTIQUE']||'').toLowerCase().includes(classe.toLowerCase()))
  }).slice(0, 50)
}

function medToText(r) {
  return `SPECIALITE: ${r['SPECIALITE']||''}; FORME: ${r['FORME']||''}; DOSAGE: ${r['DOSAGE']||''}; CLASSE: ${r['CLASSE THERAPEUTIQUE']||''}; SUBSTANCE: ${r['SUBSTANCE ACTIVE']||''}`
}

export async function ensureEmbeddings(maxItems=500) {
  if (!rows.length) loadMedicaments()
  if (embeddings.length) return embeddings
  const subset = rows.slice(0, Math.min(rows.length, maxItems))
  const inputs = subset.map(medToText)
  // batch in chunks of 1000 tokens max per item implicitly
  const resp = await client.embeddings.create({
    model: MODELS.embeddings,
    input: inputs
  })
  embeddings = resp.data.map((d, idx) => ({ id: idx, vec: d.embedding }))
  return embeddings
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0
  for (let i=0;i<a.length;i++){ dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i] }
  return dot / (Math.sqrt(na)*Math.sqrt(nb) + 1e-9)
}

export async function similarMedicaments(query, k=5) {
  if (!rows.length) loadMedicaments()
  await ensureEmbeddings()
  const qtext = typeof query === 'string' ? query : medToText(query)
  const qEmb = await client.embeddings.create({ model: MODELS.embeddings, input: qtext })
  const qvec = qEmb.data[0].embedding
  const scored = embeddings.map(e => ({ id: e.id, score: cosine(qvec, e.vec) }))
  scored.sort((a,b)=>b.score-a.score)
  const top = scored.slice(0,k).map(s => ({ score: s.score, item: indexById.get(s.id) }))
  return top
}