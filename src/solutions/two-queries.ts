import { Kysely } from "kysely";
import { DB } from "../types";
import { groupBy } from "lodash-es";

export const twoQueries = async (db: Kysely<DB>) => {
  const parentsOnly = await db
    .selectFrom("parent")
    .selectAll("parent")
    .execute();

  const childrenOnly = await db
    .selectFrom("child")
    .selectAll("child")
    .where(
      "parent_id",
      "in",
      parentsOnly.map((p) => p.id)
    )
    .execute();

  const childrenByParent = groupBy(childrenOnly, (c) => c.parent_id);
  const merged = parentsOnly.map((parent) => ({
    ...parent,
    children: childrenByParent[parent.id],
  }));
};
