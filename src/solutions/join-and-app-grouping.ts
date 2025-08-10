import { Kysely } from "kysely";
import { DB } from "../types";
import invariant from "tiny-invariant";

export const joinAndAppGrouping = async (db: Kysely<DB>) => {
  const rows = await db
    .selectFrom("parent")
    .leftJoin("child", "child.parent_id", "parent.id")
    .selectAll("parent")
    .select(["child.id as child_id", "child.value as child_value"])
    .execute();

  const grouped = new Map<
    number,
    { id: number; name: string; children: { id: number; value: string }[] }
  >();
  for (const row of rows) {
    if (!grouped.has(row.id)) {
      grouped.set(row.id, { id: row.id, name: row.name, children: [] });
    }
    if (!!row.child_id && !!row.child_value) {
      const parent = grouped.get(row.id);
      invariant(!!parent, "Parent not found in dictionary");
      parent.children.push({
        id: row.child_id,
        value: row.child_value,
      });
    }
  }
};
