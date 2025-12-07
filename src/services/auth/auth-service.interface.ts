import { LoginDto } from "src/dtos/auth/login.dto";

export const AUTH_SERVICE_TOKEN = Symbol('IAuthService');

export interface IAuthService {
  login(dto: LoginDto): Promise<any>;
}
