import { type ColumnType } from "kysely";

export type Generated<T> = T extends ColumnType<infer S, infer I, infer U>
  ? ColumnType<S, I | undefined, U>
  : ColumnType<T, T | undefined, T>;

export interface DB {
  parent: {
    id: Generated<number>;
    name: string;
  };
  child: {
    id: Generated<number>;
    parent_id: number;
    value: string;
  };
}
