import { CustomersService } from './customers.service';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
    getProfile(id: string): Promise<{
        id: string;
        name: string;
        email: string;
        loyaltyPoints: number;
    }>;
}
