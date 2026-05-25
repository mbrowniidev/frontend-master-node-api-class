import { Router } from 'express';
import { validateBody, validateParams } from '../middleware/validation.ts';
import {z} from 'zod'
import { authenticateToken } from '../middleware/auth.ts';
import { createHabit, getAllHabits, updateHabit } from '../controllers/habitController.ts';
import { insertHabitSchema } from '../dB/schema.ts';

const router = Router();

// everything below this, on this router, has to run through the middleware
router.use(authenticateToken)

// one way to type create habit schema for checking in middleware
const createHabitSchema = z.object({
    name: z.string(),
    description: z.string().optional(),
    frequency: z.string(),
    targetCount: z.string(),
    tagIds: z.array(z.string()).optional()     
})

// const createHabitSchema = insertHabitSchema.extend({
//     tagIds: z.array(z.string()).optional(), });

const completeParamsSchema = z.object({
    id: z.string()
})

const completeBodySchema = z.object({
    name: z.string()
})

const updateHabitSchema = insertHabitSchema.partial().extend({ tagIds: z.array(z.string()).optional(), });

// no validator here b/c it's a get. requst which means we don't have anything to validate
router.get('/', getAllHabits)

router.get('/:id', (req,res) => {
    res.json({
        message: 'giving you habit'
    })
})

// can use array of middleware so you can have multiple, works left to right
router.post('/', [validateBody(createHabitSchema)], createHabit)

router.delete('/:id', (req,res) => {
    res.json({
        message: 'deleted habit'
    })
})

router.post('/:id/complete', [validateParams(completeParamsSchema), validateBody(completeBodySchema)], (req, res) => {
    res.json({
        message:'completed habit'
    }).status(200);
})

router.patch('/:id',[validateBody(updateHabitSchema)], updateHabit)

export default router;