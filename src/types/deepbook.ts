/** DeepBook V3 Pool & Order Book types */

export interface PoolSummary {
  id: string
  poolName: string
  baseAsset: string
  quoteAsset: string
  baseDecimals: number
  quoteDecimals: number
  tickSize: string
  minSize: string
  currentPrice: string
  volume24h: string
  tvl: string
  spread: string
  depthBid: string
  depthAsk: string
}

export interface OrderBookLevel {
  price: string
  size: string
  total: string
}

export interface OrderBookData {
  poolId: string
  bids: OrderBookLevel[]
  asks: OrderBookLevel[]
  spread: string
  spreadPercent: string
  midPrice: string
  lastPrice: string
  updatedAt: number
}

export interface PredictOracle {
  id: string
  name: string
  description: string
  status: 'active' | 'expired' | 'settled'
  expiry: number
  baseAsset: string
  strikePrice: string
  currentPrice: string
  payoutRange: [string, string]
  vaultBalance: string
  plpApy: string
}

export interface SimulationResult {
  entryPrice: string
  size: string
  side: 'bid' | 'ask'
  slippage: string
  estimatedFill: string
  impact: string
}

export interface PredictSimulation {
  oracleId: string
  direction: 'above' | 'below'
  strikePrice: string
  currentPrice: string
  expiryDays: number
  estimatedPayout: string
  maxPayout: string
  confidence: string
}

export interface ConceptCard {
  id: string
  title: string
  concept: string
  poolName: string
  price: string
  spread: string
  depth: string
  timestamp: number
  walletBlobId?: string
}
