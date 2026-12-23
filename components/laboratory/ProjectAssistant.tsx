'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Bot, RotateCcw, Send, User } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import {
  ASSISTANT_DISCLOSURE,
  SUGGESTED_QUESTIONS,
  answerQuestion,
  findTopic,
  type AssistantContext,
  type AssistantReply,
} from '@/lib/assistant'
import { cn } from '@/lib/utils'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text?: string
  reply?: AssistantReply
}

let messageCounter = 0
function nextId(): string {
  messageCounter += 1
  return `msg-${Date.now()}-${messageCounter}`
}

export function ProjectAssistant() {
  const { config, metrics, status, positionLabel, liveSignal } = useExperiment()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = scrollRef.current
    if (!node) return
    node.scrollTop = node.scrollHeight
  }, [messages.length])

  const ask = (rawQuestion: string) => {
    const question = rawQuestion.trim()
    if (!question) return
    const ctx: AssistantContext = { config, metrics, status, positionLabel, liveSignal }
    const reply = answerQuestion(question, ctx)
    setMessages((previous) => [
      ...previous,
      { id: nextId(), role: 'user', text: question },
      { id: nextId(), role: 'assistant', reply },
    ])
    setInput('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    ask(input)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter during CJK IME composition confirms the candidate, it must not submit.
    if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) {
      event.preventDefault()
    }
  }

  const reset = () => {
    setMessages([])
    setInput('')
  }

  const askRelated = (topicId: string) => {
    const topic = findTopic(topicId)
    if (topic) ask(topic.question)
  }

  const suggestionChips = (
    <div className="flex flex-wrap gap-1.5">
      {SUGGESTED_QUESTIONS.map((question) => (
        <button
          key={question}
          type="button"
          onClick={() => ask(question)}
          className="min-h-9 rounded-full border border-border bg-background/60 px-3 text-[11.5px] text-foreground transition-colors hover:border-primary/45 hover:bg-muted"
        >
          {question}
        </button>
      ))}
    </div>
  )

  return (
    <section className="panel p-4 sm:p-5" aria-labelledby="assistant-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <Bot className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <h3 id="assistant-title" className="font-serif text-xl font-bold text-foreground">
              المساعد العلمي للمشروع
            </h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
              يشرح سؤال البحث والمتغيرات والواي فاي و2.4 GHz والموجات الكهرومغناطيسية والتداخل والتخميد وdBm وMbit/s
              وMBytes وiperf3 والنموذج الرياضي والمنهجية والأبحاث المنشورة والقيود العلمية.
            </p>
          </div>
        </div>
        <ActionButton variant="outline" size="sm" onClick={reset} disabled={messages.length === 0} aria-label="بدء محادثة جديدة">
          <RotateCcw aria-hidden="true" />
          محادثة جديدة
        </ActionButton>
      </div>

      <p className="mt-3 rounded-xl border border-gold/45 bg-gold/[0.07] px-3 py-2 text-[11px] leading-relaxed text-gold-strong">
        {ASSISTANT_DISCLOSURE}
      </p>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="محادثة المساعد العلمي للمشروع"
        className="mt-3 max-h-[26rem] min-h-[9rem] space-y-3 overflow-y-auto rounded-2xl border border-border bg-background/40 p-3 sm:p-4"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-3 py-6 text-center">
            <Bot className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">اسأل عن أي مفهوم علمي في المشروع</p>
            <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
              اكتب سؤالك بالعربية في الأسفل، أو اختر أحد الأسئلة المقترحة. الإجابات مبنية على شروح علمية معدّة مسبقًا
              داخل الموقع، وتستخدم قيم التجربة الحالية عند الحاجة.
            </p>
          </div>
        ) : (
          messages.map((message) =>
            message.role === 'user' ? (
              <div key={message.id} className="flex items-start justify-start gap-2">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <User className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">سؤالك</span>
                </span>
                <p className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2 text-sm leading-relaxed text-primary-foreground">
                  {message.text}
                </p>
              </div>
            ) : message.reply ? (
              <div key={message.id} className="flex items-start justify-start gap-2">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-violet">
                  <Bot className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">المساعد العلمي</span>
                </span>
                <div className="min-w-0 max-w-[92%] rounded-2xl rounded-tr-sm border border-border bg-card px-3.5 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-foreground">{message.reply.title}</h4>
                    {message.reply.usedCurrentValues ? (
                      <span className="rounded-full border border-primary/40 bg-primary/[0.07] px-2 py-0.5 text-[10px] text-primary">
                        يستخدم قيم التجربة الحالية
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1.5 space-y-1.5">
                    {message.reply.paragraphs.map((paragraph, index) => (
                      <p key={index} className="text-[13px] leading-relaxed text-muted-foreground">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  {message.reply.steps && message.reply.steps.length > 0 ? (
                    <ol className="mt-2 list-decimal space-y-1 rounded-lg border border-border bg-background/50 py-2 pe-5 ps-8 text-[12.5px] leading-relaxed text-foreground marker:font-semibold marker:text-gold-strong">
                      {message.reply.steps.map((step, index) => (
                        <li key={index}>{step}</li>
                      ))}
                    </ol>
                  ) : null}
                  {message.reply.related.length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10.5px] text-muted-foreground">موضوعات ذات صلة:</span>
                      {message.reply.related.map((topicId) => {
                        const topic = findTopic(topicId)
                        if (!topic) return null
                        return (
                          <button
                            key={topicId}
                            type="button"
                            onClick={() => askRelated(topicId)}
                            className="min-h-8 rounded-full border border-border bg-background/60 px-2.5 text-[11px] text-foreground transition-colors hover:border-primary/45 hover:bg-muted"
                          >
                            {topic.title}
                          </button>
                        )
                      })}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null,
          )
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="assistant-input" className="sr-only">
          اكتب سؤالك العلمي
        </label>
        <input
          id="assistant-input"
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={240}
          placeholder="اكتب سؤالك هنا… مثال: ما الفرق بين Mbit/s و MBytes؟"
          className="field-input flex-1"
          autoComplete="off"
        />
        <ActionButton type="submit" variant="primary" size="md" disabled={!input.trim()} className="sm:w-auto">
          <Send aria-hidden="true" />
          اسأل
        </ActionButton>
      </form>

      <div className="mt-3">
        {messages.length === 0 ? (
          <div>
            <p className="mb-1.5 text-[11px] font-medium text-muted-foreground">أسئلة مقترحة</p>
            {suggestionChips}
          </div>
        ) : (
          <details className="group">
            <summary className="min-h-9 cursor-pointer list-none text-[11px] font-medium text-muted-foreground marker:content-none hover:text-foreground">
              <span className={cn('inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5')}>
                أسئلة مقترحة أخرى
              </span>
            </summary>
            <div className="mt-2">{suggestionChips}</div>
          </details>
        )}
      </div>
    </section>
  )
}
