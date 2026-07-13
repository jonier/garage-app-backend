import "dotenv/config";
import { createApp } from "./app";
import { connectMongo } from "./infrastructure/db/mongoose/connection";

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

async function main() {
  await connectMongo();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Garage App API listening on port ${PORT}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
