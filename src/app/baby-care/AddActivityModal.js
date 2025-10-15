"use client";

import { useState } from "react";
import { Save, X, Clock, Milk, Baby, Star } from "lucide-react";

export default function AddActivityModal({ isOpen, onClose, onSave, babies, selectedBaby }) {
  const [activeTab, setActiveTab] = useState('feeding');
  const [formData, setFormData] = useState({
    babyId: selectedBaby?.id || '',
    type: 'feeding',
    dateTime: new Date().toISOString().slice(0, 16), // YYYY-MM-DDTHH:MM format
    
    // Feeding fields
    feedingType: 'bottle',
    amount: '',
    duration: '',
    side: 'left',
    
    // Sleep fields
    startTime: '',
    endTime: '',
    sleepQuality: 'good',
    
    // Diaper fields
    diaperType: 'wet',
    
    // Milestone fields
    milestone: '',
    description: '',
    
    // Common
    notes: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFormData(prev => ({ ...prev, type: tab }));
    setErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.babyId) {
      newErrors.babyId = 'Please select a baby';
    }
    
    if (!formData.dateTime) {
      newErrors.dateTime = 'Date and time are required';
    }
    
    // Type-specific validations
    if (formData.type === 'feeding') {
      if (formData.feedingType === 'bottle' && !formData.amount) {
        newErrors.amount = 'Amount is required for bottle feeding';
      }
      if (formData.feedingType === 'breast' && !formData.duration) {
        newErrors.duration = 'Duration is required for breastfeeding';
      }
    }
    
    if (formData.type === 'sleep') {
      if (!formData.startTime) {
        newErrors.startTime = 'Start time is required';
      }
    }
    
    if (formData.type === 'milestone') {
      if (!formData.milestone) {
        newErrors.milestone = 'Milestone description is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Calculate sleep duration if both times are provided
      let activityData = { ...formData };
      
      if (formData.type === 'sleep' && formData.startTime && formData.endTime) {
        const start = new Date(`1970-01-01T${formData.startTime}`);
        const end = new Date(`1970-01-01T${formData.endTime}`);
        let duration = (end - start) / (1000 * 60); // minutes
        
        // Handle overnight sleep
        if (duration < 0) {
          duration += 24 * 60;
        }
        
        activityData.sleepDuration = duration;
      }
      
      await onSave(activityData);
      
      // Reset form
      setFormData({
        babyId: selectedBaby?.id || '',
        type: 'feeding',
        dateTime: new Date().toISOString().slice(0, 16),
        feedingType: 'bottle',
        amount: '',
        duration: '',
        side: 'left',
        startTime: '',
        endTime: '',
        sleepQuality: 'good',
        diaperType: 'wet',
        milestone: '',
        description: '',
        notes: ''
      });
      setActiveTab('feeding');
      onClose();
      
    } catch (error) {
      setErrors({ submit: error.message || 'Failed to save activity' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Add Activity</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {/* Baby Selection */}
              <div className="mb-4">
                <label htmlFor="babyId" className="form-label">Select Baby *</label>
                <select
                  className={`form-select ${errors.babyId ? 'is-invalid' : ''}`}
                  id="babyId"
                  name="babyId"
                  value={formData.babyId}
                  onChange={handleInputChange}
                >
                  <option value="">Choose baby...</option>
                  {babies.map(baby => (
                    <option key={baby.id} value={baby.id}>{baby.name}</option>
                  ))}
                </select>
                {errors.babyId && <div className="invalid-feedback">{errors.babyId}</div>}
              </div>

              {/* Date and Time */}
              <div className="mb-4">
                <label htmlFor="dateTime" className="form-label">Date & Time *</label>
                <input
                  type="datetime-local"
                  className={`form-control ${errors.dateTime ? 'is-invalid' : ''}`}
                  id="dateTime"
                  name="dateTime"
                  value={formData.dateTime}
                  onChange={handleInputChange}
                />
                {errors.dateTime && <div className="invalid-feedback">{errors.dateTime}</div>}
              </div>

              {/* Activity Type Tabs */}
              <ul className="nav nav-pills mb-4" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'feeding' ? 'active' : ''}`}
                    type="button"
                    onClick={() => handleTabChange('feeding')}
                  >
                    <Milk size={16} className="me-1" />
                    Feeding
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'sleep' ? 'active' : ''}`}
                    type="button"
                    onClick={() => handleTabChange('sleep')}
                  >
                    <Clock size={16} className="me-1" />
                    Sleep
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'diaper' ? 'active' : ''}`}
                    type="button"
                    onClick={() => handleTabChange('diaper')}
                  >
                    <Baby size={16} className="me-1" />
                    Diaper
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'milestone' ? 'active' : ''}`}
                    type="button"
                    onClick={() => handleTabChange('milestone')}
                  >
                    <Star size={16} className="me-1" />
                    Milestone
                  </button>
                </li>
              </ul>

              {/* Tab Content */}
              <div className="tab-content">
                {/* Feeding Tab */}
                {activeTab === 'feeding' && (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="feedingType" className="form-label">Feeding Type *</label>
                      <select
                        className="form-select"
                        id="feedingType"
                        name="feedingType"
                        value={formData.feedingType}
                        onChange={handleInputChange}
                      >
                        <option value="bottle">Bottle</option>
                        <option value="breast">Breastfeeding</option>
                        <option value="solid">Solid Food</option>
                      </select>
                    </div>
                    
                    {(formData.feedingType === 'bottle' || formData.feedingType === 'solid') && (
                      <div className="col-md-6">
                        <label htmlFor="amount" className="form-label">Amount (oz) *</label>
                        <input
                          type="number"
                          step="0.1"
                          className={`form-control ${errors.amount ? 'is-invalid' : ''}`}
                          id="amount"
                          name="amount"
                          value={formData.amount}
                          onChange={handleInputChange}
                          placeholder="e.g., 3.5"
                        />
                        {errors.amount && <div className="invalid-feedback">{errors.amount}</div>}
                      </div>
                    )}
                    
                    {formData.feedingType === 'breast' && (
                      <>
                        <div className="col-md-6">
                          <label htmlFor="duration" className="form-label">Duration (minutes) *</label>
                          <input
                            type="number"
                            className={`form-control ${errors.duration ? 'is-invalid' : ''}`}
                            id="duration"
                            name="duration"
                            value={formData.duration}
                            onChange={handleInputChange}
                            placeholder="e.g., 15"
                          />
                          {errors.duration && <div className="invalid-feedback">{errors.duration}</div>}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="side" className="form-label">Side</label>
                          <select
                            className="form-select"
                            id="side"
                            name="side"
                            value={formData.side}
                            onChange={handleInputChange}
                          >
                            <option value="left">Left</option>
                            <option value="right">Right</option>
                            <option value="both">Both</option>
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Sleep Tab */}
                {activeTab === 'sleep' && (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="startTime" className="form-label">Start Time *</label>
                      <input
                        type="time"
                        className={`form-control ${errors.startTime ? 'is-invalid' : ''}`}
                        id="startTime"
                        name="startTime"
                        value={formData.startTime}
                        onChange={handleInputChange}
                      />
                      {errors.startTime && <div className="invalid-feedback">{errors.startTime}</div>}
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="endTime" className="form-label">End Time</label>
                      <input
                        type="time"
                        className="form-control"
                        id="endTime"
                        name="endTime"
                        value={formData.endTime}
                        onChange={handleInputChange}
                      />
                      <div className="form-text">Leave empty if still sleeping</div>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="sleepQuality" className="form-label">Sleep Quality</label>
                      <select
                        className="form-select"
                        id="sleepQuality"
                        name="sleepQuality"
                        value={formData.sleepQuality}
                        onChange={handleInputChange}
                      >
                        <option value="good">Good</option>
                        <option value="fair">Fair</option>
                        <option value="poor">Poor</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Diaper Tab */}
                {activeTab === 'diaper' && (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="diaperType" className="form-label">Diaper Type *</label>
                      <select
                        className="form-select"
                        id="diaperType"
                        name="diaperType"
                        value={formData.diaperType}
                        onChange={handleInputChange}
                      >
                        <option value="wet">Wet</option>
                        <option value="dirty">Dirty</option>
                        <option value="both">Both</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Milestone Tab */}
                {activeTab === 'milestone' && (
                  <div className="row g-3">
                    <div className="col-12">
                      <label htmlFor="milestone" className="form-label">Milestone *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.milestone ? 'is-invalid' : ''}`}
                        id="milestone"
                        name="milestone"
                        value={formData.milestone}
                        onChange={handleInputChange}
                        placeholder="e.g., First smile, Rolled over"
                      />
                      {errors.milestone && <div className="invalid-feedback">{errors.milestone}</div>}
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="description" className="form-label">Description</label>
                      <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        rows="3"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Additional details about this milestone..."
                      ></textarea>
                    </div>
                  </div>
                )}

                {/* Notes (Common for all types) */}
                <div className="mt-3">
                  <label htmlFor="notes" className="form-label">Notes</label>
                  <textarea
                    className="form-control"
                    id="notes"
                    name="notes"
                    rows="2"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Additional notes..."
                  ></textarea>
                </div>
              </div>

              {errors.submit && (
                <div className="alert alert-danger mt-3" role="alert">
                  {errors.submit}
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} className="me-2" />
                    Save Activity
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}