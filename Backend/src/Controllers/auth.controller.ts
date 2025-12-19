import type { Request, Response } from "express";

export const loginHandeler = async (req: Request, res: Response) => {

res.json(req.body)



};
export const RegisterHandeler = async (req: Request, res: Response) => {




res.json(req.body);


};
