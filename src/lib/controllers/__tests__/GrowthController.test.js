/**
 * Unit Tests for GrowthController using Mocha + Chai + Sinon
 * 
 * Tests growth tracking methods for weight, length, and head circumference
 * using mocked GrowthDao with Sinon to avoid database dependencies.
 */

import { expect } from 'chai';
import sinon from 'sinon';
import GrowthController from '../GrowthController.js';
import GrowthDao from '../../dao/GrowthDao.js';

describe('GrowthController', () => {
  let growthController;
  let growthDaoStub;

  // Dummy test data for growth records
  const mockGrowthRecord = {
    _id: '507f1f77bcf86cd799439031',
    babyId: '507f1f77bcf86cd799439011',
    weight: 8.5,
    length: 21.0,
    headCircumference: 14.5,
    measurementDate: new Date('2024-10-14'),
    weightPercentile: 65,
    lengthPercentile: 72,
    notes: 'Healthy growth',
    measuredBy: '507f1f77bcf86cd799439012',
    location: 'clinic'
  };

  const mockGrowthRecords = [
    mockGrowthRecord,
    {
      _id: '507f1f77bcf86cd799439032',
      babyId: '507f1f77bcf86cd799439011',
      weight: 8.0,
      length: 20.5,
      headCircumference: 14.0,
      measurementDate: new Date('2024-10-07'),
      location: 'home'
    }
  ];

  beforeEach(() => {
    // Create a new instance of GrowthController before each test
    growthController = new GrowthController();
    
    // Create stubs for all GrowthDao methods
    growthDaoStub = {
      getGrowthRecordsByBabyId: sinon.stub(GrowthDao.prototype, 'getGrowthRecordsByBabyId'),
      getLatestGrowthRecord: sinon.stub(GrowthDao.prototype, 'getLatestGrowthRecord'),
      createGrowthRecord: sinon.stub(GrowthDao.prototype, 'createGrowthRecord'),
      updateGrowthRecord: sinon.stub(GrowthDao.prototype, 'updateGrowthRecord'),
      deleteGrowthRecord: sinon.stub(GrowthDao.prototype, 'deleteGrowthRecord'),
      getGrowthTrends: sinon.stub(GrowthDao.prototype, 'getGrowthTrends'),
      getGrowthStats: sinon.stub(GrowthDao.prototype, 'getGrowthStats')
    };
  });

  afterEach(() => {
    // Restore all stubs after each test
    sinon.restore();
  });

  describe('getGrowthRecordsByBabyId', () => {
    it('should return all growth records for a baby', async () => {
      // Arrange
      growthDaoStub.getGrowthRecordsByBabyId.resolves(mockGrowthRecords);

      // Act
      const result = await growthController.getGrowthRecordsByBabyId('507f1f77bcf86cd799439011');

      // Assert
      expect(growthDaoStub.getGrowthRecordsByBabyId.calledOnce).to.be.true;
      expect(growthDaoStub.getGrowthRecordsByBabyId.calledWith('507f1f77bcf86cd799439011')).to.be.true;
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(2);
      expect(result[0].weight).to.equal(8.5);
      expect(result[1].weight).to.equal(8.0);
    });

    it('should return empty array when no records exist', async () => {
      // Arrange
      growthDaoStub.getGrowthRecordsByBabyId.resolves([]);

      // Act
      const result = await growthController.getGrowthRecordsByBabyId('507f1f77bcf86cd799439011');

      // Assert
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });

    it('should throw error when baby ID is invalid', async () => {
      // Arrange
      growthDaoStub.getGrowthRecordsByBabyId.rejects(new Error('Invalid baby ID'));

      // Act & Assert
      try {
        await growthController.getGrowthRecordsByBabyId('invalid');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to get growth records');
      }
    });
  });

  describe('getLatestGrowthRecord', () => {
    it('should return the most recent growth record', async () => {
      // Arrange
      growthDaoStub.getLatestGrowthRecord.resolves(mockGrowthRecord);

      // Act
      const result = await growthController.getLatestGrowthRecord('507f1f77bcf86cd799439011');

      // Assert
      expect(growthDaoStub.getLatestGrowthRecord.calledOnce).to.be.true;
      expect(growthDaoStub.getLatestGrowthRecord.calledWith('507f1f77bcf86cd799439011')).to.be.true;
      expect(result.weight).to.equal(8.5);
      expect(result.length).to.equal(21.0);
    });

    it('should return null when no records exist', async () => {
      // Arrange
      growthDaoStub.getLatestGrowthRecord.resolves(null);

      // Act
      const result = await growthController.getLatestGrowthRecord('507f1f77bcf86cd799439011');

      // Assert
      expect(result).to.be.null;
    });

    it('should throw error when database fails', async () => {
      // Arrange
      growthDaoStub.getLatestGrowthRecord.rejects(new Error('Database error'));

      // Act & Assert
      try {
        await growthController.getLatestGrowthRecord('507f1f77bcf86cd799439011');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to get latest growth record');
      }
    });
  });

  describe('createGrowthRecord', () => {
    it('should create a new growth record with all measurements', async () => {
      // Arrange
      const newRecord = {
        babyId: '507f1f77bcf86cd799439011',
        weight: 9.0,
        length: 21.5,
        headCircumference: 15.0,
        measurementDate: new Date('2024-10-15'),
        notes: 'Good progress',
        measuredBy: '507f1f77bcf86cd799439012',
        location: 'home'
      };
      
      const createdRecord = {
        ...mockGrowthRecord,
        ...newRecord,
        _id: '507f1f77bcf86cd799439033'
      };

      growthDaoStub.createGrowthRecord.resolves(createdRecord);

      // Act
      const result = await growthController.createGrowthRecord(newRecord);

      // Assert
      expect(growthDaoStub.createGrowthRecord.calledOnce).to.be.true;
      expect(growthDaoStub.createGrowthRecord.calledWith(newRecord)).to.be.true;
      expect(result.weight).to.equal(9.0);
      expect(result.length).to.equal(21.5);
    });

    it('should create record with only weight measurement', async () => {
      // Arrange
      const newRecord = {
        babyId: '507f1f77bcf86cd799439011',
        weight: 9.0,
        measurementDate: new Date()
      };
      
      const createdRecord = {
        ...mockGrowthRecord,
        ...newRecord,
        _id: '507f1f77bcf86cd799439034'
      };

      growthDaoStub.createGrowthRecord.resolves(createdRecord);

      // Act
      const result = await growthController.createGrowthRecord(newRecord);

      // Assert
      expect(result.weight).to.equal(9.0);
    });

    it('should throw error when babyId is missing', async () => {
      // Arrange
      const invalidRecord = { weight: 9.0 };

      // Act & Assert
      try {
        await growthController.createGrowthRecord(invalidRecord);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to create growth record');
      }
    });

    it('should throw error when no measurements provided', async () => {
      // Arrange
      const invalidRecord = { babyId: '507f1f77bcf86cd799439011' };

      // Act & Assert
      try {
        await growthController.createGrowthRecord(invalidRecord);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to create growth record');
      }
    });

    it('should throw error when weight is out of range', async () => {
      // Arrange
      const invalidRecord = {
        babyId: '507f1f77bcf86cd799439011',
        weight: 60 // Too high
      };

      // Act & Assert
      try {
        await growthController.createGrowthRecord(invalidRecord);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to create growth record');
      }
    });
  });

  describe('updateGrowthRecord', () => {
    it('should update growth record notes', async () => {
      // Arrange
      const updateData = { notes: 'Updated measurement notes' };
      const updatedRecord = { ...mockGrowthRecord, notes: 'Updated measurement notes' };
      growthDaoStub.updateGrowthRecord.resolves(updatedRecord);

      // Act
      const result = await growthController.updateGrowthRecord('507f1f77bcf86cd799439031', updateData);

      // Assert
      expect(growthDaoStub.updateGrowthRecord.calledOnce).to.be.true;
      expect(growthDaoStub.updateGrowthRecord.calledWith('507f1f77bcf86cd799439031', updateData)).to.be.true;
      expect(result.notes).to.equal('Updated measurement notes');
    });

    it('should return null when record not found', async () => {
      // Arrange
      growthDaoStub.updateGrowthRecord.resolves(null);

      // Act
      const result = await growthController.updateGrowthRecord('nonexistent', { notes: 'test' });

      // Assert
      expect(result).to.be.null;
    });

    it('should throw error when update fails', async () => {
      // Arrange
      growthDaoStub.updateGrowthRecord.rejects(new Error('Update failed'));

      // Act & Assert
      try {
        await growthController.updateGrowthRecord('507f1f77bcf86cd799439031', { notes: 'test' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to update growth record');
      }
    });
  });

  describe('deleteGrowthRecord', () => {
    it('should delete growth record successfully', async () => {
      // Arrange
      growthDaoStub.deleteGrowthRecord.resolves(mockGrowthRecord);

      // Act
      const result = await growthController.deleteGrowthRecord('507f1f77bcf86cd799439031');

      // Assert
      expect(growthDaoStub.deleteGrowthRecord.calledOnce).to.be.true;
      expect(growthDaoStub.deleteGrowthRecord.calledWith('507f1f77bcf86cd799439031')).to.be.true;
      expect(result._id).to.equal('507f1f77bcf86cd799439031');
    });

    it('should return null when record not found', async () => {
      // Arrange
      growthDaoStub.deleteGrowthRecord.resolves(null);

      // Act
      const result = await growthController.deleteGrowthRecord('nonexistent');

      // Assert
      expect(result).to.be.null;
    });

    it('should throw error when delete fails', async () => {
      // Arrange
      growthDaoStub.deleteGrowthRecord.rejects(new Error('Delete failed'));

      // Act & Assert
      try {
        await growthController.deleteGrowthRecord('507f1f77bcf86cd799439031');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to delete growth record');
      }
    });
  });

  describe('getGrowthTrends', () => {
    it('should return growth trends for specified months', async () => {
      // Arrange
      growthDaoStub.getGrowthTrends.resolves(mockGrowthRecords);

      // Act
      const result = await growthController.getGrowthTrends('507f1f77bcf86cd799439011', 3);

      // Assert
      expect(growthDaoStub.getGrowthTrends.calledOnce).to.be.true;
      expect(growthDaoStub.getGrowthTrends.calledWith('507f1f77bcf86cd799439011', 3)).to.be.true;
      expect(result).to.have.lengthOf(2);
    });

    it('should use default 6 months when not specified', async () => {
      // Arrange
      growthDaoStub.getGrowthTrends.resolves(mockGrowthRecords);

      // Act
      const result = await growthController.getGrowthTrends('507f1f77bcf86cd799439011');

      // Assert
      expect(growthDaoStub.getGrowthTrends.calledWith('507f1f77bcf86cd799439011', 6)).to.be.true;
      expect(result).to.have.lengthOf(2);
    });

    it('should throw error when database fails', async () => {
      // Arrange
      growthDaoStub.getGrowthTrends.rejects(new Error('Database error'));

      // Act & Assert
      try {
        await growthController.getGrowthTrends('507f1f77bcf86cd799439011', 3);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to get growth trends');
      }
    });
  });

  describe('getGrowthStats', () => {
    it('should return growth statistics', async () => {
      // Arrange
      const mockStats = {
        averageWeight: 8.25,
        averageLength: 20.75,
        totalMeasurements: 2,
        lastMeasurement: new Date('2024-10-14')
      };
      growthDaoStub.getGrowthStats.resolves(mockStats);

      // Act
      const result = await growthController.getGrowthStats('507f1f77bcf86cd799439011');

      // Assert
      expect(growthDaoStub.getGrowthStats.calledOnce).to.be.true;
      expect(growthDaoStub.getGrowthStats.calledWith('507f1f77bcf86cd799439011')).to.be.true;
      expect(result.averageWeight).to.equal(8.25);
      expect(result.totalMeasurements).to.equal(2);
    });

    it('should return null when no records exist', async () => {
      // Arrange
      growthDaoStub.getGrowthStats.resolves(null);

      // Act
      const result = await growthController.getGrowthStats('507f1f77bcf86cd799439011');

      // Assert
      expect(result).to.be.null;
    });

    it('should throw error when database fails', async () => {
      // Arrange
      growthDaoStub.getGrowthStats.rejects(new Error('Database error'));

      // Act & Assert
      try {
        await growthController.getGrowthStats('507f1f77bcf86cd799439011');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to get growth stats');
      }
    });
  });
});
