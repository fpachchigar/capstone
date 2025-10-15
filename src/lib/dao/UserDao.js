import { connectDB } from '../database/connection.js';
import { User } from '../models/index.js';

export class UserDao {
    async _ensureConnection() {
        await connectDB();
    }

    async getAllUsers() {
        await this._ensureConnection();
        return await User.find({}).select('-password').exec();
    }

    async getUserById(id) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where user IDs were numbers
        if (!id || typeof id === 'number' || (typeof id === 'string' && id.length !== 24)) {
            console.log(`[UserDao] Invalid ObjectId format for userId: ${id} - returning null for migration`);
            return null;
        }
        
        return await User.findById(id).select('-password').exec();
    }

    async getUserByEmail(email) {
        await this._ensureConnection();
        return await User.findOne({ email }).select('-password').exec();
    }

    async getUserByEmailWithPassword(email) {
        await this._ensureConnection();
        return await User.findOne({ email }).exec();
    }

    async createUser(userData) {
        await this._ensureConnection();
        const newUser = new User({
            name: userData.name,
            email: userData.email,
            password: userData.password,
            image: userData.image || null,
            role: userData.role || "customer",
            status: userData.status || "active"
        });
        
        const savedUser = await newUser.save();
        // Return without password
        return await User.findById(savedUser._id).select('-password').exec();
    }

    async updateUser(id, updatedData) {
        await this._ensureConnection();
        const updatedUser = await User.findByIdAndUpdate(
            id, 
            updatedData,
            { new: true, runValidators: true }
        ).select('-password').exec();
        
        return updatedUser;
    }

    async deleteUser(id) {
        await this._ensureConnection();
        const deletedUser = await User.findByIdAndDelete(id).select('-password').exec();
        return deletedUser;
    }

    async getUsersByRole(role) {
        await this._ensureConnection();
        return await User.find({ role }).select('-password').exec();
    }

    async getUsersByStatus(status) {
        await this._ensureConnection();
        return await User.find({ status }).select('-password').exec();
    }

    async updateUserLastLogin(id) {
        await this._ensureConnection();
        return await User.findByIdAndUpdate(
            id,
            { lastLoginAt: new Date() },
            { new: true }
        ).select('-password').exec();
    }
}