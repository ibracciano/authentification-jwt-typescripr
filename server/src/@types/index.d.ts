// src/@types/express/index.d.ts

import { IUser } from "../../models/user.model"; // Assurez-vous que le chemin est correct

// On utilise la déclaration 'declare global' pour fusionner notre type
// avec le namespace global d'Express.
declare global {
  namespace Express {
    export interface Request {
      user?: IUser;
    }
  }
}
