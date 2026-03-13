import { useState } from "react"

const CHECKS = [
  { id:"ratelimit",   icon:"🔢", label:"Rate Limiting" },
  { id:"token",       icon:"🎲", label:"Token Entropy" },
  { id:"expiry",      icon:"⏱️",  label:"Token Expiry" },
  { id:"enumeration", icon:"👤", label:"User Enumeration" },
  { id:"https",       icon:"🔒", label:"HTTPS / HSTS" },
  { id:"otp",         icon:"📧", label:"OTP Strength" },
  { id:"session",     icon:"🍪", label:"Session Fixation" },
  { id:"headers",     icon:"🌐", label:"Security Headers" },
]

const DEMOS = [
  { url:"https://demo-vulnerable.example.com/reset", label:"demo-vulnerable.example.com/reset", tag:"VULNERABLE", tc:"#f87171", bg:"rgba(239,68,68,0.1)", bc:"rgba(239,68,68,0.25)" },
  { url:"https://demo-secure.example.com/forgot-password", label:"demo-secure.example.com/forgot-password", tag:"SECURE", tc:"#6ee7b7", bg:"rgba(16,185,129,0.1)", bc:"rgba(16,185,129,0.25)" },
  { url:"https://testapp.local/auth/password-reset", label:"testapp.local/auth/password-reset", tag:"MIXED", tc:"#fbbf24", bg:"rgba(245,158,11,0.1)", bc:"rgba(245,158,11,0.25)" },
]

export default function ScanForm({ onScan, scanning }) {
  const [url, setUrl] = useState("")
  const [checks, setChecks] = useState(CHECKS.map(c=>c.id))

  const toggle = id => setChecks(p => p.includes(id) ? p.filter(x=>x!==id) : [...p,id])

  return (
    <div className="card-body" style={{paddingTop:18}}>
      <div className="notice">
        <span>ℹ️</span>
        <span>Only scan endpoints you own or have explicit permission to test. All checks are non-destructive.</span>
      </div>

      <label className="input-label">Target URL</label>
      <div className="input-row">
        <input className="url-input" value={url} onChange={e=>setUrl(e.target.value)}
          placeholder="https://yourapp.com/forgot-password" disabled={scanning} />
        <button className="btn-scan" disabled={scanning||!url.trim()} onClick={()=>onScan(url.trim(),checks)}>
          {scanning ? <><span style={{animation:"spin 1s linear infinite",display:"inline-block"}}>⏳</span> Scanning...</> : <>⚡ Scan Now</>}
        </button>
      </div>

      <label className="input-label">Quick Demo Targets</label>
      <div className="demo-list">
        {DEMOS.map(d=>(
          <button key={d.url} className="demo-btn" onClick={()=>setUrl(d.url)}>
            <span style={{opacity:0.4}}>→</span>
            <span style={{flex:1}}>{d.label}</span>
            <span className="demo-tag" style={{color:d.tc,background:d.bg,border:`1px solid ${d.bc}`}}>{d.tag}</span>
          </button>
        ))}
      </div>

      <label className="input-label" style={{marginBottom:10}}>Security Checks</label>
      <div className="checks-grid">
        {CHECKS.map(c=>{
          const on = checks.includes(c.id)
          return (
            <div key={c.id} className={`check-item ${on?"on":""}`} onClick={()=>toggle(c.id)}>
              <span className="check-icon">{c.icon}</span>
              <span className="check-name">{c.label}</span>
              <span className="check-box">{on&&"✓"}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}