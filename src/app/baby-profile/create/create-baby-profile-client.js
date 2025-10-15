"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Baby, Calendar, Save, ArrowLeft } from "lucide-react";

export default function CreateBabyProfileClient({ userId }) {
  const [formData, setFormData] = useState({
    name: '',
    dateOfBirth: '',
    gender: '',
    birthWeight: '',
    birthHeight: '',
    bloodType: '',
    allergies: '',
    medicalConditions: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const router = useRouter();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Baby name is required';
    }
    
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    } else {
      const birthDate = new Date(formData.dateOfBirth);
      const today = new Date();
      if (birthDate > today) {
        newErrors.dateOfBirth = 'Date of birth cannot be in the future';
      }
    }
    
    if (!formData.gender) {
      newErrors.gender = 'Gender is required';
    }
    
    if (formData.birthWeight && (isNaN(formData.birthWeight) || parseFloat(formData.birthWeight) <= 0)) {
      newErrors.birthWeight = 'Birth weight must be a valid positive number';
    }
    
    if (formData.birthHeight && (isNaN(formData.birthHeight) || parseFloat(formData.birthHeight) <= 0)) {
      newErrors.birthHeight = 'Birth height must be a valid positive number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/babies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          userId: userId,
          birthWeight: formData.birthWeight ? parseFloat(formData.birthWeight) : null,
          birthHeight: formData.birthHeight ? parseFloat(formData.birthHeight) : null,
        }),
      });
      
      if (response.ok) {
        // Success - redirect to home page
        router.push('/');
      } else {
        const errorData = await response.json();
        setErrors({ submit: errorData.error || 'Failed to create baby profile' });
      }
    } catch (error) {
      console.error('Error creating baby profile:', error);
      setErrors({ submit: 'An error occurred while creating the profile' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container-xl py-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-5">
                <div className="d-flex align-items-center mb-4">
                  <button 
                    onClick={() => router.back()}
                    className="btn btn-outline-secondary me-3"
                    type="button"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <div className="rounded-3 bg-primary bg-opacity-10 p-3 me-3">
                    <Baby className="text-primary" size={32} />
                  </div>
                  <div>
                    <h1 className="h3 mb-1">Create Baby Profile</h1>
                    <p className="text-muted mb-0">Set up your baby's profile to start tracking their journey</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="row g-4">
                    {/* Basic Information */}
                    <div className="col-12">
                      <h5 className="mb-3">Basic Information</h5>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="name" className="form-label">Baby's Name *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Enter baby's name"
                      />
                      {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="dateOfBirth" className="form-label">Date of Birth *</label>
                      <input
                        type="date"
                        className={`form-control ${errors.dateOfBirth ? 'is-invalid' : ''}`}
                        id="dateOfBirth"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                      />
                      {errors.dateOfBirth && <div className="invalid-feedback">{errors.dateOfBirth}</div>}
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="gender" className="form-label">Gender *</label>
                      <select
                        className={`form-select ${errors.gender ? 'is-invalid' : ''}`}
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                      {errors.gender && <div className="invalid-feedback">{errors.gender}</div>}
                    </div>

                    {/* Birth Details */}
                    <div className="col-12 mt-5">
                      <h5 className="mb-3">Birth Details</h5>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="birthWeight" className="form-label">Birth Weight (lbs)</label>
                      <input
                        type="number"
                        step="0.1"
                        className={`form-control ${errors.birthWeight ? 'is-invalid' : ''}`}
                        id="birthWeight"
                        name="birthWeight"
                        value={formData.birthWeight}
                        onChange={handleInputChange}
                        placeholder="e.g., 7.2"
                      />
                      {errors.birthWeight && <div className="invalid-feedback">{errors.birthWeight}</div>}
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="birthHeight" className="form-label">Birth Height (inches)</label>
                      <input
                        type="number"
                        step="0.1"
                        className={`form-control ${errors.birthHeight ? 'is-invalid' : ''}`}
                        id="birthHeight"
                        name="birthHeight"
                        value={formData.birthHeight}
                        onChange={handleInputChange}
                        placeholder="e.g., 20.5"
                      />
                      {errors.birthHeight && <div className="invalid-feedback">{errors.birthHeight}</div>}
                    </div>

                    {/* Medical Information */}
                    <div className="col-12 mt-5">
                      <h5 className="mb-3">Medical Information (Optional)</h5>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="bloodType" className="form-label">Blood Type</label>
                      <select
                        className="form-select"
                        id="bloodType"
                        name="bloodType"
                        value={formData.bloodType}
                        onChange={handleInputChange}
                      >
                        <option value="">Select blood type</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="allergies" className="form-label">Known Allergies</label>
                      <input
                        type="text"
                        className="form-control"
                        id="allergies"
                        name="allergies"
                        value={formData.allergies}
                        onChange={handleInputChange}
                        placeholder="e.g., Milk, Peanuts (leave blank if none)"
                      />
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="medicalConditions" className="form-label">Medical Conditions</label>
                      <textarea
                        className="form-control"
                        id="medicalConditions"
                        name="medicalConditions"
                        rows="3"
                        value={formData.medicalConditions}
                        onChange={handleInputChange}
                        placeholder="Any medical conditions or notes (leave blank if none)"
                      ></textarea>
                    </div>

                    {/* Submit */}
                    <div className="col-12 mt-5">
                      {errors.submit && (
                        <div className="alert alert-danger" role="alert">
                          {errors.submit}
                        </div>
                      )}
                      
                      <div className="d-flex gap-3">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => router.back()}
                          disabled={isLoading}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn btn-primary px-4"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Creating...
                            </>
                          ) : (
                            <>
                              <Save size={16} className="me-2" />
                              Create Baby Profile
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}