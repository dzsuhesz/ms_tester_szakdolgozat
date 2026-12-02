export interface Payment {
    id: string;
    orderId: string;
    userId: string;
    amount: number;
    result: 'APPROVED' | 'DECLINED';
    reason?: string;
    createdAt: Date;
}