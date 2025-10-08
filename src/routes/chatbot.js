import express from 'express'
import client, { MODELS } from '../services/openaiClient.js'

const router = express.Router()

const SYSTEM_PROMPT = `You are a pharmacist assistant working strictly for licensed professionals.
Answer concisely with Moroccan/French market context when relevant (e.g., PPV, PH, PFHT, TVA).
If safety-critical, ask for clarification and cite general sources (no diagnostics or prescriptions).
If you don't know, say you don't know.`

router.post('/', async (req, res) => {
  try {
    const { query, context } = req.body || {}
    if (!query) return res.status(400).json({ error: "Missing 'query' in body" })

    const response = await client.responses.create({
      model: MODELS.responses,
      input: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: JSON.stringify({ query, context: context || {} }) }
      ]
    })

    res.json({ answer: response.output_text })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'chatbot_failed', detail: String(err.message || err) })
  }
})

export default router