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

describe('GET /api/posts', () => {
    const createPost = async (token, text) => {
      await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({ text });
    };
  
    it('should return all posts in newest-first order', async () => {
      const token = await createUserAndGetToken();
  
      await createPost(token, 'First post');
      await createPost(token, 'Second post');
      await createPost(token, 'Third post');
  
      const res = await request(app).get('/api/posts');
  
      expect(res.statusCode).toBe(200);
      expect(res.body.posts).toHaveLength(3);
      // Newest first — Third post pehle
      expect(res.body.posts[0].text).toBe('Third post');
      expect(res.body.posts[2].text).toBe('First post');
    });
  
    it('should be accessible without authentication', async () => {
      const token = await createUserAndGetToken();
      await createPost(token, 'Public post');
  
      const res = await request(app).get('/api/posts'); // no token
  
      expect(res.statusCode).toBe(200);
      expect(res.body.posts).toHaveLength(1);
    });
  
    it('should paginate posts with page and limit', async () => {
      const token = await createUserAndGetToken();
  
      await createPost(token, 'Post 1');
      await createPost(token, 'Post 2');
      await createPost(token, 'Post 3');
  
      const page1 = await request(app).get('/api/posts?page=1&limit=2');
      expect(page1.statusCode).toBe(200);
      expect(page1.body.posts).toHaveLength(2);
      expect(page1.body.posts[0].text).toBe('Post 3');
      expect(page1.body.posts[1].text).toBe('Post 2');
  
      const page2 = await request(app).get('/api/posts?page=2&limit=2');
      expect(page2.statusCode).toBe(200);
      expect(page2.body.posts).toHaveLength(1);
      expect(page2.body.posts[0].text).toBe('Post 1');
    });
});

describe('POST /api/posts/:id/like', () => {
    const createPost = async (token, text) => {
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({ text });
      return res.body;
    };
  
    it('should like a post when authenticated', async () => {
      const token = await createUserAndGetToken();
      const post = await createPost(token, 'Like me');
  
      const res = await request(app)
        .post(`/api/posts/${post._id}/like`)
        .set('Authorization', `Bearer ${token}`);
  
      expect(res.statusCode).toBe(200);
      expect(res.body.likes).toHaveLength(1);
      expect(res.body.likes[0].username).toBe('rahul');
    });
  
    it('should unlike a post when same user likes again (toggle)', async () => {
      const token = await createUserAndGetToken();
      const post = await createPost(token, 'Toggle me');
  
      // First like
      await request(app)
        .post(`/api/posts/${post._id}/like`)
        .set('Authorization', `Bearer ${token}`);
  
      // Second like → unlike
      const res = await request(app)
        .post(`/api/posts/${post._id}/like`)
        .set('Authorization', `Bearer ${token}`);
  
      expect(res.statusCode).toBe(200);
      expect(res.body.likes).toHaveLength(0);
    });
  
    it('should return 401 when liking without auth', async () => {
      const token = await createUserAndGetToken();
      const post = await createPost(token, 'No auth like');
  
      const res = await request(app).post(`/api/posts/${post._id}/like`);
  
      expect(res.statusCode).toBe(401);
    });
});

describe('POST /api/posts/:id/comment', () => {
  const createPost = async (token, text) => {
    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ text });
    return res.body;
  };

  it('should add a comment when authenticated', async () => {
    const token = await createUserAndGetToken();
    const post = await createPost(token, 'Comment on me');

    const res = await request(app)
      .post(`/api/posts/${post._id}/comment`)
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'Nice post!' });

    expect(res.statusCode).toBe(201);
    expect(res.body.comments).toHaveLength(1);
    expect(res.body.comments[0].text).toBe('Nice post!');
    expect(res.body.comments[0].username).toBe('rahul');
  });

  it('should return 401 when commenting without auth', async () => {
    const token = await createUserAndGetToken();
    const post = await createPost(token, 'No auth comment');

    const res = await request(app)
      .post(`/api/posts/${post._id}/comment`)
      .send({ text: 'This should fail' });

    expect(res.statusCode).toBe(401);
  });

  it('should return 400 when comment text is empty', async () => {
    const token = await createUserAndGetToken();
    const post = await createPost(token, 'Empty comment test');

    const res = await request(app)
      .post(`/api/posts/${post._id}/comment`)
      .set('Authorization', `Bearer ${token}`)
      .send({ text: '   ' });

    expect(res.statusCode).toBe(400);
  });
});