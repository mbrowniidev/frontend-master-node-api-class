import request from 'supertest'
import app from '../src/server.ts'
import env from '../env.ts'
import { cleanupDatabase, createTestHabit, createTestUser } from './setup/dBHelpers.ts'

describe('Authentication Endpoints', () => {
  afterEach(async () => {
    await cleanupDatabase()
  })

  describe('POST /api/auth/register', () => {
    it('should register a new user with valid data', async () => {
        const userData = {
            email: 'test-user@email.com',
            password: 'pass',
            username: 'user',
            firstName: 'blah',
            lastName: 'blurg'
        }

        const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201)

        expect(response.body).toHaveProperty('user')
        expect(response.body).toHaveProperty('token')
        expect(response.body.user).not.toHaveProperty('password')
    })
  })

  describe('POST /api/auth/login' , () => {
    it('should login with valid credentials', async () => {
        const testUser = await createTestUser();

        const token = testUser.token

        const credentials = {
            email: testUser.user.email,
            password: testUser.rawPassword
        }

        const response = await request(app)
        .post('/api/auth/login')
        .send(credentials)
        .expect(201)

        expect(response.body.user.id).toEqual(testUser.user.id)
        expect(response.body).toHaveProperty('token')
        expect(response.body.user).not.toHaveProperty('password')
    })
  })
})