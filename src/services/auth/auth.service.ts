import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { IUser } from 'src/models/auth/user.interface';
import { IAuthService } from './auth-service.interface';
import { LoginDto } from 'src/dtos/auth/login.dto';
import { JwtPayload } from 'src/models/auth/jwt-payload.interface';
import { IAuthResponseModel } from 'src/models/auth/auth-response.model';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthService implements IAuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) { }

  public async login(dto: LoginDto): Promise<IAuthResponseModel> {
    const user: IUser = await this.userService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('invalid credentials');

    if (!(dto.email === user.email && bcrypt.compareSync(dto.password, user.password)))
      throw new UnauthorizedException('invalid credentials');

    return await this.generateToken(user);
  }

  private async generateToken(user: IUser): Promise<IAuthResponseModel> {
    const payload: JwtPayload = { ...user };
    return { accessToken: this.jwtService.sign(payload) };
  }
}
