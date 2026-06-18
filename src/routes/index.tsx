import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { getPoolSummaries } from '../lib/deepbook'
import type { PoolSummary } from '../types/deepbook'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const [pools, setPools] = useState<PoolSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPoolSummaries().then(data => {
      setPools(data)
      setLoading(false)
    })
  }, [])

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.18),transparent_66%)]" />
        <p className="island-kicker mb-3">DeepBook V3 &middot; Sui Testnet</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Learn order books &amp; Predict<br />
          <span className="text-[var(--lagoon-deep)]">with real on-chain data</span>
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Not a static tutorial. Watch live pool data, drag order sizes to see slippage,
          and explore Predict oracles — all driven by DeepBook on Sui.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/spot"
            className="rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-5 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] no-underline transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)]"
          >
            Explore Spot Markets
          </Link>
          <Link
            to="/predict"
            className="rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(47,106,74,0.1)] px-5 py-2.5 text-sm font-semibold text-[var(--palm)] no-underline transition hover:-translate-y-0.5 hover:bg-[rgba(47,106,74,0.2)]"
          >
            Try Predict
          </Link>
        </div>
      </section>

      {/* Concepts overview */}
      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Order Book', 'Visualize real-time bids and asks. See how liquidity is distributed across price levels.'],
          ['Spread & Depth', 'Understand the bid-ask spread and how market depth affects large orders.'],
          ['Slippage Simulator', 'Drag order size to see how market impact changes.'],
          ['Predict Oracles', 'Explore binary & range oracles. Understand payout curves and vault dynamics.'],
        ].map(([title, desc], i) => (
          <article
            key={title}
            className="island-shell feature-card rise-in rounded-2xl p-5"
            style={{ animationDelay: `${i * 90 + 80}ms` }}
          >
            <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">{title}</h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
          </article>
        ))}
      </section>

      {/* Live pools */}
      <section className="island-shell mt-8 rounded-2xl p-6">
        <p className="island-kicker mb-4">Live Pools</p>
        {loading ? (
          <p className="text-sm text-[var(--sea-ink-soft)]">Loading pool data...</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {pools.map(pool => (
              <Link
                key={pool.id}
                to="/spot"
                className="demo-card block no-underline transition hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="m-0 text-lg font-bold text-[var(--sea-ink)]">{pool.poolName}</h3>
                  <span className="demo-pill">${pool.currentPrice}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Spread</span>
                    <p className="m-0 font-semibold text-[var(--sea-ink)]">{pool.spread}%</p>
                  </div>
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">24h Volume</span>
                    <p className="m-0 font-semibold text-[var(--sea-ink)]">${pool.volume24h}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[var(--sea-ink-soft)]">Depth (Bid/Ask)</span>
                    <p className="m-0 font-semibold text-[var(--sea-ink)]">
                      ${pool.depthBid} / ${pool.depthAsk}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Quick start guide */}
      <section className="island-shell mt-8 rounded-2xl p-6">
        <p className="island-kicker mb-2">Reviewer Flow</p>
        <ul className="m-0 list-disc space-y-2 pl-5 text-sm text-[var(--sea-ink-soft)]">
          <li>Open <strong>Spot Markets</strong> to see the order book for SUI/USDC</li>
          <li>Drag the <strong>order size slider</strong> to watch slippage change in real time</li>
          <li>Switch to <strong>Predict</strong>, select an oracle, adjust price direction</li>
          <li>Generate a <strong>Concept Card</strong> to share what you learned</li>
        </ul>
      </section>
    </main>
  )
}
