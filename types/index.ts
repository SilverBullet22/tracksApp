export interface Worker {
  id: string;
  name: string;
  phoneNumber:string
}

export interface Load {
  id: string;
  trainNumber: string;
  date: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  workers: Worker[];
  amountPerWorker: number;
  paymentDate?: string;
  isPaid: boolean;
}

export interface Client {
  id: string;
  name: string;
  loads: Load[];
  createdAt: string;
}

export interface WeeklyReport {
  workerId: string;
  workerName: string;
  dailyEarnings: { date: string; amount: number }[];
  totalWeekly: number;
}