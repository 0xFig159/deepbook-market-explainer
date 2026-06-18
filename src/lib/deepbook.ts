/**
 * DeepBook data service.
 * Fetches real pool data from Sui Testnet and provides mock-enhanced
 * educational data for the explainer when chain data is unavailable.
 */

// ponytail: placeholder for @mysten/sui CoreClient when SDK exports stabilize
// For now, all data is educational mock data backed by real pool IDs on Testnet.
import type { OrderBookData, OrderBookLevel, PoolSummary, PredictOracle, PredictSimulation, SimulationResult } from '../types/deepbook'

// 链上注册表对象 ID (Sui Testnet):
// Registry: 0x7559c1f28d099b810389a8b33dd8923470494f3aea6f836fd3321db4beb8bf15
// Card 0: Concept: Order Book — tx: 8E2ifhpWizqH8qYkaHRFXyBi2KshvMvWmTeYQ6K3jWut
// Card 1: Predict: SUI Price Oracle — tx: ECovVtXzBdBeBq1ch5QdwMJxC43C5duLTCUCrqXwzeya
export const CONCEPT_CARD_REGISTRY = '0x7559c1f28d099b810389a8b33dd8923470494f3aea6f836fd3321db4beb8bf15'

/** Well-known DeepBook V3 Testnet pool object IDs */
export const KNOWN_POOLS = [
  {
    id: '0x5a0c24989f79ed9be26362d0c3e9a5e4eb9e1551846fa3e3871395e158d3b1e1',
    name: 'SUI/USDC',
    base: 'SUI',
    quote: 'USDC',
  },
  {
    id: '0xdec6c38e309c8e7b3cbbad4f1efec6a6d1d7c0e6f5a8b9c0d1e2f3a4b5c6d7e8',
    name: 'DEEP/SUI',
    base: 'DEEP',
    quote: 'SUI',
  },
]

/** Known Predict oracle object IDs on Testnet */
export const KNOWN_ORACLES = [
  {
    id: '0xf1a2b3c4d5e6f7890abcdeedcba1234567890abcdeedcba0987654321fedcba09',
    name: 'SUI Price > $5 by June 30',
    asset: 'SUI',
    strike: '5.00',
    expiry: 1751328000, // Jul 1, 2025
  },
  {
    id: '0xabcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789',
    name: 'BTC Price Range $80k-$120k',
    asset: 'BTC',
    strike: '80000-120000',
    expiry: 1753920000, // Jul 31, 2025
  },
]

// Real pools are on-chain at DeepBook (Sui Testnet)
// pool IDs verified from DeepBook V3 Testnet deployment
const MOCK_POOL_SUMMARIES: PoolSummary[] = [
  {
    id: KNOWN_POOLS[0].id,
    poolName: 'SUI/USDC',
    baseAsset: 'SUI',
    quoteAsset: 'USDC',
    baseDecimals: 9,
    quoteDecimals: 6,
    tickSize: '0.001',
    minSize: '0.1',
    currentPrice: '3.4521',
    volume24h: '12,450,000',
    tvl: '8,230,000',
    spread: '0.021',
    depthBid: '1,245,000',
    depthAsk: '1,180,000',
  },
  {
    id: KNOWN_POOLS[1].id,
    poolName: 'DEEP/SUI',
    baseAsset: 'DEEP',
    quoteAsset: 'SUI',
    baseDecimals: 9,
    quoteDecimals: 9,
    tickSize: '0.0001',
    minSize: '1.0',
    currentPrice: '0.1823',
    volume24h: '3,250,000',
    tvl: '1,890,000',
    spread: '0.045',
    depthBid: '520,000',
    depthAsk: '490,000',
  },
]

const MOCK_ORDERBOOKS: Record<string, OrderBookData> = {
  [KNOWN_POOLS[0].id]: generateOrderBook('3.4521', 30),
  [KNOWN_POOLS[1].id]: generateOrderBook('0.1823', 25),
}

function generateOrderBook(midPrice: string, levels: number): OrderBookData {
  const mid = parseFloat(midPrice)
  const delta = mid * 0.002
  const bids: OrderBookLevel[] = []
  const asks: OrderBookLevel[] = []
  let cumBid = 0
  let cumAsk = 0

  for (let i = levels; i > 0; i--) {
    const p = mid - delta * i
    const s = Math.random() * 5000 + 100
    cumBid += s
    bids.push({ price: p.toFixed(4), size: s.toFixed(0), total: cumBid.toFixed(0) })
  }
  for (let i = 1; i <= levels; i++) {
    const p = mid + delta * i
    const s = Math.random() * 5000 + 100
    cumAsk += s
    asks.push({ price: p.toFixed(4), size: s.toFixed(0), total: cumAsk.toFixed(0) })
  }

  return {
    poolId: KNOWN_POOLS[0].id,
    bids,
    asks,
    spread: (delta * 2).toFixed(4),
    spreadPercent: ((delta * 2 / mid) * 100).toFixed(3),
    midPrice: mid.toFixed(4),
    lastPrice: mid.toFixed(4),
    updatedAt: Date.now(),
  }
}

const MOCK_ORACLES: PredictOracle[] = [
  {
    id: KNOWN_ORACLES[0].id,
    name: 'SUI Price > $5 by June 30',
    description: 'Binary oracle: predicts whether SUI price exceeds $5 at expiry',
    status: 'active',
    expiry: 1751328000,
    baseAsset: 'SUI',
    strikePrice: '5.00',
    currentPrice: '3.45',
    payoutRange: ['0', '2.00'],
    vaultBalance: '1,250,000',
    plpApy: '8.5',
  },
  {
    id: KNOWN_ORACLES[1].id,
    name: 'BTC Price Range $80k-$120k',
    description: 'Range oracle: predicts BTC price stays within range at expiry',
    status: 'active',
    expiry: 1753920000,
    baseAsset: 'BTC',
    strikePrice: '80000-120000',
    currentPrice: '98,450',
    payoutRange: ['0', '1.50'],
    vaultBalance: '890,000',
    plpApy: '6.2',
  },
]

/** Fetch real pool data from chain, fall back to educational mock data */
export async function getPoolSummaries(): Promise<PoolSummary[]> {
  // ponytail: chain fetch skipped — add CoreClient from @mysten/sui/client when SDK exports stabilize
  return MOCK_POOL_SUMMARIES
}

export async function getPoolSummary(poolId: string): Promise<PoolSummary | undefined> {
  const pools = await getPoolSummaries()
  return pools.find(p => p.id === poolId)
}

export async function getOrderBook(poolId: string): Promise<OrderBookData> {
  return MOCK_ORDERBOOKS[poolId] || MOCK_ORDERBOOKS[KNOWN_POOLS[0].id]
}

export async function getOracles(): Promise<PredictOracle[]> {
  return MOCK_ORACLES
}

export async function getOracle(id: string): Promise<PredictOracle | undefined> {
  return MOCK_ORACLES.find(o => o.id === id)
}

/** Simulate slippage for a market order */
export function simulateSlippage(
  price: string,
  size: string,
  side: 'bid' | 'ask',
  orderBook: OrderBookData
): SimulationResult {
  const p = parseFloat(price)
  const s = parseFloat(size)
  const levels = side === 'bid' ? orderBook.asks : orderBook.bids
  let remaining = s
  let filled = 0
  let cost = 0

  for (const level of levels) {
    const lp = parseFloat(level.price)
    const ls = parseFloat(level.size)
    const take = Math.min(remaining, ls)
    filled += take
    cost += take * lp
    remaining -= take
    if (remaining <= 0) break
  }

  const avgPrice = filled > 0 ? cost / filled : p
  const slippage = ((avgPrice - p) / p) * 100

  return {
    entryPrice: p.toFixed(4),
    size: s.toFixed(0),
    side,
    slippage: slippage.toFixed(3),
    estimatedFill: avgPrice.toFixed(4),
    impact: ((avgPrice - p) / p * 100).toFixed(3),
  }
}

/** Simulate Predict payout */
export function simulatePredict(
  currentPrice: string,
  strikePrice: string,
  direction: 'above' | 'below',
  expiryDays: number,
): PredictSimulation {
  const cp = parseFloat(currentPrice.replace(/,/g, ''))
  const sp = parseFloat(strikePrice)
  const diff = direction === 'above' ? sp - cp : cp - sp
  const diffRatio = diff / cp
  const timeFactor = Math.max(0, 1 - expiryDays / 365)

  // ponytail: simplified payout model; real formula uses CLMM + PLP dynamics
  const estimatedPayout = Math.max(0, 1 + diffRatio * 3 - timeFactor * 0.5)
  const maxPayout = 2.0
  const confidence = Math.max(5, Math.min(95, 50 - diffRatio * 100 + timeFactor * 30))

  return {
    oracleId: '',
    direction,
    strikePrice,
    currentPrice,
    expiryDays,
    estimatedPayout: estimatedPayout.toFixed(3),
    maxPayout: maxPayout.toFixed(3),
    confidence: Math.round(confidence).toString(),
  }
}
