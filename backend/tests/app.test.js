
const request = require('supertest');

jest.mock('../src/models/Material', () => ({
  create: jest.fn()
}));

const Material = require('../src/models/Material');
const app = require('../src/app');

describe('AI Study Assistant API Tests', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 1. Health API
  test('Health API should return status 200', async () => {
    const response = await request(app)
      .get('/api/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  // 2. Upload API
  test('Upload API should accept a TXT file', async () => {
    Material.create.mockResolvedValue({
      _id: 'test-material-123'
    });

    const response = await request(app)
      .post('/api/materials/upload')
      .attach(
        'material',
        Buffer.from(
          'Photosynthesis is the process by which green plants prepare food using sunlight. Chlorophyll absorbs light energy.',
          'utf8'
        ),
        'sample.txt'
      );

    expect(response.statusCode).toBe(200);
    expect(response.body.filename).toBe('sample.txt');
    expect(response.body.text).toContain('Photosynthesis');
    expect(Material.create).toHaveBeenCalled();
  });

  // 3. Chat API
  test('Chat API should reject an empty question', async () => {
    const response = await request(app)
      .post('/api/assistant/chat')
      .send({
        question: '',
        material: 'Sample study material'
      });

    expect(response.statusCode).toBe(400);
  });

  // 4. Notes API
  test('Notes API should reject empty material', async () => {
    const response = await request(app)
      .post('/api/study/notes')
      .send({
        topic: 'Photosynthesis',
        material: ''
      });

    expect(response.statusCode).toBe(400);
  });

  // 5. Quiz API
  test('Quiz API should reject empty material', async () => {
    const response = await request(app)
      .post('/api/study/quiz')
      .send({
        material: ''
      });

    expect(response.statusCode).toBe(400);
  });

});
