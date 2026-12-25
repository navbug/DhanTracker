// High Weightage Stocks data — sourced from NSE
// Update this file manually when NSE rebalances indices
// Data extracted from research notes

// ─── UPDATE THIS DATE whenever weightages are manually refreshed ─────────────
export const LAST_UPDATED = "December 25, 2026";

export interface SectorIndex {
  name: string;
  slug: string;
  topStocks: { symbol: string; companyName: string; weight: number }[];
  sectorWeights?: { sector: string; weight: number }[];
}

export const HIGH_WEIGHTAGE_INDICES: SectorIndex[] = [
  {
    name: "Nifty 50",
    slug: "nifty50",
    topStocks: [
      { symbol: "HDFCBANK", companyName: "HDFC Bank Ltd.", weight: 11.09 },
      { symbol: "ICICIBANK", companyName: "ICICI Bank Ltd.", weight: 9.99 },
      { symbol: "RELIANCE", companyName: "Reliance Industries Ltd.", weight: 7.65 },
      { symbol: "BHARTIARTL", companyName: "Bharti Airtel Ltd.", weight: 5.40 },
      { symbol: "LT", companyName: "Larsen & Toubro Ltd.", weight: 4.07 },
    ],
    sectorWeights: [
      { sector: "Financial Services", weight: 39.18 },
      { sector: "Oil Gas & Cons. Fuel", weight: 9.15 },
      { sector: "Information Technology", weight: 7.91 },
      { sector: "Automobile & Auto Comps.", weight: 6.41 },
      { sector: "FMCG", weight: 5.44 },
    ],
  },
  {
    name: "Nifty Bank",
    slug: "nifty-bank",
    topStocks: [
      { symbol: "HDFCBANK", companyName: "HDFC Bank Ltd.", weight: 19.36 },
      { symbol: "ICICIBANK", companyName: "ICICI Bank Ltd.", weight: 15.25 },
      { symbol: "KOTAKBANK", companyName: "Kotak Mahindra Bank Ltd.", weight: 10.55 },
      { symbol: "SBIN", companyName: "State Bank of India", weight: 10.16 },
      { symbol: "AXISBANK", companyName: "Axis Bank Ltd.", weight: 9.62 },
    ],
  },
  {
    name: "Fin Nifty",
    slug: "fin-nifty",
    topStocks: [
      { symbol: "HDFCBANK", companyName: "HDFC Bank Ltd.", weight: 19.51 },
      { symbol: "ICICIBANK", companyName: "ICICI Bank Ltd.", weight: 15.36 },
      { symbol: "KOTAKBANK", companyName: "Kotak Mahindra Bank Ltd.", weight: 10.52 },
      { symbol: "SBIN", companyName: "State Bank of India", weight: 10.24 },
      { symbol: "AXISBANK", companyName: "Axis Bank Ltd.", weight: 9.80 },
    ],
  },
  {
    name: "Nifty Private Bank",
    slug: "nifty-private-bank",
    topStocks: [
      { symbol: "ICICIBANK", companyName: "ICICI Bank Ltd.", weight: 23.07 },
      { symbol: "HDFCBANK", companyName: "HDFC Bank Ltd.", weight: 21.59 },
      { symbol: "KOTAKBANK", companyName: "Kotak Mahindra Bank Ltd.", weight: 20.45 },
      { symbol: "AXISBANK", companyName: "Axis Bank Ltd.", weight: 18.38 },
      { symbol: "FEDERALBNK", companyName: "Federal Bank Ltd.", weight: 5.35 },
    ],
  },
  {
    name: "Nifty PSU Banks",
    slug: "nifty-psu-banks",
    topStocks: [
      { symbol: "SBIN", companyName: "State Bank of India", weight: 33.26 },
      { symbol: "BANKBARODA", companyName: "Bank of Baroda", weight: 12.59 },
      { symbol: "PNB", companyName: "Punjab National Bank", weight: 12.35 },
      { symbol: "CANBK", companyName: "Canara Bank", weight: 10.80 },
      { symbol: "UNIONBANK", companyName: "Union Bank of India", weight: 9.91 },
    ],
  },
  {
    name: "Nifty IT",
    slug: "nifty-it",
    topStocks: [
      { symbol: "INFY", companyName: "Infosys Ltd.", weight: 30.96 },
      { symbol: "TCS", companyName: "Tata Consultancy Services Ltd.", weight: 20.08 },
      { symbol: "HCLTECH", companyName: "HCL Technologies Ltd.", weight: 11.44 },
      { symbol: "TECHM", companyName: "Tech Mahindra Ltd.", weight: 10.85 },
      { symbol: "PERSISTENT", companyName: "Persistent Systems Ltd.", weight: 6.76 },
    ],
  },
  {
    name: "Nifty Metal",
    slug: "nifty-metal",
    topStocks: [
      { symbol: "TATASTEEL", companyName: "Tata Steel Ltd.", weight: 16.56 },
      { symbol: "HINDALCO", companyName: "Hindalco Industries Ltd.", weight: 16.17 },
      { symbol: "JSWSTEEL", companyName: "JSW Steel Ltd.", weight: 15.45 },
      { symbol: "ADANIENT", companyName: "Adani Enterprises Ltd.", weight: 10.77 },
      { symbol: "VAML", companyName: "Vedanta Aluminium Metal Ltd.", weight: 7.79 },
    ],
  },
  {
    name: "Nifty Auto",
    slug: "nifty-auto",
    topStocks: [
      { symbol: "M&M", companyName: "Mahindra & Mahindra Ltd.", weight: 24.17 },
      { symbol: "MARUTI", companyName: "Maruti Suzuki India Ltd.", weight: 13.95 },
      { symbol: "BAJAJ-AUTO", companyName: "Bajaj Auto Ltd.", weight: 8.90 },
      { symbol: "EICHERMOT", companyName: "Eicher Motors Ltd.", weight: 8.60 },
      { symbol: "TVSMOTOR", companyName: "TVS Motor Company Ltd.", weight: 8.38 },
    ],
  },
  {
    name: "Nifty Oil & Gas",
    slug: "nifty-oil-gas",
    topStocks: [
      { symbol: "RELIANCE", companyName: "Reliance Industries Ltd.", weight: 35.20 },
      { symbol: "ONGC", companyName: "Oil & Natural Gas Corporation Ltd.", weight: 13.65 },
      { symbol: "BPCL", companyName: "Bharat Petroleum Corporation Ltd.", weight: 9.84 },
      { symbol: "IOC", companyName: "Indian Oil Corporation Ltd.", weight: 8.40 },
      { symbol: "GAIL", companyName: "GAIL India Ltd.", weight: 8.09 },
    ],
  },
  {
    name: "Nifty Infra",
    slug: "nifty-infra",
    topStocks: [
      { symbol: "RELIANCE", companyName: "Reliance Industries Ltd.", weight: 20.90 },
      { symbol: "BHARTIARTL", companyName: "Bharti Airtel Ltd.", weight: 15.99 },
      { symbol: "LT", companyName: "Larsen & Toubro Ltd.", weight: 12.04 },
      { symbol: "NTPC", companyName: "NTPC Ltd.", weight: 3.90 },
      { symbol: "ULTRACEMCO", companyName: "UltraTech Cement Ltd.", weight: 3.72 },
    ],
  },
  {
    name: "Nifty Energy",
    slug: "nifty-energy",
    topStocks: [
      { symbol: "RELIANCE", companyName: "Reliance Industries Ltd.", weight: 11.28 },
      { symbol: "COALINDIA", companyName: "Coal India Ltd.", weight: 9.17 },
      { symbol: "ONGC", companyName: "Oil & Natural Gas Corporation Ltd.", weight: 8.97 },
      { symbol: "NTPC", companyName: "NTPC Ltd.", weight: 6.20 },
      { symbol: "GAIL", companyName: "GAIL India Ltd.", weight: 5.32 },
    ],
  },
  {
    name: "Nifty Consumer Durables",
    slug: "nifty-consumer-durables",
    topStocks: [
      { symbol: "TITAN", companyName: "Titan Company Ltd.", weight: 31.90 },
      { symbol: "DIXON", companyName: "Dixon Technologies (India) Ltd.", weight: 15.60 },
      { symbol: "HAVELLS", companyName: "Havells India Ltd.", weight: 8.03 },
      { symbol: "VOLTAS", companyName: "Voltas Ltd.", weight: 7.62 },
      { symbol: "KALYANKJIL", companyName: "Kalyan Jewellers India Ltd.", weight: 7.29 },
    ],
  },
  {
    name: "Nifty FMCG",
    slug: "nifty-fmcg",
    topStocks: [
      { symbol: "ITC", companyName: "ITC Ltd.", weight: 29.31 },
      { symbol: "HINDUNILVR", companyName: "Hindustan Unilever Ltd.", weight: 18.64 },
      { symbol: "NESTLEIND", companyName: "Nestle India Ltd.", weight: 9.29 },
      { symbol: "TATACONSUM", companyName: "Tata Consumer Products Ltd.", weight: 7.09 },
      { symbol: "VBL", companyName: "Varun Beverages Ltd.", weight: 5.89 },
    ],
  },
  {
    name: "Nifty Realty",
    slug: "nifty-realty",
    topStocks: [
      { symbol: "DLF", companyName: "DLF Ltd.", weight: 21.06 },
      { symbol: "PHOENIXLTD", companyName: "Phoenix Mills Ltd.", weight: 17.67 },
      { symbol: "LODHA", companyName: "Lodha Developers Ltd.", weight: 15.57 },
      { symbol: "PRESTIGE", companyName: "Prestige Estates Projects Ltd.", weight: 12.94 },
      { symbol: "GODREJPROP", companyName: "Godrej Properties Ltd.", weight: 10.58 },
    ],
  },
  {
    name: "Nifty Media",
    slug: "nifty-media",
    topStocks: [
      { symbol: "PVRINOX", companyName: "PVR INOX Ltd.", weight: 25.28 },
      { symbol: "NAZARA", companyName: "Nazara Technologies Ltd.", weight: 18.74 },
      { symbol: "SUNTV", companyName: "Sun TV Network Ltd.", weight: 13.69 },
      { symbol: "ZEEL", companyName: "Zee Entertainment Enterprises Ltd.", weight: 13.28 },
      { symbol: "SAREGAMA", companyName: "Saregama India Ltd.", weight: 9.41 },
    ],
  },
  {
    name: "Nifty Pharma",
    slug: "nifty-pharma",
    topStocks: [
      { symbol: "SUNPHARMA", companyName: "Sun Pharmaceutical Industries Ltd.", weight: 18.83 },
      { symbol: "DIVISLAB", companyName: "Divi's Laboratories Ltd.", weight: 13.95 },
      { symbol: "LAURUSLABS", companyName: "Laurus Labs Ltd.", weight: 9.05 },
      { symbol: "DRREDDY", companyName: "Dr. Reddy's Laboratories Ltd.", weight: 7.52 },
      { symbol: "CIPLA", companyName: "Cipla Ltd.", weight: 7.39 },
    ],
  },
  {
    name: "Nifty Defence",
    slug: "nifty-defence",
    topStocks: [
      { symbol: "HAL", companyName: "Hindustan Aeronautics Ltd.", weight: 21.77 },
      { symbol: "BEL", companyName: "Bharat Electronics Ltd.", weight: 20.67 },
      { symbol: "BHARATFORG", companyName: "Bharat Forge Ltd.", weight: 12.37 },
      { symbol: "SOLARINDS", companyName: "Solar Industries India Ltd.", weight: 11.90 },
      { symbol: "ASTRAMICRO", companyName: "Astra Microwave Products Ltd.", weight: 3.58 },
    ],
  },
];