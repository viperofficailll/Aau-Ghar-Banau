import express from 'express'
import cors from 'cors';
import { UserRouter } from './Routes/user.routes.js';
import { authrouter } from './Routes/auth.routes.js';
import cookieparser from 'cookie-parser'
import { errorHandler } from './Midddlewares/errorHandler.js';

export const app = express()

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use (cookieparser())
app.use(errorHandler)


app.use('/api/v1/gharbanau/users',UserRouter)
app.use('/api/v1/gharbanau/auth',authrouter)