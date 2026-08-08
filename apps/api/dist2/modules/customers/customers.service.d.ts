export declare class CustomersService {
    getProfile(id: string): Promise<{
        id: string;
        name: string;
        email: string;
        loyaltyPoints: number;
    }>;
}
