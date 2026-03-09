export type Frequency = 'monthly' | 'weekly' | 'annual' | 'one-time';

export type Category =
  | 'housing'
  | 'food'
  | 'transport'
  | 'utilities'
  | 'entertainment'
  | 'health'
  | 'savings'
  | 'subscriptions'
  | 'shopping'
  | 'education'
  | 'pets'
  | 'other';

export interface Expense {
  id: string;
  name: string;
  category: Category;
  amount: number;
  frequency: Frequency;
}

export interface Income {
  person1Name: string;
  person1Amount: number;
  person2Name: string;
  person2Amount: number;
}

export interface BudgetState {
  income: Income;
  expenses: Expense[];
}

export const CATEGORY_META: Record<Category, { label: string; emoji: string; color: string }> = {
  housing: { label: 'Housing', emoji: '🏠', color: '#FF6B6B' },
  food: { label: 'Food & Dining', emoji: '🍔', color: '#FF9F43' },
  transport: { label: 'Transport', emoji: '🚗', color: '#54A0FF' },
  utilities: { label: 'Utilities', emoji: '💡', color: '#5F27CD' },
  entertainment: { label: 'Entertainment', emoji: '🎉', color: '#FF6CAE' },
  health: { label: 'Health', emoji: '💊', color: '#00D2D3' },
  savings: { label: 'Savings', emoji: '💰', color: '#1DD1A1' },
  subscriptions: { label: 'Subscriptions', emoji: '📱', color: '#C8D6E5' },
  shopping: { label: 'Shopping', emoji: '🛍️', color: '#FFC312' },
  education: { label: 'Education', emoji: '🎓', color: '#EE5A24' },
  pets: { label: 'Pets', emoji: '🐾', color: '#B53471' },
  other: { label: 'Other', emoji: '✨', color: '#8D99AE' },
};

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  monthly: 'Monthly',
  weekly: 'Weekly',
  annual: 'Annual',
  'one-time': 'One-time',
};

/** Convert any expense amount to monthly equivalent */
export function toMonthly(amount: number, frequency: Frequency): number {
  switch (frequency) {
    case 'weekly':
      return amount * 4.33;
    case 'annual':
      return amount / 12;
    case 'one-time':
      return 0;
    default:
      return amount;
  }
}
