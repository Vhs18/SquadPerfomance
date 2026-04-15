import Anthropic from '@anthropic-ai/sdk'
import { SQUAD_SYSTEM_PROMPT } from '../../lib/systemPrompt'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export const config = {
  api: {
    bodyParser: true,
  },
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { messages } = req.body

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array required' })
  }

  // Validate message format
  const validMessages = messages.filter(
    (m) => m.role && m.content && typeof m.content === 'string'
  )

  if (validMessages.length === 0) {
    return res.status(400).json({ error: 'No valid messages' })
  }

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('Access-Control-Allow-Origin', '*')

  try {
    const stream = client.messages.stream({
      model: 'claude-sonnet-4-5',
      max_tokens: 4096,
      system: SQUAD_SYSTEM_PROMPT,
      messages: validMessages,
    })

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        const data = JSON.stringify({ text: chunk.delta.text })
        res.write(`data: ${data}\n\n`)
      }
    }

    res.write('data: [DONE]\n\n')
    res.end()
  } catch (error) {
    console.error('Anthropic API error:', error)
    const errorData = JSON.stringify({ error: error.message || 'API error' })
    res.write(`data: ${errorData}\n\n`)
    res.end()
  }
}
