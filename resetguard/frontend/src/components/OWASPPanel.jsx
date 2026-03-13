const ITEMS = [
  { code:"A01", label:"Broken Access Control" },
  { code:"A02", label:"Cryptographic Failures" },
  { code:"A03", label:"Injection" },
  { code:"A05", label:"Security Misconfiguration" },
  { code:"A07", label:"Auth & Identity Failures" },
]

export default function OWASPPanel({ findings }) {
  function status(code) {
    if (!findings) return "pending"
    const related = findings.filter(f=>f.owasp===code)
    if (!related.length) return "pending"
    return related.every(f=>f.passed) ? "pass" : "fail"
  }
  return (
    <div>
      {ITEMS.map(item=>{
        const s = status(item.code)
        return (
          <div key={item.code} className={`owasp-item ${s}`}>
            <span>{s==="pass"?"✅":s==="fail"?"❌":"⬜"}</span>
            <span className="owasp-code">{item.code}</span>
            <span className="owasp-name">{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}