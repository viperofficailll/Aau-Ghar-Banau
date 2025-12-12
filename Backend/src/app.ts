import express from 'express'
import cors from 'cors';
import { UserRouter } from './Routes/user.routes.js';

export const app = express()

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/api/v1/gharbanau/users',UserRouter)