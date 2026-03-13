export default function Header({ page, setPage }) {
  return (
    <header className="header">
      <div className="logo">
        <div className="logo-icon">🛡️</div>
        <div>
          <div className="logo-name">Reset<span>Guard</span></div>
          <div className="logo-sub">AUTH SECURITY AUDITOR</div>
        </div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
        <span className="version-badge">v2.0</span>
        <nav className="header-nav">
          <button className={`nav-btn ${page==="scanner"?"active":""}`} onClick={()=>setPage("scanner")}>
            🎯 Scanner
          </button>
          <button className={`nav-btn ${page==="history"?"active":""}`} onClick={()=>setPage("history")}>
            📋 History
          </button>
        </nav>
      </div>
    </header>
  )
}