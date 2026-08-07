import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateQrCodeDto {
  @IsString()
  @IsNotEmpty()
  branchId!: string;

  @IsString()
  @IsOptional()
  label?: string;

  @IsString()
  @IsOptional()
  tableNumber?: string;
}
