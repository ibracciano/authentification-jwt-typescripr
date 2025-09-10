import { Request, Response } from "express";

import UserModel from "../models/user.model";

export const getUserProfile = async (req: Request, res: Response) => {
  //   console.log("user :", req.user?._id);
  try {
    const user = await UserModel.findById(req.user?._id).select("-password");
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur", error });
  }
};
