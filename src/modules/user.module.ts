import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user/user.entity';
import { USER_REPOSITORY_TOKEN } from 'src/repositories/user/user-repository.interface';
import { UserRepository } from 'src/repositories/user/user.repository';
import { USER_SERVICE_TOKEN } from 'src/services/user/user-service.interface';
import { UserService } from 'src/services/user/user.service';

@Module({
    imports: [TypeOrmModule.forFeature([User])],
    //   controllers: [UserController],
    providers: [
        {
            provide: USER_REPOSITORY_TOKEN,
            useClass: UserRepository,
        },
        {
            provide: USER_SERVICE_TOKEN,
            useClass: UserService,
        },
    ],
    exports: [
        {
            provide: USER_REPOSITORY_TOKEN,
            useClass: UserRepository,
        },
        {
            provide: USER_SERVICE_TOKEN,
            useClass: UserService,
        },
    ],
})
export class UserModule { }
