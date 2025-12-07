import { IUser } from "src/models/auth/user.interface";
import { IPaginatedResponse } from "src/shared/dto/interface/paginated-response.interface";
import { PaginationDto } from "src/shared/dto/pagination.dto";

export const USER_SERVICE_TOKEN = Symbol('IUserService');

export interface IUserService {
  findOne(id: string): Promise<IUser>;
  findByEmail(email: string): Promise<IUser>;
  findAll(paginationDto: PaginationDto): Promise<IPaginatedResponse<IUser>>;
}
