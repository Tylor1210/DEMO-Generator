import { createServer } from 'node:http'
import { serveDemo } from './preview-server.mjs'

const port = Number(process.env.PORT || 5182)
createServer(serveDemo).listen(port, () => console.log(`demo server on http://localhost:${port}/d/<slug>`))
