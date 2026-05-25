import bcrypt from 'bcrypt'
import env from '../../env.ts'

// async deters people from timing attack - people measure how long for hashing to work
// so they can figure out which hashing is happpening
export const hashPassword = async (password: string) => {
    return bcrypt.hash(password, env.BCRYPT_ROUNDS);
}

export const comparePassword = async (password: string, hashedPassword: string) => {
    return bcrypt.compare(password, hashedPassword)
}