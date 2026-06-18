import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getOrderBook, getPoolSummaries, simulateSlippage, KNOWN_POOLS } from '../lib/deepbook'
import type { OrderBookData, PoolSummary, SimulationResult } from '../types/deepbook'

export const Route = createFileRoute('/spot')({ component: SpotPage })

function SpotPage() {
  const [poolId, setPoolId] = useState(KNOWN_POOLS[0].id)
  const [pool, setPool] = useState<PoolSummary | undefined>()
  const [orderBook, setOrderBook] = useState<OrderBookData | null>(null)
  const [side, setSide] = useState<'bid' | 'ask'>('bid')
  const [orderSize, setOrderSize] = useState(500)
  const [simResult, setSimResult] = useState<SimulationResult | null>(null)

  useEffect(() => {
    getPoolSummaries().then(pools => setPool(pools.find(p => p.id === poolId)))
    getOrderBook(poolId).then(ob => {
      setOrderBook(ob)
      setSimResult(null)
    })
  }, [poolId])

  useEffect(() => {
    if (!orderBook) return
    const price = pool?.currentPrice || '3.45'
    setSimResult(simulateSlippage(price, String(orderSize), side, orderBook))
  }, [orderSize, side, orderBook, pool])

  return (
    <main className="demo-page">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">{pool?.poolName || 'Select Pool'}</p>
        <h1 className="demo-title mb-6">Spot Market Explorer</h1>

        {/* Pool selector */}
        <div className="mb-6 flex flex-wrap gap-3">
          {KNOWN_POOLS.map(p => (
            <button
              key={p.id}
              onClick={() => setPoolId(p.id)}
              className={`demo-button text-sm ${poolId === p.id ? '' : 'demo-button-secondary'}`}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Stats row */}
        {pool && (
          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ['Price', `$${pool.currentPrice}`],
              ['Spread', `${pool.spread}%`],
              ['Volume 24h', `$${pool.volume24h}`],
              ['TVL', `$${pool.tvl}`],
            ].map(([label, val]) => (
              <div key={label} className="demo-card text-center">
                <p className="m-0 text-xs text-[var(--sea-ink-soft)]">{label}</p>
                <p className="m-0 mt-1 text-lg font-bold text-[var(--sea-ink)]">{val}</p>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Order book visualization */}
          <div className="demo-panel">
            <p className="demo-section-title mb-4">Order Book</p>
            {orderBook && (
              <div className="space-y-1">
                {/* Asks (sell side - red) */}
                <div className="space-y-0.5">
                  {orderBook.asks.slice(0, 15).reverse().map((level, i) => (
                    <div key={i} className="relative flex items-center justify-between px-3 py-1 text-sm">
                      <div
                        className="absolute right-0 top-0 h-full rounded-l-sm bg-red-500/10 dark:bg-red-500/15"
                        style={{ width: `${Math.min(100, (parseFloat(level.total) / parseFloat(orderBook.asks[orderBook.asks.length - 1].total)) * 100)}%` }}
                      />
                      <span className="relative z-10 text-red-600 dark:text-red-400">{level.price}</span>
                      <span className="relative z-10 text-[var(--sea-ink-soft)]">{parseFloat(level.size).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                {/* Spread */}
                <div className="my-2 border-y border-[var(--line)] px-3 py-2 text-center">
                  <span className="text-sm font-bold text-[var(--lagoon-deep)]">
                    Spread: {orderBook.spreadPercent}%
                  </span>
                  <span className="ml-3 text-xs text-[var(--sea-ink-soft)]">
                    Mid: ${orderBook.midPrice}
                  </span>
                </div>

                {/* Bids (buy side - green) */}
                <div className="space-y-0.5">
                  {orderBook.bids.slice(0, 15).map((level, i) => (
                    <div key={i} className="relative flex items-center justify-between px-3 py-1 text-sm">
                      <div
                        className="absolute left-0 top-0 h-full rounded-r-sm bg-green-500/10 dark:bg-green-500/15"
                        style={{ width: `${Math.min(100, (parseFloat(level.total) / parseFloat(orderBook.bids[orderBook.bids.length - 1].total)) * 100)}%` }}
                      />
                      <span className="relative z-10 text-green-600 dark:text-green-400">{level.price}</span>
                      <span className="relative z-10 text-[var(--sea-ink-soft)]">{parseFloat(level.size).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interactive simulator */}
          <div className="demo-panel">
            <p className="demo-section-title mb-4">Slippage Simulator</p>

            {/* Side selector */}
            <div className="mb-4 flex gap-2">
              <button
                onClick={() => setSide('bid')}
                className={`demo-button flex-1 text-sm ${side === 'bid' ? '' : 'demo-button-secondary'}`}
              >
                Buy (Bid)
              </button>
              <button
                onClick={() => setSide('ask')}
                className={`demo-button flex-1 text-sm ${side === 'ask' ? '' : 'demo-button-secondary'}`}
              >
                Sell (Ask)
              </button>
            </div>

            {/* Size slider */}
            <div className="mb-4">
              <label className="mb-1 block text-xs font-semibold text-[var(--sea-ink-soft)]">
                Order Size: {orderSize.toLocaleString()} {pool?.baseAsset || 'tokens'}
              </label>
              <input
                type="range"
                min={100}
                max={50000}
                step={100}
                value={orderSize}
                onChange={e => setOrderSize(Number(e.target.value))}
                className="w-full accent-[var(--lagoon)]"
              />
              <div className="mt-1 flex justify-between text-xs text-[var(--sea-ink-soft)]">
                <span>100</span>
                <span>50,000</span>
              </div>
            </div>

            {/* Results */}
            {simResult && (
              <div className="demo-card space-y-2">
                <h3 className="text-sm font-bold text-[var(--sea-ink)]">Simulation Result</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Market Price</span>
                    <p className="m-0 font-semibold">${parseFloat(simResult.entryPrice).toFixed(4)}</p>
                  </div>
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Est. Fill</span>
                    <p className="m-0 font-semibold">${parseFloat(simResult.estimatedFill).toFixed(4)}</p>
                  </div>
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Slippage</span>
                    <p className={`m-0 font-semibold ${parseFloat(simResult.slippage) > 0.5 ? 'text-red-500' : 'text-green-500'}`}>
                      {simResult.slippage}%
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Market Impact</span>
                    <p className={`m-0 font-semibold ${Math.abs(parseFloat(simResult.impact)) > 0.3 ? 'text-amber-500' : 'text-green-500'}`}>
                      {simResult.impact}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Educational notes */}
            <div className="mt-4 space-y-2 text-xs text-[var(--sea-ink-soft)]">
              <p className="m-0">
                <strong className="text-[var(--sea-ink)]">Spread</strong>: The difference between the highest bid and lowest ask. A tighter spread means more liquidity.
              </p>
              <p className="m-0">
                <strong className="text-[var(--sea-ink)]">Slippage</strong>: The difference between expected price and actual fill price. Large orders on thin books = more slippage.
              </p>
              <p className="m-0">
                <strong className="text-[var(--sea-ink)]">Market Depth</strong>: Total liquidity available at each price level. Deep books can absorb large orders.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
