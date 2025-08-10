import { Kysely } from "kysely";
import { DB } from "./types";

export const setupDb = async (
  db: Kysely<DB>,
  numParents: number,
  childrenPerParent: number
) => {
  // Reset
  await db.schema.dropTable("child").ifExists().execute();
  await db.schema.dropTable("parent").ifExists().execute();

  await db.schema
    .createTable("parent")
    .addColumn("id", "serial", (col) => col.primaryKey())
    .addColumn("name", "text", (col) => col.notNull())
    .execute();

  await db.schema
    .createTable("child")
    .addColumn("id", "serial", (col) => col.primaryKey())
    .addColumn("parent_id", "integer", (col) =>
      col.notNull().references("parent.id")
    )
    .addColumn("value", "text", (col) => col.notNull())
    .execute();

  // Insert data
  for (let p = 0; p < numParents; p++) {
    const [parent] = await db
      .insertInto("parent")
      .values({ name: `Parent ${p}` })
      .returning("id")
      .execute();

    const children = Array.from({ length: childrenPerParent }, (_, i) => ({
      parent_id: parent.id,
      value: `Child ${i}`,
    }));
    await db.insertInto("child").values(children).execute();
  }
};
