import express from 'express'
import { testhandler } from '../Controllers/user.controller.js';

export const UserRouter = express.Router()

UserRouter.post("/test",testhandler);


