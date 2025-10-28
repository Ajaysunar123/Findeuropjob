// Minimal Express server with placeholder endpoints for jobs and AI.
const express = require('express')
const fetch = require('node-fetch')
const path = require('path')
require('dotenv').config()
const app = express()
app.use(express.json())

// Simple jobs endpoint returning demo results if no job API configured
app.get('/api/jobs', async (req, res) => {
  const { query='unskilled', country='Germany' } = req.query
  // If you have a jobs API, call it here. For now return demo items.
  const demo = [
    { title: 'Hotel Housekeeper', company_name: 'Demo Hotel', location: country + ' — City', description: 'Part time housekeeping', company_website: '', apply_url: '' },
    { title: 'Kitchen Porter', company_name: 'Demo Restaurant', location: country + ' — City', description: 'Dishwashing & prep', company_website: '', apply_url: '' }
  ]
  res.json({ jobs: demo })
})

// AI proxy endpoint (requires OPENAI_API_KEY in env). If not set, returns canned replies.
app.post('/api/ai', async (req, res) => {
  const messages = req.body.messages || []
  const key = process.env.OPENAI_API_KEY
  if(!key){
    // Simple canned response (demo mode)
    return res.json({ reply: 'Demo mode: To enable AI responses, set OPENAI_API_KEY in server .env and deploy.' })
  }
  try{
    // Example: call OpenAI Chat Completions (update as needed for your account)
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type':'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages.map(m=>({ role: m.role, content: m.text }))
      })
    })
    const j = await resp.json()
    const reply = j.choices && j.choices[0] && (j.choices[0].message?.content || j.choices[0].text) || 'No reply'
    res.json({ reply })
  }catch(err){
    console.error(err)
    res.status(500).json({ error: 'ai failed' })
  }
})

// Serve static files for simple local preview (optional)
app.use(express.static(path.join(__dirname, '..', 'dist')))

const port = process.env.PORT || 3000
app.listen(port, ()=> console.log('Server listening on', port))
