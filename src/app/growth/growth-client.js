"use client";

import { motion } from "motion/react";
import { TrendingUp, Weight, Ruler, Calendar } from "lucide-react";

export default function GrowthClient() {
  const growthData = [
    { date: '2024-09-01', weight: 7.2, height: 19.5, age: '0w' },
    { date: '2024-09-15', weight: 7.8, height: 20.1, age: '2w' },
    { date: '2024-10-01', weight: 8.3, height: 20.8, age: '4w' },
    { date: '2024-10-07', weight: 8.5, height: 21.0, age: '5w 2d' }
  ];

  return (
    <div className="container-xl py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h2 mb-1">Growth Tracking</h1>
          <p className="text-muted mb-0">Monitor your baby's physical development</p>
        </div>
        <button className="btn btn-primary d-flex align-items-center">
          <Calendar size={16} className="me-2" />
          Add Measurement
        </button>
      </div>

      <div className="row g-4">
        {/* Growth Summary Cards */}
        <div className="col-md-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="rounded-3 bg-primary bg-opacity-10 p-2 me-3">
                    <Weight className="text-primary" size={20} />
                  </div>
                  <div>
                    <h6 className="mb-0">Current Weight</h6>
                    <small className="text-muted">Latest measurement</small>
                  </div>
                </div>
                <h3 className="mb-1">8.5 lbs</h3>
                <small className="text-success">
                  <TrendingUp size={14} className="me-1" />
                  +0.2 lbs from last week
                </small>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="col-md-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="rounded-3 bg-success bg-opacity-10 p-2 me-3">
                    <Ruler className="text-success" size={20} />
                  </div>
                  <div>
                    <h6 className="mb-0">Current Height</h6>
                    <small className="text-muted">Latest measurement</small>
                  </div>
                </div>
                <h3 className="mb-1">21.0 in</h3>
                <small className="text-success">
                  <TrendingUp size={14} className="me-1" />
                  +0.2 in from last week
                </small>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="col-md-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="rounded-3 bg-info bg-opacity-10 p-2 me-3">
                    <Calendar className="text-info" size={20} />
                  </div>
                  <div>
                    <h6 className="mb-0">Age</h6>
                    <small className="text-muted">Current age</small>
                  </div>
                </div>
                <h3 className="mb-1">5w 2d</h3>
                <small className="text-muted">Born Sept 1, 2024</small>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Growth Chart */}
        <div className="col-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="card-title mb-4">Growth Chart</h5>
                <div className="row">
                  <div className="col-lg-8">
                    {/* Simplified chart representation */}
                    <div className="position-relative" style={{ height: '300px' }}>
                      <div className="d-flex align-items-end justify-content-between h-100">
                        {growthData.map((point, index) => (
                          <div key={index} className="d-flex flex-column align-items-center">
                            <div 
                              className="bg-primary rounded-top"
                              style={{ 
                                width: '30px',
                                height: `${(point.weight / 10) * 200}px`,
                                marginBottom: '10px'
                              }}
                            ></div>
                            <small className="text-muted text-center">
                              <div>{point.age}</div>
                              <div>{point.weight}lbs</div>
                            </small>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-4">
                    <h6>Recent Measurements</h6>
                    <div className="list-group list-group-flush">
                      {growthData.slice(-3).reverse().map((measurement, index) => (
                        <div key={index} className="list-group-item border-0 px-0">
                          <div className="d-flex justify-content-between">
                            <div>
                              <div className="fw-medium">{measurement.date}</div>
                              <small className="text-muted">
                                {measurement.weight} lbs • {measurement.height} in
                              </small>
                            </div>
                            <small className="text-muted">{measurement.age}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Growth Percentiles */}
        <div className="col-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="card-title mb-4">Growth Percentiles</h5>
                <div className="row g-4">
                  <div className="col-md-6">
                    <h6>Weight Percentile</h6>
                    <div className="progress mb-2" style={{ height: '20px' }}>
                      <div 
                        className="progress-bar bg-primary" 
                        role="progressbar" 
                        style={{ width: '65%' }}
                        aria-valuenow="65" 
                        aria-valuemin="0" 
                        aria-valuemax="100"
                      >
                        65th
                      </div>
                    </div>
                    <small className="text-muted">Your baby is in the 65th percentile for weight</small>
                  </div>
                  <div className="col-md-6">
                    <h6>Height Percentile</h6>
                    <div className="progress mb-2" style={{ height: '20px' }}>
                      <div 
                        className="progress-bar bg-success" 
                        role="progressbar" 
                        style={{ width: '72%' }}
                        aria-valuenow="72" 
                        aria-valuemin="0" 
                        aria-valuemax="100"
                      >
                        72nd
                      </div>
                    </div>
                    <small className="text-muted">Your baby is in the 72nd percentile for height</small>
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