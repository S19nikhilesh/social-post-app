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

describe('POST /api/auth/signup', () => {
  it('should create a new user and return a token', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      username: 'rahul',
      email: 'rahul@test.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('rahul@test.com');
  });
});

describe('POST /api/auth/login', () => {
  const createUser = async () => {
    await request(app).post('/api/auth/signup').send({
      username: 'rahul',
      email: 'rahul@test.com',
      password: 'password123',
    });
  };

  it('should return token with valid credentials', async () => {
    await createUser();

    const res = await request(app).post('/api/auth/login').send({
      email: 'rahul@test.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('rahul@test.com');
  });

  it('should return 401 with wrong password', async () => {
    await createUser();

    const res = await request(app).post('/api/auth/login').send({
      email: 'rahul@test.com',
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(401);
  });

  it('should return 401 with non-existent email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@test.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(401);
  });
});