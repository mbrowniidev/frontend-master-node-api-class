
import express from 'express';
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan';

import authRoutes from './routes/authRoutes.ts';
import userRoutes from './routes/userRoutes.ts';
import habitRoutes from './routes/habitRoutes.ts';
import { isTest } from '../env.ts';
import { errorHandler } from './middleware/errorHandler.ts';

const app = express();

// security for BE
app.use(helmet());

// CORS - enable everything 
app.use(cors());

// ensures when you do POST with JSON, it allows you to access req.body as JSON rather than Buffer
app.use(express.json())

// will match query string to content-type you specify in the header and thus parse encoded characters correctly
app.use(express.urlencoded({ extended: true}))

//
app.use(morgan('dev', () => {
    // skip logs when testing
    skip: () => isTest()
}))
app.get('/health', (req,res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'API Health Check'
    })
});

// app.use mounts authRoutes paths to '/api/path/' - decouples routes  (/user/:id) from registration path (/api/user)
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/habits', habitRoutes);

// is at the bottom b/c we want it to be the global error handler
app.use(errorHandler)

// allows you to import as named import
export { app }

// allows you to import it and rename it as you want -- you can do both
export default app;