import { useState, useEffect } from "react"
import axios from "axios"

const scoreColor = s => s>=85?"#10b981":s>=60?"#f59e0b":"#ef4444"

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    axios.get("/api/history").then(r=>setHistory(r.data.history)).catch(()=>{}).finally(()=>setLoading(false))
  },[])

  return (
    <div style={{paddingTop:40}}>
      <div style={{marginBottom:32}}>
        <h2 style={{fontSize:28,fontWeight:800,letterSpacing:-1,marginBottom:6}}>Scan History</h2>
        <p style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--text3)"}}>All previous scans stored locally.</p>
      </div>

      {loading && <div style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--text3)"}}>Loading...</div>}

      {!loading && history.length===0 && (
        <div className="empty">
          <div className="empty-icon">📋</div>
          <div className="empty-text">No scans yet. Run your first scan!</div>
        </div>
      )}

      {history.map((scan,i)=>(
        <div className="history-item" key={scan.id} style={{animationDelay:`${i*60}ms`}}>
          <div className="history-score" style={{color:scoreColor(scan.score)}}>{scan.score}</div>
          <div style={{flex:1,minWidth:0}}>
            <div className="history-url">{scan.url}</div>
            <div className="history-meta">{new Date(scan.created_at).toLocaleString()} · {scan.findings?.filter(f=>!f.passed).length||0} issues found</div>
          </div>
          <div className="history-verdict" style={{color:scoreColor(scan.score)}}>{scan.verdict}</div>
        </div>
      ))}
    </div>
  )
}