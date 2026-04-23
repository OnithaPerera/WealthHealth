export interface CategoryResult {
  category: string
  emoji: string
  color: string
}

const CATEGORY_RULES: { pattern: RegExp; category: string; emoji: string; color: string }[] = [
  // Transport
  {
    pattern: /pickme|uber|lyft|taxi|bus|train|opal|myki|express|cab|tuk|rapido|grab/i,
    category: 'Transport',
    emoji: '🚌',
    color: '#6366f1',
  },
  // Groceries
  {
    pattern: /keells|cargills|arpico|woolworths|coles|spar|food city|supermarket|grocery|laugfs|laughs/i,
    category: 'Groceries',
    emoji: '🛒',
    color: '#22c55e',
  },
  // Dining & Food
  {
    pattern: /mcdonald|mcdonalds|kfc|burger|pizza|restaurant|cafe|coffee|dine|dining|food|bakery|subway|domino|bakers/i,
    category: 'Dining',
    emoji: '🍽️',
    color: '#f97316',
  },
  // Utilities & Bills
  {
    pattern: /leco|water|ceb|electricity|gas|internet|broadband|slt|dialog|mobitel|hutch|airtel/i,
    category: 'Utilities',
    emoji: '💡',
    color: '#eab308',
  },
  // Entertainment
  {
    pattern: /netflix|spotify|steam|youtube|cinema|movie|hulu|prime|disney|apple tv|amazon/i,
    category: 'Entertainment',
    emoji: '🎬',
    color: '#a855f7',
  },
  // Health & Medical
  {
    pattern: /pharmacy|medical|hospital|doctor|clinic|oshc|health|medibank|bupa|dental/i,
    category: 'Health',
    emoji: '🏥',
    color: '#ef4444',
  },
  // Education & Uni Fees
  {
    pattern: /university|tuition|uni|college|nsw|uts|monash|rmit|deakin|adel|uow|library|campus/i,
    category: 'Education',
    emoji: '🎓',
    color: '#06b6d4',
  },
  // Shopping & Retail
  {
    pattern: /h&m|zara|puma|nike|adidas|fashion|shop|store|mall|amazon|ebay|aliexpress|daraz/i,
    category: 'Shopping',
    emoji: '🛍️',
    color: '#ec4899',
  },
  // Rent & Housing
  {
    pattern: /rent|landlord|real estate|housing|accommodation|airbnb|bond/i,
    category: 'Rent',
    emoji: '🏠',
    color: '#14b8a6',
  },
  // ATM / Cash withdrawal
  {
    pattern: /atm|cash|withdrawal|eftpos/i,
    category: 'Cash',
    emoji: '💵',
    color: '#84cc16',
  },
]

export function autoCategory(merchant: string): CategoryResult {
  for (const rule of CATEGORY_RULES) {
    if (rule.pattern.test(merchant)) {
      return { category: rule.category, emoji: rule.emoji, color: rule.color }
    }
  }
  return { category: 'Other', emoji: '📦', color: '#64748b' }
}
