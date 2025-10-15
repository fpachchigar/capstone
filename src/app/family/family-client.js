"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Users, Share2, Plus, Heart, Settings, Camera, MessageCircle } from "lucide-react";

export default function FamilyClient() {
  const [familyMembers] = useState([
    {
      id: 1,
      name: "Mom",
      role: "Primary Caregiver",
      avatar: null,
      lastActive: "Active now",
      permissions: ["edit", "view", "share"]
    },
    {
      id: 2,
      name: "Dad",
      role: "Caregiver",
      avatar: null,
      lastActive: "2 hours ago",
      permissions: ["view", "share"]
    },
    {
      id: 3,
      name: "Grandma Sarah",
      role: "Family Member",
      avatar: null,
      lastActive: "1 day ago",
      permissions: ["view"]
    }
  ]);

  const [recentActivity] = useState([
    {
      id: 1,
      user: "Dad",
      action: "logged a feeding session",
      time: "2 hours ago",
      details: "Bottle feeding - 3 oz"
    },
    {
      id: 2,
      user: "Grandma Sarah",
      action: "viewed growth chart",
      time: "1 day ago",
      details: null
    },
    {
      id: 3,
      user: "Mom",
      action: "updated sleep log",
      time: "2 days ago",
      details: "Nap time 2 hours"
    }
  ]);

  const [sharedMoments] = useState([
    {
      id: 1,
      user: "Mom",
      type: "photo",
      content: "First smile! 😊",
      time: "3 hours ago",
      likes: 3
    },
    {
      id: 2,
      user: "Dad",
      type: "milestone",
      content: "Baby held head up during tummy time for 30 seconds!",
      time: "1 day ago",
      likes: 2
    },
    {
      id: 3,
      user: "Grandma Sarah",
      type: "note",
      content: "Such a precious little one. Can't wait to visit again! ❤️",
      time: "2 days ago",
      likes: 1
    }
  ]);

  return (
    <div className="container-xl py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h2 mb-1">Family Circle</h1>
          <p className="text-muted mb-0">Connect and share your baby's journey with loved ones</p>
        </div>
        <button className="btn btn-primary d-flex align-items-center">
          <Plus size={16} className="me-2" />
          Invite Family
        </button>
      </div>

      <div className="row g-4">
        {/* Family Members */}
        <div className="col-lg-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="card-title d-flex align-items-center mb-3">
                  <Users className="me-2" size={20} />
                  Family Members
                </h5>
                <div className="list-group list-group-flush">
                  {familyMembers.map((member) => (
                    <div key={member.id} className="list-group-item border-0 px-0">
                      <div className="d-flex align-items-center">
                        <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                          {member.name.charAt(0)}
                        </div>
                        <div className="flex-grow-1">
                          <div className="fw-medium">{member.name}</div>
                          <small className="text-muted">{member.role}</small>
                          <div className="small text-muted">{member.lastActive}</div>
                        </div>
                        <button className="btn btn-sm btn-outline-secondary">
                          <Settings size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="btn btn-outline-primary w-100 mt-3">
                  <Plus size={16} className="me-2" />
                  Add Family Member
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Shared Moments */}
        <div className="col-lg-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h5 className="card-title mb-0">
                    <Heart className="me-2" size={20} />
                    Shared Moments
                  </h5>
                  <button className="btn btn-primary btn-sm">
                    <Camera size={14} className="me-2" />
                    Share Moment
                  </button>
                </div>
                
                {/* Share Input */}
                <div className="mb-4">
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Share a special moment with your family..."
                    />
                    <button className="btn btn-outline-secondary" type="button">
                      <Camera size={16} />
                    </button>
                    <button className="btn btn-primary" type="button">Share</button>
                  </div>
                </div>

                {/* Moments Feed */}
                <div className="list-group list-group-flush">
                  {sharedMoments.map((moment) => (
                    <div key={moment.id} className="list-group-item border-0 px-0">
                      <div className="d-flex align-items-start">
                        <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center me-3" style={{ width: '35px', height: '35px' }}>
                          {moment.user.charAt(0)}
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center mb-1">
                            <span className="fw-medium me-2">{moment.user}</span>
                            <small className="text-muted">{moment.time}</small>
                          </div>
                          
                          {moment.type === 'photo' && (
                            <div className="mb-2">
                              <div className="border rounded p-3 bg-light text-center">
                                <Camera size={40} className="text-muted mb-2" />
                                <div>Photo shared</div>
                              </div>
                            </div>
                          )}
                          
                          <div className="mb-2">{moment.content}</div>
                          
                          <div className="d-flex align-items-center text-muted small">
                            <button className="btn btn-sm btn-link text-muted p-0 me-3">
                              <Heart size={14} className="me-1" />
                              {moment.likes}
                            </button>
                            <button className="btn btn-sm btn-link text-muted p-0">
                              <MessageCircle size={14} className="me-1" />
                              Comment
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <div className="col-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="card-title mb-3">Recent Family Activity</h5>
                <div className="row">
                  <div className="col-lg-8">
                    <div className="list-group list-group-flush">
                      {recentActivity.map((activity) => (
                        <div key={activity.id} className="list-group-item border-0 px-0">
                          <div className="d-flex align-items-center">
                            <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center me-3" style={{ width: '30px', height: '30px' }}>
                              {activity.user.charAt(0)}
                            </div>
                            <div className="flex-grow-1">
                              <div>
                                <span className="fw-medium">{activity.user}</span> {activity.action}
                              </div>
                              {activity.details && (
                                <small className="text-muted">{activity.details}</small>
                              )}
                            </div>
                            <small className="text-muted">{activity.time}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-lg-4">
                    <div className="border rounded p-3">
                      <h6 className="mb-3">Privacy Settings</h6>
                      <div className="form-check mb-2">
                        <input className="form-check-input" type="checkbox" id="sharePhotos" defaultChecked />
                        <label className="form-check-label small" htmlFor="sharePhotos">
                          Allow family to share photos
                        </label>
                      </div>
                      <div className="form-check mb-2">
                        <input className="form-check-input" type="checkbox" id="shareData" defaultChecked />
                        <label className="form-check-label small" htmlFor="shareData">
                          Share baby data with family
                        </label>
                      </div>
                      <div className="form-check">
                        <input className="form-check-input" type="checkbox" id="notifications" defaultChecked />
                        <label className="form-check-label small" htmlFor="notifications">
                          Send activity notifications
                        </label>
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