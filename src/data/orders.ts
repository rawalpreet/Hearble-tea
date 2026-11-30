export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type Customer = {
  name: string;
  phone: string;
  email: string;
  address: string;
  pin: string;
};

export type Order = {
  id: string;
  createdAt: string;
  customer: Customer;
  items: { productId: string; productName: string; variant: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'simulated-razorpay' | 'cod';
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  courier: string;
  trackingNumber: string;
};

export const sampleOrders: Order[] = [
  {
    id: 'DEMO-1001',
    createdAt: '2026-11-24T11:30:00.000Z',
    customer: { name: 'Mira Sample', phone: '90000 10001', email: 'mira@example.test', address: 'Demo address, Mumbai', pin: '400001' },
    items: [{ productId: 'daily-immunity', productName: 'Daily Immunity Tea', variant: 'Option A', quantity: 3, unitPrice: 138 }],
    subtotal: 414, discount: 41.4, total: 372.6, paymentMethod: 'cod', paymentStatus: 'pending', status: 'processing', courier: '', trackingNumber: '',
  },
  {
    id: 'DEMO-1002',
    createdAt: '2026-11-26T14:10:00.000Z',
    customer: { name: 'Arun Sample', phone: '90000 10002', email: 'arun@example.test', address: 'Demo address, Pune', pin: '411001' },
    items: [{ productId: 'kashmiri-kahwa', productName: 'Kashmiri Kahwa', variant: 'Option A', quantity: 1, unitPrice: 129 }],
    subtotal: 129, discount: 0, total: 129, paymentMethod: 'simulated-razorpay', paymentStatus: 'paid', status: 'shipped', courier: 'Demo courier', trackingNumber: 'DEMO-TRACK-02',
  },
];
