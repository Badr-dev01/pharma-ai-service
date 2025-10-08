import express from 'express'
import { loadMedicaments, filterMedicaments, similarMedicaments } from '../services/medIndex.js'

const router = express.Router()
loadMedicaments() // preload if file exists

router.post('/', async (req, res) => {
  try {
    const { specialite, forme, classe, k = 6 } = req.body || {}

    // quick filter first
    const base = filterMedicaments({ specialite, forme, classe })

    // if we have enough by filters, return directly
    if (base.length >= k) {
      return res.json({ method: 'filter', items: base.slice(0, k) })
    }

    // else, fall back to similarity on what's provided
    const queryObj = { SPECIALITE: specialite||'', FORME: forme||'', 'CLASSE THERAPEUTIQUE': classe||'' }
    const sims = await similarMedicaments(queryObj, k)
    res.json({ method: 'similarity', items: sims })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'recommend_failed', detail: String(err.message || err) })
  }
})

export default router