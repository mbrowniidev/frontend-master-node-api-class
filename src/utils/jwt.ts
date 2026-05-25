import { jwtVerify, SignJWT } from 'jose'
import { createSecretKey } from 'crypto'
import { env } from '../../env.ts'

// convert object to string => to user
// user sends back string to sever to validate 
// server converts string back to object to check
// you want ID traits but NOT PII since could be intercepted
export interface JWTPayload {
    id: string
    email: string
    username: string
}

export const generateToken = (payload: JWTPayload) => {
    const secret = env.JWT_SECRET
    // creates a new key object for hmac (encryption algorithm)
    const secretKey = createSecretKey(secret, 'utf-8')

    // SignJWT returns a signed JWT token
    return new SignJWT(payload)
    //along with payload there will be other metadata to tell it algorithm to use to make token
    // which is HS256
    .setProtectedHeader({alg: 'HS256'})
    // tells you when token was created - this adds a field on the returned JWTPayload (iat)
    .setIssuedAt()
    // set expiration time - need to set this b/c you can't revoke them server side - this adds a field on returned JWTPayload (exp)
    .setExpirationTime(env.JWT_EXPIRES_IN || '7d')
    .sign(secretKey)
}


// i think this isn't working b/c we need more than toekn, we need the payload
// which should have all this stuff - which means we need a new one which INCLUDES token
// since generateTokenUser wouldn't have a payload
export const verifyToken = async (token: string): Promise<JWTPayload> => {
    // FUTURE: make key function should be abstracted
    const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8')
    // validates token is not expired, uses same secret key
    // decodes the token and makes it an object - which is why we return JWTPayload
    const { payload } = await jwtVerify(token, secretKey)

    // QUESTION: WTF is this? why does 'return payload' cause TS errors?
    // is it because 'return payload' it expects an id - but where would that come from
    // in this code?
    return payload as unknown as JWTPayload
}