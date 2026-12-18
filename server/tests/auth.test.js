const request = require('supertest');
const app = require('../app');

describe('Authentication API', () => {
  it('returns 401 when the JWT token is missing', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Not authorized, token missing');
  });

  it('returns 401 when the JWT token is invalid', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-valid-jwt');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid or expired token');
  });

  it('returns 400 when registration input is invalid', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: '123',
      role: 'admin',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: 'Validation failed',
      errors: expect.arrayContaining([
        expect.objectContaining({ field: 'name', message: 'Name is required' }),
        expect.objectContaining({ field: 'email', message: 'Valid email is required' }),
        expect.objectContaining({
          field: 'password',
          message: 'Password must be at least 6 characters',
        }),
        expect.objectContaining({ field: 'role', message: 'Role must be patient or doctor' }),
      ]),
    });
  });
});
