import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
    @ApiProperty({ example: 'dev@branddi.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'branddi12345' })
    @IsString()
    @IsNotEmpty()
    password: string;
}
