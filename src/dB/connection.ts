import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';
import { env, isProd } from '../../env.ts'
//creates singleton - makes a cache of this value
import { remember } from '@epic-web/remember';

const createPool = () => {
    return new Pool({
        connectionString: env.DATABASE_URL
    })
}

let client 

// b/c in prod we aren't hot reloading so we just need to make the connection and run it
if (isProd()) {
    client = createPool()
} else {
    // remember sets it on global object
    client = remember('dbPool', () => createPool())
}

export const db = drizzle({
    client, schema
})

export default db

// FUTURE: how to optimize this for production?
// FUTURE: hwo to use service database? service db don't need pool b/c it is http based