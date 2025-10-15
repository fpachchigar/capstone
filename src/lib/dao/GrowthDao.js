import { connectDB } from '../database/connection.js';
import { Growth } from '../models/index.js';

class GrowthDao {
    async _ensureConnection() {
        await connectDB();
    }

    async getAllGrowthRecords() {
        await this._ensureConnection();
        return await Growth.find({})
            .populate('babyId', 'name birthDate')
            .populate('measuredBy', 'name email')
            .sort({ measurementDate: -1 })
            .exec();
    }

    async getGrowthRecordsByBabyId(babyId) {
        await this._ensureConnection();
        return await Growth.find({ babyId })
            .populate('babyId', 'name birthDate')
            .populate('measuredBy', 'name email')
            .sort({ measurementDate: -1 })
            .exec();
    }

    async getLatestGrowthRecord(babyId) {
        await this._ensureConnection();
        return await Growth.findOne({ babyId })
            .populate('babyId', 'name birthDate')
            .populate('measuredBy', 'name email')
            .sort({ measurementDate: -1 })
            .exec();
    }

    async createGrowthRecord(growthData) {
        await this._ensureConnection();
        const newRecord = new Growth({
            babyId: growthData.babyId,
            measurementDate: growthData.measurementDate || new Date(),
            weight: growthData.weight,
            length: growthData.length,
            headCircumference: growthData.headCircumference,
            
            // Percentiles (optional, can be calculated)
            weightPercentile: growthData.weightPercentile,
            lengthPercentile: growthData.lengthPercentile,
            headCircumferencePercentile: growthData.headCircumferencePercentile,
            
            // Development milestones
            milestones: growthData.milestones || [],
            
            notes: growthData.notes || '',
            measuredBy: growthData.measuredBy,
            location: growthData.location || 'home'
        });
        
        const savedRecord = await newRecord.save();
        return await Growth.findById(savedRecord._id)
            .populate('babyId', 'name birthDate')
            .populate('measuredBy', 'name email')
            .exec();
    }

    async updateGrowthRecord(id, updatedData) {
        await this._ensureConnection();
        const updatedRecord = await Growth.findByIdAndUpdate(
            id,
            updatedData,
            { new: true, runValidators: true }
        )
        .populate('babyId', 'name birthDate')
        .populate('measuredBy', 'name email')
        .exec();
        
        return updatedRecord;
    }

    async deleteGrowthRecord(id) {
        await this._ensureConnection();
        const deletedRecord = await Growth.findByIdAndDelete(id)
            .populate('babyId', 'name birthDate')
            .populate('measuredBy', 'name email')
            .exec();
        return deletedRecord;
    }

    async getGrowthTrends(babyId, months = 6) {
        const records = await this.getGrowthRecordsByBabyId(babyId);
        const cutoffDate = new Date();
        cutoffDate.setMonth(cutoffDate.getMonth() - months);
        
        return records
            .filter(record => new Date(record.measurementDate) >= cutoffDate)
            .sort((a, b) => new Date(a.measurementDate) - new Date(b.measurementDate));
    }

    async getGrowthStats(babyId) {
        const records = await this.getGrowthRecordsByBabyId(babyId);
        if (records.length === 0) return null;
        
        const latest = records[0];
        const oldest = records[records.length - 1];
        
        return {
            totalRecords: records.length,
            latestWeight: latest.weight,
            latestLength: latest.length,
            weightGain: latest.weight - oldest.weight,
            lengthGain: latest.length - oldest.length,
            timeSpan: {
                from: oldest.measurementDate,
                to: latest.measurementDate
            }
        };
    }
}

export default GrowthDao;