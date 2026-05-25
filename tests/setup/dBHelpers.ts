import {db } from '../../src/dB/connection.ts'
import { users, habits, entries, tags, type NewUser, type NewHabit} from '../../src/dB/schema.ts'
import { generateToken } from '../../src/utils/jwt.ts'
import { hashPassword } from '../../src/utils/password.ts'

// create test user
// Partial - makes things optional
// empty object is the default
export const createTestUser = async (userData: Partial<NewUser> = {}) => {
    const defaultData = {
        // each user needs to be unique so you need to use Date() and/or Math()
        email: `test-${Date.now()-Math.random()}@example.com`,
        username: `test-${Date.now()}`,
        password: `ps-${Math.random()}`,
        firstName: 'first',
        lastName: 'last',
        ...userData
    }

    const hashedPassword = await hashPassword(defaultData.password)
    const [user] = await db.insert(users).values({
        ...defaultData,
        password: hashedPassword
    }).returning()

    const token = generateToken({
        id: user.id,
        email: user.email,
        username: user.username
    })

    // return rawPassword b/c we are going to want to test logging in
    return { token, user, rawPassword: defaultData.password}
}

export const createTestHabit = async (userId: string, habitData: Partial<NewHabit> = {}) => {
    const defaultData = {
        name: `test-habit-${Math.random()}`,
        description: 'description',
        targetCount: '1',
        frequency: 'daily',
        ...habitData
    }

    const [habit] = await db.insert(habits).values({
        userId,
        ...defaultData,
    }).returning()

    return habit
}

export const cleanupDatabase = async () => {
    await db.delete(entries)
    await db.delete(habits)
    await db.delete(users)
    
}