import type { Request , Response } from "express";

export const testhandler = (req:Request ,res:Response)=>{
    res.json("working ")

}