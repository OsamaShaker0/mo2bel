import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength } from "class-validator";

export class ResetPasswordDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;
  @IsNotEmpty()
  @IsString()
  token: string;
  @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    @Matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      {
        message:
          "New Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character",
      },
    )
  newPassword: string;
}
