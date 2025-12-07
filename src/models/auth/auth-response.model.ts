import { ApiProperty } from '@nestjs/swagger';

export interface IAuthResponseModel {
  accessToken: string;
}

export class AuthResponseModel implements IAuthResponseModel {
  @ApiProperty()
  accessToken: string;
}
