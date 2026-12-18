const jwt = require('jsonwebtoken');
const request = require('supertest');

jest.mock('../models/User', () => ({
  findById: jest.fn(),
}));

jest.mock('../models/CheckIn', () => ({
  create: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
}));

const User = require('../models/User');
const CheckIn = require('../models/CheckIn');
const needsAttention = require('../utils/needsAttention');
const app = require('../app');

process.env.JWT_SECRET = 'careloop-test-secret';

describe('needsAttention', () => {
  it('does not flag values below both boundaries', () => {
    expect(needsAttention({ painLevel: 6, temperature: 37.9 })).toBe(false);
  });

  it('flags pain level exactly at the boundary', () => {
    expect(needsAttention({ painLevel: 7, temperature: 37.9 })).toBe(true);
  });

  it('does not flag and then flags temperature at the boundary', () => {
    expect(needsAttention({ painLevel: 6, temperature: 37.999 })).toBe(false);
    expect(needsAttention({ painLevel: 6, temperature: 38 })).toBe(true);
  });

  it('uses OR logic when either measurement needs attention', () => {
    expect(needsAttention({ painLevel: 7, temperature: 36 })).toBe(true);
    expect(needsAttention({ painLevel: 4, temperature: 38 })).toBe(true);
  });
});

describe('POST /api/checkins', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 400 for an invalid pain level and does not create a check-in', async () => {
    const patient = { _id: 'patient-id', role: 'patient' };
    User.findById.mockResolvedValue(patient);
    const token = jwt.sign({ id: patient._id }, process.env.JWT_SECRET);

    const response = await request(app)
      .post('/api/checkins')
      .set('Authorization', `Bearer ${token}`)
      .send({
        painLevel: 11,
        temperature: 36,
        medicationTaken: true,
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: 'painLevel',
          message: 'Pain level must be 1-10',
        }),
      ])
    );
    expect(CheckIn.create).not.toHaveBeenCalled();
  });

  it('creates a check-in with the attention flag from the boundary rules', async () => {
    const patient = { _id: 'patient-id', role: 'patient' };
    User.findById.mockResolvedValue(patient);
    CheckIn.create.mockImplementation(async (data) => ({ _id: 'checkin-id', ...data }));
    const token = jwt.sign({ id: patient._id }, process.env.JWT_SECRET);

    const response = await request(app)
      .post('/api/checkins')
      .set('Authorization', `Bearer ${token}`)
      .send({
        painLevel: 7,
        temperature: 38,
        medicationTaken: false,
      });

    expect(response.status).toBe(201);
    expect(CheckIn.create).toHaveBeenCalledWith(
      expect.objectContaining({
        patient: patient._id,
        painLevel: 7,
        temperature: 38,
        flagged: true,
      })
    );
  });

  it('returns 401 when a check-in request has no token', async () => {
    const response = await request(app).post('/api/checkins').send({
      painLevel: 5,
      temperature: 36,
      medicationTaken: true,
    });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Not authorized, token missing');
  });

  it('returns 403 when a non-patient tries to access check-ins', async () => {
    User.findById.mockResolvedValue({ _id: 'doctor-id', role: 'doctor' });
    const token = jwt.sign({ id: 'doctor-id' }, process.env.JWT_SECRET);

    const response = await request(app)
      .get('/api/checkins')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('You do not have permission to do this');
  });
});
