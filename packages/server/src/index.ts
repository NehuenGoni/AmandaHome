import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { startOrderExpirationJob } from "./jobs/expirePendingOrders.js";
import { reportCriticalError } from "./services/alertService.js";

process.on("unhandledRejection", (reason) => {
  console.error("[proceso] promesa sin manejar:", reason);
  void reportCriticalError("proc:rejection", "Promesa sin manejar (unhandledRejection)", reason);
});

process.on("uncaughtException", (error) => {
  console.error("[proceso] excepción no capturada:", error);
  // El proceso queda en estado dudoso: se avisa y se sale para que Fly lo reinicie.
  void reportCriticalError("proc:exception", "Excepción no capturada (uncaughtException)", error).finally(() =>
    process.exit(1),
  );
});

async function bootstrap() {
  await connectDB();
  startOrderExpirationJob();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`[server] escuchando en el puerto ${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("[bootstrap] no se pudo iniciar el server:", err);
  process.exit(1);
});
