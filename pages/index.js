import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import styles from '../styles/Home.module.css'

const WELCOME_MESSAGE = {
  role: 'assistant',
  content: `**Squad de Alta Performance ativo.**

Sou seu staff multidisciplinar integrado — preparação física, nutrição, sono, psicologia esportiva, prevenção de lesões e análise de dados trabalhando em conjunto.

Tenho seu contexto completo carregado:
- Volante de Fut7 · 31 anos · 187cm · 118kg
- Fase 1 do plano em andamento (Semanas 1–4)
- Histórico Garmin: VO₂máx ~50 · Sono 5h42min/noite · HRV ~85–100ms
- Joelho com histórico de lesão · Meta <100kg em set/26

**Como posso ajudar?**
- Relatar treino ou jogo (RPE, dor, sensações)
- Tirar dúvida sobre exercício ou carga
- Compartilhar dados do Garmin para análise
- Ajustar alimentação ou sono
- Atualizar peso ou medidas
- Qualquer outra questão de performance`,
}

const SQUAD_MEMBERS = [
  { id: 'fisico', label: 'Prep. Física', color: '#D85A30' },
  { id: 'nutri', label: 'Nutrição', color: '#1D9E75' },
  { id: 'sono', label: 'Sono', color: '#378ADD' },
  { id: 'psico', label: 'Psicologia', color: '#7F77DD' },
  { id: 'lesao', label: 'Prevenção', color: '#BA7517' },
  { id: 'dados', label: 'Análise', color: '#888780' },
]

const QUICK_ACTIONS = [
  'Relatório do treino de hoje',
  'Tive dor no joelho — o que fazer?',
  'Dormi mal esta semana — ajustar treino?',
  'Qual minha carga de treino esta semana?',
  'Dica pré-jogo de hoje',
  'Revisão do plano alimentar',
]

export default function Home() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeFilter, setActiveFilter] = useState(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const userText = text || input.trim()
    if (!userText || loading) return

    setInput('')
    setLoading(true)

    const userMsg = { role: 'user', content: userText }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)

    const assistantMsg = { role: 'assistant', content: '' }
    setMessages([...newMessages, assistantMsg])

    const apiMessages = newMessages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role, content: m.content }))

    try {
      const controller = new AbortController()
      abortRef.current = controller

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
        signal: controller.signal,
      })

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') break
            try {
              const parsed = JSON.parse(data)
              if (parsed.text) {
                accumulated += parsed.text
                setMessages((prev) => {
                  const updated = [...prev]
                  updated[updated.length - 1] = {
                    role: 'assistant',
                    content: accumulated,
                  }
                  return updated
                })
              }
            } catch {}
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = {
            role: 'assistant',
            content: 'Erro ao conectar com o Squad. Verifique a chave da API e tente novamente.',
          }
          return updated
        })
      }
    }

    setLoading(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    if (abortRef.current) abortRef.current.abort()
    setMessages([WELCOME_MESSAGE])
    setLoading(false)
    inputRef.current?.focus()
  }

  return (
    <div className={styles.app}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <div className={styles.logoMark}>SP</div>
          <div>
            <div className={styles.logoName}>Squad Performance</div>
            <div className={styles.logoSub}>Fase 1 · Semana atual</div>
          </div>
        </div>

        <div className={styles.sideSection}>
          <div className={styles.sideSectionTitle}>Staff ativo</div>
          {SQUAD_MEMBERS.map((m) => (
            <div key={m.id} className={styles.squadMember}>
              <div className={styles.memberDot} style={{ background: m.color }} />
              <span>{m.label}</span>
            </div>
          ))}
        </div>

        <div className={styles.sideSection}>
          <div className={styles.sideSectionTitle}>Perfil</div>
          <div className={styles.profileCard}>
            <div className={styles.profileRow}><span>Peso</span><strong>118 kg</strong></div>
            <div className={styles.profileRow}><span>VO₂máx</span><strong>~50 ml/kg/min</strong></div>
            <div className={styles.profileRow}><span>Sono</span><strong style={{color:'#D85A30'}}>5h42m avg</strong></div>
            <div className={styles.profileRow}><span>HRV</span><strong>85–100ms</strong></div>
            <div className={styles.profileRow}><span>Fase</span><strong style={{color:'#1D9E75'}}>F1 · Adaptação</strong></div>
          </div>
        </div>

        <div className={styles.sideSection}>
          <div className={styles.sideSectionTitle}>Esta semana</div>
          <div className={styles.weekPlan}>
            {[
              { d: 'SEG', t: 'Inferior A', c: '#D85A30' },
              { d: 'TER', t: 'Futebol 20h30', c: '#1D9E75' },
              { d: 'QUA', t: 'Pilates + Z2', c: '#378ADD' },
              { d: 'QUI', t: 'Recuperação', c: '#888780' },
              { d: 'SEX', t: 'Superior', c: '#D85A30' },
              { d: 'SAB', t: 'Futebol', c: '#1D9E75' },
              { d: 'DOM', t: 'Descanso', c: '#B4B2A9' },
            ].map((day) => (
              <div key={day.d} className={styles.dayRow}>
                <span className={styles.dayLabel}>{day.d}</span>
                <span className={styles.dayTask} style={{ color: day.c }}>{day.t}</span>
              </div>
            ))}
          </div>
        </div>

        <button className={styles.clearBtn} onClick={clearChat}>
          Nova conversa
        </button>
      </aside>

      {/* Main chat */}
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <div className={styles.headerTitle}>Squad Multidisciplinar</div>
            <div className={styles.headerSub}>Baseado em evidências · Adaptado à sua realidade</div>
          </div>
          <div className={styles.statusDot} title="Squad online" />
        </header>

        {/* Messages */}
        <div className={styles.messages}>
          {messages.map((msg, i) => (
            <div key={i} className={`${styles.message} ${styles[msg.role]}`}>
              {msg.role === 'assistant' && (
                <div className={styles.avatarWrap}>
                  <div className={styles.avatar}>SQ</div>
                </div>
              )}
              <div className={styles.bubble}>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table: ({ node, ...props }) => (
                      <div className={styles.tableWrap}>
                        <table {...props} />
                      </div>
                    ),
                    code: ({ node, inline, ...props }) =>
                      inline ? (
                        <code className={styles.inlineCode} {...props} />
                      ) : (
                        <pre className={styles.codeBlock}>
                          <code {...props} />
                        </pre>
                      ),
                  }}
                >
                  {msg.content || (loading && i === messages.length - 1 ? '▋' : '')}
                </ReactMarkdown>
              </div>
              {msg.role === 'user' && <div className={styles.userAvatar}>V</div>}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick actions */}
        {messages.length <= 1 && (
          <div className={styles.quickActions}>
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action}
                className={styles.quickBtn}
                onClick={() => sendMessage(action)}
              >
                {action}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className={styles.inputArea}>
          <textarea
            ref={inputRef}
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Relate um treino, compartilhe dados do Garmin, tire uma dúvida..."
            rows={1}
            disabled={loading}
          />
          <button
            className={`${styles.sendBtn} ${loading ? styles.sendBtnLoading : ''}`}
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
          >
            {loading ? (
              <div className={styles.loadingDots}>
                <span /><span /><span />
              </div>
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M14 8L2 2L5 8L2 14L14 8Z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
        <div className={styles.inputHint}>Enter para enviar · Shift+Enter para nova linha</div>
      </main>
    </div>
  )
}
