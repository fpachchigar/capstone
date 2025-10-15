import { connectDB } from '../database/connection.js';
import { Health } from '../models/index.js';

class HealthDao {
    async _ensureConnection() {
        await connectDB();
    }

    async getAllHealthRecords() {
        await this._ensureConnection();
        return await Health.find({})
            .populate('userId', 'name email')
            .sort({ recordDate: -1 })
            .exec();
    }

    async getHealthRecordsByUserId(userId) {
        await this._ensureConnection();
        return await Health.find({ userId })
            .populate('userId', 'name email')
            .sort({ recordDate: -1 })
            .exec();
    }

    async getRecentHealthRecords(userId, days = 30) {
        await this._ensureConnection();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        
        return await Health.find({ 
            userId,
            recordDate: { $gte: cutoffDate }
        })
        .populate('userId', 'name email')
        .sort({ recordDate: -1 })
        .exec();
    }

    async createHealthRecord(healthData) {
        await this._ensureConnection();
        const newRecord = new Health({
            userId: healthData.userId,
            recordDate: healthData.recordDate || new Date(),
            recordType: healthData.recordType,
            
            // Daily check-in fields
            moodRating: healthData.moodRating,
            energyLevel: healthData.energyLevel,
            painLevel: healthData.painLevel,
            sleepQuality: healthData.sleepQuality,
            sleepHours: healthData.sleepHours,
            
            // Physical symptoms
            symptoms: healthData.symptoms || [],
            
            // Breastfeeding specific
            breastfeedingIssues: healthData.breastfeedingIssues || [],
            pumpingSessions: healthData.pumpingSessions,
            
            // Medication tracking
            medication: healthData.medication,
            dosage: healthData.dosage,
            medicationTime: healthData.medicationTime,
            
            // Appointment tracking
            appointmentType: healthData.appointmentType,
            provider: healthData.provider,
            appointmentDate: healthData.appointmentDate,
            appointmentNotes: healthData.appointmentNotes,
            
            // Recovery tracking
            recoveryMilestones: healthData.recoveryMilestones || [],
            
            notes: healthData.notes || ''
        });
        
        const savedRecord = await newRecord.save();
        return await Health.findById(savedRecord._id)
            .populate('userId', 'name email')
            .exec();
    }

    async updateHealthRecord(id, updatedData) {
        await this._ensureConnection();
        const updatedRecord = await Health.findByIdAndUpdate(
            id,
            updatedData,
            { new: true, runValidators: true }
        )
        .populate('userId', 'name email')
        .exec();
        
        return updatedRecord;
    }

    async deleteHealthRecord(id) {
        await this._ensureConnection();
        const deletedRecord = await Health.findByIdAndDelete(id)
            .populate('userId', 'name email')
            .exec();
        return deletedRecord;
    }

    async getTodaysCheckIn(userId) {
        await this._ensureConnection();
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        
        return await Health.findOne({
            userId,
            recordType: 'daily_check',
            recordDate: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        })
        .populate('userId', 'name email')
        .exec();
    }

    async getUpcomingAppointments(userId) {
        await this._ensureConnection();
        const now = new Date();
        
        return await Health.find({
            userId,
            recordType: 'appointment',
            appointmentDate: { $gt: now }
        })
        .populate('userId', 'name email')
        .sort({ appointmentDate: 1 })
        .exec();
    }

    async getHealthStats(userId, days = 30) {
        const records = await this.getRecentHealthRecords(userId, days);
        const dailyChecks = records.filter(r => r.recordType === 'daily_check');
        
        if (dailyChecks.length === 0) return null;
        
        const avgMood = dailyChecks.reduce((sum, r) => sum + (r.moodRating || 0), 0) / dailyChecks.length;
        const avgEnergy = dailyChecks.reduce((sum, r) => sum + (r.energyLevel || 0), 0) / dailyChecks.length;
        const avgSleep = dailyChecks.reduce((sum, r) => sum + (r.sleepHours || 0), 0) / dailyChecks.length;
        
        return {
            totalCheckIns: dailyChecks.length,
            averageMood: Math.round(avgMood * 10) / 10,
            averageEnergy: Math.round(avgEnergy * 10) / 10,
            averageSleepHours: Math.round(avgSleep * 10) / 10,
            commonSymptoms: this._getTopSymptoms(dailyChecks),
            checkInStreak: this._calculateCheckInStreak(dailyChecks)
        };
    }

    async getRecordsByType(userId, recordType) {
        await this._ensureConnection();
        return await Health.find({ userId, recordType })
            .populate('userId', 'name email')
            .sort({ recordDate: -1 })
            .exec();
    }

    _getTopSymptoms(records) {
        const symptomCount = {};
        records.forEach(record => {
            if (record.symptoms) {
                record.symptoms.forEach(symptom => {
                    symptomCount[symptom] = (symptomCount[symptom] || 0) + 1;
                });
            }
        });
        
        return Object.entries(symptomCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([symptom, count]) => ({ symptom, count }));
    }

    _calculateCheckInStreak(records) {
        if (records.length === 0) return 0;
        
        // Sort by date descending
        const sortedRecords = records.sort((a, b) => 
            new Date(b.recordDate) - new Date(a.recordDate)
        );
        
        let streak = 0;
        let currentDate = new Date();
        
        for (const record of sortedRecords) {
            const recordDate = new Date(record.recordDate);
            const daysDiff = Math.floor((currentDate - recordDate) / (1000 * 60 * 60 * 24));
            
            if (daysDiff === streak) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (daysDiff > streak + 1) {
                break;
            }
        }
        
        return streak;
    }
}

export default HealthDao;