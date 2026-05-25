import type { Request, Response, NextFunction } from "express";
import { verifyToken, type JWTPayload } from "../utils/jwt.ts";

// attach user to request object
export interface AuthenticatedRequest extends Request {
    // QUESTION: why is this optional??
    user?: JWTPayload
}

export const authenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        // check header for bearer token
        const authHeader = req.headers['authorization']
        // get actual jwt from value
        // use split()[1] becasue token is string that starts like this: 'Bearer <token>'
        // so we split at that first space so we get the string of the token alone
        const token = authHeader && authHeader.split(' ')[1]
        
        // it not verified
            if (!token) {
                // kick them back
                return res.status(401).json({
                    error: 'Bad Request'
                })
            }
            // if verified 
                // attach to req.user

            const payload = await verifyToken(token)
            // add user to req because routes that use this middleware
            // will now know who this user is by checking req.user
            req.user = payload 
            next()
                
    } catch (e) {
        return res.status(403).json({
            error: 'Forbidden'
        })
    }
}