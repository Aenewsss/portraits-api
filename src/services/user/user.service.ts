
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IUserService } from './user-service.interface';
import { IUser } from 'src/models/auth/user.interface';
import { PaginationDto } from 'src/shared/dto/pagination.dto';
import { IPaginatedResponse } from 'src/shared/dto/interface/paginated-response.interface';
import { IUserRepository, USER_REPOSITORY_TOKEN } from 'src/repositories/user/user-repository.interface';

@Injectable()
export class UserService implements IUserService {
    constructor(
        @Inject(USER_REPOSITORY_TOKEN)
        private readonly userRepository: IUserRepository,
    ) { }

    public async findByEmail(email: string): Promise<IUser> {
        const user = await this.userRepository.findOneBy({ where: { email } });

        if (!user) throw new NotFoundException(`user not found for email: ${email}`);

        return user;
    }

    public async findOne(id: string): Promise<IUser> {
        const user = await this.userRepository.findOneBy({ where: { id } });

        if (!user) throw new NotFoundException(`user not found for id: ${id}`);

        return user;
    }

    public async findAll(paginationDto: PaginationDto): Promise<IPaginatedResponse<IUser>> {
        const { page, limit } = paginationDto;
        const [users, count] = await this.userRepository.findAndCount({
            take: limit,
            skip: (page - 1) * limit,
        });

        return {
            metadata: {
                page: page,
                limit: limit,
                totalItens: count,
                totalPages: Math.ceil(count / limit),
            },
            data: users,
        };
    }
}
