/**
 * Unit Tests for BabyController using Mocha + Chai + Sinon
 * 
 * This file tests the BabyController methods by mocking the BabyDao with Sinon.
 * We use dummy data to simulate database responses without actually 
 * connecting to MongoDB.
 */

import { expect } from 'chai';
import sinon from 'sinon';
import BabyController from '../BabyController.js';
import BabyDao from '../../dao/BabyDao.js';

describe('BabyController', () => {
  let babyController;
  let babyDaoStub;

  // Dummy test data that simulates what MongoDB would return
  const mockBaby = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Emma',
    birthDate: new Date('2024-09-01'),
    gender: 'female',
    bloodGroup: 'A+',
    userId: '507f1f77bcf86cd799439012',
    primaryCaregiverId: '507f1f77bcf86cd799439012'
  };

  const mockBabies = [
    mockBaby,
    {
      _id: '507f1f77bcf86cd799439013',
      name: 'Oliver',
      birthDate: new Date('2024-08-15'),
      gender: 'male',
      bloodGroup: 'O+',
      userId: '507f1f77bcf86cd799439012',
      primaryCaregiverId: '507f1f77bcf86cd799439012'
    }
  ];

  beforeEach(() => {
    // Create a new instance of BabyController before each test
    babyController = new BabyController();
    
    // Create stubs for all BabyDao methods
    babyDaoStub = {
      getAllBabies: sinon.stub(BabyDao.prototype, 'getAllBabies'),
      getBabyById: sinon.stub(BabyDao.prototype, 'getBabyById'),
      getBabiesByUserId: sinon.stub(BabyDao.prototype, 'getBabiesByUserId'),
      createBaby: sinon.stub(BabyDao.prototype, 'createBaby'),
      updateBaby: sinon.stub(BabyDao.prototype, 'updateBaby'),
      deleteBaby: sinon.stub(BabyDao.prototype, 'deleteBaby')
    };
  });

  afterEach(() => {
    // Restore all stubs after each test
    sinon.restore();
  });

  describe('getAllBabies', () => {
    it('should return all babies from database', async () => {
      // Arrange
      babyDaoStub.getAllBabies.resolves(mockBabies);

      // Act
      const result = await babyController.getAllBabies();

      // Assert
      expect(babyDaoStub.getAllBabies.calledOnce).to.be.true;
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(2);
      expect(result[0].name).to.equal('Emma');
    });

    it('should return empty array when no babies exist', async () => {
      // Arrange
      babyDaoStub.getAllBabies.resolves([]);

      // Act
      const result = await babyController.getAllBabies();

      // Assert
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });

    it('should throw error when database fails', async () => {
      // Arrange
      babyDaoStub.getAllBabies.rejects(new Error('Database connection failed'));

      // Act & Assert
      try {
        await babyController.getAllBabies();
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to get all babies');
      }
    });
  });

  describe('getBabyById', () => {
    it('should return a baby when valid ID is provided', async () => {
      // Arrange
      babyDaoStub.getBabyById.resolves(mockBaby);

      // Act
      const result = await babyController.getBabyById('507f1f77bcf86cd799439011');

      // Assert
      expect(babyDaoStub.getBabyById.calledOnce).to.be.true;
      expect(babyDaoStub.getBabyById.calledWith('507f1f77bcf86cd799439011')).to.be.true;
      expect(result.name).to.equal('Emma');
      expect(result._id).to.equal('507f1f77bcf86cd799439011');
    });

    it('should return null when baby is not found', async () => {
      // Arrange
      babyDaoStub.getBabyById.resolves(null);

      // Act
      const result = await babyController.getBabyById('nonexistent');

      // Assert
      expect(result).to.be.null;
    });

    it('should throw error when ID is invalid', async () => {
      // Arrange
      babyDaoStub.getBabyById.rejects(new Error('Invalid ID format'));

      // Act & Assert
      try {
        await babyController.getBabyById('invalid');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to get baby by ID');
      }
    });
  });

  describe('getBabiesByUserId', () => {
    it('should return all babies for a specific user', async () => {
      // Arrange
      babyDaoStub.getBabiesByUserId.resolves(mockBabies);

      // Act
      const result = await babyController.getBabiesByUserId('507f1f77bcf86cd799439012');

      // Assert
      expect(babyDaoStub.getBabiesByUserId.calledOnce).to.be.true;
      expect(result).to.have.lengthOf(2);
    });

    it('should return empty array when user has no babies', async () => {
      // Arrange
      babyDaoStub.getBabiesByUserId.resolves([]);

      // Act
      const result = await babyController.getBabiesByUserId('507f1f77bcf86cd799439012');

      // Assert
      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });
  });

  describe('createBaby', () => {
    it('should create a new baby with valid data', async () => {
      // Arrange
      const newBabyData = {
        name: 'Sophia',
        birthDate: '2024-10-01',
        gender: 'female',
        bloodGroup: 'O+',
        userId: '507f1f77bcf86cd799439012',
        primaryCaregiverId: '507f1f77bcf86cd799439012'
      };

      const createdBaby = {
        ...mockBaby,
        ...newBabyData,
        _id: '507f1f77bcf86cd799439014'
      };

      babyDaoStub.createBaby.resolves(createdBaby);

      // Act
      const result = await babyController.createBaby(newBabyData);

      // Assert
      expect(babyDaoStub.createBaby.calledOnce).to.be.true;
      expect(result.name).to.equal('Sophia');
    });

    it('should throw error when required fields are missing', async () => {
      // Arrange
      const invalidData = { name: 'Test' }; // Missing required fields

      // Act & Assert
      try {
        await babyController.createBaby(invalidData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.include('Failed to create baby');
      }
    });
  });

  describe('updateBaby', () => {
    it('should update baby data successfully', async () => {
      // Arrange
      const updateData = { name: 'Emma Updated' };
      const updatedBaby = { ...mockBaby, ...updateData };
      
      babyDaoStub.updateBaby.resolves(updatedBaby);

      // Act
      const result = await babyController.updateBaby('507f1f77bcf86cd799439011', updateData);

      // Assert
      expect(babyDaoStub.updateBaby.calledOnce).to.be.true;
      expect(result.name).to.equal('Emma Updated');
    });

    it('should return null when baby to update is not found', async () => {
      // Arrange
      babyDaoStub.updateBaby.resolves(null);

      // Act
      const result = await babyController.updateBaby('nonexistent', { name: 'Test' });

      // Assert
      expect(result).to.be.null;
    });
  });

  describe('deleteBaby', () => {
    it('should delete baby successfully', async () => {
      // Arrange
      babyDaoStub.deleteBaby.resolves(mockBaby);

      // Act
      const result = await babyController.deleteBaby('507f1f77bcf86cd799439011');

      // Assert
      expect(babyDaoStub.deleteBaby.calledOnce).to.be.true;
      expect(result._id).to.equal('507f1f77bcf86cd799439011');
    });

    it('should return null when baby to delete is not found', async () => {
      // Arrange
      babyDaoStub.deleteBaby.resolves(null);

      // Act
      const result = await babyController.deleteBaby('nonexistent');

      // Assert
      expect(result).to.be.null;
    });
  });
});
