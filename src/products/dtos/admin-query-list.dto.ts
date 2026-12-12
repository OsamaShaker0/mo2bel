import { IsEnum, IsIn, IsOptional } from "class-validator";
import { ProductStatus } from "../../common/enums/product-status.enum";

export class AdminListQuery {
  @IsOptional()
  @IsEnum(ProductStatus)
  status?:ProductStatus;
}
