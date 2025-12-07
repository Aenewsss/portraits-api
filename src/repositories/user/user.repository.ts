import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/shared/bases/repository/base.repository';
import { User } from 'src/entities/user/user.entity';
import { IUser } from 'src/models/auth/user.interface';
import { IUserRepository } from './user-repository.interface';

@Injectable()
export class UserRepository
    extends BaseRepository<User, IUser>
    implements IUserRepository {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly dataSource: DataSource,
    ) {
        super(userRepository, dataSource);
    }
}
