import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { isUUID } from "class-validator";

@Injectable()
export class OptionalUuidPipe implements PipeTransform<
  string | undefined,
  string | undefined
> {
  transform(value?: string) {
    if (value === undefined || value === "") return undefined;
    if (!isUUID(value))
      throw new BadRequestException("X-Guest-Id must be a valid UUID");
    return value.toLowerCase();
  }
}
