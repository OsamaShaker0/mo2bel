import { SetMetadata } from "@nestjs/common";
import { PUBLIC } from "../constants";

export const isPublic = () => SetMetadata(PUBLIC, true);
