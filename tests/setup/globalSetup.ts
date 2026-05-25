import { execSync } from "child_process";
import db from "../../src/dB/connection.ts";
import { users, habits, entries, tags, habitTags } from '../../src/dB/schema.ts'

import { sql } from "drizzle-orm";

export default async function setup() {
    console.log('setting up test db');

    try {
        // drop dBs aka remove existing data and relationships
        await db.execute(sql`DROP TABLE IF EXISTS ${entries} CASCADE`)
        await db.execute(sql`DROP TABLE IF EXISTS ${users} CASCADE`)
        await db.execute(sql`DROP TABLE IF EXISTS ${habits} CASCADE`)
        await db.execute(sql`DROP TABLE IF EXISTS ${tags} CASCADE`)
        await db.execute(sql`DROP TABLE IF EXISTS ${habitTags} CASCADE`)

        //push latest schema to dB schema
        console.log('pushing schema using drizzle kit')
        // execSync lets you run node commands in JS
        // not using 'env' from file b/c that's for the APP, not TESTS
        // --url - url of dB
        // --schema - path to find schema for dB -- path is from base of the project
        // --dialect - what kind of dB are we using
        execSync(`npx drizzle-kit push --url="${process.env.DATABASE_URL}" --schema="./src/dB/schema.ts" --dialect=postgresql`,
            { 
                // stdio - child-process opens new terminal in background, 'inherit' tells it that we want to see its logs in our terminal
                stdio: 'inherit',
                // cws = current working directory, cwd() - the one I am in when I run this command
                cwd: process.cwd()})
        
        console.log('Test DB created')
    } catch (e) {
        console.log('something failed setting up test db ', e)
        throw e
    }

    // this is your cleanup function - runs after your tests complete
    return async () => {
        try {
            // drop dBs
        await db.execute(sql`DROP TABLE IF EXISTS ${entries} CASCADE`)
        await db.execute(sql`DROP TABLE IF EXISTS ${users} CASCADE`)
        await db.execute(sql`DROP TABLE IF EXISTS ${habits} CASCADE`)
        await db.execute(sql`DROP TABLE IF EXISTS ${tags} CASCADE`)
        await db.execute(sql`DROP TABLE IF EXISTS ${habitTags} CASCADE`)

        process.exit(0)
        } catch (e) {

        }
    }
}