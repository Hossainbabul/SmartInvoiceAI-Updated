export interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface ClientDetails {
  name: string;
  company: string;
  address: string;
  email: string;
}

export interface SenderDetails {
  name: string;
  company: string;
  address: string;
  email: string;
  website?: string;
  logoUrl?: string;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  sender: SenderDetails;
  client: ClientDetails;
  items: InvoiceItem[];
  notes: string;
  currencySymbol: string;
  taxRate: number; // Percentage
}

export const DEFAULT_SENDER: SenderDetails = {
  name: "Jane Doe",
  company: "Creative Solutions Inc.",
  address: "123 Innovation Way, Tech City, TC 90210",
  email: "billing@creativesolutions.com",
  website: "www.creativesolutions.com",
  logoUrl: "https://picsum.photos/100/100"
};

export const DEFAULT_CLIENT: ClientDetails = {
  name: "John Smith",
  company: "Acme Corp",
  address: "456 Industrial Pkwy, Sector 7",
  email: "accounts@acmecorp.com"
};

export const INITIAL_INVOICE: InvoiceData = {
  invoiceNumber: "INV-2023-001",
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  sender: DEFAULT_SENDER,
  client: DEFAULT_CLIENT,
  items: [
    { description: "Professional Services - January", quantity: 1, rate: 0, amount: 0 }
  ],
  notes: "Thank you for your business. Payment is due within 14 days.",
  currencySymbol: "$",
  taxRate: 10
};