import { Kysely, sql } from "kysely";
import { DB } from "../types";

export const preAggJoin = async (db: Kysely<DB>) => {
  const childrenAgg = db
    .selectFrom("child")
    .select("parent_id")
    .select(sql`json_agg(child.*)`.as("children"))
    .groupBy("parent_id")
    .as("cagg");

  await db
    .selectFrom("parent")
    .leftJoin(childrenAgg, "cagg.parent_id", "parent.id")
    .selectAll("parent")
    .select("cagg.children")
    .execute();
};
