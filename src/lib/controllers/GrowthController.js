import GrowthDao from '../dao/GrowthDao.js';

class GrowthController {
    constructor(growthDao = new GrowthDao()) {
        this.growthDao = growthDao;
        console.log('[GrowthController] GrowthController initialized');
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

    async getGrowthRecordsByBabyId(babyId) {
        try {
            console.log(`[GrowthController] getGrowthRecordsByBabyId: Fetching growth records for baby: ${babyId}`);
            const records = await this.growthDao.getGrowthRecordsByBabyId(babyId);
            console.log(`[GrowthController] getGrowthRecordsByBabyId: Found ${records.length} growth records`);
            return this._toPlainObject(records);
        } catch (error) {
            console.error(`[GrowthController] getGrowthRecordsByBabyId: Error occurred for baby: ${babyId}`, error);
            throw new Error(`Failed to get growth records: ${error.message}`);
        }
    }

    async getLatestGrowthRecord(babyId) {
        try {
            console.log(`[GrowthController] getLatestGrowthRecord: Fetching latest growth record for baby: ${babyId}`);
            const record = await this.growthDao.getLatestGrowthRecord(babyId);
            if (!record) {
                console.log(`[GrowthController] getLatestGrowthRecord: No growth records found for baby: ${babyId}`);
                return null;
            }
            console.log(`[GrowthController] getLatestGrowthRecord: Latest record found for baby: ${babyId}`);
            return this._toPlainObject(record);
        } catch (error) {
            console.error(`[GrowthController] getLatestGrowthRecord: Error occurred for baby: ${babyId}`, error);
            throw new Error(`Failed to get latest growth record: ${error.message}`);
        }
    }

    async createGrowthRecord(growthData) {
        try {
            console.log(`[GrowthController] createGrowthRecord: Creating growth record for baby: ${growthData.babyId}`);
            
            // Validation
            if (!growthData.babyId) {
                throw new Error('Baby ID is required');
            }

            if (!growthData.weight && !growthData.length && !growthData.headCircumference) {
                throw new Error('At least one measurement (weight, length, or head circumference) is required');
            }

            // Validate measurements are positive numbers
            if (growthData.weight && (growthData.weight <= 0 || growthData.weight > 50)) {
                throw new Error('Weight must be between 0 and 50 lbs');
            }

            if (growthData.length && (growthData.length <= 0 || growthData.length > 48)) {
                throw new Error('Length must be between 0 and 48 inches');
            }

            if (growthData.headCircumference && (growthData.headCircumference <= 0 || growthData.headCircumference > 30)) {
                throw new Error('Head circumference must be between 0 and 30 inches');
            }

            // Validate measurement date if provided
            if (growthData.measurementDate) {
                const measurementDate = new Date(growthData.measurementDate);
                if (isNaN(measurementDate.getTime())) {
                    throw new Error('Invalid measurement date format');
                }
            }

            const newRecord = await this.growthDao.createGrowthRecord(growthData);
            
            console.log(`[GrowthController] createGrowthRecord: Growth record created with ID: ${newRecord.id}`);
            return this._toPlainObject(newRecord);
        } catch (error) {
            console.error('[GrowthController] createGrowthRecord: Error occurred', error);
            throw new Error(`Failed to create growth record: ${error.message}`);
        }
    }

    async updateGrowthRecord(id, updatedData) {
        try {
            console.log(`[GrowthController] updateGrowthRecord: Updating growth record with ID: ${id}`);
            
            // Remove sensitive fields
            const { id: _, babyId, dateCreated, ...safeData } = updatedData;

            // Validate measurements if provided
            if (safeData.weight && (safeData.weight <= 0 || safeData.weight > 50)) {
                throw new Error('Weight must be between 0 and 50 lbs');
            }

            if (safeData.length && (safeData.length <= 0 || safeData.length > 48)) {
                throw new Error('Length must be between 0 and 48 inches');
            }

            if (safeData.headCircumference && (safeData.headCircumference <= 0 || safeData.headCircumference > 30)) {
                throw new Error('Head circumference must be between 0 and 30 inches');
            }

            const updatedRecord = await this.growthDao.updateGrowthRecord(id, safeData);
            if (!updatedRecord) {
                console.log(`[GrowthController] updateGrowthRecord: Growth record not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[GrowthController] updateGrowthRecord: Growth record updated with ID: ${id}`);
            return this._toPlainObject(updatedRecord);
        } catch (error) {
            console.error(`[GrowthController] updateGrowthRecord: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to update growth record: ${error.message}`);
        }
    }

    async deleteGrowthRecord(id) {
        try {
            console.log(`[GrowthController] deleteGrowthRecord: Deleting growth record with ID: ${id}`);
            const deletedRecord = await this.growthDao.deleteGrowthRecord(id);
            if (!deletedRecord) {
                console.log(`[GrowthController] deleteGrowthRecord: Growth record not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[GrowthController] deleteGrowthRecord: Growth record deleted with ID: ${id}`);
            return this._toPlainObject(deletedRecord);
        } catch (error) {
            console.error(`[GrowthController] deleteGrowthRecord: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to delete growth record: ${error.message}`);
        }
    }

    async getGrowthTrends(babyId, months = 6) {
        try {
            console.log(`[GrowthController] getGrowthTrends: Getting growth trends for baby: ${babyId}, months: ${months}`);
            const trends = await this.growthDao.getGrowthTrends(babyId, months);
            console.log(`[GrowthController] getGrowthTrends: Found ${trends.length} records for trends`);
            return this._toPlainObject(trends);
        } catch (error) {
            console.error(`[GrowthController] getGrowthTrends: Error occurred`, error);
            throw new Error(`Failed to get growth trends: ${error.message}`);
        }
    }

    async getGrowthStats(babyId) {
        try {
            console.log(`[GrowthController] getGrowthStats: Getting growth stats for baby: ${babyId}`);
            const stats = await this.growthDao.getGrowthStats(babyId);
            if (!stats) {
                console.log(`[GrowthController] getGrowthStats: No growth records found for baby: ${babyId}`);
                return null;
            }
            console.log(`[GrowthController] getGrowthStats: Stats calculated for baby: ${babyId}`);
            return this._toPlainObject(stats);
        } catch (error) {
            console.error(`[GrowthController] getGrowthStats: Error occurred`, error);
            throw new Error(`Failed to get growth stats: ${error.message}`);
        }
    }

    // Helper method to calculate growth percentiles (simplified)
    calculatePercentiles(measurements, babyAge, gender = 'unknown') {
        try {
            // This is a simplified implementation
            // In a real application, you would use WHO growth charts or similar
            console.log('[GrowthController] calculatePercentiles: Calculating percentiles (simplified)');
            
            const { weight, length, headCircumference } = measurements;
            
            // Mock percentile calculations - replace with actual WHO growth chart logic
            const weightPercentile = weight ? Math.min(95, Math.max(5, 50 + (Math.random() - 0.5) * 40)) : null;
            const lengthPercentile = length ? Math.min(95, Math.max(5, 50 + (Math.random() - 0.5) * 40)) : null;
            const headPercentile = headCircumference ? Math.min(95, Math.max(5, 50 + (Math.random() - 0.5) * 40)) : null;
            
            return {
                weightPercentile: weightPercentile ? Math.round(weightPercentile) : null,
                lengthPercentile: lengthPercentile ? Math.round(lengthPercentile) : null,
                headCircumferencePercentile: headPercentile ? Math.round(headPercentile) : null
            };
        } catch (error) {
            console.error('[GrowthController] calculatePercentiles: Error occurred', error);
            return {
                weightPercentile: null,
                lengthPercentile: null,
                headCircumferencePercentile: null
            };
        }
    }

    // Create growth record with calculated percentiles
    async createGrowthRecordWithPercentiles(growthData, babyAge, gender = 'unknown') {
        try {
            const percentiles = this.calculatePercentiles(
                {
                    weight: growthData.weight,
                    length: growthData.length,
                    headCircumference: growthData.headCircumference
                },
                babyAge,
                gender
            );

            return await this.createGrowthRecord({
                ...growthData,
                ...percentiles
            });
        } catch (error) {
            console.error('[GrowthController] createGrowthRecordWithPercentiles: Error occurred', error);
            throw new Error(`Failed to create growth record with percentiles: ${error.message}`);
        }
    }

    // Get growth summary for dashboard
    async getGrowthSummary(babyId) {
        try {
            console.log(`[GrowthController] getGrowthSummary: Getting growth summary for baby: ${babyId}`);
            
            const [latest, stats, trends] = await Promise.all([
                this.getLatestGrowthRecord(babyId),
                this.getGrowthStats(babyId),
                this.getGrowthTrends(babyId, 3) // Last 3 months
            ]);

            return {
                latestRecord: latest,
                stats: stats,
                recentTrends: trends
            };
        } catch (error) {
            console.error(`[GrowthController] getGrowthSummary: Error occurred`, error);
            throw new Error(`Failed to get growth summary: ${error.message}`);
        }
    }
}

export default GrowthController;