import {
  IsEmail,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from "class-validator";
import { Gender } from "../../common/enums/gender.enum";
import { UserRole } from "../../common/enums/user-role.enum";

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @Length(3, 256)
  name: string;
  @IsNotEmpty()
  @IsEmail()
  email: string;
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    {
      message:
        "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character",
    },
  )
  password: string;
  @IsNotEmpty()
  @IsEnum(Gender)
  gender: Gender;
  @IsOptional()
  @IsString()
  @Matches(/^01[0125][0-9]{8}$/, {
    message: "Phone number must be a valid Egyptian mobile number",
  })
  phone?: string | null;
  @IsString()
  @IsIn([UserRole.Customer, UserRole.Vendor], {
    message: "role must be customer or vendor ",
  })
  @IsOptional()
  role: UserRole.Customer | UserRole.Vendor;
}
