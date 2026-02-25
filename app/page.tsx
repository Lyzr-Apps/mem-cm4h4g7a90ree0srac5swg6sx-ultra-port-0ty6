'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  FiSettings,
  FiZap,
  FiCopy,
  FiCheck,
  FiClock,
  FiTrash2,
  FiChevronDown,
  FiChevronUp,
  FiSun,
  FiMoon,
  FiTrendingUp,
  FiAlertCircle,
  FiLoader,
  FiActivity,
  FiLink,
  FiX,
  FiEdit3
} from 'react-icons/fi'

// ===== CONSTANTS =====
const AGENT_ID = '699f3ddafed3e17529b6314d'
const HISTORY_KEY = 'linkedin_content_history'

// ===== TYPES =====
interface PostData {
  hook?: string
  body?: string
  full_post?: string
  word_count?: number
}

interface NewsItem {
  title?: string
  source?: string
  summary?: string
  category?: string
}

interface MetadataType {
  niche?: string
  tone?: string
  morning_word_limit?: number
  evening_word_limit?: number
  generated_at?: string
}

interface AgentResponseData {
  morning_post?: PostData
  evening_post?: PostData
  trending_news?: NewsItem[]
  metadata?: MetadataType
}

interface HistoryEntry {
  id: string
  date: string
  morningPost: string
  eveningPost: string
  trendingNews: NewsItem[]
  niche: string
  tone: string
}

// ===== SAMPLE DATA =====
const SAMPLE_DATA: AgentResponseData = {
  morning_post: {
    hook: "India's UPI processed 14.9 billion transactions last month. But the real story isn't in the volume -- it's in what it reveals about the next phase of Indian fintech.",
    body: "Three years ago, UPI was primarily a peer-to-peer payment tool. Today, it handles everything from highway toll payments to stock market investments.\n\nThe shift is structural, not incremental. When a payment rail becomes this embedded in economic activity, it stops being infrastructure and starts becoming policy.\n\nConsider: UPI's merchant transaction share crossed 65% for the first time. This means small businesses -- kirana stores, auto-rickshaw drivers, street vendors -- are now digital-first by default, not by design.\n\nThe implications for credit, insurance, and wealth management are enormous. Transaction data at this scale creates underwriting possibilities that traditional banking models never could.\n\nIndian fintech's next chapter won't be written by startups alone. It will be co-authored by regulators who understand that financial inclusion is no longer about access -- it's about intelligence.",
    full_post: "India's UPI processed 14.9 billion transactions last month. But the real story isn't in the volume -- it's in what it reveals about the next phase of Indian fintech.\n\nThree years ago, UPI was primarily a peer-to-peer payment tool. Today, it handles everything from highway toll payments to stock market investments.\n\nThe shift is structural, not incremental. When a payment rail becomes this embedded in economic activity, it stops being infrastructure and starts becoming policy.\n\nConsider: UPI's merchant transaction share crossed 65% for the first time. This means small businesses -- kirana stores, auto-rickshaw drivers, street vendors -- are now digital-first by default, not by design.\n\nThe implications for credit, insurance, and wealth management are enormous. Transaction data at this scale creates underwriting possibilities that traditional banking models never could.\n\nIndian fintech's next chapter won't be written by startups alone. It will be co-authored by regulators who understand that financial inclusion is no longer about access -- it's about intelligence.",
    word_count: 178
  },
  evening_post: {
    hook: "Everyone is celebrating India's AI moment. Here is what nobody wants to discuss: we are building AI applications on borrowed infrastructure.",
    body: "India ranks 4th globally in AI research output. Impressive headline. But dig into the compute infrastructure data and a different picture emerges.\n\nOver 90% of Indian AI startups rely on foreign cloud providers for GPU access. Our AI ambitions rest on Amazon, Google, and Microsoft's pricing decisions.\n\nThis isn't pessimism -- it's strategic vulnerability.\n\nThe National AI Mission's $1.25 billion allocation is a start, but compare it to China's $15 billion compute investment or the US private sector's $100 billion annual AI infrastructure spend.\n\nThe companies that will win in Indian AI aren't necessarily the ones building the most sophisticated models. They're the ones solving real problems with efficient architectures -- healthcare diagnostics, agricultural advisory, vernacular language processing.\n\nIndia's AI advantage was never meant to be in frontier research. It's in deployment at population scale. But deployment without sovereign compute is dependency, not innovation.\n\nThe professionals who understand this distinction will shape the next decade of Indian technology.",
    full_post: "Everyone is celebrating India's AI moment. Here is what nobody wants to discuss: we are building AI applications on borrowed infrastructure.\n\nIndia ranks 4th globally in AI research output. Impressive headline. But dig into the compute infrastructure data and a different picture emerges.\n\nOver 90% of Indian AI startups rely on foreign cloud providers for GPU access. Our AI ambitions rest on Amazon, Google, and Microsoft's pricing decisions.\n\nThis isn't pessimism -- it's strategic vulnerability.\n\nThe National AI Mission's $1.25 billion allocation is a start, but compare it to China's $15 billion compute investment or the US private sector's $100 billion annual AI infrastructure spend.\n\nThe companies that will win in Indian AI aren't necessarily the ones building the most sophisticated models. They're the ones solving real problems with efficient architectures -- healthcare diagnostics, agricultural advisory, vernacular language processing.\n\nIndia's AI advantage was never meant to be in frontier research. It's in deployment at population scale. But deployment without sovereign compute is dependency, not innovation.\n\nThe professionals who understand this distinction will shape the next decade of Indian technology.",
    word_count: 196
  },
  trending_news: [
    {
      title: "UPI Crosses 14.9 Billion Monthly Transactions",
      source: "Economic Times",
      summary: "India's Unified Payments Interface hit a record 14.9 billion transactions in January, with merchant payments crossing 65% of total volume for the first time.",
      category: "Fintech"
    },
    {
      title: "India's National AI Mission Gets Cabinet Approval",
      source: "Mint",
      summary: "The Union Cabinet approved the $1.25 billion National AI Mission focusing on compute infrastructure, AI applications in governance, and skilling initiatives.",
      category: "AI"
    },
    {
      title: "SEBI Proposes New Framework for AI-Driven Trading",
      source: "Business Standard",
      summary: "SEBI released a consultation paper proposing guardrails for algorithmic and AI-powered trading strategies, citing concerns about market volatility.",
      category: "Regulation"
    }
  ],
  metadata: {
    niche: "General Business",
    tone: "Analytical",
    morning_word_limit: 180,
    evening_word_limit: 200,
    generated_at: "2026-02-25T09:30:00Z"
  }
}

// ===== THEME =====
const THEME_VARS = {
  '--background': '222 47% 6%',
  '--foreground': '210 40% 98%',
  '--card': '222 47% 9%',
  '--card-foreground': '210 40% 98%',
  '--popover': '222 47% 9%',
  '--popover-foreground': '210 40% 98%',
  '--primary': '217 91% 60%',
  '--primary-foreground': '222 47% 6%',
  '--secondary': '217 33% 17%',
  '--secondary-foreground': '210 40% 98%',
  '--muted': '217 33% 14%',
  '--muted-foreground': '215 20% 55%',
  '--accent': '217 33% 17%',
  '--accent-foreground': '210 40% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '210 40% 98%',
  '--border': '217 33% 17%',
  '--input': '217 33% 17%',
  '--ring': '217 91% 60%',
  '--radius': '0.75rem',
} as React.CSSProperties

// ===== ERROR BOUNDARY =====
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ===== MARKDOWN RENDERER =====
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ===== POST CARD COMPONENT =====
function PostCard({
  title,
  timeLabel,
  icon,
  post,
  editedContent,
  onContentChange,
  onCopy,
  copied,
  wordCount,
}: {
  title: string
  timeLabel: string
  icon: React.ReactNode
  post: PostData | null
  editedContent: string
  onContentChange: (val: string) => void
  onCopy: () => void
  copied: boolean
  wordCount: number
}) {
  const [isEditing, setIsEditing] = useState(false)

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
            <div>
              <CardTitle className="text-lg text-foreground">{title}</CardTitle>
              <CardDescription className="text-muted-foreground">{timeLabel}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-secondary text-secondary-foreground font-mono text-xs">
              {wordCount} words
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {post?.hook && (
          <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Hook</p>
            <p className="text-sm text-foreground font-medium leading-relaxed">{post.hook}</p>
          </div>
        )}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Full Post</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
              className="h-7 px-2 text-muted-foreground hover:text-foreground"
            >
              <FiEdit3 className="h-3.5 w-3.5 mr-1" />
              {isEditing ? 'Preview' : 'Edit'}
            </Button>
          </div>
          {isEditing ? (
            <Textarea
              value={editedContent}
              onChange={(e) => onContentChange(e.target.value)}
              className="min-h-[200px] font-mono text-sm bg-muted/50 border-border text-foreground resize-y"
              rows={10}
            />
          ) : (
            <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
              <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap font-mono">
                {editedContent || 'No content generated yet.'}
              </div>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <Button
          variant="outline"
          size="sm"
          onClick={onCopy}
          disabled={!editedContent}
          className="border-border text-foreground hover:bg-accent"
        >
          {copied ? (
            <>
              <FiCheck className="h-4 w-4 mr-1.5 text-green-400" />
              <span className="text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <FiCopy className="h-4 w-4 mr-1.5" />
              Copy to Clipboard
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}

// ===== NEWS CARD COMPONENT =====
function NewsCard({ news }: { news: NewsItem }) {
  return (
    <div className="p-4 rounded-xl bg-muted/30 border border-border/50 hover:border-primary/30 transition-all duration-200">
      <div className="flex items-start justify-between gap-3 mb-2">
        <h4 className="text-sm font-semibold text-foreground leading-snug flex-1">
          {news?.title ?? 'Untitled'}
        </h4>
        {news?.category && (
          <Badge variant="outline" className="text-xs shrink-0 border-primary/30 text-primary">
            {news.category}
          </Badge>
        )}
      </div>
      {news?.summary && (
        <p className="text-xs text-muted-foreground leading-relaxed mb-2">{news.summary}</p>
      )}
      {news?.source && (
        <p className="text-xs text-muted-foreground/70 flex items-center gap-1">
          <FiLink className="h-3 w-3" />
          {news.source}
        </p>
      )}
    </div>
  )
}

// ===== HISTORY ITEM COMPONENT =====
function HistoryItem({
  entry,
  onDelete,
  onRestore,
}: {
  entry: HistoryEntry
  onDelete: (id: string) => void
  onRestore: (entry: HistoryEntry) => void
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-xl border border-border/50 bg-muted/20 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <FiClock className="h-4 w-4 text-muted-foreground shrink-0" />
          <div>
            <p className="text-sm font-medium text-foreground">{entry.date}</p>
            <p className="text-xs text-muted-foreground">
              {entry.niche} / {entry.tone}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onRestore(entry)
            }}
            className="h-7 px-2 text-primary hover:text-primary hover:bg-primary/10"
          >
            Restore
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(entry.id)
            }}
            className="h-7 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <FiTrash2 className="h-3.5 w-3.5" />
          </Button>
          {expanded ? (
            <FiChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <FiChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </button>
      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-border/30">
          <div className="pt-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Morning Post</p>
            <div className="text-xs text-foreground/80 whitespace-pre-wrap font-mono leading-relaxed max-h-32 overflow-y-auto">
              {entry.morningPost || 'No morning post'}
            </div>
          </div>
          <Separator className="bg-border/30" />
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Evening Post</p>
            <div className="text-xs text-foreground/80 whitespace-pre-wrap font-mono leading-relaxed max-h-32 overflow-y-auto">
              {entry.eveningPost || 'No evening post'}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ===== AGENT INFO COMPONENT =====
function AgentInfo({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    {
      id: '699f3ddafed3e17529b6314d',
      name: 'LinkedIn Content Manager',
      role: 'Orchestrator',
      model: 'GPT-4.1'
    },
    {
      id: '699f3dc17bc083b7c8698363',
      name: 'News Intelligence Agent',
      role: 'Indian Business News Research',
      model: 'Perplexity Sonar Pro'
    },
    {
      id: '699f3dc2fed3e17529b6314b',
      name: 'Content Generator Agent',
      role: 'LinkedIn Content Strategist',
      model: 'GPT-4.1'
    }
  ]

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <FiActivity className="h-4 w-4 text-primary" />
          <CardTitle className="text-sm text-foreground">Agent Pipeline</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className={`flex items-center justify-between p-2.5 rounded-lg border transition-all duration-300 ${activeAgentId === agent.id ? 'border-primary/50 bg-primary/5' : 'border-border/30 bg-muted/10'}`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`h-2 w-2 rounded-full ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
                <div>
                  <p className="text-xs font-medium text-foreground">{agent.name}</p>
                  <p className="text-[10px] text-muted-foreground">{agent.role}</p>
                </div>
              </div>
              <Badge variant="secondary" className="text-[10px] bg-muted text-muted-foreground h-5">
                {agent.model}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// ===== MAIN PAGE =====
export default function Page() {
  // Core state
  const [isGenerating, setIsGenerating] = useState(false)
  const [responseData, setResponseData] = useState<AgentResponseData | null>(null)
  const [morningPostContent, setMorningPostContent] = useState('')
  const [eveningPostContent, setEveningPostContent] = useState('')
  const [trendingNews, setTrendingNews] = useState<NewsItem[]>([])
  const [metadata, setMetadata] = useState<MetadataType | null>(null)
  const [error, setError] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Settings
  const [niche, setNiche] = useState('General Business')
  const [tone, setTone] = useState('Analytical')
  const [morningWordLimit, setMorningWordLimit] = useState(180)
  const [eveningWordLimit, setEveningWordLimit] = useState(200)
  const [showSettings, setShowSettings] = useState(false)

  // Copy feedback
  const [copiedMorning, setCopiedMorning] = useState(false)
  const [copiedEvening, setCopiedEvening] = useState(false)

  // History
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [showHistory, setShowHistory] = useState(false)

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save history to localStorage
  const saveHistory = useCallback((entries: HistoryEntry[]) => {
    setHistory(entries)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(entries))
    } catch {
      // ignore storage errors
    }
  }, [])

  // Apply sample data
  useEffect(() => {
    if (showSampleData && !responseData) {
      const data = SAMPLE_DATA
      setResponseData(data)
      setMorningPostContent(data?.morning_post?.full_post ?? '')
      setEveningPostContent(data?.evening_post?.full_post ?? '')
      setTrendingNews(Array.isArray(data?.trending_news) ? data.trending_news : [])
      setMetadata(data?.metadata ?? null)
    } else if (!showSampleData && responseData === SAMPLE_DATA) {
      setResponseData(null)
      setMorningPostContent('')
      setEveningPostContent('')
      setTrendingNews([])
      setMetadata(null)
    }
  }, [showSampleData, responseData])

  // Generate posts
  const handleGenerate = async () => {
    setIsGenerating(true)
    setError('')
    setActiveAgentId(AGENT_ID)

    const message = `Generate two LinkedIn posts for today.

Niche Filter: ${niche}
Tone: ${tone}
Morning Word Limit: ${morningWordLimit}
Evening Word Limit: ${eveningWordLimit}

Please fetch trending Indian business/AI news and generate:
1. A Morning Post (11:11 AM format) - analytical, professional, sharp
2. An Evening Post (11:11 PM format) - authoritative, slightly contrarian

Rules: No emojis, no hashtags, focused on Indian professional context.`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      if (result?.success) {
        const data = result?.response?.result as AgentResponseData | undefined

        if (data) {
          setResponseData(data)
          setMorningPostContent(data?.morning_post?.full_post ?? '')
          setEveningPostContent(data?.evening_post?.full_post ?? '')
          setTrendingNews(Array.isArray(data?.trending_news) ? data.trending_news : [])
          setMetadata(data?.metadata ?? null)

          // Save to history
          const now = new Date()
          const dateStr = now.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
          const newEntry: HistoryEntry = {
            id: `${now.getTime()}`,
            date: dateStr,
            morningPost: data?.morning_post?.full_post ?? '',
            eveningPost: data?.evening_post?.full_post ?? '',
            trendingNews: Array.isArray(data?.trending_news) ? data.trending_news : [],
            niche,
            tone,
          }
          saveHistory([newEntry, ...history])
        } else {
          setError('No results generated. The agent returned an empty response.')
        }
      } else {
        setError(result?.error ?? 'Failed to generate content. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }

  // Copy handlers
  const handleCopyMorning = async () => {
    if (!morningPostContent) return
    const success = await copyToClipboard(morningPostContent)
    if (success) {
      setCopiedMorning(true)
      setTimeout(() => setCopiedMorning(false), 2000)
    }
  }

  const handleCopyEvening = async () => {
    if (!eveningPostContent) return
    const success = await copyToClipboard(eveningPostContent)
    if (success) {
      setCopiedEvening(true)
      setTimeout(() => setCopiedEvening(false), 2000)
    }
  }

  // History handlers
  const handleDeleteHistory = (id: string) => {
    const updated = history.filter((e) => e.id !== id)
    saveHistory(updated)
  }

  const handleClearHistory = () => {
    saveHistory([])
  }

  const handleRestoreHistory = (entry: HistoryEntry) => {
    setMorningPostContent(entry.morningPost)
    setEveningPostContent(entry.eveningPost)
    setTrendingNews(Array.isArray(entry.trendingNews) ? entry.trendingNews : [])
    setResponseData({
      morning_post: { full_post: entry.morningPost },
      evening_post: { full_post: entry.eveningPost },
      trending_news: entry.trendingNews,
    })
    setMetadata(null)
    setShowHistory(false)
  }

  const hasResults = !!responseData

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

          {/* HEADER */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                  <FiZap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground tracking-tight">LinkedIn Content Automation</h1>
                  <p className="text-sm text-muted-foreground">AI-Powered Daily Posts for Indian Professionals</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </div>

          {/* SETTINGS PANEL */}
          <Collapsible open={showSettings} onOpenChange={setShowSettings}>
            <CollapsibleTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between border-border bg-card hover:bg-accent text-foreground"
              >
                <span className="flex items-center gap-2">
                  <FiSettings className="h-4 w-4" />
                  Content Settings
                </span>
                {showSettings ? (
                  <FiChevronUp className="h-4 w-4" />
                ) : (
                  <FiChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Card className="mt-3 bg-card border-border">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Niche</Label>
                      <Select value={niche} onValueChange={setNiche}>
                        <SelectTrigger className="bg-muted/30 border-border text-foreground">
                          <SelectValue placeholder="Select niche" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          <SelectItem value="General Business">General Business</SelectItem>
                          <SelectItem value="Fintech">Fintech</SelectItem>
                          <SelectItem value="AI">AI</SelectItem>
                          <SelectItem value="EdTech">EdTech</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Tone</Label>
                      <Select value={tone} onValueChange={setTone}>
                        <SelectTrigger className="bg-muted/30 border-border text-foreground">
                          <SelectValue placeholder="Select tone" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          <SelectItem value="Conservative">Conservative</SelectItem>
                          <SelectItem value="Analytical">Analytical</SelectItem>
                          <SelectItem value="Bold">Bold</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                        Morning Word Limit
                      </Label>
                      <Input
                        type="number"
                        value={morningWordLimit}
                        min={100}
                        max={300}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10)
                          if (!isNaN(val)) setMorningWordLimit(Math.min(300, Math.max(100, val)))
                        }}
                        className="bg-muted/30 border-border text-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                        Evening Word Limit
                      </Label>
                      <Input
                        type="number"
                        value={eveningWordLimit}
                        min={100}
                        max={300}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10)
                          if (!isNaN(val)) setEveningWordLimit(Math.min(300, Math.max(100, val)))
                        }}
                        className="bg-muted/30 border-border text-foreground"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>

          {/* GENERATE BUTTON */}
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            size="lg"
            className="w-full h-14 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-primary/20"
          >
            {isGenerating ? (
              <>
                <FiLoader className="h-5 w-5 mr-2 animate-spin" />
                Generating Content...
              </>
            ) : (
              <>
                <FiZap className="h-5 w-5 mr-2" />
                Generate Today&apos;s Posts
              </>
            )}
          </Button>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
              <FiAlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-destructive">Generation Failed</p>
                <p className="text-xs text-destructive/80 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* METADATA BANNER */}
          {metadata && hasResults && (
            <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-muted/20 border border-border/30">
              <Badge variant="secondary" className="bg-muted text-muted-foreground text-xs">
                Niche: {metadata?.niche ?? niche}
              </Badge>
              <Badge variant="secondary" className="bg-muted text-muted-foreground text-xs">
                Tone: {metadata?.tone ?? tone}
              </Badge>
              <Badge variant="secondary" className="bg-muted text-muted-foreground text-xs">
                AM Limit: {metadata?.morning_word_limit ?? morningWordLimit}
              </Badge>
              <Badge variant="secondary" className="bg-muted text-muted-foreground text-xs">
                PM Limit: {metadata?.evening_word_limit ?? eveningWordLimit}
              </Badge>
              {metadata?.generated_at && (
                <Badge variant="outline" className="text-xs border-border/50 text-muted-foreground ml-auto">
                  <FiClock className="h-3 w-3 mr-1" />
                  {metadata.generated_at}
                </Badge>
              )}
            </div>
          )}

          {/* TRENDING NEWS */}
          {hasResults && trendingNews.length > 0 && (
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <FiTrendingUp className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base text-foreground">Trending News</CardTitle>
                  <Badge variant="secondary" className="bg-muted text-muted-foreground text-xs ml-auto">
                    {trendingNews.length} stories
                  </Badge>
                </div>
                <CardDescription className="text-muted-foreground text-xs">
                  Latest headlines informing today&apos;s content
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {trendingNews.map((news, idx) => (
                    <NewsCard key={idx} news={news} />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* POST SECTIONS */}
          {hasResults ? (
            <div className="grid grid-cols-1 gap-6">
              {/* Morning Post */}
              <PostCard
                title="Morning Post"
                timeLabel="Scheduled: 11:11 AM IST"
                icon={<FiSun className="h-5 w-5" />}
                post={responseData?.morning_post ?? null}
                editedContent={morningPostContent}
                onContentChange={setMorningPostContent}
                onCopy={handleCopyMorning}
                copied={copiedMorning}
                wordCount={responseData?.morning_post?.word_count ?? (morningPostContent ? morningPostContent.split(/\s+/).filter(Boolean).length : 0)}
              />

              {/* Evening Post */}
              <PostCard
                title="Evening Post"
                timeLabel="Scheduled: 11:11 PM IST"
                icon={<FiMoon className="h-5 w-5" />}
                post={responseData?.evening_post ?? null}
                editedContent={eveningPostContent}
                onContentChange={setEveningPostContent}
                onCopy={handleCopyEvening}
                copied={copiedEvening}
                wordCount={responseData?.evening_post?.word_count ?? (eveningPostContent ? eveningPostContent.split(/\s+/).filter(Boolean).length : 0)}
              />
            </div>
          ) : (
            !isGenerating && (
              <Card className="bg-card border-border border-dashed">
                <CardContent className="py-16">
                  <div className="text-center space-y-3">
                    <div className="p-4 rounded-full bg-muted/30 w-fit mx-auto">
                      <FiEdit3 className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground">No Posts Generated Yet</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      Configure your content settings above and click &quot;Generate Today&apos;s Posts&quot; to create two tailored LinkedIn posts based on trending Indian business news.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )
          )}

          {/* LOADING STATE */}
          {isGenerating && (
            <Card className="bg-card border-border">
              <CardContent className="py-12">
                <div className="text-center space-y-4">
                  <div className="p-4 rounded-full bg-primary/10 w-fit mx-auto">
                    <FiLoader className="h-8 w-8 text-primary animate-spin" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-foreground">Generating Your Content</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Researching trending Indian news and crafting professional LinkedIn posts...
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* HISTORY SECTION */}
          <Collapsible open={showHistory} onOpenChange={setShowHistory}>
            <CollapsibleTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between border-border bg-card hover:bg-accent text-foreground"
              >
                <span className="flex items-center gap-2">
                  <FiClock className="h-4 w-4" />
                  Generation History
                  {history.length > 0 && (
                    <Badge variant="secondary" className="bg-muted text-muted-foreground text-xs ml-1">
                      {history.length}
                    </Badge>
                  )}
                </span>
                {showHistory ? (
                  <FiChevronUp className="h-4 w-4" />
                ) : (
                  <FiChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Card className="mt-3 bg-card border-border">
                <CardContent className="pt-6">
                  {history.length === 0 ? (
                    <div className="text-center py-8">
                      <FiClock className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No generation history yet.</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Your generated posts will appear here.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleClearHistory}
                          className="text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <FiTrash2 className="h-3.5 w-3.5 mr-1" />
                          Clear All
                        </Button>
                      </div>
                      <ScrollArea className="max-h-[400px]">
                        <div className="space-y-2 pr-2">
                          {history.map((entry) => (
                            <HistoryItem
                              key={entry.id}
                              entry={entry}
                              onDelete={handleDeleteHistory}
                              onRestore={handleRestoreHistory}
                            />
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  )}
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>

          {/* AGENT INFO */}
          <AgentInfo activeAgentId={activeAgentId} />

          {/* API INTEGRATION FOOTER */}
          <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground/50">
            <FiLink className="h-3 w-3" />
            <span>API Integration Ready -- Connect to LinkedIn API for automated posting (coming soon)</span>
          </div>

        </div>
      </div>
    </ErrorBoundary>
  )
}
