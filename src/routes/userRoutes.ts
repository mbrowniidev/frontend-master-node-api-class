import { Router } from 'express'
import { authenticateToken } from '../middleware/auth.ts';

const router = Router()

router.use(authenticateToken)

router.get('/users', (req,res) => {
    res.json({
        message: 'users'
    }).status(200);
})

// wildcard on each REST method must be at bottom b/c it will catch this first
router.get('/:id', (req,res) => {
    res.json({
        message: 'got user'
    }).status(200)
})

// admin access uses POST to create user

// make a new user but goes usual route
router.put('/:id', (req,res) => {
    res.json({
        message: 'updated user'
    }).status(200)
})

router.delete('/:id', (req,res) => {
        res.json({
        message: 'user deleted'
    }).status(200)
})

export default router;