import { MenuService } from './menu.service';
import { CreateCategoryDto, UpdateCategoryDto, ReorderCategoriesDto, CreateMenuItemDto, UpdateMenuItemDto, QueryMenuItemDto, UpdateAvailabilityDto, CreateOptionGroupDto, UpdateOptionGroupDto, CreateOptionDto, UpdateOptionDto } from './dto/menu.dto';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
export declare class MenuController {
    private readonly menuService;
    constructor(menuService: MenuService);
    createCategory(user: JwtPayload, dto: CreateCategoryDto): Promise<{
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
    getCategories(tenantHeader?: string, user?: JwtPayload): Promise<{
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
    getCategoryById(id: string, tenantHeader?: string, user?: JwtPayload): Promise<{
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
    reorderCategories(user: JwtPayload, dto: ReorderCategoriesDto): Promise<{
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
    updateCategory(user: JwtPayload, id: string, dto: UpdateCategoryDto): Promise<{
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
    deleteCategory(user: JwtPayload, id: string): Promise<{
        message: string;
    }>;
    createMenuItem(user: JwtPayload, dto: CreateMenuItemDto): Promise<{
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
    getMenuItems(query: QueryMenuItemDto, tenantHeader?: string, user?: JwtPayload): Promise<{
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
    getMenuItemById(id: string, tenantHeader?: string, user?: JwtPayload): Promise<{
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
    updateAvailability(user: JwtPayload, id: string, dto: UpdateAvailabilityDto): Promise<({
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
    updateMenuItem(user: JwtPayload, id: string, dto: UpdateMenuItemDto): Promise<({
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
    deleteMenuItem(user: JwtPayload, id: string): Promise<{
        message: string;
    }>;
    createOptionGroup(user: JwtPayload, itemId: string, dto: CreateOptionGroupDto): Promise<{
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
    updateOptionGroup(user: JwtPayload, id: string, dto: UpdateOptionGroupDto): Promise<{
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
    deleteOptionGroup(user: JwtPayload, id: string): Promise<{
        message: string;
    }>;
    createOption(user: JwtPayload, groupId: string, dto: CreateOptionDto): Promise<{
        id: string;
        name: string;
        isAvailable: boolean;
        additionalPrice: import("@prisma/client/runtime/library").Decimal;
        optionGroupId: string;
    }>;
    updateOption(user: JwtPayload, id: string, dto: UpdateOptionDto): Promise<{
        id: string;
        name: string;
        isAvailable: boolean;
        additionalPrice: import("@prisma/client/runtime/library").Decimal;
        optionGroupId: string;
    }>;
    deleteOption(user: JwtPayload, id: string): Promise<{
        message: string;
    }>;
}
