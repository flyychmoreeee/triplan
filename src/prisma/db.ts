import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d";
import contractJson from "./contract.json" with { type: "json" };

export const contract = contractFromJson<Contract>(contractJson);

function createDbClient() {
  return postgres({
    contract,
    url: process.env["DATABASE_URL"]!,
    poolOptions: {
      max: 1,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 15_000,
    },
  });
}

type DbClient = ReturnType<typeof createDbClient>;

const globalForPrisma = globalThis as unknown as {
  __triplanDb?: DbClient;
};

export const db: DbClient = globalForPrisma.__triplanDb ?? createDbClient();
globalForPrisma.__triplanDb = db;
