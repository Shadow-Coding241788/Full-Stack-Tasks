import { IsEmail, IsIn, IsInt, IsString, Min, MinLength } from 'class-validator';

export class CheckoutDto {
  @IsInt()
  @Min(0)
  version!: number;

  @IsString()
  @MinLength(1)
  firstName!: string;

  @IsString()
  @MinLength(1)
  lastName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(5)
  address!: string;

  @IsString()
  @MinLength(1)
  city!: string;

  @IsString()
  @MinLength(3)
  postalCode!: string;

  @IsIn(['card', 'cash-on-delivery'])
  paymentMethod!: 'card' | 'cash-on-delivery';
}
