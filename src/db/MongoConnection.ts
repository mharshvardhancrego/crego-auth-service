import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

export class MongoConnection {
  private static instance: MongoConnection;
  private connected = false;

  private constructor() {}

  public static getInstance(): MongoConnection {
    if (!MongoConnection.instance) {
      MongoConnection.instance = new MongoConnection();
    }
    return MongoConnection.instance;
  }

  public async connect(mongoUri: string): Promise<void> {
    if (this.connected) return;
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("MONGO_URI is not defined in env");

    mongoose.connection.on("connected", () => {
      console.log("Mongoose connected");
    });
    mongoose.connection.on("error", (err) => {
      console.error("Mongoose connection error:", err);
    });
    mongoose.connection.on("disconnected", () => {
      console.warn("Mongoose disconnected");
    });

    // recommended options are defaults in newer mongoose - but you may pass if needed
    await mongoose.connect(uri, {
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
    } as any);

    this.connected = true;
  }

  public async disconnect(): Promise<void> {
    if (!this.connected) return;
    await mongoose.disconnect();
    this.connected = false;
  }
}
export default MongoConnection;
