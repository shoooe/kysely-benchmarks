import "dotenv/config";
import { type ColumnType, Kysely, PostgresDialect, sql } from "kysely";
import { Pool } from "pg";
import { performance } from "perf_hooks";
import { bind, groupBy } from "lodash-es";
import { jsonArrayFrom, jsonObjectFrom } from "kysely/helpers/postgres";
import { jsonAggInline } from "./solutions/json-agg-inline";
import { DB } from "./types";
import { timeFn } from "./timing";
import { jsonbAggInline } from "./solutions/jsonb-agg-inline";
import { setupDb } from "./setup";
import { joinAndAppGrouping } from "./solutions/join-and-app-grouping";
import { preAggJoin } from "./solutions/pre-agg-join";
import { correlatedSubquery } from "./solutions/correlated-subquery";
import { twoQueries } from "./solutions/two-queries";

async function runScenario(
  db: Kysely<DB>,
  numParents: number,
  childrenPerParent: number
) {
  await setupDb(db, numParents, childrenPerParent);

  const timings: Record<string, number> = {};
  timings["Two-query merge"] = await timeFn(bind(twoQueries, null, db));
  timings["Join + App Group"] = await timeFn(
    bind(joinAndAppGrouping, null, db)
  );
  timings["Pre-agg join"] = await timeFn(bind(preAggJoin, null, db));
  timings["JSON_AGG inline"] = await timeFn(bind(jsonAggInline, null, db));
  timings["JSONB_AGG inline"] = await timeFn(bind(jsonbAggInline, null, db));
  timings["Correlated subquery"] = await timeFn(
    bind(correlatedSubquery, null, db)
  );
  return timings;
}

async function main() {
  const db = new Kysely<DB>({
    dialect: new PostgresDialect({
      pool: new Pool({
        connectionString: process.env.DATABASE_URL,
      }),
    }),
  });

  const scenarios: [number, number][] = [
    [100, 100],
    [1000, 10],
    [1000, 100],
    [10000, 10],
  ];

  const results: any[] = [];

  for (const [numParents, childrenPerParent] of scenarios) {
    console.log(`⌛️ Running ${numParents}×${childrenPerParent}`);
    const timings = await runScenario(db, numParents, childrenPerParent);
    results.push({
      parents: numParents,
      children: childrenPerParent,
      ...timings,
    });
  }

  console.log("");
  console.table(results);
  await db.destroy();
}

main().catch((err) => {
  console.error(err);
});
