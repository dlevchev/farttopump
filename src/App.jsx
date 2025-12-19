import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
  const [chargeLevel, setChargeLevel] = useState(0)
  const [totalFarts, setTotalFarts] = useState(0)
  const [isCharging, setIsCharging] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('IDLE')
  const [uploadSpeed, setUploadSpeed] = useState(0)
  const [leaderboard, setLeaderboard] = useState([])
  const [particles, setParticles] = useState([])
  const [copied, setCopied] = useState(false)

  const audioContextRef = useRef(null)
  const chargeStartTimeRef = useRef(0)
  const chargeIntervalRef = useRef(null)

  const CA = 'J53gZe8hsT2zqCkSm3rh8HpiE5QNEwiZmZN977wipump'

  useEffect(() => {
    const saved = localStorage.getItem('ftp-stats')
    if (saved) {
      const stats = JSON.parse(saved)
      setTotalFarts(stats.totalFarts || 0)
    }

    const savedLeaderboard = localStorage.getItem('ftp-leaderboard')
    if (savedLeaderboard) {
      setLeaderboard(JSON.parse(savedLeaderboard))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('ftp-stats', JSON.stringify({ totalFarts }))
  }, [totalFarts])

  const playFartSound = (intensity) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }

    const ctx = audioContextRef.current
    const now = ctx.currentTime

    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    oscillator.type = 'sawtooth'
    filter.type = 'lowpass'

    const baseFreq = 80 + (intensity * 40)
    const freqVariation = 20 + (intensity * 30)

    oscillator.frequency.setValueAtTime(baseFreq, now)
    oscillator.frequency.exponentialRampToValueAtTime(baseFreq - freqVariation, now + 0.1)
    oscillator.frequency.exponentialRampToValueAtTime(baseFreq - freqVariation * 2, now + 0.3)

    filter.frequency.setValueAtTime(800, now)
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.3)
    filter.Q.value = 5

    const volume = 0.3 + (intensity * 0.2)
    gainNode.gain.setValueAtTime(volume, now)
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4)

    oscillator.connect(filter)
    filter.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.start(now)
    oscillator.stop(now + 0.4)
  }

  const handleMouseDown = () => {
    setIsCharging(true)
    setConnectionStatus('CHARGING FART...')
    chargeStartTimeRef.current = Date.now()

    chargeIntervalRef.current = setInterval(() => {
      const elapsed = (Date.now() - chargeStartTimeRef.current) / 1000
      const newCharge = Math.min(elapsed * 20, 100)
      setChargeLevel(newCharge)
      setUploadSpeed(Math.floor(newCharge * 10))
    }, 50)
  }

  const handleMouseUp = () => {
    if (!isCharging) return

    setIsCharging(false)
    clearInterval(chargeIntervalRef.current)

    setConnectionStatus('SENDING TO SLINGOOR...')

    const intensity = chargeLevel / 100
    playFartSound(intensity)

    const newFarts = totalFarts + 1
    setTotalFarts(newFarts)

    const newParticles = Array.from({ length: Math.floor(chargeLevel / 5) }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 100,
      y: 50,
      size: 10 + Math.random() * 20,
      duration: 1 + Math.random()
    }))
    setParticles(newParticles)

    if (chargeLevel > 80) {
      const newEntry = {
        name: `ANON_${Math.floor(Math.random() * 9999)}`,
        power: chargeLevel.toFixed(1),
        timestamp: Date.now()
      }
      const newLeaderboard = [...leaderboard, newEntry]
        .sort((a, b) => parseFloat(b.power) - parseFloat(a.power))
        .slice(0, 5)
      setLeaderboard(newLeaderboard)
      localStorage.setItem('ftp-leaderboard', JSON.stringify(newLeaderboard))
    }

    setTimeout(() => {
      setConnectionStatus('TRANSFER COMPLETE')
      setChargeLevel(0)
      setUploadSpeed(0)
      setTimeout(() => {
        setConnectionStatus('IDLE')
        setParticles([])
      }, 1000)
    }, 500)
  }

  const copyCA = () => {
    navigator.clipboard.writeText(CA)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="terminal">
      <div className="scanline"></div>
      <div className="crt-overlay"></div>

      <div className="container">
        <header className="header">
          <pre className="ascii-art">
{`
███████╗ █████╗ ██████╗ ████████╗    ████████╗ ██████╗     ██████╗ ██╗   ██╗███╗   ███╗██████╗
██╔════╝██╔══██╗██╔══██╗╚══██╔══╝    ╚══██╔══╝██╔═══██╗    ██╔══██╗██║   ██║████╗ ████║██╔══██╗
█████╗  ███████║██████╔╝   ██║          ██║   ██║   ██║    ██████╔╝██║   ██║██╔████╔██║██████╔╝
██╔══╝  ██╔══██║██╔══██╗   ██║          ██║   ██║   ██║    ██╔═══╝ ██║   ██║██║╚██╔╝██║██╔═══╝
██║     ██║  ██║██║  ██║   ██║          ██║   ╚██████╔╝    ██║     ╚██████╔╝██║ ╚═╝ ██║██║
╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝          ╚═╝    ╚═════╝     ╚═╝      ╚═════╝ ╚═╝     ╚═╝╚═╝
`}
          </pre>
          <div className="subtitle">File Transfer Protocol v6.9 💨 Send Farts to Slingoor</div>

          <div className="ca-section">
            <div className="ca-label">CONTRACT ADDRESS (CA):</div>
            <div className="ca-box" onClick={copyCA}>
              <code>{CA}</code>
              <span className="copy-hint">{copied ? '✓ COPIED' : 'CLICK TO COPY'}</span>
            </div>
          </div>
        </header>

        <div className="main-content">
          <div className="left-panel">
            <div className="terminal-box">
              <div className="box-header">╔══ FTP CLIENT ══╗</div>
              <div className="status-line">
                <span className="label">STATUS:</span>
                <span className={`value ${connectionStatus !== 'IDLE' ? 'active' : ''}`}>
                  {connectionStatus}
                </span>
              </div>
              <div className="status-line">
                <span className="label">DESTINATION:</span>
                <span className="value">SLINGOOR@SOLANA.DEV</span>
              </div>
              <div className="status-line">
                <span className="label">UPLOAD SPEED:</span>
                <span className="value">{uploadSpeed} KB/s</span>
              </div>
              <div className="status-line">
                <span className="label">TOTAL FARTS:</span>
                <span className="value highlight">{totalFarts}</span>
              </div>

              <div className="charge-container">
                <div className="charge-label">FART POWER: {chargeLevel.toFixed(0)}%</div>
                <div className="charge-bar">
                  <div
                    className="charge-fill"
                    style={{
                      width: `${chargeLevel}%`,
                      boxShadow: chargeLevel > 0 ? `0 0 ${chargeLevel / 5}px rgba(0, 255, 136, 0.8)` : 'none'
                    }}
                  ></div>
                </div>
              </div>

              <button
                className="fart-button"
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseLeave={() => isCharging && handleMouseUp()}
                onTouchStart={handleMouseDown}
                onTouchEnd={handleMouseUp}
              >
                {isCharging ? 'CHARGING...' : 'HOLD TO CHARGE FART'}
              </button>

              <div className="particles-container">
                {particles.map(p => (
                  <div
                    key={p.id}
                    className="particle"
                    style={{
                      left: `${p.x}%`,
                      bottom: `${p.y}%`,
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      animationDuration: `${p.duration}s`
                    }}
                  >
                    💨
                  </div>
                ))}
              </div>
            </div>

            <div className="terminal-box leaderboard">
              <div className="box-header">╔══ TOP FARTS ══╗</div>
              {leaderboard.length === 0 ? (
                <div className="empty-leaderboard">NO POWERFUL FARTS YET... (need &gt;80% power)</div>
              ) : (
                <div className="leaderboard-list">
                  {leaderboard.map((entry, i) => (
                    <div key={entry.timestamp} className="leaderboard-entry">
                      <span className="rank">#{i + 1}</span>
                      <span className="name">{entry.name}</span>
                      <span className="power">{entry.power}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="right-panel">
            <div className="chart-container">
              <div className="box-header">╔══ LIVE CHART ══╗</div>
              <iframe
                id="dexscreener-embed"
                src="https://dexscreener.com/solana/8XYNg653AuksT2p9JTzo7J6WkdCVqvQVTxtiXd3mMLWF?embed=1&theme=dark&trades=0&info=0"
                title="DexScreener Chart"
              ></iframe>
            </div>
          </div>
        </div>

        <footer className="footer">
          <div className="footer-text">
            💨 Every fart sends $FTP straight to Slingoor's wallet 💨
          </div>
          <div className="footer-text terminal-prompt">
            root@ftp:~# _
          </div>
        </footer>
      </div>
    </div>
  )
}

export default App
