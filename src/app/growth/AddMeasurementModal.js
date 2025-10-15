'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

export default function AddMeasurementModal({ isOpen, onClose, onSave, babies, selectedBaby }) {
  const [formData, setFormData] = useState({
    babyId: selectedBaby?.id || '',
    weight: '',
    length: '',
    headCircumference: '',
    measurementDate: new Date().toISOString().split('T')[0],
    weightPercentile: '',
    lengthPercentile: '',
    headCircumferencePercentile: '',
    notes: '',
    location: 'home'
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.babyId) {
      setError('Please select a baby');
      return;
    }

    if (!formData.weight && !formData.length && !formData.headCircumference) {
      setError('Please provide at least one measurement');
      return;
    }

    if (formData.weight && (parseFloat(formData.weight) <= 0 || parseFloat(formData.weight) > 50)) {
      setError('Weight must be between 0 and 50 lbs');
      return;
    }

    if (formData.length && (parseFloat(formData.length) <= 0 || parseFloat(formData.length) > 48)) {
      setError('Length must be between 0 and 48 inches');
      return;
    }

    if (formData.headCircumference && (parseFloat(formData.headCircumference) <= 0 || parseFloat(formData.headCircumference) > 30)) {
      setError('Head circumference must be between 0 and 30 inches');
      return;
    }

    setIsSubmitting(true);

    try {
      // Convert numeric strings to numbers
      const dataToSubmit = {
        ...formData,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        length: formData.length ? parseFloat(formData.length) : undefined,
        headCircumference: formData.headCircumference ? parseFloat(formData.headCircumference) : undefined,
        weightPercentile: formData.weightPercentile ? parseFloat(formData.weightPercentile) : undefined,
        lengthPercentile: formData.lengthPercentile ? parseFloat(formData.lengthPercentile) : undefined,
        headCircumferencePercentile: formData.headCircumferencePercentile ? parseFloat(formData.headCircumferencePercentile) : undefined,
      };

      await onSave(dataToSubmit);

      // Reset form
      setFormData({
        babyId: selectedBaby?.id || '',
        weight: '',
        length: '',
        headCircumference: '',
        measurementDate: new Date().toISOString().split('T')[0],
        weightPercentile: '',
        lengthPercentile: '',
        headCircumferencePercentile: '',
        notes: '',
        location: 'home'
      });
    } catch (err) {
      setError(err.message || 'Failed to save measurement');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Add Growth Measurement</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {/* Baby Selection */}
              {babies && babies.length > 1 && (
                <div className="mb-3">
                  <label className="form-label">Select Baby</label>
                  <select
                    name="babyId"
                    className="form-select"
                    value={formData.babyId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose a baby...</option>
                    {babies.map(baby => (
                      <option key={baby.id} value={baby.id}>
                        {baby.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Measurement Date */}
              <div className="mb-3">
                <label className="form-label">Measurement Date</label>
                <input
                  type="date"
                  name="measurementDate"
                  className="form-control"
                  value={formData.measurementDate}
                  onChange={handleChange}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="row">
                {/* Weight */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">Weight (lbs)</label>
                  <input
                    type="number"
                    name="weight"
                    className="form-control"
                    value={formData.weight}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    max="50"
                    placeholder="e.g., 8.5"
                  />
                </div>

                {/* Length */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">Length (inches)</label>
                  <input
                    type="number"
                    name="length"
                    className="form-control"
                    value={formData.length}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    max="48"
                    placeholder="e.g., 21.0"
                  />
                </div>

                {/* Head Circumference */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">Head (inches)</label>
                  <input
                    type="number"
                    name="headCircumference"
                    className="form-control"
                    value={formData.headCircumference}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    max="30"
                    placeholder="e.g., 14.5"
                  />
                </div>
              </div>

              {/* Percentiles (Optional) */}
              <div className="mb-3">
                <label className="form-label text-muted">Growth Percentiles (Optional)</label>
                <div className="row">
                  <div className="col-md-4 mb-2">
                    <input
                      type="number"
                      name="weightPercentile"
                      className="form-control form-control-sm"
                      value={formData.weightPercentile}
                      onChange={handleChange}
                      min="0"
                      max="100"
                      placeholder="Weight %"
                    />
                  </div>
                  <div className="col-md-4 mb-2">
                    <input
                      type="number"
                      name="lengthPercentile"
                      className="form-control form-control-sm"
                      value={formData.lengthPercentile}
                      onChange={handleChange}
                      min="0"
                      max="100"
                      placeholder="Length %"
                    />
                  </div>
                  <div className="col-md-4 mb-2">
                    <input
                      type="number"
                      name="headCircumferencePercentile"
                      className="form-control form-control-sm"
                      value={formData.headCircumferencePercentile}
                      onChange={handleChange}
                      min="0"
                      max="100"
                      placeholder="Head %"
                    />
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="mb-3">
                <label className="form-label">Measured At</label>
                <select
                  name="location"
                  className="form-select"
                  value={formData.location}
                  onChange={handleChange}
                >
                  <option value="home">Home</option>
                  <option value="clinic">Clinic</option>
                  <option value="hospital">Hospital</option>
                </select>
              </div>

              {/* Notes */}
              <div className="mb-3">
                <label className="form-label">Notes (Optional)</label>
                <textarea
                  name="notes"
                  className="form-control"
                  rows="2"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Any additional observations..."
                ></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save Measurement'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
