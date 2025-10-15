import { connectDB } from '../database/connection.js';
import { Baby } from '../models/index.js';

class BabyDao {
    async _ensureConnection() {
        await connectDB();
    }

    async getAllBabies() {
        await this._ensureConnection();
        return await Baby.find({}).populate('userId', 'name email').exec();
    }

    async getBabyById(id) {
        await this._ensureConnection();
        return await Baby.findById(id).populate('userId', 'name email').exec();
    }

    async getBabiesByUserId(userId) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where user IDs were numbers
        // If userId is a number or non-ObjectId string, return empty array
        if (!userId || typeof userId === 'number' || (typeof userId === 'string' && userId.length !== 24)) {
            console.log(`[BabyDao] Invalid ObjectId format for userId: ${userId} - returning empty array for migration`);
            return [];
        }
        
        return await Baby.find({ userId }).populate('userId', 'name email').exec();
    }

    async createBaby(babyData) {
        await this._ensureConnection();
        const newBaby = new Baby({
            userId: babyData.userId,
            name: babyData.name,
            birthDate: babyData.birthDate,
            birthWeight: babyData.birthWeight,
            birthLength: babyData.birthLength,
            gender: babyData.gender,
            currentWeight: babyData.currentWeight || babyData.birthWeight,
            currentLength: babyData.currentLength || babyData.birthLength,
            bloodType: babyData.bloodType || null,
            allergies: babyData.allergies || null,
            medicalConditions: babyData.medicalConditions || null,
            profileImage: babyData.profileImage || null,
            notes: babyData.notes || ''
        });
        
        const savedBaby = await newBaby.save();
        return await Baby.findById(savedBaby._id).populate('userId', 'name email').exec();
    }

    async updateBaby(id, updatedData) {
        await this._ensureConnection();
        const updatedBaby = await Baby.findByIdAndUpdate(
            id,
            updatedData,
            { new: true, runValidators: true }
        ).populate('userId', 'name email').exec();
        
        return updatedBaby;
    }

    async deleteBaby(id) {
        await this._ensureConnection();
        const deletedBaby = await Baby.findByIdAndDelete(id).populate('userId', 'name email').exec();
        return deletedBaby;
    }

    async getBabiesByGender(gender) {
        await this._ensureConnection();
        return await Baby.find({ gender }).populate('userId', 'name email').exec();
    }

    async getBabiesByAgeRange(minMonths, maxMonths) {
        await this._ensureConnection();
        // Calculate birth date range based on age
        const now = new Date();
        const maxBirthDate = new Date(now.setMonth(now.getMonth() - minMonths));
        const minBirthDate = new Date(now.setMonth(now.getMonth() - (maxMonths - minMonths)));
        
        return await Baby.find({
            birthDate: {
                $gte: minBirthDate,
                $lte: maxBirthDate
            }
        }).populate('userId', 'name email').exec();
    }

    async updateCurrentMeasurements(id, weight, length) {
        await this._ensureConnection();
        return await Baby.findByIdAndUpdate(
            id,
            { 
                currentWeight: weight,
                currentLength: length
            },
            { new: true, runValidators: true }
        ).populate('userId', 'name email').exec();
    }
}

export default BabyDao;