import bcrypt from "bcrypt"

export class HashService {
    async hash(password: string): Promise<string> {
       return await bcrypt.hash(password, 12);
    }

    async verify(password: string, hash: string): Promise<boolean> {
        return await bcrypt.compare(password, hash);
    }
}
