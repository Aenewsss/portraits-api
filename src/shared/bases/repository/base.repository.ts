import {
    DeepPartial,
    Repository,
    FindManyOptions,
    FindOptionsWhere,
    FindOneOptions,
    UpdateResult,
    DeleteResult,
    DataSource,
    QueryRunner,
    ObjectLiteral,
} from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { IBaseRepository } from './base-repository.interface';

export abstract class BaseRepository<TEntity extends ObjectLiteral, TModel> implements IBaseRepository<TModel> {
    private entity: Repository<TEntity>;
    private baseDataSource: DataSource;

    protected constructor(entity: Repository<TEntity>, dataSource: DataSource) {
        this.entity = entity;
        this.baseDataSource = dataSource;
    }

    private toDomain(entity: TEntity): TModel {
        if (!entity) return null;
        return this.copyProperties(entity, {} as TModel);
    }

    private toDomainList(entities: TEntity[]): TModel[] {
        if (!entities) return [];
        return entities.map((entity) => this.toDomain(entity));
    }

    private toEntity(model: Partial<TModel>): Partial<TEntity> {
        if (!model) return null;
        return this.copyProperties(model, {} as Partial<TEntity>);
    }

    private copyProperties<S, T>(source: S, target: T): T {
        Object.keys(source as object).forEach((key) => {
            const value = (source as any)[key];
            if (value !== undefined) {
                (target as any)[key] = value;
            }
        });
        return target;
    }

    private async executeTransaction<R>(operation: (queryRunner: QueryRunner) => Promise<R>): Promise<R> {
        const queryRunner = this.baseDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const result = await operation(queryRunner);
            await queryRunner.commitTransaction();
            return result;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    public async createAndSave(data: DeepPartial<TModel>): Promise<TModel> {
        return this.executeTransaction(async (queryRunner) => {
            const repository = queryRunner.manager.getRepository<TEntity>(this.entity.target as any);
            const entityData = this.toEntity(data as Partial<TModel>);
            const createdEntity = repository.create(entityData as DeepPartial<TEntity>);
            const savedEntity = await repository.save(createdEntity);
            return this.toDomain(savedEntity as TEntity);
        });
    }

    public async count(options?: FindManyOptions<TModel>): Promise<number> {
        return await this.entity.count(options as FindManyOptions<TEntity>);
    }

    public async find(options?: FindManyOptions<TModel>): Promise<TModel[]> {
        const entities = await this.entity.find(options as FindManyOptions<TEntity>);
        return this.toDomainList(entities);
    }

    public async findAndCount(where: FindManyOptions<TModel>): Promise<[TModel[], number]> {
        const [entities, count] = await this.entity.findAndCount(where as FindManyOptions<TEntity>);
        return [this.toDomainList(entities), count];
    }

    public async findOneBy(where: FindOneOptions<TModel>): Promise<TModel> {
        const entity = await this.entity.findOne(where as FindOneOptions<TEntity>);
        return this.toDomain(entity);
    }

    public async update(id: FindOptionsWhere<TModel>, partialEntity: DeepPartial<TModel>): Promise<TModel> {
        return this.executeTransaction(async (queryRunner) => {
            const repository = queryRunner.manager.getRepository<TEntity>(this.entity.target as any);
            const entityData = this.toEntity(partialEntity as Partial<TModel>);
            await repository.update(id as FindOptionsWhere<TEntity>, entityData as QueryDeepPartialEntity<TEntity>);
            const result = await repository.findOneBy(id as FindOptionsWhere<TEntity>);
            return this.toDomain(result as TEntity);
        });
    }

    public async upsert(data: DeepPartial<TModel>, conflictPath: string[]): Promise<TModel> {
        return this.executeTransaction(async (queryRunner) => {
            const repository = queryRunner.manager.getRepository<TEntity>(this.entity.target as any);

            const entityData = this.toEntity(data as Partial<TModel>);

            const where: any = {};
            for (const field of conflictPath) {
                where[field] = entityData[field];
            }

            const existing = await repository.findOne({ where });

            let result: TEntity;
            if (existing) {
                await repository.update(where, entityData as QueryDeepPartialEntity<TEntity>);
                result = await repository.findOne({ where });
            } else {
                const created = repository.create(entityData as DeepPartial<TEntity>);
                result = (await repository.save(created as DeepPartial<TEntity>)) as TEntity;
            }

            return this.toDomain(result);
        });
    }

    public async softDelete(id: string): Promise<UpdateResult> {
        return await this.entity.softDelete(id);
    }

    public async delete(id: string): Promise<DeleteResult> {
        return await this.entity.delete(id);
    }
}
