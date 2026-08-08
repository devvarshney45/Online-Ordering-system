import { PrismaService } from '../../common/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto, CategoryOrderItemDto, CreateMenuItemDto, UpdateMenuItemDto, QueryMenuItemDto, CreateOptionGroupDto, UpdateOptionGroupDto, CreateOptionDto, UpdateOptionDto } from './dto/menu.dto';
import { Prisma } from '@prisma/client';
export declare class MenuRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
    findCategoryById(tenantId: string, id: string): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        displayOrder: number;
    } | null>;
    findCategoryByName(tenantId: string, name: string): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        description: string | null;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        displayOrder: number;
    } | null>;
    findCategories(tenantId: string, onlyActive?: boolean): Promise<{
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
    updateCategory(tenantId: string, id: string, dto: UpdateCategoryDto): Promise<Prisma.BatchPayload>;
    softDeleteCategory(tenantId: string, id: string): Promise<Prisma.BatchPayload>;
    reorderCategories(tenantId: string, categoryOrders: CategoryOrderItemDto[]): Promise<Prisma.BatchPayload[]>;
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
                additionalPrice: Prisma.Decimal;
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
        price: Prisma.Decimal;
        taxRate: Prisma.Decimal;
        prepTimeMinutes: number | null;
        imageUrl: string | null;
        isAvailable: boolean;
        isVegetarian: boolean;
        isVegan: boolean;
        isGlutenFree: boolean;
    }>;
    findMenuItemById(tenantId: string, id: string): Promise<({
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
                additionalPrice: Prisma.Decimal;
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
        price: Prisma.Decimal;
        taxRate: Prisma.Decimal;
        prepTimeMinutes: number | null;
        imageUrl: string | null;
        isAvailable: boolean;
        isVegetarian: boolean;
        isVegan: boolean;
        isGlutenFree: boolean;
    }) | null>;
    findMenuItemBySku(tenantId: string, sku: string): Promise<{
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
        price: Prisma.Decimal;
        taxRate: Prisma.Decimal;
        prepTimeMinutes: number | null;
        imageUrl: string | null;
        isAvailable: boolean;
        isVegetarian: boolean;
        isVegan: boolean;
        isGlutenFree: boolean;
    } | null>;
    findMenuItems(tenantId: string, query: QueryMenuItemDto, onlyActive?: boolean): Promise<{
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
                    additionalPrice: Prisma.Decimal;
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
            price: Prisma.Decimal;
            taxRate: Prisma.Decimal;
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
                additionalPrice: Prisma.Decimal;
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
        price: Prisma.Decimal;
        taxRate: Prisma.Decimal;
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
                additionalPrice: Prisma.Decimal;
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
        price: Prisma.Decimal;
        taxRate: Prisma.Decimal;
        prepTimeMinutes: number | null;
        imageUrl: string | null;
        isAvailable: boolean;
        isVegetarian: boolean;
        isVegan: boolean;
        isGlutenFree: boolean;
    }) | null>;
    softDeleteMenuItem(tenantId: string, id: string): Promise<Prisma.BatchPayload>;
    createOptionGroup(menuItemId: string, dto: CreateOptionGroupDto): Promise<{
        options: {
            id: string;
            name: string;
            isAvailable: boolean;
            additionalPrice: Prisma.Decimal;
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
    findOptionGroupById(id: string): Promise<({
        menuItem: {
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
            price: Prisma.Decimal;
            taxRate: Prisma.Decimal;
            prepTimeMinutes: number | null;
            imageUrl: string | null;
            isAvailable: boolean;
            isVegetarian: boolean;
            isVegan: boolean;
            isGlutenFree: boolean;
        };
        options: {
            id: string;
            name: string;
            isAvailable: boolean;
            additionalPrice: Prisma.Decimal;
            optionGroupId: string;
        }[];
    } & {
        id: string;
        name: string;
        minSelect: number;
        maxSelect: number;
        isRequired: boolean;
        menuItemId: string;
    }) | null>;
    updateOptionGroup(id: string, dto: UpdateOptionGroupDto): Promise<{
        options: {
            id: string;
            name: string;
            isAvailable: boolean;
            additionalPrice: Prisma.Decimal;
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
    deleteOptionGroup(id: string): Promise<{
        id: string;
        name: string;
        minSelect: number;
        maxSelect: number;
        isRequired: boolean;
        menuItemId: string;
    }>;
    createOption(optionGroupId: string, dto: CreateOptionDto): Promise<{
        id: string;
        name: string;
        isAvailable: boolean;
        additionalPrice: Prisma.Decimal;
        optionGroupId: string;
    }>;
    findOptionById(id: string): Promise<({
        optionGroup: {
            menuItem: {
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
                price: Prisma.Decimal;
                taxRate: Prisma.Decimal;
                prepTimeMinutes: number | null;
                imageUrl: string | null;
                isAvailable: boolean;
                isVegetarian: boolean;
                isVegan: boolean;
                isGlutenFree: boolean;
            };
        } & {
            id: string;
            name: string;
            minSelect: number;
            maxSelect: number;
            isRequired: boolean;
            menuItemId: string;
        };
    } & {
        id: string;
        name: string;
        isAvailable: boolean;
        additionalPrice: Prisma.Decimal;
        optionGroupId: string;
    }) | null>;
    updateOption(id: string, dto: UpdateOptionDto): Promise<{
        id: string;
        name: string;
        isAvailable: boolean;
        additionalPrice: Prisma.Decimal;
        optionGroupId: string;
    }>;
    deleteOption(id: string): Promise<{
        id: string;
        name: string;
        isAvailable: boolean;
        additionalPrice: Prisma.Decimal;
        optionGroupId: string;
    }>;
}
