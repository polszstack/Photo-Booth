import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

// Serve static files
app.use(express.static('dist'))

// Handle all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

// IMPORTANT: Bind to all network interfaces
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on:`)
  console.log(`   Local:   http://localhost:${PORT}`)
  console.log(`   Network: http://${getLocalIP()}:${PORT}`)
})

// Helper to get your local IP
function getLocalIP() {
  const { networkInterfaces } = require('os')
  const nets = networkInterfaces()
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address
      }
    }
  }
  return 'localhost'
}