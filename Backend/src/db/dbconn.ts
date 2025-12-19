import mongoose from 'mongoose'
import { ApiError } from '../utils/ApiError.js';
import { httpStatusCodes } from '../utils/HttpCodes.js';


export const dbconn = async()=>{
try {
    const MONGO_URI = process.env.MONGO_URI; 
    if(!MONGO_URI){
        throw new ApiError(httpStatusCodes.INTERNAL_SERVER_ERROR)
    }
    const conn = await mongoose.connect(MONGO_URI);

} catch (error) {
    
}

}