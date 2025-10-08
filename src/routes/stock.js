import express from 'express'

const router = express.Router()

function movingAverage(arr, window=3){
  if(!arr || !arr.length) return []
  const out = []
  for(let i=0;i<arr.length;i++){
    const start = Math.max(0, i-window+1)
    const slice = arr.slice(start, i+1)
    out.push(slice.reduce((a,b)=>a+b,0)/slice.length)
  }
  return out
}

router.post('/', async (req, res) => {
  try {
    const { item, history = [], min_stock = 10 } = req.body || {}
    if (!item) return res.status(400).json({ error: "Missing 'item' in body" })

    const ma = movingAverage(history, 3)
    const lastDemand = ma.at(-1) || 0
    const projected7d = Math.round(lastDemand * 7)
    const risk = projected7d > min_stock ? 'shortage_risk' : 'stable'

    res.json({
      item,
      last_demand_smooth: lastDemand,
      projected_weekly: projected7d,
      min_stock,
      status: risk,
      note: risk === 'shortage_risk'
        ? 'Increase reorder point or place a purchase order.'
        : 'No immediate action required.'
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'stock_failed', detail: String(err.message || err) })
  }
})

export default router