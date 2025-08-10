import { Kysely, sql } from "kysely";
import { DB } from "../types";

export const jsonAggInline = async (db: Kysely<DB>) => {
  await db
    .selectFrom("parent")
    .selectAll("parent")
    .select(
      sql`COALESCE(json_agg(child) FILTER (WHERE child.id IS NOT NULL), '[]')`.as(
        "children"
      )
    )
    .leftJoin("child", "child.parent_id", "parent.id")
    .groupBy("parent.id")
    .execute();
};
