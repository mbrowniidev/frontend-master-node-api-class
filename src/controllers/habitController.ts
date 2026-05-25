import type {Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.ts'
import { db } from '../dB/connection.ts'
import { habits, entries, habitTags } from '../dB/schema.ts'
import { eq, and, desc, inArray } from 'drizzle-orm'


export const createHabit = async (req: AuthenticatedRequest,  res: Response) => {
    try {
        const { name, description, frequency, targetCounts, tagIds } = req.body
        const id = req.user!.id

        // tx ensures it is all or nothing for db Write
        // transactions are necessary for ACID dBs
        const result = await db.transaction(async (tx) => {
            console.log(id)
            const [newHabit] = await tx.insert(habits).values({
                userId: id,
                name,
                description,
                frequency,
                targetCounts,
            }).returning()

            // ids of tags you alrady created and have ids
            // will be in an array
            // could do on input validation middleware as well
            if (tagIds && tagIds.length > 0) {
                // map over each tagId
                // on many to many table we need create tagId/habitId and insert into dB
                const habitTagValues = tagIds.map((tagId) => {
                    // associate new habit we just created
                    habitId: newHabit.id,
                    // with each tagId we passed in
                    tagId
                })

                // insert them into the habitTags table
                await tx.insert(habitTags).values(habitTagValues)
            }

            // with db.transaction, whatever you return at the end
            // is what the value of the const will be
            // result = newHabit
            return newHabit
        })

        res.status(201).json({
            message: 'Habit created',
            habit: result
        })
    } catch (e) {
        console.log('create habit error');
        res.status(500).json({
            message: 'unable to create habit'
        })
    }
}

export const getAllHabits = async (req: AuthenticatedRequest, res: Response) => {
    try {
        // habits => habitTags <= tags -- habitTags is how we figure out what tags each habit has
        // grabbing all user habits with tags
        const userHabitsWithTags = await db.query.habits.findMany({
            // habits with the userID in dB match the Authenticated User Id
            where: eq(habits.userId, req.user!.id),
            // get all associated habits with this
            // b/c we have table habitTags -  that joins habits and tags
            with : {
                // on habitTag table
                habitTags: {
                    with: {
                        // this means includes this field, we JUST want tag (and not 'habit' field)
                        tag:true
                    }
                }
            },
            // newest ones at top
            orderBy: [desc(habits.createdAt)]
        })

        // this is a transform fxn, would want to do this on the dB level - not here
        // transform output to make it cleaner - we want a flat object
        // loop over what was returned using map which returns an array
        // for each habit
        // create new object
        const habitsWithTags = userHabitsWithTags.map((habit) =>({
            // pass back all the info
            ...habit,
            // add on this key value of tags associated with each habit: [tag, tag, tag]
            tags: habit.habitTags.map(habitTag => habitTag.tag),
            // when you send undefined back to the client
            // it excludes it from what the client receives - aka removes object
            // removing habitTags from the 'habit' returned when the client runs JSON.stringify()
            habitTags: undefined
        }) )

        res.json({
            habits: habitsWithTags
        }).status(200)

        // ALTERNATIVE OPTION:
        // const allHabits = await db.select()
        //     .from(habits) 
        //     .leftJoin(habitTags, eq(habits.id, habitTags.habitId)) 
        //     .leftJoin(tags, eq(habitTags.tagId, tags.id)) 
        //     .where(eq(habits.userId, userId));
        
        // create a column in result set with array of rows collapsed by the group
        // const allHabits = await db .select({ habit: habits, tags: sqlarray_agg(${tags}), }) 
        //     .from(habits) 
        //     .leftJoin(habitTags, eq(habits.id, habitTags.habitId)) 
        //     .leftJoin(tags, eq(habitTags.tagId, tags.id)) 
        //     .where(eq(habits.userId, userId)) 
        //     .groupBy(habits.id) 
        //     .orderBy(desc(habits.createdAt));

    } catch(e) {
        console.log('Get habit error ', e);
        res.status(500).json({
            message: 'unable to get habit'
        })
    }
}

// could type Request but would need to add in a generic to type the 'id' param
export const updateHabit = async (req:AuthenticatedRequest, res:Response) => {
    try {
        const id = req.params.id
        // seperate tagIds from the rest of the req.body (updates) 
        // b/c the habits table has no idea about tagIds - we get those from the
        // habitTags table
        const { tagIds, ...updates } = req.body

        const result = await db.transaction(async (tx) => {
            // go to habits table
            // call set() - apply the changes you give it, NOT overwrrite the entire object
            const [updatedHabit] = await tx.update(habits).set({
                ...updates,
                // updateU updatedAt to now
                updatedAt: new Date(),
            })
            // use and() b/c we want multiple equals check
            //habitIds need to match
            .where(and(eq(habits.id, id), 
            //nAND user needs to own this habit
            // QUESTION: why req.user! ? shouldn't the req.user be valid
            // if the incoming request is AuthenticatedRequest?
            eq(habits.userId, req.user!.id)) )
            .returning()

        // if there is no habit, just end it
        if (!updateHabit) {
            res.status(401).end()
        }

        // so you sent up some tagID
        if (tagIds !== undefined) {
            // delete all entries in habitTags table where habitId matches the id in the params
            await tx.delete(habitTags).where(eq(habitTags.habitId, id))
            // if tagIds has length, we want to associate them with the habit we're updating
            if (tagIds.length > 0) {
                // creates array of objects with new information
                const habitTagValues = tagIds.map((tagId) => ({
                    habitId: id,
                    tagId
                }))
                // insert those objects into the habitTags table
                await tx.insert(habitTags).values(habitTagValues)
            }
        }
        return updatedHabit
        })

        res.json({
            message: 'habit updated',
            habit: result
        })

    } catch (e) {
        console.log('update habit error');
        res.status(500).json({
            message: 'fail to update habit'
        })
    }
}