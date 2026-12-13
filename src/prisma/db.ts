import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d";
import contractJson from "./contract.json" with { type: "json" };

export const contract = contractFromJson<Contract>(contractJson);

function createDbClient() {
  return postgres({
    contract,
    url: process.env["DATABASE_URL"]!,
  });
}

type DbClient = ReturnType<typeof createDbClient>;

const globalForPrisma = globalThis as unknown as {
  __triplanDb?: DbClient;
};

export const db: DbClient = globalForPrisma.__triplanDb ?? createDbClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__triplanDb = db;
}
