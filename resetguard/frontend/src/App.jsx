import { useState } from "react"
import Header from "./components/Header.jsx"
import Scanner from "./pages/Scanner.jsx"
import History from "./pages/History.jsx"

export default function App() {
  const [page, setPage] = useState("scanner")
  return (
    <div className="app">
      <Header page={page} setPage={setPage} />
      <div className="main">
        {page === "scanner" ? <Scanner /> : <History />}
      </div>
    </div>
  )
}