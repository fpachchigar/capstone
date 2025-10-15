import { connectDB } from '../database/connection.js';
import { Activity } from '../models/index.js';

class ActivityDao {
    async _ensureConnection() {
        await connectDB();
    }

    async getAllActivities() {
        await this._ensureConnection();
        return await Activity.find({})
            .populate('babyId', 'name')
            .populate('createdBy', 'name email')
            .sort({ dateTime: -1 })
            .exec();
    }

    async getActivitiesByBabyId(babyId) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where IDs were numbers
        if (!babyId || typeof babyId === 'number' || (typeof babyId === 'string' && babyId.length !== 24)) {
            console.log(`[ActivityDao] Invalid ObjectId format for babyId: ${babyId} - returning empty array for migration`);
            return [];
        }
        
        return await Activity.find({ babyId })
            .populate('babyId', 'name')
            .populate('createdBy', 'name email')
            .sort({ dateTime: -1 })
            .exec();
    }

    async getActivitiesByType(babyId, type) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where IDs were numbers
        if (!babyId || typeof babyId === 'number' || (typeof babyId === 'string' && babyId.length !== 24)) {
            console.log(`[ActivityDao] Invalid ObjectId format for babyId: ${babyId} - returning empty array for migration`);
            return [];
        }
        
        return await Activity.find({ babyId, type })
            .populate('babyId', 'name')
            .populate('createdBy', 'name email')
            .sort({ dateTime: -1 })
            .exec();
    }

    async getRecentActivities(babyId, limit = 10) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where IDs were numbers
        if (!babyId || typeof babyId === 'number' || (typeof babyId === 'string' && babyId.length !== 24)) {
            console.log(`[ActivityDao] Invalid ObjectId format for babyId: ${babyId} - returning empty array for migration`);
            return [];
        }
        
        return await Activity.find({ babyId })
            .populate('babyId', 'name')
            .populate('createdBy', 'name email')
            .sort({ dateTime: -1 })
            .limit(limit)
            .exec();
    }

    async getTodaysActivities(babyId) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where IDs were numbers
        if (!babyId || typeof babyId === 'number' || (typeof babyId === 'string' && babyId.length !== 24)) {
            console.log(`[ActivityDao] Invalid ObjectId format for babyId: ${babyId} - returning empty array for migration`);
            return [];
        }
        
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        
        return await Activity.find({ 
            babyId,
            dateTime: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        })
        .populate('babyId', 'name')
        .populate('createdBy', 'name email')
        .sort({ dateTime: -1 })
        .exec();
    }

    async createActivity(activityData) {
        await this._ensureConnection();
        const newActivity = new Activity({
            babyId: activityData.babyId,
            type: activityData.type,
            dateTime: activityData.dateTime || new Date(),
            
            // Feeding specific fields
            feedingType: activityData.feedingType,
            amount: activityData.amount,
            duration: activityData.duration,
            side: activityData.side,
            
            // Sleep specific fields
            startTime: activityData.startTime,
            endTime: activityData.endTime,
            sleepDuration: activityData.sleepDuration,
            sleepQuality: activityData.sleepQuality,
            
            // Diaper specific fields
            diaperType: activityData.diaperType,
            
            // Milestone specific fields
            milestone: activityData.milestone,
            description: activityData.description,
            
            // Common fields
            notes: activityData.notes || '',
            createdBy: activityData.createdBy
        });
        
        const savedActivity = await newActivity.save();
        return await Activity.findById(savedActivity._id)
            .populate('babyId', 'name')
            .populate('createdBy', 'name email')
            .exec();
    }

    async updateActivity(id, updatedData) {
        await this._ensureConnection();
        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updatedData,
            { new: true, runValidators: true }
        )
        .populate('babyId', 'name')
        .populate('createdBy', 'name email')
        .exec();
        
        return updatedActivity;
    }

    async deleteActivity(id) {
        await this._ensureConnection();
        const deletedActivity = await Activity.findByIdAndDelete(id)
            .populate('babyId', 'name')
            .populate('createdBy', 'name email')
            .exec();
        return deletedActivity;
    }

    async getActivityStats(babyId, date = null) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where IDs were numbers
        if (!babyId || typeof babyId === 'number' || (typeof babyId === 'string' && babyId.length !== 24)) {
            console.log(`[ActivityDao] Invalid ObjectId format for babyId: ${babyId} - returning empty stats for migration`);
            return {
                feedings: 0,
                sleeps: 0,
                diapers: 0,
                milestones: 0,
                totalSleepDuration: 0
            };
        }
        
        const targetDate = date ? new Date(date) : new Date();
        const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
        const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() + 1);
        
        const dayActivities = await Activity.find({
            babyId,
            dateTime: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        }).exec();

        return {
            feedings: dayActivities.filter(a => a.type === 'feeding').length,
            sleeps: dayActivities.filter(a => a.type === 'sleep').length,
            diapers: dayActivities.filter(a => a.type === 'diaper').length,
            milestones: dayActivities.filter(a => a.type === 'milestone').length,
            totalSleepDuration: dayActivities
                .filter(a => a.type === 'sleep' && a.sleepDuration)
                .reduce((total, a) => total + a.sleepDuration, 0)
        };
    }

    async getActivitiesByDateRange(babyId, startDate, endDate) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where IDs were numbers
        if (!babyId || typeof babyId === 'number' || (typeof babyId === 'string' && babyId.length !== 24)) {
            console.log(`[ActivityDao] Invalid ObjectId format for babyId: ${babyId} - returning empty array for migration`);
            return [];
        }
        
        return await Activity.find({
            babyId,
            dateTime: {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            }
        })
        .populate('babyId', 'name')
        .populate('createdBy', 'name email')
        .sort({ dateTime: -1 })
        .exec();
    }

    async getLastActivityOfType(babyId, type) {
        await this._ensureConnection();
        
        // Handle migration from old JSON system where IDs were numbers
        if (!babyId || typeof babyId === 'number' || (typeof babyId === 'string' && babyId.length !== 24)) {
            console.log(`[ActivityDao] Invalid ObjectId format for babyId: ${babyId} - returning null for migration`);
            return null;
        }
        
        return await Activity.findOne({ babyId, type })
            .populate('babyId', 'name')
            .populate('createdBy', 'name email')
            .sort({ dateTime: -1 })
            .exec();
    }
}

export default ActivityDao;