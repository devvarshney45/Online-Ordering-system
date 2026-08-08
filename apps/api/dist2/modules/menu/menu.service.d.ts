import { MenuRepository } from './menu.repository';
import { CreateCategoryDto, UpdateCategoryDto, ReorderCategoriesDto, CreateMenuItemDto, UpdateMenuItemDto, QueryMenuItemDto, CreateOptionGroupDto, UpdateOptionGroupDto, CreateOptionDto, UpdateOptionDto } from './dto/menu.dto';
import { UserRole } from '@prisma/client';
export declare class MenuService {
    private readonly repository;
    constructor(repository: MenuRepository);
    createCategory(tenantId: string, dto: CreateCategoryDto): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        displayOrder: number;
    }>;
    getCategories(tenantId: string, userRole?: UserRole): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        displayOrder: number;
    }[]>;
    getCategoryById(tenantId: string, id: string): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        displayOrder: number;
    }>;
    updateCategory(tenantId: string, id: string, dto: UpdateCategoryDto): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        displayOrder: number;
    }>;
    deleteCategory(tenantId: string, id: string): Promise<{
        message: string;
    }>;
    reorderCategories(tenantId: string, dto: ReorderCategoriesDto): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        displayOrder: number;
    }[]>;
    createMenuItem(tenantId: string, dto: CreateMenuItemDto): Promise<{
        branch: {
            status: import(".prisma/client").$Enums.RecordStatus;
            code: string;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            phone: string | null;
            address: string;
            openingTime: string | null;
            closingTime: string | null;
            isOrderingPaused: boolean;
        } | null;
        category: {
            status: import(".prisma/client").$Enums.RecordStatus;
            description: string | null;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            displayOrder: number;
        };
        optionGroups: ({
            options: {
                id: string;
                name: string;
                isAvailable: boolean;
                additionalPrice: import("@prisma/client/runtime/library").Decimal;
                optionGroupId: string;
            }[];
        } & {
            id: string;
            name: string;
            minSelect: number;
            maxSelect: number;
            isRequired: boolean;
            menuItemId: string;
        })[];
    } & {
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        branchId: string | null;
        categoryId: string;
        sku: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        taxRate: import("@prisma/client/runtime/library").Decimal;
        prepTimeMinutes: number | null;
        imageUrl: string | null;
        isAvailable: boolean;
        isVegetarian: boolean;
        isVegan: boolean;
        isGlutenFree: boolean;
    }>;
    getMenuItems(tenantId: string, query: QueryMenuItemDto, userRole?: UserRole): Promise<{
        data: ({
            branch: {
                status: import(".prisma/client").$Enums.RecordStatus;
                code: string;
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                tenantId: string;
                phone: string | null;
                address: string;
                openingTime: string | null;
                closingTime: string | null;
                isOrderingPaused: boolean;
            } | null;
            category: {
                status: import(".prisma/client").$Enums.RecordStatus;
                description: string | null;
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                tenantId: string;
                displayOrder: number;
            };
            optionGroups: ({
                options: {
                    id: string;
                    name: string;
                    isAvailable: boolean;
                    additionalPrice: import("@prisma/client/runtime/library").Decimal;
                    optionGroupId: string;
                }[];
            } & {
                id: string;
                name: string;
                minSelect: number;
                maxSelect: number;
                isRequired: boolean;
                menuItemId: string;
            })[];
        } & {
            status: import(".prisma/client").$Enums.RecordStatus;
            description: string | null;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            branchId: string | null;
            categoryId: string;
            sku: string | null;
            price: import("@prisma/client/runtime/library").Decimal;
            taxRate: import("@prisma/client/runtime/library").Decimal;
            prepTimeMinutes: number | null;
            imageUrl: string | null;
            isAvailable: boolean;
            isVegetarian: boolean;
            isVegan: boolean;
            isGlutenFree: boolean;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getMenuItemById(tenantId: string, id: string): Promise<{
        branch: {
            status: import(".prisma/client").$Enums.RecordStatus;
            code: string;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            phone: string | null;
            address: string;
            openingTime: string | null;
            closingTime: string | null;
            isOrderingPaused: boolean;
        } | null;
        category: {
            status: import(".prisma/client").$Enums.RecordStatus;
            description: string | null;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            displayOrder: number;
        };
        optionGroups: ({
            options: {
                id: string;
                name: string;
                isAvailable: boolean;
                additionalPrice: import("@prisma/client/runtime/library").Decimal;
                optionGroupId: string;
            }[];
        } & {
            id: string;
            name: string;
            minSelect: number;
            maxSelect: number;
            isRequired: boolean;
            menuItemId: string;
        })[];
    } & {
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        branchId: string | null;
        categoryId: string;
        sku: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        taxRate: import("@prisma/client/runtime/library").Decimal;
        prepTimeMinutes: number | null;
        imageUrl: string | null;
        isAvailable: boolean;
        isVegetarian: boolean;
        isVegan: boolean;
        isGlutenFree: boolean;
    }>;
    updateMenuItem(tenantId: string, id: string, dto: UpdateMenuItemDto): Promise<({
        branch: {
            status: import(".prisma/client").$Enums.RecordStatus;
            code: string;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            phone: string | null;
            address: string;
            openingTime: string | null;
            closingTime: string | null;
            isOrderingPaused: boolean;
        } | null;
        category: {
            status: import(".prisma/client").$Enums.RecordStatus;
            description: string | null;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            displayOrder: number;
        };
        optionGroups: ({
            options: {
                id: string;
                name: string;
                isAvailable: boolean;
                additionalPrice: import("@prisma/client/runtime/library").Decimal;
                optionGroupId: string;
            }[];
        } & {
            id: string;
            name: string;
            minSelect: number;
            maxSelect: number;
            isRequired: boolean;
            menuItemId: string;
        })[];
    } & {
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        branchId: string | null;
        categoryId: string;
        sku: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        taxRate: import("@prisma/client/runtime/library").Decimal;
        prepTimeMinutes: number | null;
        imageUrl: string | null;
        isAvailable: boolean;
        isVegetarian: boolean;
        isVegan: boolean;
        isGlutenFree: boolean;
    }) | null>;
    updateAvailability(tenantId: string, id: string, isAvailable: boolean): Promise<({
        branch: {
            status: import(".prisma/client").$Enums.RecordStatus;
            code: string;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            phone: string | null;
            address: string;
            openingTime: string | null;
            closingTime: string | null;
            isOrderingPaused: boolean;
        } | null;
        category: {
            status: import(".prisma/client").$Enums.RecordStatus;
            description: string | null;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            displayOrder: number;
        };
        optionGroups: ({
            options: {
                id: string;
                name: string;
                isAvailable: boolean;
                additionalPrice: import("@prisma/client/runtime/library").Decimal;
                optionGroupId: string;
            }[];
        } & {
            id: string;
            name: string;
            minSelect: number;
            maxSelect: number;
            isRequired: boolean;
            menuItemId: string;
        })[];
    } & {
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        branchId: string | null;
        categoryId: string;
        sku: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        taxRate: import("@prisma/client/runtime/library").Decimal;
        prepTimeMinutes: number | null;
        imageUrl: string | null;
        isAvailable: boolean;
        isVegetarian: boolean;
        isVegan: boolean;
        isGlutenFree: boolean;
    }) | null>;
    deleteMenuItem(tenantId: string, id: string): Promise<{
        message: string;
    }>;
    createOptionGroup(tenantId: string, itemId: string, dto: CreateOptionGroupDto): Promise<{
        options: {
            id: string;
            name: string;
            isAvailable: boolean;
            additionalPrice: import("@prisma/client/runtime/library").Decimal;
            optionGroupId: string;
        }[];
    } & {
        id: string;
        name: string;
        minSelect: number;
        maxSelect: number;
        isRequired: boolean;
        menuItemId: string;
    }>;
    updateOptionGroup(tenantId: string, group: string, dto: UpdateOptionGroupDto): Promise<{
        options: {
            id: string;
            name: string;
            isAvailable: boolean;
            additionalPrice: import("@prisma/client/runtime/library").Decimal;
            optionGroupId: string;
        }[];
    } & {
        id: string;
        name: string;
        minSelect: number;
        maxSelect: number;
        isRequired: boolean;
        menuItemId: string;
    }>;
    deleteOptionGroup(tenantId: string, group: string): Promise<{
        message: string;
    }>;
    createOption(tenantId: string, groupId: string, dto: CreateOptionDto): Promise<{
        id: string;
        name: string;
        isAvailable: boolean;
        additionalPrice: import("@prisma/client/runtime/library").Decimal;
        optionGroupId: string;
    }>;
    updateOption(tenantId: string, optionId: string, dto: UpdateOptionDto): Promise<{
        id: string;
        name: string;
        isAvailable: boolean;
        additionalPrice: import("@prisma/client/runtime/library").Decimal;
        optionGroupId: string;
    }>;
    deleteOption(tenantId: string, optionId: string): Promise<{
        message: string;
    }>;
    validateTenantContext(tenantId?: string, userTenantId?: string): string;
}
