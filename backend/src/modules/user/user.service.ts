import { UserRepository } from "./user.repository";
import type { User, UserUpdate } from "./user.type";

export class UserService {
    private userRepository = new UserRepository();

    async create(userData: User){
        return this.userRepository.create(userData);
    }

    async getUsers(){
        return this.userRepository.getUsers();
    }

    async getUser(userId: number){
        return this.userRepository.getUser(userId);
    }

    async update(userData: Omit<UserUpdate, "senha">){
        return this.userRepository.update(userData);
    }

    async delete(userId: number){
        return this.userRepository.delete(userId);
    }

    async getByEmailAuth(email: string){
        return this.userRepository.getByEmailAuth(email);
    }
}