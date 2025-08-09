import cluster from "cluster";
import os from "os";
import { MongoConnection } from "./db/MongoConnection";
import App from "./app";
import { config } from "./config/config"; // ✅ centralized env config

export class Server {
  public static async startWorker() {
    // Connect to MongoDB per worker
    const mongo = MongoConnection.getInstance();
    try {
      await mongo.connect(config.mongoUri); // pass from config
    } catch (err) {
      console.error(`Worker ${process.pid} failed to connect to DB:`, err);
      process.exit(1);
    }

    const app = new App().getExpressInstance();

    const server = app.listen(config.port, () => {
      console.log(
        `Worker ${process.pid} listening on port ${config.port} in ${config.env} mode`
      );
    });

    // Graceful shutdown
    const shutdown = async () => {
      console.log(`Worker ${process.pid} shutting down...`);
      server.close(async () => {
        await mongo.disconnect();
        process.exit(0);
      });

      // Force exit if shutdown takes too long
      setTimeout(() => {
        console.error(`Worker ${process.pid} force exit due to timeout`);
        process.exit(1);
      }, 30_000).unref();
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  }

  public static async run() {
    if (cluster.isPrimary) {
      const cpus = os.cpus().length || 1;
      console.log(
        `Primary ${process.pid} is running — forking ${cpus} workers`
      );

      for (let i = 0; i < cpus; i++) {
        cluster.fork();
      }

      cluster.on("exit", (worker, code, signal) => {
        console.warn(
          `Worker ${worker.process.pid} died (code=${code} signal=${signal}). Restarting...`
        );
        cluster.fork();
      });
    } else {
      await Server.startWorker();
    }
  }
}

Server.run().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
