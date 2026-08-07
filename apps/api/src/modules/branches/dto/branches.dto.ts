import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsNotEmpty, IsPhoneNumber } from 'class-validator';
import { RecordStatus } from '@prisma/client';

export class CreateBranchDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    name!: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    code!: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    address!: string;

    @ApiPropertyOptional()
    @IsPhoneNumber()
    @IsOptional()
    phone?: string;

    @ApiPropertyOptional({ enum: RecordStatus })
    @IsEnum(RecordStatus)
    @IsOptional()
    status?: RecordStatus;
}

export class UpdateBranchDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    code?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    address?: string;

    @ApiPropertyOptional()
    @IsPhoneNumber()
    @IsOptional()
    phone?: string;

    @ApiPropertyOptional({ enum: RecordStatus })
    @IsEnum(RecordStatus)
    @IsOptional()
    status?: RecordStatus;
}
