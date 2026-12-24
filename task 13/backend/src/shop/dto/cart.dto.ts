import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, IsInt, IsObject, Max, Min, ValidateNested } from 'class-validator';

export class CartLineDto {
  @IsInt()
  @Min(1)
  productId!: number;

  @IsInt()
  @Min(1)
  @Max(999)
  quantity!: number;
}

export class UpdateCartDto {
  @IsInt()
  @Min(0)
  version!: number;

  @IsArray()
  @ArrayMaxSize(100)
  @ArrayUnique((line: CartLineDto) => line?.productId)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => CartLineDto)
  items!: CartLineDto[];
}
