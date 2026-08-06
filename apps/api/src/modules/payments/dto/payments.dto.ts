import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreatePaymentIntentDto {
  @ApiProperty({
    description: 'Order UUID to pay for',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  orderId!: string;

  @ApiPropertyOptional({
    description: 'Currency code (defaults to USD)',
    example: 'USD',
    default: 'USD',
  })
  @IsString()
  @IsOptional()
  currency?: string;
}

export class ConfirmPaymentDto {
  @ApiProperty({ description: 'Stripe PaymentIntent ID', example: 'pi_mock_123456789' })
  @IsString()
  @IsNotEmpty()
  paymentIntentId!: string;

  @ApiProperty({ description: 'Order UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  @IsNotEmpty()
  orderId!: string;
}

export class StripeWebhookDto {
  @ApiProperty({ description: 'Webhook event type', example: 'payment_intent.succeeded' })
  @IsString()
  @IsNotEmpty()
  type!: string;

  @ApiProperty({ description: 'Webhook payload data object' })
  data!: {
    object: {
      id: string;
      amount: number;
      currency: string;
      status: string;
      metadata?: Record<string, string>;
    };
  };
}

export class PaymentResponseDto {
  @ApiProperty({ example: 'pi_mock_123456789' })
  paymentIntentId!: string;

  @ApiProperty({ example: 'pi_mock_123456789_secret_abc123' })
  clientSecret!: string;

  @ApiProperty({ example: 1100, description: 'Amount in smallest currency unit (cents)' })
  amount!: number;

  @ApiProperty({ example: 'USD' })
  currency!: string;

  @ApiProperty({ example: 'requires_payment_method' })
  status!: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  orderId!: string;
}
