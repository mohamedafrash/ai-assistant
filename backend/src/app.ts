import cors, { type CorsOptions } from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import morgan from 'morgan';

import authRoutes from './routes/auth';
import chatRoutes from './routes/chat';
import formulasRoutes from './routes/formulas';
import variablesRoutes from './routes/variables';

const app = express();

const corsOptions: CorsOptions = {
    origin: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(',').map((origin: string) => origin.trim())
        : true,
    credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/formulas', formulasRoutes);
app.use('/api/variables', variablesRoutes);

app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
        console.error(err);
        res.status(500).json({
            message: 'Internal server error',
        });
    },
);

export default app;
