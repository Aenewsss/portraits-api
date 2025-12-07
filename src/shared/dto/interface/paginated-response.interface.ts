import { IPaginationMetaData } from "./pagination-metadata.interface";

export interface IPaginatedResponse<T> {
  metadata: IPaginationMetaData;
  data: T[];
}
