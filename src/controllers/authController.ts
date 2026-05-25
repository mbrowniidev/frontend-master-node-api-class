import type { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import { db } from '../dB/connection.ts'
import { users } from '../dB/schema.ts'
import { generateToken } from '../utils/jwt.ts'
import { comparePassword, hashPassword } from '../utils/password.ts'
import  {type NewUser}  from '../dB/schema.ts'
import { eq } from 'drizzle-orm'

// handler from Express so get req and res
// for typing Request<type_for_req.params, type_for_req.body, type_for_req.body>
// so we are using any since there aren't any params for this call
export const register  = async (req: Request<any, NewUser, NewUser>,res: Response) => {
    try {
        // destructure things from request body
        const { email, username, password } = req.body
        // we are awaiting b/c we made hashPassword an async fxn for security purposes
        const hashedPassword = await hashPassword(password)

        // insert person into dB
        const [user] = await db.insert(users).values({
            // assuming that nothing else on body needs to be replaced
            ...req.body,
            password: hashedPassword
        })
        // telling dB what you want back - b/c you don't want all things back bc that would include password
        .returning({
            id: users.id,
            email: users.email,
            username: users.username,
            firstName: users.firstName,
            lastName: users.lastName,
            createdAt: users.createdAt
        })

        // if insert is successful we want to sign person in
        const token = await generateToken({
            id: user.id,
            email: user.email,
            username: user.username
        })

        return res.status(201).json({
            message: 'user created',
            user,
            token
        })
    } catch (e) {
        // FUTURE: check for dupliate emails here too

        console.log('registration error', e)
        res.status(500).json({ error: 'Failed to create user'})
    }
}

export const login = async (req:Request, res:Response) => {
    try {
        const { email, password } = req.body
        // have to use [] b/c select returns an array
        // const [user] = await db.select().from(user).where
        
        // find first user where users table field email equals email
        // findFirst doesn't need [user] because it returns the item
        const user = await db.query.users.findFirst({
            // users table email == email
            where: eq(users.email, email)
        })

        // if they don't find them, check inverse ! because it means you can return early
        if (!user) {
            // do logic to show error message or redirect them to signin
            return res.status(401).json({
                message: 'invalid credentials'
            })
            // could make an account for them since there isn't a user there is another option
        }
        
    const isValidPassword = await comparePassword(password, user.password);

        if (!isValidPassword) {
            // FUTURE: this is where you would limit the number of times they would retry
            // to stop brute force attack

            return res.status(401).json({
                message: "Invalid credentials"
            })
        }

        // generate token
        const token = await generateToken({
            id: user.id,
            email: user.email,
            username: user.username
        })
        // cannot return [user] b/c user includes password
        return res.status(201).json({
            mesage: 'login success',
            user : {
                id: user.id,
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                createdAt: user.createdAt
            },
            // FE must hold this in localStorage to send with every request!
            token
        })
    } catch (e) {
        console.error('logging error ', e)
        res.status(501).json({
            message: 'Server error'
        })
    }
}