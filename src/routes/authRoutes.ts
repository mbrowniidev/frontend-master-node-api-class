// subrouter - sits ontop of main

import { Router } from 'express';
import { login, register } from '../controllers/authController.ts'
import { insertUserSchema } from '../dB/schema.ts';
import { validateBody } from '../middleware/validation.ts';
import { z } from 'zod';

const router = Router();

const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(1, 'Password required')
})

// users are a resource, AUTH is NOT a resource

// so we could use a Zod validator here in validateBody that would check
// if an email is an email or username is correct etc etc
// b/c we don't want to do validation at the dB level because that would be too slow!
// could use insertUserSchema.extend() - which would allow us to customize our Zod
// schema at this point
router.post('/register', validateBody(insertUserSchema), register)

router.post('/login', validateBody(loginSchema), login)

export default router;