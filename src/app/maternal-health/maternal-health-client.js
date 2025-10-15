"use client";

import { motion } from "motion/react";
import { Heart, Activity, Moon, Calendar } from "lucide-react";

export default function MaternalHealthClient() {
  return (
    <div className="container-xl py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h2 mb-1">Maternal Health</h1>
          <p className="text-muted mb-0">Track your postnatal recovery and wellbeing</p>
        </div>
      </div>

      <div className="row g-4">
        {/* Recovery Stats */}
        <div className="col-12">
          <div className="row g-4">
            <div className="col-md-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4 text-center">
                    <div className="rounded-3 bg-danger bg-opacity-10 p-3 mb-3 d-inline-flex">
                      <Heart className="text-danger" size={24} />
                    </div>
                    <h5 className="mb-1">Recovery</h5>
                    <h3 className="text-danger mb-1">Week 5</h3>
                    <small className="text-muted">Postpartum</small>
                  </div>
                </div>
              </motion.div>
            </div>
            <div className="col-md-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4 text-center">
                    <div className="rounded-3 bg-success bg-opacity-10 p-3 mb-3 d-inline-flex">
                      <Activity className="text-success" size={24} />
                    </div>
                    <h5 className="mb-1">Energy Level</h5>
                    <h3 className="text-success mb-1">Good</h3>
                    <small className="text-muted">Today</small>
                  </div>
                </div>
              </motion.div>
            </div>
            <div className="col-md-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4 text-center">
                    <div className="rounded-3 bg-primary bg-opacity-10 p-3 mb-3 d-inline-flex">
                      <Moon className="text-primary" size={24} />
                    </div>
                    <h5 className="mb-1">Sleep Quality</h5>
                    <h3 className="text-primary mb-1">Fair</h3>
                    <small className="text-muted">Last night</small>
                  </div>
                </div>
              </motion.div>
            </div>
            <div className="col-md-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4 text-center">
                    <div className="rounded-3 bg-warning bg-opacity-10 p-3 mb-3 d-inline-flex">
                      <Calendar className="text-warning" size={24} />
                    </div>
                    <h5 className="mb-1">Check-up</h5>
                    <h3 className="text-warning mb-1">Due</h3>
                    <small className="text-muted">6-week visit</small>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Daily Mood & Symptoms */}
        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="card-title mb-4">Daily Check-in</h5>
                
                <div className="mb-4">
                  <label className="form-label">How are you feeling today?</label>
                  <div className="d-flex gap-2 mb-3">
                    {['😢', '😟', '😐', '😊', '😄'].map((emoji, index) => (
                      <button
                        key={index}
                        className={`btn btn-outline-secondary ${index === 2 ? 'active' : ''}`}
                        style={{ fontSize: '24px', width: '50px', height: '50px' }}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label">Energy Level (1-10)</label>
                  <input type="range" className="form-range" min="1" max="10" defaultValue="6" />
                  <div className="d-flex justify-content-between">
                    <small className="text-muted">Low</small>
                    <small className="text-muted">High</small>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Any symptoms today?</label>
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="fatigue" />
                    <label className="form-check-label" htmlFor="fatigue">Fatigue</label>
                  </div>
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="soreness" />
                    <label className="form-check-label" htmlFor="soreness">Soreness</label>
                  </div>
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="mood-swings" />
                    <label className="form-check-label" htmlFor="mood-swings">Mood swings</label>
                  </div>
                </div>

                <button className="btn btn-primary w-100">Save Daily Check-in</button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recovery Milestones */}
        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="card-title mb-4">Recovery Milestones</h5>
                
                <div className="list-group list-group-flush">
                  <div className="list-group-item border-0 px-0">
                    <div className="d-flex align-items-center">
                      <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center me-3" style={{ width: '30px', height: '30px' }}>
                        ✓
                      </div>
                      <div className="flex-grow-1">
                        <div className="fw-medium">Initial recovery (2 weeks)</div>
                        <small className="text-muted">Completed September 15</small>
                      </div>
                    </div>
                  </div>
                  
                  <div className="list-group-item border-0 px-0">
                    <div className="d-flex align-items-center">
                      <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center me-3" style={{ width: '30px', height: '30px' }}>
                        ✓
                      </div>
                      <div className="flex-grow-1">
                        <div className="fw-medium">Bleeding subsides (4 weeks)</div>
                        <small className="text-muted">Completed October 1</small>
                      </div>
                    </div>
                  </div>
                  
                  <div className="list-group-item border-0 px-0">
                    <div className="d-flex align-items-center">
                      <div className="rounded-circle bg-warning text-white d-flex align-items-center justify-content-center me-3" style={{ width: '30px', height: '30px' }}>
                        ⏳
                      </div>
                      <div className="flex-grow-1">
                        <div className="fw-medium">6-week checkup</div>
                        <small className="text-muted">Due October 13</small>
                      </div>
                    </div>
                  </div>
                  
                  <div className="list-group-item border-0 px-0">
                    <div className="d-flex align-items-center">
                      <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center me-3" style={{ width: '30px', height: '30px' }}>
                        ○
                      </div>
                      <div className="flex-grow-1">
                        <div className="fw-medium">Full recovery (6-8 weeks)</div>
                        <small className="text-muted">Expected mid-October</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Health Resources */}
        <div className="col-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="card-title mb-4">Health Resources</h5>
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="d-flex align-items-center p-3 border rounded">
                      <div className="rounded-3 bg-primary bg-opacity-10 p-2 me-3">
                        <Calendar className="text-primary" size={20} />
                      </div>
                      <div>
                        <h6 className="mb-1">Upcoming Appointments</h6>
                        <small className="text-muted">6-week postpartum checkup</small>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="d-flex align-items-center p-3 border rounded">
                      <div className="rounded-3 bg-success bg-opacity-10 p-2 me-3">
                        <Heart className="text-success" size={20} />
                      </div>
                      <div>
                        <h6 className="mb-1">Emergency Contacts</h6>
                        <small className="text-muted">Healthcare provider info</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}