import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getPoolSummaries, getOrderBook, KNOWN_POOLS } from '../lib/deepbook'
import type { PoolSummary, OrderBookData, ConceptCard as ConceptCardType } from '../types/deepbook'

export const Route = createFileRoute('/concept-card')({ component: ConceptCardPage })

function ConceptCardPage() {
  const [pools, setPools] = useState<PoolSummary[]>([])
  const [poolId, setPoolId] = useState(KNOWN_POOLS[0].id)
  const [pool, setPool] = useState<PoolSummary | undefined>()
  const [orderBook, setOrderBook] = useState<OrderBookData | null>(null)
  const [selectedConcept, setSelectedConcept] = useState('order-book')
  const [generated, setGenerated] = useState(false)
  const [cards, setCards] = useState<ConceptCardType[]>([])

  useEffect(() => {
    getPoolSummaries().then(p => setPools(p))
  }, [])

  useEffect(() => {
    const p = pools.find(x => x.id === poolId)
    setPool(p)
    if (p) getOrderBook(poolId).then(setOrderBook)
  }, [poolId, pools])

  const concepts = [
    { id: 'order-book', title: 'Order Book', desc: 'Bids and asks stacked by price. Green = buy side, red = sell side.' },
    { id: 'spread', title: 'Bid-Ask Spread', desc: 'The gap between the highest buy and lowest sell. Tighter = more liquid.' },
    { id: 'depth', title: 'Market Depth', desc: 'Total liquidity at each price level. Deep books handle large orders.' },
    { id: 'slippage', title: 'Slippage', desc: 'Price impact of a market order. Bigger orders on thin books = more slippage.' },
  ]

  function handleGenerate() {
    if (!pool || !orderBook) return
    const card: ConceptCardType = {
      id: `card-${Date.now()}`,
      title: concepts.find(c => c.id === selectedConcept)?.title || 'Order Book',
      concept: concepts.find(c => c.id === selectedConcept)?.desc || '',
      poolName: pool.poolName,
      price: `$${pool.currentPrice}`,
      spread: `${pool.spread}%`,
      depth: `$${pool.depthBid} / $${pool.depthAsk}`,
      timestamp: Date.now(),
    }
    setCards(prev => [card, ...prev])
    setGenerated(true)
  }

  return (
    <main className="demo-page">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Learning Snapshot</p>
        <h1 className="demo-title mb-6">Concept Card</h1>
        <p className="mb-6 max-w-2xl text-sm text-[var(--sea-ink-soft)]">
          Generate a shareable card that captures what you learned about a DeepBook concept
          with the current pool data. <em>Saves to Walrus coming soon.</em>
        </p>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Config panel */}
          <div className="demo-panel">
            <p className="demo-section-title mb-4">Configure</p>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-semibold text-[var(--sea-ink-soft)]">Pool</label>
              <select
                value={poolId}
                onChange={e => setPoolId(e.target.value)}
                className="demo-select text-sm"
              >
                {KNOWN_POOLS.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-semibold text-[var(--sea-ink-soft)]">Concept</label>
              <div className="space-y-2">
                {concepts.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedConcept(c.id)}
                    className={`block w-full rounded-lg border p-3 text-left text-sm transition ${
                      selectedConcept === c.id
                        ? 'border-[var(--lagoon-deep)] bg-[rgba(79,184,178,0.1)]'
                        : 'border-[var(--line)] hover:border-[var(--lagoon)]'
                    }`}
                  >
                    <span className="font-semibold text-[var(--sea-ink)]">{c.title}</span>
                    <p className="m-0 mt-0.5 text-xs text-[var(--sea-ink-soft)]">{c.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!pool}
              className="demo-button w-full"
            >
              {pool ? 'Generate Concept Card' : 'Loading pool data...'}
            </button>

            {generated && (
              <div className="mt-3 text-center text-xs text-green-600 dark:text-green-400">
                Card generated! See it below.
              </div>
            )}
          </div>

          {/* Preview panel */}
          <div className="demo-panel">
            <p className="demo-section-title mb-4">Generated Cards</p>
            {cards.length === 0 ? (
              <div className="flex min-h-[200px] items-center justify-center">
                <p className="text-sm text-[var(--sea-ink-soft)]">
                  Select a concept and pool, then generate your first card.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {cards.map(card => (
                  <div
                    key={card.id}
                    className="island-shell overflow-hidden rounded-xl border border-[var(--line)]"
                  >
                    {/* Card header */}
                    <div className="bg-gradient-to-r from-[var(--lagoon-deep)] to-[var(--lagoon)] px-5 py-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                        DeepBook Market Explainer
                      </p>
                      <h3 className="m-0 mt-1 text-xl font-bold text-white">{card.title}</h3>
                    </div>

                    {/* Card body */}
                    <div className="space-y-3 p-5">
                      <p className="text-sm text-[var(--sea-ink-soft)]">{card.concept}</p>

                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="rounded-lg bg-[var(--chip-bg)] px-3 py-2">
                          <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Pool</p>
                          <p className="m-0 font-semibold text-[var(--sea-ink)]">{card.poolName}</p>
                        </div>
                        <div className="rounded-lg bg-[var(--chip-bg)] px-3 py-2">
                          <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Price</p>
                          <p className="m-0 font-semibold text-[var(--sea-ink)]">{card.price}</p>
                        </div>
                        <div className="rounded-lg bg-[var(--chip-bg)] px-3 py-2">
                          <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Spread</p>
                          <p className="m-0 font-semibold text-[var(--sea-ink)]">{card.spread}</p>
                        </div>
                        <div className="rounded-lg bg-[var(--chip-bg)] px-3 py-2">
                          <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Depth</p>
                          <p className="m-0 font-semibold text-[var(--sea-ink)]">{card.depth}</p>
                        </div>
                      </div>

                      <p className="text-xs text-[var(--sea-ink-soft)]">
                        Generated {new Date(card.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
