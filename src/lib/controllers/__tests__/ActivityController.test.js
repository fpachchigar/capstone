/**
 * Unit Tests for ActivityController using Mocha + Chai + Sinon
 * 
 * Tests activity tracking methods like feeding, sleep, diaper changes
 * using mocked ActivityDao with Sinon to avoid database dependencies.
 */

import { expect } from 'chai';
import sinon from 'sinon';
import ActivityController from '../ActivityController.js';
import ActivityDao from '../../dao/ActivityDao.js';

describe('ActivityController', () => {
  let activityController;
  let activityDaoStub;

  // Dummy test data for activities
  const mockFeedingActivity = {
    _id: '507f1f77bcf86cd799439021',
    babyId: '507f1f77bcf86cd799439011',
    type: 'feeding',
    feedingType: 'bottle',
    amount: 4,
    dateTime: new Date('2024-10-14T10:30:00'),
    notes: 'Fed well',
    createdBy: '507f1f77bcf86cd799439012'
  };

  const mockSleepActivity = {
    _id: '507f1f77bcf86cd799439022',
    babyId: '507f1f77bcf86cd799439011',
    type: 'sleep',
    startTime: '14:00',
    endTime: '16:30',
    sleepDuration: 150,
    sleepQuality: 'good',
    dateTime: new Date('2024-10-14T14:00:00'),
    createdBy: '507f1f77bcf86cd799439012'
  };

  const mockActivities = [mockFeedingActivity, mockSleepActivity];

  beforeEach(() => {
    // Create a new instance of ActivityController before each test
    activityController = new ActivityController();
    
    // Create stubs for all ActivityDao methods
    activityDaoStub = {
      getActivitiesByBabyId: sinon.stub(ActivityDao.prototype, 'getActivitiesByBabyId'),
      getActivitiesByType: sinon.stub(ActivityDao.prototype, 'getActivitiesByType'),
      getRecentActivities: sinon.stub(ActivityDao.prototype, 'getRecentActivities'),
      getTodaysActivities: sinon.stub(ActivityDao.prototype, 'getTodaysActivities'),
      createActivity: sinon.stub(ActivityDao.prototype, 'createActivity'),
      updateActivity: sinon.stub(ActivityDao.prototype, 'updateActivity'),
      deleteActivity: sinon.stub(ActivityDao.prototype, 'deleteActivity')
    };
  });

  afterEach(() => {
    // Restore all stubs after each test
    sinon.restore();
  });

  describe('getActivitiesByBabyId', () => {
    it('should return all activities for a baby', async () => {
      // Arrange
      activityDaoStub.getActivitiesByBabyId.resolves(mockActivities);

      // Act
      const result = await activityController.getActivitiesByBabyId('507f1f77bcf86cd799439011');

      // Assert
      expect(activityDaoStub.getActivitiesByBabyId.calledOnce).to.be.true;
      expect(activityDaoStub.getActivitiesByBabyId.calledWith('507f1f77bcf86cd799439011')).to.be.true;
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(2);
      expect(result[0].type).to.equal('feeding');
      expect(result[1].type).to.equal('sleep');
    });

    it('should return empty array when baby has no activities', async () => {
      // Arrange
      activityDaoStub.getActivitiesByBabyId.resolves([]);

      // Act
      const result = await activityController.getActivitiesByBabyId('507f1f77bcf86cd799439011');

      // Assert
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });

    it('should throw error when database fails', async () => {
      // Arrange
      activityDaoStub.getActivitiesByBabyId.rejects(new Error('Database error'));

      // Act & Assert
      try {
        await activityController.getActivitiesByBabyId('507f1f77bcf86cd799439011');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to get activities');
      }
    });
  });

  describe('getActivitiesByType', () => {
    it('should return only feeding activities', async () => {
      // Arrange
      activityDaoStub.getActivitiesByType.resolves([mockFeedingActivity]);

      // Act
      const result = await activityController.getActivitiesByType('507f1f77bcf86cd799439011', 'feeding');

      // Assert
      expect(activityDaoStub.getActivitiesByType.calledOnce).to.be.true;
      expect(activityDaoStub.getActivitiesByType.calledWith('507f1f77bcf86cd799439011', 'feeding')).to.be.true;
      expect(result).to.have.lengthOf(1);
      expect(result[0].type).to.equal('feeding');
    });

    it('should return only sleep activities', async () => {
      // Arrange
      activityDaoStub.getActivitiesByType.resolves([mockSleepActivity]);

      // Act
      const result = await activityController.getActivitiesByType('507f1f77bcf86cd799439011', 'sleep');

      // Assert
      expect(result[0].type).to.equal('sleep');
    });

    it('should return empty array when no activities of type exist', async () => {
      // Arrange
      activityDaoStub.getActivitiesByType.resolves([]);

      // Act
      const result = await activityController.getActivitiesByType('507f1f77bcf86cd799439011', 'diaper');

      // Assert
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });
  });

  describe('getRecentActivities', () => {
    it('should return recent activities with default limit', async () => {
      // Arrange
      activityDaoStub.getRecentActivities.resolves(mockActivities);

      // Act
      const result = await activityController.getRecentActivities('507f1f77bcf86cd799439011');

      // Assert
      expect(activityDaoStub.getRecentActivities.calledOnce).to.be.true;
      expect(activityDaoStub.getRecentActivities.calledWith('507f1f77bcf86cd799439011', 10)).to.be.true;
      expect(result).to.have.lengthOf(2);
    });

    it('should return recent activities with custom limit', async () => {
      // Arrange
      activityDaoStub.getRecentActivities.resolves([mockFeedingActivity]);

      // Act
      const result = await activityController.getRecentActivities('507f1f77bcf86cd799439011', 5);

      // Assert
      expect(activityDaoStub.getRecentActivities.calledWith('507f1f77bcf86cd799439011', 5)).to.be.true;
      expect(result).to.have.lengthOf(1);
    });
  });

  describe('getTodaysActivities', () => {
    it('should return activities for today only', async () => {
      // Arrange
      const todayActivities = [mockFeedingActivity];
      activityDaoStub.getTodaysActivities.resolves(todayActivities);

      // Act
      const result = await activityController.getTodaysActivities('507f1f77bcf86cd799439011');

      // Assert
      expect(activityDaoStub.getTodaysActivities.calledOnce).to.be.true;
      expect(activityDaoStub.getTodaysActivities.calledWith('507f1f77bcf86cd799439011')).to.be.true;
      expect(result).to.have.lengthOf(1);
      expect(result[0].type).to.equal('feeding');
    });

    it('should return empty array when no activities today', async () => {
      // Arrange
      activityDaoStub.getTodaysActivities.resolves([]);

      // Act
      const result = await activityController.getTodaysActivities('507f1f77bcf86cd799439011');

      // Assert
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });
  });

  describe('createActivity', () => {
    it('should create a feeding activity', async () => {
      // Arrange
      const newActivity = {
        babyId: '507f1f77bcf86cd799439011',
        type: 'feeding',
        feedingType: 'breast',
        duration: 20,
        side: 'left',
        dateTime: new Date(),
        createdBy: '507f1f77bcf86cd799439012'
      };
      
      const createdActivity = {
        ...mockFeedingActivity,
        ...newActivity,
        _id: '507f1f77bcf86cd799439023'
      };

      activityDaoStub.createActivity.resolves(createdActivity);

      // Act
      const result = await activityController.createActivity(newActivity);

      // Assert
      expect(activityDaoStub.createActivity.calledOnce).to.be.true;
      expect(result.type).to.equal('feeding');
      expect(result.feedingType).to.equal('breast');
    });

    it('should create a sleep activity', async () => {
      // Arrange
      const newSleepActivity = {
        babyId: '507f1f77bcf86cd799439011',
        type: 'sleep',
        startTime: '20:00',
        endTime: '06:00',
        sleepDuration: 600,
        dateTime: new Date(),
        createdBy: '507f1f77bcf86cd799439012'
      };
      
      const createdActivity = {
        ...mockSleepActivity,
        ...newSleepActivity,
        _id: '507f1f77bcf86cd799439024'
      };

      activityDaoStub.createActivity.resolves(createdActivity);

      // Act
      const result = await activityController.createActivity(newSleepActivity);

      // Assert
      expect(result.type).to.equal('sleep');
      expect(result.sleepDuration).to.be.greaterThan(0);
    });

    it('should throw error when required fields are missing', async () => {
      // Arrange
      const invalidActivity = { type: 'feeding' }; // Missing babyId

      // Act & Assert
      try {
        await activityController.createActivity(invalidActivity);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to create activity');
      }
    });
  });

  describe('updateActivity', () => {
    it('should update activity notes', async () => {
      // Arrange
      const updateData = { notes: 'Updated notes' };
      const updatedActivity = { ...mockFeedingActivity, notes: 'Updated notes' };
      activityDaoStub.updateActivity.resolves(updatedActivity);

      // Act
      const result = await activityController.updateActivity('507f1f77bcf86cd799439021', updateData);

      // Assert
      expect(activityDaoStub.updateActivity.calledOnce).to.be.true;
      expect(activityDaoStub.updateActivity.calledWith('507f1f77bcf86cd799439021', updateData)).to.be.true;
      expect(result.notes).to.equal('Updated notes');
    });

    it('should return null when activity not found', async () => {
      // Arrange
      activityDaoStub.updateActivity.resolves(null);

      // Act
      const result = await activityController.updateActivity('nonexistent', { notes: 'test' });

      // Assert
      expect(result).to.be.null;
    });

    it('should throw error when update fails', async () => {
      // Arrange
      activityDaoStub.updateActivity.rejects(new Error('Update failed'));

      // Act & Assert
      try {
        await activityController.updateActivity('507f1f77bcf86cd799439021', { notes: 'test' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to update activity');
      }
    });
  });

  describe('deleteActivity', () => {
    it('should delete activity successfully', async () => {
      // Arrange
      activityDaoStub.deleteActivity.resolves(mockFeedingActivity);

      // Act
      const result = await activityController.deleteActivity('507f1f77bcf86cd799439021');

      // Assert
      expect(activityDaoStub.deleteActivity.calledOnce).to.be.true;
      expect(activityDaoStub.deleteActivity.calledWith('507f1f77bcf86cd799439021')).to.be.true;
      expect(result._id).to.equal('507f1f77bcf86cd799439021');
    });

    it('should return null when activity not found', async () => {
      // Arrange
      activityDaoStub.deleteActivity.resolves(null);

      // Act
      const result = await activityController.deleteActivity('nonexistent');

      // Assert
      expect(result).to.be.null;
    });

    it('should throw error when delete fails', async () => {
      // Arrange
      activityDaoStub.deleteActivity.rejects(new Error('Delete failed'));

      // Act & Assert
      try {
        await activityController.deleteActivity('507f1f77bcf86cd799439021');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to delete activity');
      }
    });
  });
});
