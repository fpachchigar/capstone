import BabyDao from '../dao/BabyDao.js';

class BabyController {
    constructor(babyDao = new BabyDao()) {
        this.babyDao = babyDao;
        console.log('[BabyController] BabyController initialized');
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

    async getAllBabies() {
        try {
            console.log('[BabyController] getAllBabies: Fetching all babies');
            const babies = await this.babyDao.getAllBabies();
            console.log(`[BabyController] getAllBabies: Found ${babies.length} babies`);
            return this._toPlainObject(babies);
        } catch (error) {
            console.error('[BabyController] getAllBabies: Error occurred', error);
            throw new Error(`Failed to get all babies: ${error.message}`);
        }
    }

    async getBabyById(id) {
        try {
            console.log(`[BabyController] getBabyById: Fetching baby with ID: ${id}`);
            const baby = await this.babyDao.getBabyById(id);
            if (!baby) {
                console.log(`[BabyController] getBabyById: Baby not found with ID: ${id}`);
                return null;
            }
            console.log(`[BabyController] getBabyById: Baby found with ID: ${id}`);
            
            // Convert Mongoose document to plain object to avoid circular reference issues
            return this._toPlainObject(baby);
        } catch (error) {
            console.error(`[BabyController] getBabyById: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to get baby by ID: ${error.message}`);
        }
    }

    async getBabiesByUserId(userId) {
        try {
            console.log(`[BabyController] getBabiesByUserId: Fetching babies for user: ${userId}`);
            const babies = await this.babyDao.getBabiesByUserId(userId);
            console.log(`[BabyController] getBabiesByUserId: Found ${babies.length} babies for user: ${userId}`);
            
            // Convert Mongoose documents to plain objects to avoid circular reference issues
            return this._toPlainObject(babies);
        } catch (error) {
            console.error(`[BabyController] getBabiesByUserId: Error occurred for user: ${userId}`, error);
            throw new Error(`Failed to get babies for user: ${error.message}`);
        }
    }

    async createBaby(babyData) {
        try {
            console.log(`[BabyController] createBaby: Creating baby for user: ${babyData.userId}`);
            
            // Validation
            if (!babyData.name || !babyData.birthDate || !babyData.userId) {
                throw new Error('Missing required fields: name, birthDate, userId');
            }

            // Validate birth date
            const birthDate = new Date(babyData.birthDate);
            if (isNaN(birthDate.getTime())) {
                throw new Error('Invalid birth date format');
            }

            // Validate weights/measurements
            if (babyData.birthWeight && (babyData.birthWeight <= 0 || babyData.birthWeight > 20)) {
                throw new Error('Birth weight must be between 0 and 20 lbs');
            }

            if (babyData.birthLength && (babyData.birthLength <= 0 || babyData.birthLength > 30)) {
                throw new Error('Birth length must be between 0 and 30 inches');
            }

            const newBaby = await this.babyDao.createBaby({
                ...babyData,
                userId: babyData.userId
            });
            
            console.log(`[BabyController] createBaby: Baby created with ID: ${newBaby.id}`);
            
            // Convert Mongoose document to plain object
            return this._toPlainObject(newBaby);
        } catch (error) {
            console.error('[BabyController] createBaby: Error occurred', error);
            throw new Error(`Failed to create baby: ${error.message}`);
        }
    }

    async updateBaby(id, updatedData) {
        try {
            console.log(`[BabyController] updateBaby: Updating baby with ID: ${id}`);
            
            // Remove sensitive fields that shouldn't be updated directly
            const { id: _, userId, dateCreated, ...safeData } = updatedData;

            // Validate measurements if provided
            if (safeData.currentWeight && (safeData.currentWeight <= 0 || safeData.currentWeight > 50)) {
                throw new Error('Current weight must be between 0 and 50 lbs');
            }

            if (safeData.currentLength && (safeData.currentLength <= 0 || safeData.currentLength > 48)) {
                throw new Error('Current length must be between 0 and 48 inches');
            }

            const updatedBaby = await this.babyDao.updateBaby(id, safeData);
            if (!updatedBaby) {
                console.log(`[BabyController] updateBaby: Baby not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[BabyController] updateBaby: Baby updated with ID: ${id}`);
            
            // Convert Mongoose document to plain object
            return this._toPlainObject(updatedBaby);
        } catch (error) {
            console.error(`[BabyController] updateBaby: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to update baby: ${error.message}`);
        }
    }

    async deleteBaby(id) {
        try {
            console.log(`[BabyController] deleteBaby: Deleting baby with ID: ${id}`);
            const deletedBaby = await this.babyDao.deleteBaby(id);
            if (!deletedBaby) {
                console.log(`[BabyController] deleteBaby: Baby not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[BabyController] deleteBaby: Baby deleted with ID: ${id}`);
            
            // Convert Mongoose document to plain object
            return this._toPlainObject(deletedBaby);
        } catch (error) {
            console.error(`[BabyController] deleteBaby: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to delete baby: ${error.message}`);
        }
    }

    // Utility method to calculate baby's age
    calculateBabyAge(birthDate) {
        try {
            const birth = new Date(birthDate);
            const now = new Date();
            const diffTime = Math.abs(now.getTime() - birth.getTime());
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            const diffWeeks = Math.floor(diffDays / 7);
            const remainingDays = diffDays % 7;
            
            if (diffWeeks > 0) {
                return `${diffWeeks}w ${remainingDays}d`;
            }
            return `${diffDays} days`;
        } catch (error) {
            console.error('[BabyController] calculateBabyAge: Error calculating age', error);
            return 'Unknown';
        }
    }

    // Get baby with calculated age
    async getBabyWithAge(id) {
        try {
            const baby = await this.getBabyById(id);
            if (!baby) return null;
            
            return {
                ...baby,
                age: this.calculateBabyAge(baby.birthDate)
            };
        } catch (error) {
            console.error(`[BabyController] getBabyWithAge: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to get baby with age: ${error.message}`);
        }
    }
}

export default BabyController;