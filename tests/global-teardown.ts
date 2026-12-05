import { cleanupTestData } from "./cleanup";

export default async function globalTeardown() {
  await cleanupTestData();
}
