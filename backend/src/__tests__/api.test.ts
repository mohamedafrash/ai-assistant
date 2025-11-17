import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../app';
import connectDB from '../config/db';

let mongo: MongoMemoryServer;

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    process.env.JWT_SECRET = 'test-secret';
    process.env.OPENAI_API_KEY = 'test-api-key';

    await connectDB();
});

afterEach(async () => {
    if (mongoose.connection.readyState === 1) {
        const db = mongoose.connection.db;
        if (db) {
            await db.dropDatabase();
        }
    }
});

afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
    }
    if (mongo) {
        await mongo.stop();
    }
});

describe('Auth API', () => {
    it('signs up and logs in a user', async () => {
        const email = 'test@example.com';
        const password = 'password123';

        const signupRes = await request(app)
            .post('/api/auth/signup')
            .send({ email, password })
            .expect(201);

        expect(signupRes.body.token).toBeDefined();

        const loginRes = await request(app)
            .post('/api/auth/login')
            .send({ email, password })
            .expect(200);

        expect(loginRes.body.token).toBeDefined();
        expect(loginRes.body.user.email).toBe(email);
    });
});

describe('Formulas API', () => {
    it('evaluates a valid formula and returns a result', async () => {
        const email = 'formula@example.com';
        const password = 'password123';

        const signupRes = await request(app)
            .post('/api/auth/signup')
            .send({ email, password })
            .expect(201);

        const token = signupRes.body.token as string;

        const res = await request(app)
            .post('/api/formulas/evaluate')
            .set('Authorization', `Bearer ${token}`)
            .send({
                expression: '2 * (a + b)',
                variables: { a: 2, b: 3 },
                persist: true,
            })
            .expect(200);

        expect(res.body.result).toBe(10);
        expect(res.body.formula).toBeTruthy();
    });

    it('returns 400 for invalid expression', async () => {
        const email = 'formula2@example.com';
        const password = 'password123';

        const signupRes = await request(app)
            .post('/api/auth/signup')
            .send({ email, password })
            .expect(201);

        const token = signupRes.body.token as string;

        const res = await request(app)
            .post('/api/formulas/evaluate')
            .set('Authorization', `Bearer ${token}`)
            .send({
                expression: '2 * (',
            })
            .expect(400);

        expect(res.body.message).toBe('Invalid expression');
    });
});

describe('Variables API', () => {
    it('returns stats after formulas with variables are created', async () => {
        const email = 'vars@example.com';
        const password = 'password123';

        const signupRes = await request(app)
            .post('/api/auth/signup')
            .send({ email, password })
            .expect(201);

        const token = signupRes.body.token as string;

        await request(app)
            .post('/api/formulas/evaluate')
            .set('Authorization', `Bearer ${token}`)
            .send({
                expression: 'a + b',
                variables: { a: 1, b: 2 },
                persist: true,
            })
            .expect(200);

        const statsRes = await request(app)
            .get('/api/variables/stats')
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(statsRes.body.totalVariables).toBeGreaterThan(0);
        expect(statsRes.body.totalFormulasWithVariables).toBeGreaterThan(0);
    });

    it('returns 400 when exporting CSV with no variable data', async () => {
        const email = 'novars@example.com';
        const password = 'password123';

        const signupRes = await request(app)
            .post('/api/auth/signup')
            .send({ email, password })
            .expect(201);

        const token = signupRes.body.token as string;

        const res = await request(app)
            .get('/api/variables/export/excel')
            .set('Authorization', `Bearer ${token}`)
            .expect(400);

        expect(res.body.message).toBe('No variable data available to export');
    });
});

describe('Chat API', () => {
    it('creates a conversation and stores assistant reply (OpenAI mocked)', async () => {
        const email = 'chat@example.com';
        const password = 'password123';

        const signupRes = await request(app)
            .post('/api/auth/signup')
            .send({ email, password })
            .expect(201);

        const token = signupRes.body.token as string;

        const originalFetch = global.fetch;
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                choices: [{ message: { content: 'Hello from test assistant' } }],
            }),
            text: async () => '',
        });

        const res = await request(app)
            .post('/api/chat')
            .set('Authorization', `Bearer ${token}`)
            .send({ message: 'Hi' })
            .expect(200);

        const messages = res.body.messages as { role: string; content: string }[];
        expect(messages.some((m) => m.role === 'assistant')).toBe(true);

        global.fetch = originalFetch;
    });
});
