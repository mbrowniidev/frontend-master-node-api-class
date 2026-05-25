import  {db } from './connection.ts'
import { users, habits, entries, tags, habitTags } from './schema.ts'

const seed = async () => {
    console.log('starting seed script')

    try { 
        console.log('Clearing existing data...')
        //FUTURE _ coud make a loop to do this
        await db.delete(entries)
        await db.delete(users)
        await db.delete(habits)
        await db.delete(tags)
        await db.delete(habitTags)

        console.log('creating demo users')
        // users is table you want to insert
        // values takes an array of objects you want to insert
        // [demoUser] = returning returns an array, this syntax is taking the first
        // thing in the array and setting it to the variable demoUser
        const [demoUser] = await db.insert(users).values([{
            email: 'demo@demo.com',
            password: 'kitten',
            username: 'sweety',
            firstName: 'Hello',
            lastName: 'Goodbye'
        }]).returning()

        console.log('creating tags')

        const [healthTag] = await db.insert(tags).values([{
            name: 'health',
            color: '#f2a3d7'
        }]).returning()

        console.log('health tag done')

                    // we do this b/c habits must be associated with a user
        const [exerciseHabit] = await db.insert(habits).values({
            userId: demoUser.id,
            name: 'exercise',
            description: 'exercise stuff',
            frequency: 'daily',
            targetCounts: 7
        }).returning()

        console.log('exercise habit done')

        // habittags associates habit with tag
        await db.insert(habitTags).values([{
            habitId: exerciseHabit.id,
            tagId: healthTag.id
        }]).returning()

        console.log('adding completion entries')

        const today = new Date()
        // setting hours for date
        today.setHours(12,0,0,0)

        for (let i = 0; i < 7; i++) {
            const date = new Date(today)
            // going back i amount of days
            date.setDate(date.getDate() - i)
            await db.insert(entries).values({
                habitId: exerciseHabit.id,
                completion: date,
            })
        }
        
        console.log('db seeded')
        console.log(`${demoUser.firstName} ${demoUser.email} ${demoUser.password}`)
    } catch (e) {
        console.log('db seed error')
        console.log(e)
        process.exit(1) // or throw new. Error
    }
}

// checking where the seed function is run
// import.meta.url tells you where this is being run from
// file://${proces.argv[1]} -- when you run command from terminal - everything is added to argv array based on spaces between them
// so b/c our command says 'node seed.ts' then process.argv[1] == seed.ts
if (import.meta.url ===  `file://${process.argv[1]}`) {
    seed()
    .then(() => process.exit(0))
    .catch((e) => process.exit(1))
}

export default seed