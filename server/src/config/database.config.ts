import mongoose from "mongoose";
import { MONGODB_URI } from "../utils/env";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      MONGODB_URI || "mongodb://localhost:27017/authentification-jwt"
    );
    console.log(`Base de données connecté: ${conn.connection.host}`);
  } catch (error) {
    console.error("Erreur de connexion de la base de données:", error);
    process.exit(1);
  }
};

export default connectDB;
