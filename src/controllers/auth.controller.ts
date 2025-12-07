import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from 'src/services/auth/auth.service';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) { }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    return await this.auth.login({ email: body.email, password: body.password });
  }
}
