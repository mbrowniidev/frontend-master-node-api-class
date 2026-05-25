// this file type checks env variables
// checks that all required ENV needed are there 
// and defaults for ones that are not required

import { env as loadEnv } from 'custom-env';
import { z } from 'zod';

// checks env and if not around, it is running on dev
// process.env - how you get env names on NodeJS
process.env.APP_STAGE = process.env.APP_STAGE || 'dev'

const isProduction = process.env.APP_STAGE === 'production';
const isDevelopment = process.env.APP_STAGE === 'dev'
const isTesting = process.env.APP_STAGE === 'test'

if (isDevelopment) {
    loadEnv() // loads this from .env
} else if (isTesting) {
    loadEnv('test') // loads env.test - it knows to look for env.[name]
} // no prod because those variables are usually held on host environment, not on your computer

const envSchema = z.object({
    NODE_ENV: z.enum(['test', 'production', 'developement']).default('developement'),
    APP_STAGE: z.enum(['test', 'production', 'dev']).default('dev'),
    // b/c every env starts as string
    PORT: z.coerce.number().positive().default(3000),
    DATABASE_URL: z.string().startsWith('postgresql://'),
    JWT_SECRET: z.string().min(32, 'JWT secret must be 32 char long'),
    // sets jwt expiration length
    JWT_EXPIRES_IN: z.string(),
    // cryting passwords
    BCRYPT_ROUNDS: z.coerce.number().min(10).max(20)
})

// z.infer takes a generic -- passing argument (envSchema) to a type (typeof)
export type Env = z.infer<typeof envSchema>

let env:Env

try {
    env = envSchema.parse(process.env)
} catch (error) {
    if(error instanceof z.ZodError) {
        console.log('Invalid Zod issue');
        // stringify means it won't flatten super deep objects
        // putting 2 means it will use tabs when printing it out rather than long line
        const zodError = z.treeifyError(error)
        console.error(JSON.stringify(zodError, null, 2));

        error.issues.forEach(err => {
            // give us the path for the error that fails out
            const path = err.path.join(".")
            console.log(`${path}: ${err.message}`)
        })


    // kills the server!
    process.exit(1)
    }
    throw error;
}

// using these in other code means you can assume that all your env variable are good
export const isProd = () => env.APP_STAGE === 'production';
export const isDev = () => env.APP_STAGE === 'dev'
export const isTest =() =>  env.APP_STAGE === 'test'

// export things
export { env }
export default env