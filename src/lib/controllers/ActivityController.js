import ActivityDao from '../dao/ActivityDao.js';

class ActivityController {
    constructor(activityDao = new ActivityDao()) {
        this.activityDao = activityDao;
        console.log('[ActivityController] ActivityController initialized');
    }

    // Helper method to convert Mongoose documents to plain objects
    _toPlainObject(data) {
        if (!data) return data;
        
        if (Array.isArray(data)) {
            return data.map(item => this._convertSingle(item));
        }
        
        return this._convertSingle(data);
    }
    
    _convertSingle(item) {
        if (!item || typeof item !== 'object') return item;
        
        // Get plain object from Mongoose document
        const plain = item.toObject ? item.toObject() : item;
        
        // Create a deep copy with ObjectIds converted to strings
        const converted = this._convertObjectIds(plain);
        
        // Ensure id field exists
        if (converted._id && !converted.id) {
            converted.id = converted._id;
        }
        
        return converted;
    }
    
    _convertObjectIds(obj) {
        if (obj === null || obj === undefined) return obj;
        
        // If it's an ObjectId, convert to string
        if (obj.constructor && obj.constructor.name === 'ObjectId') {
            return obj.toString();
        }
        
        // If it's a Date, keep it as Date
        if (obj instanceof Date) {
            return obj;
        }
        
        // If it's an array, recurse
        if (Array.isArray(obj)) {
            return obj.map(item => this._convertObjectIds(item));
        }
        
        // If it's an object, recurse on all properties
        if (typeof obj === 'object') {
            const result = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    result[key] = this._convertObjectIds(obj[key]);
                }
            }
            return result;
        }
        
        return obj;
    }

    async getActivitiesByBabyId(babyId) {
        try {
            console.log(`[ActivityController] getActivitiesByBabyId: Fetching activities for baby: ${babyId}`);
            const activities = await this.activityDao.getActivitiesByBabyId(babyId);
            console.log(`[ActivityController] getActivitiesByBabyId: Found ${activities.length} activities`);
            return this._toPlainObject(activities);
        } catch (error) {
            console.error(`[ActivityController] getActivitiesByBabyId: Error occurred for baby: ${babyId}`, error);
            throw new Error(`Failed to get activities: ${error.message}`);
        }
    }

    async getActivitiesByType(babyId, type) {
        try {
            console.log(`[ActivityController] getActivitiesByType: Fetching ${type} activities for baby: ${babyId}`);
            const activities = await this.activityDao.getActivitiesByType(babyId, type);
            console.log(`[ActivityController] getActivitiesByType: Found ${activities.length} ${type} activities`);
            return this._toPlainObject(activities);
        } catch (error) {
            console.error(`[ActivityController] getActivitiesByType: Error occurred`, error);
            throw new Error(`Failed to get ${type} activities: ${error.message}`);
        }
    }

    async getRecentActivities(babyId, limit = 10) {
        try {
            console.log(`[ActivityController] getRecentActivities: Fetching recent activities for baby: ${babyId}`);
            const activities = await this.activityDao.getRecentActivities(babyId, limit);
            console.log(`[ActivityController] getRecentActivities: Found ${activities.length} recent activities`);
            return this._toPlainObject(activities);
        } catch (error) {
            console.error(`[ActivityController] getRecentActivities: Error occurred`, error);
            throw new Error(`Failed to get recent activities: ${error.message}`);
        }
    }

    async getTodaysActivities(babyId) {
        try {
            console.log(`[ActivityController] getTodaysActivities: Fetching today's activities for baby: ${babyId}`);
            const activities = await this.activityDao.getTodaysActivities(babyId);
            console.log(`[ActivityController] getTodaysActivities: Found ${activities.length} activities today`);
            return this._toPlainObject(activities);
        } catch (error) {
            console.error(`[ActivityController] getTodaysActivities: Error occurred`, error);
            throw new Error(`Failed to get today's activities: ${error.message}`);
        }
    }

    async createActivity(activityData) {
        try {
            console.log(`[ActivityController] createActivity: Creating ${activityData.type} activity`);
            
            // Validation
            if (!activityData.babyId || !activityData.type) {
                throw new Error('Missing required fields: babyId, type');
            }

            const validTypes = ['feeding', 'sleep', 'diaper', 'milestone'];
            if (!validTypes.includes(activityData.type)) {
                throw new Error(`Invalid activity type. Must be one of: ${validTypes.join(', ')}`);
            }

            // Type-specific validations
            if (activityData.type === 'feeding') {
                if (!activityData.feedingType) {
                    throw new Error('Feeding type is required for feeding activities');
                }
                if (activityData.feedingType === 'bottle' && !activityData.amount) {
                    throw new Error('Amount is required for bottle feeding');
                }
                if (activityData.feedingType === 'breast' && !activityData.duration) {
                    throw new Error('Duration is required for breastfeeding');
                }
            }

            if (activityData.type === 'sleep') {
                if (!activityData.startTime) {
                    throw new Error('Start time is required for sleep activities');
                }
            }

            if (activityData.type === 'diaper') {
                if (!activityData.diaperType) {
                    throw new Error('Diaper type is required for diaper activities');
                }
            }

            if (activityData.type === 'milestone') {
                if (!activityData.milestone) {
                    throw new Error('Milestone description is required for milestone activities');
                }
            }

            const newActivity = await this.activityDao.createActivity({
                ...activityData,
                babyId: activityData.babyId,
                createdBy: activityData.createdBy
            });
            
            console.log(`[ActivityController] createActivity: Activity created with ID: ${newActivity.id}`);
            return this._toPlainObject(newActivity);
        } catch (error) {
            console.error('[ActivityController] createActivity: Error occurred', error);
            throw new Error(`Failed to create activity: ${error.message}`);
        }
    }

    async updateActivity(id, updatedData) {
        try {
            console.log(`[ActivityController] updateActivity: Updating activity with ID: ${id}`);
            
            // Remove sensitive fields
            const { id: _, babyId, dateCreated, ...safeData } = updatedData;

            const updatedActivity = await this.activityDao.updateActivity(id, safeData);
            if (!updatedActivity) {
                console.log(`[ActivityController] updateActivity: Activity not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[ActivityController] updateActivity: Activity updated with ID: ${id}`);
            return this._toPlainObject(updatedActivity);
        } catch (error) {
            console.error(`[ActivityController] updateActivity: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to update activity: ${error.message}`);
        }
    }

    async deleteActivity(id) {
        try {
            console.log(`[ActivityController] deleteActivity: Deleting activity with ID: ${id}`);
            const deletedActivity = await this.activityDao.deleteActivity(id);
            if (!deletedActivity) {
                console.log(`[ActivityController] deleteActivity: Activity not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[ActivityController] deleteActivity: Activity deleted with ID: ${id}`);
            return this._toPlainObject(deletedActivity);
        } catch (error) {
            console.error(`[ActivityController] deleteActivity: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to delete activity: ${error.message}`);
        }
    }

    async getActivityStats(babyId, date = null) {
        try {
            console.log(`[ActivityController] getActivityStats: Getting stats for baby: ${babyId}`);
            const stats = await this.activityDao.getActivityStats(babyId, date);
            console.log(`[ActivityController] getActivityStats: Stats calculated for baby: ${babyId}`);
            return stats;
        } catch (error) {
            console.error(`[ActivityController] getActivityStats: Error occurred`, error);
            throw new Error(`Failed to get activity stats: ${error.message}`);
        }
    }

    // Helper methods for specific activity types
    async getFeedingSessions(babyId, date = null) {
        try {
            const activities = date 
                ? await this.activityDao.getActivitiesByBabyId(babyId)
                : await this.activityDao.getActivitiesByType(babyId, 'feeding');
            
            if (date) {
                const targetDate = new Date(date).toDateString();
                const filtered = activities.filter(activity => 
                    activity.type === 'feeding' &&
                    new Date(activity.dateTime).toDateString() === targetDate
                );
                return this._toPlainObject(filtered);
            }
            
            return this._toPlainObject(activities);
        } catch (error) {
            console.error('[ActivityController] getFeedingSessions: Error occurred', error);
            throw new Error(`Failed to get feeding sessions: ${error.message}`);
        }
    }

    async getSleepSessions(babyId, date = null) {
        try {
            const activities = date 
                ? await this.activityDao.getActivitiesByBabyId(babyId)
                : await this.activityDao.getActivitiesByType(babyId, 'sleep');
            
            if (date) {
                const targetDate = new Date(date).toDateString();
                const filtered = activities.filter(activity => 
                    activity.type === 'sleep' &&
                    new Date(activity.dateTime).toDateString() === targetDate
                );
                return this._toPlainObject(filtered);
            }
            
            return this._toPlainObject(activities);
        } catch (error) {
            console.error('[ActivityController] getSleepSessions: Error occurred', error);
            throw new Error(`Failed to get sleep sessions: ${error.message}`);
        }
    }

    async getDiaperChanges(babyId, date = null) {
        try {
            const activities = date 
                ? await this.activityDao.getActivitiesByBabyId(babyId)
                : await this.activityDao.getActivitiesByType(babyId, 'diaper');
            
            if (date) {
                const targetDate = new Date(date).toDateString();
                const filtered = activities.filter(activity => 
                    activity.type === 'diaper' &&
                    new Date(activity.dateTime).toDateString() === targetDate
                );
                return this._toPlainObject(filtered);
            }
            
            return this._toPlainObject(activities);
        } catch (error) {
            console.error('[ActivityController] getDiaperChanges: Error occurred', error);
            throw new Error(`Failed to get diaper changes: ${error.message}`);
        }
    }
}

export default ActivityController;