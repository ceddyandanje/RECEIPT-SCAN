
export interface ReceiptItem {
  id: string;
  name: string;
  price: number;
  assignedTo: string[];
}

export interface BillData {
  items: ReceiptItem[];
  tax: number;
  tip: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface SplitResult {
  person: string;
  baseAmount: number;
  proportion: number;
  taxAmount: number;
  tipAmount: number;
  total: number;
}
