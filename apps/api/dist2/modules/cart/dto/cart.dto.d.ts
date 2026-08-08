export declare class SelectedOptionDto {
    optionGroupId: string;
    optionId: string;
    optionName: string;
    additionalPrice: number;
}
export declare class AddCartItemDto {
    tenantId?: string;
    menuItemId: string;
    quantity: number;
    selectedOptions?: SelectedOptionDto[];
    notes?: string;
}
export declare class UpdateCartItemDto {
    quantity: number;
    selectedOptions?: SelectedOptionDto[];
    notes?: string;
}
export declare class CartItemResponseDto {
    id: string;
    menuItemId: string;
    menuItemName: string;
    menuItemImageUrl?: string | null;
    quantity: number;
    unitPrice: number;
    selectedOptions: SelectedOptionDto[];
    notes?: string | null;
    lineTotal: number;
}
export declare class CartResponseDto {
    sessionId: string;
    tenantId: string;
    branchId?: string | null;
    items: CartItemResponseDto[];
    itemCount: number;
    subtotal: number;
    estimatedTax: number;
    total: number;
    expiresAt: Date;
}
