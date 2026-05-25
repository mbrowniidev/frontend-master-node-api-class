import { createTestUser, createTestHabit, cleanupDatabase} from "./setup/dBHelpers.ts";

describe('testing setup', () => {
    test('should connect to test db', async () => {
        const { user, token } = await createTestUser();

        expect(user).toBeDefined()

        await cleanupDatabase()
    })
})