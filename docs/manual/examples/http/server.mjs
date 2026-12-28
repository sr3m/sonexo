import { createServer } from 'node:http'
import { handler } from './handler.mjs'

createServer(handler).listen(8077, '127.0.0.1', () => {
  console.log('Open http://127.0.0.1:8077/')
})
