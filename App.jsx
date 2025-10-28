import React, { useState, useEffect } from 'react'

export default function App(){
  const [query, setQuery] = useState('unskilled')
  const [country, setCountry] = useState('Germany')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(null)
  const [msg, setMsg] = useState('')
  const [chat, setChat] = useState([{role:'system', text:'You help find unskilled jobs in Europe.'}])
  const [aiThinking, setAiThinking] = useState(false)

  useEffect(()=>{ searchJobs() }, [])

  async function searchJobs(e){
    if(e) e.preventDefault()
    setLoading(true)
    try{
      const res = await fetch(`/api/jobs?query=${encodeURIComponent(query)}&country=${encodeURIComponent(country)}`)
      if(!res.ok) throw new Error('api error')
      const j = await res.json()
      setJobs(j.jobs || [])
    }catch(err){
      console.error(err)
      setJobs([])
    }finally{ setLoading(false) }
  }

  function openMaps(job){
    const q = encodeURIComponent((job.company_name||job.company)+' '+(job.location||''))
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`,'_blank')
  }

  async function sendChat(){
    if(!msg.trim()) return
    const newMsgs = [...chat, {role:'user', text:msg}]
    setChat(newMsgs); setMsg(''); setAiThinking(true)
    try{
      const res = await fetch('/api/ai', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({messages:newMsgs})})
      const j = await res.json()
      setChat(prev=>[...prev, {role:'assistant', text:j.reply||'No reply'}])
    }catch(err){
      setChat(prev=>[...prev, {role:'assistant', text:'AI error'}])
    }finally{ setAiThinking(false) }
  }

  return (
    <div style={{fontFamily:'Arial, sans-serif', padding:20}}>
      <h1>JobFinder — Europe (Multi-country)</h1>
      <div style={{display:'flex', gap:20}}>
        <div style={{flex:1, minWidth:280}}>
          <form onSubmit={searchJobs}>
            <label>Search</label><br/>
            <input value={query} onChange={e=>setQuery(e.target.value)} style={{width:'100%', padding:8}} />
            <label style={{marginTop:8}}>Country</label><br/>
            <select value={country} onChange={e=>setCountry(e.target.value)} style={{width:'100%', padding:8}}>
              <option>Germany</option>
              <option>Italy</option>
              <option>France</option>
              <option>Spain</option>
              <option>Netherlands</option>
              <option>Portugal</option>
              <option>Ireland</option>
              <option>Poland</option>
              <option>Sweden</option>
            </select>
            <div style={{marginTop:8}}>
              <button type="submit" style={{padding:'8px 12px'}}>Search</button>
            </div>
          </form>

          <div style={{marginTop:12}}>
            <h3>Results</h3>
            {loading ? <div>Searching...</div> : (
              <ul>
                {jobs.map((job,i)=>(
                  <li key={i} style={{padding:8, borderBottom:'1px solid #ddd'}} onClick={()=>setSelected(job)}>
                    <strong>{job.title}</strong><br/>
                    <small>{job.company_name||job.company} — {job.location}</small>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div style={{flex:2}}>
          <div style={{padding:12, border:'1px solid #eee', borderRadius:8}}>
            <h3>Details / Map</h3>
            {selected ? (
              <div>
                <h4>{selected.title}</h4>
                <p>{selected.company_name||selected.company} — {selected.location}</p>
                <div style={{display:'flex', gap:8}}>
                  {selected.company_website && <a href={selected.company_website} target="_blank" rel="noreferrer">Company site</a>}
                  <button onClick={()=>openMaps(selected)}>Open Maps</button>
                </div>
                <p style={{marginTop:8}}>{selected.description}</p>
              </div>
            ): <div>Select a job to see details</div>}
          </div>

          <div style={{marginTop:12, padding:12, border:'1px solid #eee', borderRadius:8}}>
            <h3>AI Assistant</h3>
            <div style={{maxHeight:200, overflow:'auto', padding:8, background:'#fafafa', borderRadius:6}}>
              {chat.filter(m=>m.role!=='system').map((m,i)=>(
                <div key={i} style={{textAlign:m.role==='user'?'right':'left', marginBottom:6}}>
                  <div style={{display:'inline-block', padding:6, borderRadius:6, background:m.role==='user'?'#e8f0ff':'#eee'}}>{m.text}</div>
                </div>
              ))}
              {aiThinking && <div>Assistant thinking...</div>}
            </div>
            <div style={{marginTop:8, display:'flex', gap:8}}>
              <input value={msg} onChange={e=>setMsg(e.target.value)} style={{flex:1, padding:8}} placeholder='Ask: find hotels hiring in Lisbon' />
              <button onClick={sendChat}>Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
