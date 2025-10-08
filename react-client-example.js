// Example usage from a React component
export async function askChatbot(query) {
  const resp = await fetch('/api/chatbot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  })
  return resp.json()
}

export async function getRecommendations(payload){
  const resp = await fetch('/api/recommend', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  return resp.json()
}

export async function predictStock(item, history){
  const resp = await fetch('/api/stock', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item, history })
  })
  return resp.json()
}