import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

const createUserAndGetToken = async () => {
  const res = await request(app).post('/api/auth/signup').send({
    username: 'rahul',
    email: 'rahul@test.com',
    password: 'password123',
  });
  return res.body.token;
};

describe('POST /api/posts', () => {
  it('should create a post when authenticated with text', async () => {
    const token = await createUserAndGetToken();

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'Hello world, my first post!' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.text).toBe('Hello world, my first post!');
    expect(res.body.username).toBe('rahul');
  });

  it('should return 401 when no token is provided', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ text: 'This should fail without auth' });

    expect(res.statusCode).toBe(401);
  });

  it('should return 400 when both text and image are empty', async () => {
    const token = await createUserAndGetToken();

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.statusCode).toBe(400);
  });
});