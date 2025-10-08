import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export const MODELS = {
  responses: process.env.MODEL_RESPONSES || 'gpt-4o-mini',
  embeddings: process.env.MODEL_EMBEDDINGS || 'text-embedding-3-small'
}

export default client