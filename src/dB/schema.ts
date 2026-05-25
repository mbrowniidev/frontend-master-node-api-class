import {
    // how you make your table
    pgTable, 
    // makes uuids primary keys
    uuid,
    // lets you set limit on length of data
    varchar,
    text,
    timestamp,
    integer,
    boolean
}from 'drizzle-orm/pg-core'
// make m2m (many to many) tables
import { relations } from 'drizzle-orm'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'


// export drizzle table to use in code
export const users = pgTable('users', {
    // key 'id' is what ORM calls your column, what you pass as parameter is what dB will call it 
    // typically you keep them the same
    // defaultRandom - make it random
    id: uuid('id').primaryKey().defaultRandom(),
    // notNull means it  isn't optional
    // unique() - give it an index - no two emails can be the same in the dB
    email: varchar('email', { length: 255}).notNull().unique(),
    username: varchar('username', { length: 40}).notNull(),
    password: varchar('password', { length: 255}).notNull(),
    // using snake case for first_name b/c. that's what db engineers usually do
    firstName: varchar('first_name', { length: 20}).notNull(),
    lastName: varchar('last_name', {length: 50}).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull()
})

export const habits = pgTable('habits', {
    id: uuid('id').primaryKey().defaultRandom(),
    // this is a foreignkey
    // must be same TYPE as the primary key you're referencing - for this example
    // userId makes to users.id which is a uuid
    // references make it a foreign key and you tell it what to reference (users.id)
    // this is just creating the foriegn key, it is NOT creating the relation btwn the tables
    // that work is done via the 'habitRelations' done further down
    userId: uuid('user_id').references(() => users.id, {
        // if users.id is deleted, do the same thing ('cascade')
        onDelete: 'cascade'
    // cannot create habit without associating it with a user
    }).notNull(),
    name: varchar('name', { length: 100}).notNull(),
    // text lets it be as logn as they want
    description: text('description'),
    // could use enums here
    frequency: varchar('frequency').notNull(),
    //default() - sets default value
    targetCounts: integer('target_count').default(1),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull()
})

export const entries = pgTable('entries', {
    id: uuid('id').primaryKey().defaultRandom(),
    habitId: uuid('habit_id').references(() => habits.id, {
        onDelete: 'cascade'
    }).notNull(),
    completion: timestamp('completion').defaultNow().notNull(),
    note: text('note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
})

// makign many to many relationship
export const tags = pgTable('tags', {
        id: uuid('id').primaryKey().defaultRandom(),
        name: varchar('name', {length: 50}).notNull(),
        color: varchar('color', { length: 7}).default('#6b7280'),
        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull()
})

// its point is join two tables together - habits and tags
export const habitTags = pgTable('habitTags', {
        id: uuid('id').primaryKey().defaultRandom(),
        habitId: uuid('habit_id').references(() => habits.id, {
            onDelete: 'cascade'
        }).notNull(),
        tagId: uuid('tag_id').references(() => tags.id, {
            onDelete: 'cascade'
        }),
        createdAt: timestamp('created_at').defaultNow().notNull()
})

// table to table 
// user is one to many so use 'many' (one user to many habits)
// if you query user you get habits
// b/c of this and in habits you added refernces to habit
export const userRelations = relations(users, ({many}) => ({
    habits: many(habits),
}))

// habits has one to many and many to many
// one user per habit
// using the 'habits' table
export const habitRelations = relations(habits, ({one,many}) => ({
    // on habits table I want to add a new field called user
    // that can only have 1 user
    // using the 'users' table
    user: one(users, {
        // telling the dB the fields that link them
        // you're telling the dB that on habits, there is a userId field which IDs which user
        fields: [habits.userId],
        // you're telling the dB that habits.userId should match the field users.id
        references: [users.id]
    }),
    entries: many(entries),
    habitTags: many(habitTags)
}))

// entries can only have one habit so it is one to one
export const entriesRelations = relations(entries, ({one}) => ({
    habit: one(habits, {
        fields: [entries.habitId],
        references: [habits.id]
    })
}))

// tag can have many habits
// and habits can have many tags and thus many to many
export const tagsRelations = relations(tags, ({many}) => ({
    habits: many(habits)
}))

// only one habit with one tag IN THE CONTEXT OF THE HABITTAGS TABLE
// if we were referencing the tags table to habits table it woudl be many to many
// but we made the habittags table to connect them which means it is one to one
export const habitTagsRelations = relations(habitTags, ({one}) => ({
    // create field 'habit'
    // in our table we pull together habit and tag so starting with 'habits' table
    // our habitTag table has a habitId field that references the 'habits' table's field of 
    // 'habits.id'
    habit: one(habits, {
        fields: [habitTags.habitId],
        references: [habits.id]
    }),

    tag: one(tags, {
        fields: [habitTags.tagId],
        references: [tags.id] 
    })
}))

// $inferSelect = always be a createdAt, updatedAt etc etc
// $inferInsert = doesn't have createdAt, updatedAt 

// making TS type whose fields will be the same as users table
// by using typeof & $inferSelect
export type User = typeof users.$inferSelect

// looking above - we see that $inferInsert means that we are inserting data
// so we can't expect fields like createdAt, updatedAt to exist
// (as you can see if you highlight over inferInsert - they are optional(?) )
// use this to typecheck req.body for authentication
export type NewUser = typeof users.$inferInsert

export type Habit = typeof habits.$inferSelect

export type NewHabit = typeof habits.$inferInsert

export type Entry = typeof entries.$inferSelect

export type Tag = typeof tags.$inferSelect

export type HabitTag = typeof habitTags.$inferSelect


// where you have a function to create a user
// you can use the user's schema t0 validate things at runtime
export const insertUserSchema = createInsertSchema(users);
// if querying a user, you would see new things and check 
// that the object you selected at runtime
export const selectUserSchema = createSelectSchema(users);

export const insertHabitSchema = createInsertSchema(habits);