import { DeepPartial, FindManyOptions, FindOptionsWhere, FindOneOptions, UpdateResult, DeleteResult } from 'typeorm';

export interface IBaseRepository<T> {
    createAndSave(data: DeepPartial<T>): Promise<T>;
    count(options?: FindManyOptions<T>): Promise<number>;
    find(options?: FindManyOptions<T>): Promise<T[]>;
    findAndCount(options?: FindManyOptions<T>): Promise<[T[], number]>;
    findOneBy(where: FindOneOptions<T>): Promise<T | null>;
    update(id: FindOptionsWhere<T>, data: DeepPartial<T>): Promise<T>;
    upsert(data: DeepPartial<T>, conflictPath: string[]): Promise<T>;
    softDelete(id: string): Promise<UpdateResult>;
    delete(id: string): Promise<DeleteResult>;
}
