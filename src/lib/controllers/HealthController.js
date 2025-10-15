import HealthDao from '../dao/HealthDao.js';

class HealthController {
    constructor(healthDao = new HealthDao()) {
        this.healthDao = healthDao;
        console.log('[HealthController] HealthController initialized');
    }

    async getHealthRecordsByUserId(userId) {
        try {
            console.log(`[HealthController] getHealthRecordsByUserId: Fetching health records for user: ${userId}`);
            const records = await this.healthDao.getHealthRecordsByUserId(parseInt(userId));
            console.log(`[HealthController] getHealthRecordsByUserId: Found ${records.length} health records`);
            return records;
        } catch (error) {
            console.error(`[HealthController] getHealthRecordsByUserId: Error occurred for user: ${userId}`, error);
            throw new Error(`Failed to get health records: ${error.message}`);
        }
    }

    async getRecentHealthRecords(userId, days = 30) {
        try {
            console.log(`[HealthController] getRecentHealthRecords: Fetching recent health records for user: ${userId}`);
            const records = await this.healthDao.getRecentHealthRecords(parseInt(userId), days);
            console.log(`[HealthController] getRecentHealthRecords: Found ${records.length} recent health records`);
            return records;
        } catch (error) {
            console.error(`[HealthController] getRecentHealthRecords: Error occurred`, error);
            throw new Error(`Failed to get recent health records: ${error.message}`);
        }
    }

    async getTodaysCheckIn(userId) {
        try {
            console.log(`[HealthController] getTodaysCheckIn: Fetching today's check-in for user: ${userId}`);
            const checkIn = await this.healthDao.getTodaysCheckIn(parseInt(userId));
            if (!checkIn) {
                console.log(`[HealthController] getTodaysCheckIn: No check-in found for today for user: ${userId}`);
                return null;
            }
            console.log(`[HealthController] getTodaysCheckIn: Check-in found for user: ${userId}`);
            return checkIn;
        } catch (error) {
            console.error(`[HealthController] getTodaysCheckIn: Error occurred`, error);
            throw new Error(`Failed to get today's check-in: ${error.message}`);
        }
    }

    async createHealthRecord(healthData) {
        try {
            console.log(`[HealthController] createHealthRecord: Creating health record for user: ${healthData.userId}`);
            
            // Validation
            if (!healthData.userId || !healthData.recordType) {
                throw new Error('Missing required fields: userId, recordType');
            }

            const validTypes = ['daily_check', 'appointment', 'medication', 'symptom'];
            if (!validTypes.includes(healthData.recordType)) {
                throw new Error(`Invalid record type. Must be one of: ${validTypes.join(', ')}`);
            }

            // Type-specific validations
            if (healthData.recordType === 'daily_check') {
                // Validate rating scales
                if (healthData.moodRating && (healthData.moodRating < 1 || healthData.moodRating > 5)) {
                    throw new Error('Mood rating must be between 1 and 5');
                }
                if (healthData.energyLevel && (healthData.energyLevel < 1 || healthData.energyLevel > 5)) {
                    throw new Error('Energy level must be between 1 and 5');
                }
                if (healthData.painLevel && (healthData.painLevel < 1 || healthData.painLevel > 10)) {
                    throw new Error('Pain level must be between 1 and 10');
                }
                if (healthData.sleepQuality && (healthData.sleepQuality < 1 || healthData.sleepQuality > 5)) {
                    throw new Error('Sleep quality must be between 1 and 5');
                }
                if (healthData.sleepHours && (healthData.sleepHours < 0 || healthData.sleepHours > 24)) {
                    throw new Error('Sleep hours must be between 0 and 24');
                }
            }

            if (healthData.recordType === 'appointment') {
                if (!healthData.appointmentType || !healthData.appointmentDate) {
                    throw new Error('Appointment type and date are required for appointment records');
                }
            }

            if (healthData.recordType === 'medication') {
                if (!healthData.medication) {
                    throw new Error('Medication name is required for medication records');
                }
            }

            const newRecord = await this.healthDao.createHealthRecord({
                ...healthData,
                userId: parseInt(healthData.userId)
            });
            
            console.log(`[HealthController] createHealthRecord: Health record created with ID: ${newRecord.id}`);
            return newRecord;
        } catch (error) {
            console.error('[HealthController] createHealthRecord: Error occurred', error);
            throw new Error(`Failed to create health record: ${error.message}`);
        }
    }

    async updateHealthRecord(id, updatedData) {
        try {
            console.log(`[HealthController] updateHealthRecord: Updating health record with ID: ${id}`);
            
            // Remove sensitive fields
            const { id: _, userId, dateCreated, ...safeData } = updatedData;

            const updatedRecord = await this.healthDao.updateHealthRecord(parseInt(id), safeData);
            if (!updatedRecord) {
                console.log(`[HealthController] updateHealthRecord: Health record not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[HealthController] updateHealthRecord: Health record updated with ID: ${id}`);
            return updatedRecord;
        } catch (error) {
            console.error(`[HealthController] updateHealthRecord: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to update health record: ${error.message}`);
        }
    }

    async deleteHealthRecord(id) {
        try {
            console.log(`[HealthController] deleteHealthRecord: Deleting health record with ID: ${id}`);
            const deletedRecord = await this.healthDao.deleteHealthRecord(parseInt(id));
            if (!deletedRecord) {
                console.log(`[HealthController] deleteHealthRecord: Health record not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[HealthController] deleteHealthRecord: Health record deleted with ID: ${id}`);
            return deletedRecord;
        } catch (error) {
            console.error(`[HealthController] deleteHealthRecord: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to delete health record: ${error.message}`);
        }
    }

    async getUpcomingAppointments(userId) {
        try {
            console.log(`[HealthController] getUpcomingAppointments: Fetching upcoming appointments for user: ${userId}`);
            const appointments = await this.healthDao.getUpcomingAppointments(parseInt(userId));
            console.log(`[HealthController] getUpcomingAppointments: Found ${appointments.length} upcoming appointments`);
            return appointments;
        } catch (error) {
            console.error(`[HealthController] getUpcomingAppointments: Error occurred`, error);
            throw new Error(`Failed to get upcoming appointments: ${error.message}`);
        }
    }

    async getHealthStats(userId, days = 30) {
        try {
            console.log(`[HealthController] getHealthStats: Getting health stats for user: ${userId}`);
            const stats = await this.healthDao.getHealthStats(parseInt(userId), days);
            if (!stats) {
                console.log(`[HealthController] getHealthStats: No health records found for user: ${userId}`);
                return null;
            }
            console.log(`[HealthController] getHealthStats: Stats calculated for user: ${userId}`);
            return stats;
        } catch (error) {
            console.error(`[HealthController] getHealthStats: Error occurred`, error);
            throw new Error(`Failed to get health stats: ${error.message}`);
        }
    }

    // Create daily check-in (convenience method)
    async createDailyCheckIn(userId, checkInData) {
        try {
            console.log(`[HealthController] createDailyCheckIn: Creating daily check-in for user: ${userId}`);
            
            const healthRecord = {
                userId: parseInt(userId),
                recordType: 'daily_check',
                ...checkInData
            };

            return await this.createHealthRecord(healthRecord);
        } catch (error) {
            console.error('[HealthController] createDailyCheckIn: Error occurred', error);
            throw new Error(`Failed to create daily check-in: ${error.message}`);
        }
    }

    // Schedule appointment (convenience method)
    async scheduleAppointment(userId, appointmentData) {
        try {
            console.log(`[HealthController] scheduleAppointment: Scheduling appointment for user: ${userId}`);
            
            const healthRecord = {
                userId: parseInt(userId),
                recordType: 'appointment',
                ...appointmentData
            };

            return await this.createHealthRecord(healthRecord);
        } catch (error) {
            console.error('[HealthController] scheduleAppointment: Error occurred', error);
            throw new Error(`Failed to schedule appointment: ${error.message}`);
        }
    }

    // Log medication (convenience method)
    async logMedication(userId, medicationData) {
        try {
            console.log(`[HealthController] logMedication: Logging medication for user: ${userId}`);
            
            const healthRecord = {
                userId: parseInt(userId),
                recordType: 'medication',
                medicationTime: new Date().toISOString(),
                ...medicationData
            };

            return await this.createHealthRecord(healthRecord);
        } catch (error) {
            console.error('[HealthController] logMedication: Error occurred', error);
            throw new Error(`Failed to log medication: ${error.message}`);
        }
    }

    // Get health dashboard data
    async getHealthDashboard(userId) {
        try {
            console.log(`[HealthController] getHealthDashboard: Getting health dashboard for user: ${userId}`);
            
            const [todaysCheckIn, stats, upcomingAppointments, recentRecords] = await Promise.all([
                this.getTodaysCheckIn(userId),
                this.getHealthStats(userId, 30),
                this.getUpcomingAppointments(userId),
                this.getRecentHealthRecords(userId, 7)
            ]);

            return {
                todaysCheckIn,
                stats,
                upcomingAppointments,
                recentActivity: recentRecords
            };
        } catch (error) {
            console.error(`[HealthController] getHealthDashboard: Error occurred`, error);
            throw new Error(`Failed to get health dashboard: ${error.message}`);
        }
    }

    // Helper method to determine recovery phase based on postpartum timeline
    calculateRecoveryPhase(deliveryDate) {
        try {
            const delivery = new Date(deliveryDate);
            const now = new Date();
            const daysSinceDelivery = Math.floor((now - delivery) / (1000 * 60 * 60 * 24));
            
            if (daysSinceDelivery <= 7) {
                return { phase: 'immediate', description: 'Immediate Postpartum (0-7 days)' };
            } else if (daysSinceDelivery <= 42) {
                return { phase: 'early', description: 'Early Postpartum (1-6 weeks)' };
            } else if (daysSinceDelivery <= 168) {
                return { phase: 'extended', description: 'Extended Postpartum (6 weeks - 6 months)' };
            } else {
                return { phase: 'ongoing', description: 'Ongoing Recovery (6+ months)' };
            }
        } catch (error) {
            console.error('[HealthController] calculateRecoveryPhase: Error occurred', error);
            return { phase: 'unknown', description: 'Unknown Recovery Phase' };
        }
    }
}

export default HealthController;