const SEV = {
  critical:{ label:"CRITICAL", cls:"sev-critical" },
  high:    { label:"HIGH",     cls:"sev-high" },
  medium:  { label:"MEDIUM",   cls:"sev-medium" },
  low:     { label:"LOW",      cls:"sev-low" },
  pass:    { label:"PASS",     cls:"sev-pass" },
}

export default function FindingCard({ finding, delay=0 }) {
  const s = SEV[finding.severity]||SEV.low
  return (
    <div className="finding" style={{animationDelay:`${delay}ms`}}>
      <div className="finding-body">
        <div className="finding-title">{finding.title}</div>
        <div className="finding-desc">{finding.description}</div>
        {finding.fix && <div className="finding-fix">{finding.fix}</div>}
        {(finding.owasp||finding.cvss>0) && (
          <div className="finding-meta">
            {finding.owasp && <span className="owasp">OWASP {finding.owasp}</span>}
            {finding.cvss>0 && <span className="cvss">CVSS {finding.cvss}</span>}
          </div>
        )}
      </div>
      <span className={`sev ${s.cls}`}>{s.label}</span>
    </div>
  )
}