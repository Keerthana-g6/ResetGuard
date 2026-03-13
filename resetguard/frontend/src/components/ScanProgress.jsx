import { useEffect, useRef } from "react"

export default function ScanProgress({ progress, logs }) {
  const ref = useRef(null)
  useEffect(()=>{ if(ref.current) ref.current.scrollTop = ref.current.scrollHeight }, [logs])

  const lastLog = logs[logs.length-1] || "Initializing..."
  return (
    <div className="card-body" style={{paddingTop:0}}>
      <div className="progress-wrap">
        <div className="progress-meta">
          <span>{lastLog}</span>
          <span>{progress}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{width:`${progress}%`}} />
        </div>
      </div>
      <div className="scan-log" ref={ref}>
        {logs.map((l,i)=>{
          const type = l.startsWith("✓") ? "ok" : l.includes("Testing")||l.includes("Analyzing") ? "warn" : "info"
          const sym = type==="ok"?"●":type==="warn"?"◆":"○"
          return (
            <div key={i} className={`log-line log-${type}`}>
              <span className="log-sym">{sym}</span>
              <span>{l}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}