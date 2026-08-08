import { RecordStatus } from '@prisma/client';
export declare class CreateCategoryDto {
    name: string;
    description?: string;
    displayOrder?: number;
    status?: RecordStatus;
}
declare const UpdateCategoryDto_base: import("@nestjs/common").Type<Partial<CreateCategoryDto>>;
export declare class UpdateCategoryDto extends UpdateCategoryDto_base {
}
export declare class CategoryOrderItemDto {
    id: string;
    displayOrder: number;
}
export declare class ReorderCategoriesDto {
    categoryOrders: CategoryOrderItemDto[];
}
export declare class CreateMenuItemDto {
    categoryId: string;
    branchId?: string;
    sku?: string;
    name: string;
    description?: string;
    price: number;
    taxRate?: number;
    prepTimeMinutes?: number;
    imageUrl?: string;
    isAvailable?: boolean;
    isVegetarian?: boolean;
    isVegan?: boolean;
    isGlutenFree?: boolean;
    status?: RecordStatus;
}
declare const UpdateMenuItemDto_base: import("@nestjs/common").Type<Partial<CreateMenuItemDto>>;
export declare class UpdateMenuItemDto extends UpdateMenuItemDto_base {
}
export declare class QueryMenuItemDto {
    page?: number;
    limit?: number;
    categoryId?: string;
    branchId?: string;
    status?: RecordStatus;
    isAvailable?: boolean;
    search?: string;
}
export declare class UpdateAvailabilityDto {
    isAvailable: boolean;
}
export declare class CreateOptionGroupDto {
    name: string;
    minSelect?: number;
    maxSelect?: number;
    isRequired?: boolean;
}
declare const UpdateOptionGroupDto_base: import("@nestjs/common").Type<Partial<CreateOptionGroupDto>>;
export declare class UpdateOptionGroupDto extends UpdateOptionGroupDto_base {
}
export declare class CreateOptionDto {
    name: string;
    additionalPrice?: number;
    isAvailable?: boolean;
}
declare const UpdateOptionDto_base: import("@nestjs/common").Type<Partial<CreateOptionDto>>;
export declare class UpdateOptionDto extends UpdateOptionDto_base {
}
export {};
