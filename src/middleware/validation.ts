import type { Request, Response, NextFunction} from 'express';
import { type ZodType, ZodError } from 'zod';

// validate req.body
// middlewares are higher-order aka function that returns a function
// that returns req,res,next
export const validateBody = (schema: ZodType<any>) => {
    return (req: Request, res: Response, next: NextFunction) => {
    // must use try/catch b/c if Zod fails and errors and we do nothing with the error, the server will hang, and thus we must
    // catch all errors
     try {
        const validatedData = schema.parse(req.body)
        // schema parses and could cooerce things/has defaults and thus you want expectations
        // to line up so we reassign 
        req.body = validatedData
        next()
     }  catch(e) {
            // handle Zod error
            if (e instanceof ZodError) {
                return res.status(400).json({
                    error: 'Validation Failed',
                    details: e.issues.map(err => ({
                        field: err.path.join("."),
                        message: err.message
                    }))
                })
            }
            // if the error isn't Zod, call the error handler
            next(e)
     } 
    }
}

// validate req.params
// middlewares are higher-order aka function that returns a function
// that returns req,res,next
export const validateParams = (schema: ZodType<any>) => {
    return (req: Request, res: Response, next: NextFunction) => {
    // must use try/catch b/c if Zod fails and errors and we do nothing with the error, the server will hang, and thus we must
    // catch all errors
     try {
        // dont reassign b/c query are always strings
        schema.parse(req.params)
        next()
     }  catch(e) {
            // handle Zod error
            if (e instanceof ZodError) {
                return res.status(400).json({
                    error: 'Validation Failed',
                    details: e.issues.map(err => ({
                        field: err.path.join("."),
                        message: err.message
                    }))
                })
            }
            // if the error isn't Zod, call the error handler
            next(e)
     } 
    }
}

// validate req.body
// middlewares are higher-order aka function that returns a function
// that returns req,res,next
export const validateQuery = (schema: ZodType<any>) => {
    return (req: Request, res: Response, next: NextFunction) => {
    // must use try/catch b/c if Zod fails and errors and we do nothing with the error, the server will hang, and thus we must
    // catch all errors
     try {
        schema.parse(req.query)
        next()
     }  catch(e) {
            // handle Zod error
            if (e instanceof ZodError) {
                return res.status(400).json({
                    error: 'Validation Failed',
                    details: e.issues.map(err => ({
                        field: err.path.join("."),
                        message: err.message
                    }))
                })
            }
            // if the error isn't Zod, call the error handler
            next(e)
     } 
    }
}