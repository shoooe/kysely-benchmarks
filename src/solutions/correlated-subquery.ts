import { Kysely } from "kysely";
import { DB } from "../types";
import { jsonArrayFrom } from "kysely/helpers/postgres";

export const correlatedSubquery = async (db: Kysely<DB>) => {
  await db
    .selectFrom("parent")
    .selectAll("parent")
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom("child")
          .selectAll()
          .whereRef("child.parent_id", "=", "parent.id")
      ).as("children")
    )
    .execute();
};
