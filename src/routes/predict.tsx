import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getOracles, simulatePredict, KNOWN_ORACLES } from '../lib/deepbook'
import type { PredictOracle, PredictSimulation } from '../types/deepbook'

export const Route = createFileRoute('/predict')({ component: PredictPage })

function PredictPage() {
  const [oracles, setOracles] = useState<PredictOracle[]>([])
  const [selectedId, setSelectedId] = useState(KNOWN_ORACLES[0].id)
  const [oracle, setOracle] = useState<PredictOracle | undefined>()
  const [direction, setDirection] = useState<'above' | 'below'>('above')
  const [expiryDays, setExpiryDays] = useState(30)
  const [sim, setSim] = useState<PredictSimulation | null>(null)

  useEffect(() => {
    getOracles().then(setOracles)
  }, [])

  useEffect(() => {
    const o = oracles.find(x => x.id === selectedId)
    setOracle(o)
    if (o) {
      setSim(simulatePredict(o.currentPrice, o.strikePrice, direction, expiryDays))
    }
  }, [selectedId, direction, expiryDays, oracles])

  return (
    <main className="demo-page">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">DeepBook Predict</p>
        <h1 className="demo-title mb-6">Predict Mechanism Explorer</h1>

        {/* Oracle selector */}
        <div className="mb-6 flex flex-wrap gap-3">
          {KNOWN_ORACLES.map(o => (
            <button
              key={o.id}
              onClick={() => setSelectedId(o.id)}
              className={`demo-button text-sm ${selectedId === o.id ? '' : 'demo-button-secondary'}`}
            >
              {o.name}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Oracle details */}
          <div className="demo-panel">
            <p className="demo-section-title mb-4">Oracle Details</p>
            <div className="space-y-3">
              {oracle ? (
                <>
                  <div>
                    <p className="text-xs text-[var(--sea-ink-soft)]">Description</p>
                    <p className="m-0 text-sm font-medium text-[var(--sea-ink)]">{oracle.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="demo-card">
                      <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Status</p>
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-green-500/15 px-2.5 py-0.5 text-xs font-semibold text-green-600 dark:text-green-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        {oracle.status}
                      </span>
                    </div>
                    <div className="demo-card">
                      <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Current Price</p>
                      <p className="m-0 mt-1 font-bold text-[var(--sea-ink)]">${oracle.currentPrice}</p>
                    </div>
                    <div className="demo-card">
                      <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Strike</p>
                      <p className="m-0 mt-1 font-bold text-[var(--lagoon-deep)]">${oracle.strikePrice}</p>
                    </div>
                    <div className="demo-card">
                      <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Expiry</p>
                      <p className="m-0 mt-1 font-bold text-[var(--sea-ink)]">
                        {new Date(oracle.expiry * 1000).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="demo-card">
                      <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Vault Balance</p>
                      <p className="m-0 mt-1 font-bold text-[var(--sea-ink)]">${oracle.vaultBalance}</p>
                    </div>
                    <div className="demo-card">
                      <p className="m-0 text-xs text-[var(--sea-ink-soft)]">PLP APY</p>
                      <p className="m-0 mt-1 font-bold text-[var(--lagoon-deep)]">{oracle.plpApy}%</p>
                    </div>
                  </div>

                  {/* How it works */}
                  <div className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--chip-bg)] p-4 text-xs text-[var(--sea-ink-soft)]">
                    <p className="mb-2 font-bold text-[var(--sea-ink)]">How Predict Works</p>
                    <ul className="m-0 list-disc space-y-1 pl-4">
                      <li>LPs deposit assets into a <strong>vault</strong> that earns yield via PLP (Predict Liquidity Provider)</li>
                      <li>Traders predict whether the asset price will be <strong>above</strong> or <strong>below</strong> the strike at expiry</li>
                      <li>Correct predictions earn from the vault; incorrect subsidize the winners</li>
                      <li>Payout is capped by the <strong>max payout</strong> parameter</li>
                    </ul>
                  </div>
                </>
              ) : (
                <p className="text-sm text-[var(--sea-ink-soft)]">Loading oracle data...</p>
              )}
            </div>
          </div>

          {/* Predict simulator */}
          <div className="demo-panel">
            <p className="demo-section-title mb-4">Payout Simulator</p>

            {/* Direction selector */}
            <div className="mb-4 flex gap-2">
              <button
                onClick={() => setDirection('above')}
                className={`demo-button flex-1 text-sm ${direction === 'above' ? '' : 'demo-button-secondary'}`}
              >
                Above Strike
              </button>
              <button
                onClick={() => setDirection('below')}
                className={`demo-button flex-1 text-sm ${direction === 'below' ? '' : 'demo-button-secondary'}`}
              >
                Below Strike
              </button>
            </div>

            {/* Expiry slider */}
            <div className="mb-4">
              <label className="mb-1 block text-xs font-semibold text-[var(--sea-ink-soft)]">
                Days to Expiry: {expiryDays}
              </label>
              <input
                type="range"
                min={1}
                max={90}
                value={expiryDays}
                onChange={e => setExpiryDays(Number(e.target.value))}
                className="w-full accent-[var(--lagoon)]"
              />
              <div className="mt-1 flex justify-between text-xs text-[var(--sea-ink-soft)]">
                <span>1 day</span>
                <span>90 days</span>
              </div>
            </div>

            {/* Results */}
            {sim && (
              <div className="demo-card space-y-2">
                <h3 className="text-sm font-bold text-[var(--sea-ink)]">Estimated Payout</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Direction</span>
                    <p className="m-0 font-semibold capitalize text-[var(--sea-ink)]">{direction} strike</p>
                  </div>
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Confidence</span>
                    <p className="m-0 font-semibold text-[var(--lagoon-deep)]">{sim.confidence}%</p>
                  </div>
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Est. Payout / token</span>
                    <p className={`m-0 font-bold text-lg ${parseFloat(sim.estimatedPayout) > 1.0 ? 'text-green-500' : 'text-amber-500'}`}>
                      ${sim.estimatedPayout} USDC
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Max Payout</span>
                    <p className="m-0 text-lg font-bold text-[var(--lagoon-deep)]">${sim.maxPayout} USDC</p>
                  </div>
                </div>

                {/* Visual payout bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-[var(--sea-ink-soft)]">
                    <span>$0</span>
                    <span>Max: ${sim.maxPayout}</span>
                  </div>
                  <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-[var(--line)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--lagoon)] to-[var(--lagoon-deep)] transition-all duration-300"
                      style={{ width: `${Math.min(100, (parseFloat(sim.estimatedPayout) / parseFloat(sim.maxPayout)) * 100)}%` }}
                    />
                  </div>
                  <div className="mt-1 text-center text-xs font-semibold text-[var(--lagoon-deep)]">
                    {Math.round((parseFloat(sim.estimatedPayout) / parseFloat(sim.maxPayout)) * 100)}% of max
                  </div>
                </div>
              </div>
            )}

            {/* Concepts */}
            <div className="mt-4 space-y-2 text-xs text-[var(--sea-ink-soft)]">
              <p className="m-0">
                <strong className="text-[var(--sea-ink)]">Oracle</strong>: A price feed that determines the outcome at expiry. DeepBook Predict uses trusted oracles for settlement.
              </p>
              <p className="m-0">
                <strong className="text-[var(--sea-ink)]">Binary vs Range</strong>: Binary oracles pay out if price is above/below a strike. Range oracles pay if price stays within a band.
              </p>
              <p className="m-0">
                <strong className="text-[var(--sea-ink)]">Vault & PLP</strong>: Liquidity providers earn fees from the vault. PLP tokens represent vault shares.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
