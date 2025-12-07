import { IUser } from "src/models/auth/user.interface";
import { IBaseRepository } from "src/shared/bases/repository/base-repository.interface";

export const USER_REPOSITORY_TOKEN = Symbol('IUserRepository');

export interface IUserRepository extends IBaseRepository<IUser> {}
