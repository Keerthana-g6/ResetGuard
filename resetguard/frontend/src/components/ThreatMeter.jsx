const BARS = [
  { key:"bruteForce",    label:"Brute Force Risk",  color:"#ef4444" },
  { key:"tokenWeak",     label:"Token Weakness",    color:"#f59e0b" },
  { key:"infoLeakage",   label:"Info Leakage",      color:"#f97316" },
  { key:"sessionRisk",   label:"Session Risk",      color:"#8b5cf6" },
  { key:"transportRisk", label:"Transport Risk",    color:"#06b6d4" },
]
const lv = v => v>=70?{t:"HIGH",c:"#f87171"}:v>=40?{t:"MED",c:"#fbbf24"}:{t:"LOW",c:"#6ee7b7"}

export default function ThreatMeter({ threats }) {
  return (
    <div>
      {BARS.map(b=>{
        const val = threats?.[b.key]??0
        const l = lv(val)
        return (
          <div className="threat-item" key={b.key}>
            <div className="threat-meta">
              <span className="threat-name">{b.label}</span>
              <span className="threat-lv" style={{color:l.c}}>{l.t}</span>
            </div>
            <div className="threat-track">
              <div className="threat-bar" style={{width:`${val}%`,background:b.color}} />
            </div>
          </div>
        )
      })}
    </div>
  )
}