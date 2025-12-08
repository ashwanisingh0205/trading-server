import express from "express";
import 'express-async-errors';
import dotenv from "dotenv";

import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import cors from "cors";
import notfound from "./middleware/not-found.js";

// import {createServer} from "http";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import router from "./routes/auth.js";
import marcRouter from "./routes/marc.js";
import connectDB from "./config/config.js";
import errorHandler from "./middleware/error-handler.js";
dotenv.config();

const _filename=fileURLToPath(import.meta.url);
const _dirname=dirname(_filename);




const app=express();

// Middlewares
app.use(cors({
  origin: 'http://localhost:3000', // Allow frontend on port 3000
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.get("/",(req,res)=>{
    res.send('<h1>Trading API</h1><a href="/api-docs">Documents</a>');
});

// Swagger documents api
app.use("/api-docs",swaggerUi.serve,swaggerUi.setup(YAML.load(join(_dirname,"./docs/swagger.yaml"))));

//Routes
app.use("/auth",router);
app.use('/marc',marcRouter);



// Error handling middlewares (must be after routes)
app.use(notfound);
app.use(errorHandler);

const start=async()=>{
    try {
        await connectDB(process.env.MONGODB_URI);
    let port=process.env.PORT || 4000;
    app.listen(port,()=>{
        console.log(`Server is running on port http://localhost:${port}`);
        console.log(`API endpoints available at http://localhost:${port}/marc/*`);
    });
        
    } catch (error) {
        console.log(error);
    }
}
start();