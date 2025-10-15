import { allowMotherAndAnyFamilyMember } from "../auth-helpers.js";
import BabyController from "../lib/controllers/BabyController.js";
import ActivityController from "../lib/controllers/ActivityController.js";
import AppHeader from "../components/AppHeader.js";
import { Baby, Calendar, Milk, Clock } from "lucide-react";

// This is a Server Component that renders most content server-side
export default async function OverviewPage() {
  try {
    // Check authentication and authorization
    const session = await allowMotherAndAnyFamilyMember();
    
    // Initialize controllers
    const babyController = new BabyController();
    const activityController = new ActivityController();
    
    // Get all babies for this user
    const allBabies = await babyController.getBabiesByUserId(session.user.id);
    
    // If no baby profiles exist, show create baby profile UI
    if (!allBabies || allBabies.length === 0) {
      return (
        <div className="container-xl py-4">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm" style={{ backgroundColor: '#fef3c7' }}>
                <div className="card-body p-4 text-center">
                  <h4 className="mb-3" style={{ color: '#92400e' }}>No Baby Profile Found</h4>
                  <p className="mb-4" style={{ color: '#92400e' }}>It looks like you haven't set up a baby profile yet. Create one to start tracking your baby's activities and milestones.</p>
                  <a href="/baby-profile/create" className="btn btn-warning px-4">
                    Create Baby Profile
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    // For now, use the first baby (in a real app, you'd have baby selection)
    const selectedBaby = allBabies[0];
    
    // Fetch data in parallel for better performance
    const [babyWithAge, todaysActivities, recentActivities] = await Promise.all([
      babyController.getBabyWithAge(selectedBaby.id),
      activityController.getTodaysActivities(selectedBaby.id),
      activityController.getRecentActivities(selectedBaby.id, 10)
    ]);

    // Separate today's activities by type
    const feedingSessions = todaysActivities.filter(activity => activity.type === 'feeding');
    const sleepSessions = todaysActivities.filter(activity => activity.type === 'sleep');
    const diaperChanges = todaysActivities.filter(activity => activity.type === 'diaper');
    
    // Calculate activity stats
    const totalSleepMinutes = sleepSessions.reduce((total, session) => total + (session.sleepDuration || 0), 0);
    const totalSleepHours = Math.round(totalSleepMinutes / 60 * 10) / 10;

    // Server-rendered content with minimal client interactivity
    return (
      <div className="min-vh-100 p-4" style={{ backgroundColor: '#f8f9fa' }}>
        <div className="container-xl">
          {/* Client component for theme toggle only */}
          <AppHeader 
            title="Baby Overview" 
            description="Track your baby's daily activities and growth"
            showThemeToggle={true}
          />
          
          {/* Server-rendered baby profile */}
          <div className="mb-4">
            <div className="card border-0 shadow-sm" style={{ borderRadius: '16px' }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-4">
                  <div className="me-3">
                    <div 
                      className="rounded-circle d-flex align-items-center justify-content-center"
                      style={{ 
                        width: '64px', 
                        height: '64px', 
                        backgroundColor: '#fce4ec',
                        color: '#e91e63' 
                      }}
                    >
                      <Baby size={32} />
                    </div>
                  </div>
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center mb-1">
                      <h4 className="mb-0 me-3">{babyWithAge.name}</h4>
                      <span 
                        className="badge rounded-pill px-3 py-2"
                        style={{ 
                          backgroundColor: '#e91e63',
                          fontSize: '12px',
                          color: 'white'
                        }}
                      >
                        {babyWithAge.age}
                      </span>
                    </div>
                    <div className="d-flex align-items-center text-muted">
                      <Calendar size={16} className="me-2" />
                      <span className="small">
                        Born {new Date(babyWithAge.birthDate).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="row text-center">
                  <div className="col-6">
                    <div className="small text-muted mb-1">Birth Weight</div>
                    <div className="h4 fw-bold">{babyWithAge.birthWeight || 'N/A'} lbs</div>
                  </div>
                  <div className="col-6">
                    <div className="small text-muted mb-1">Current Weight</div>
                    <div className="h4 fw-bold">{babyWithAge.currentWeight || 'N/A'} lbs</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Server-rendered today's activity stats */}
          <div className="mb-4">
            <div className="card border-0 shadow-sm" style={{ borderRadius: '16px' }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-4">
                  <Calendar size={20} className="text-muted me-2" />
                  <h5 className="mb-0">Today's Activity</h5>
                </div>

                <div className="row g-4 text-center">
                  <div className="col-6 col-md-3">
                    <div className="d-flex flex-column align-items-center">
                      <div className="text-primary mb-2">
                        <Milk size={32} />
                      </div>
                      <div className="h3 fw-bold text-primary mb-0">{feedingSessions.length}</div>
                      <div className="small text-muted">Feedings</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="d-flex flex-column align-items-center">
                      <div className="text-success mb-2">
                        <Clock size={32} />
                      </div>
                      <div className="h3 fw-bold text-success mb-0">{totalSleepHours}h</div>
                      <div className="small text-muted">Sleep</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="d-flex flex-column align-items-center">
                      <div className="text-warning mb-2">
                        <Baby size={32} />
                      </div>
                      <div className="h3 fw-bold text-warning mb-0">{diaperChanges.length}</div>
                      <div className="small text-muted">Diapers</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="d-flex flex-column align-items-center">
                      <div className="text-info mb-2" style={{ fontSize: '32px' }}>📊</div>
                      <div className="h3 fw-bold text-info mb-0">{todaysActivities.length}</div>
                      <div className="small text-muted">Total</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Server-rendered recent activities */}
          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                <div className="card-body p-4">
                  <h6 className="card-title mb-3 d-flex align-items-center">
                    <Milk size={18} className="me-2 text-primary" />
                    Recent Feedings
                  </h6>
                  {feedingSessions.length > 0 ? (
                    <div className="list-group list-group-flush">
                      {feedingSessions.slice(0, 3).map((session) => (
                        <div key={session.id} className="list-group-item border-0 px-0 py-2">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <div className="fw-medium small">
                                {session.feedingType === 'bottle' ? '🍼 Bottle' : 
                                 session.feedingType === 'breast' ? '🤱 Breastfeeding' : '🥄 Solid Food'}
                              </div>
                              <div className="text-muted small">
                                {new Date(session.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                {session.amount && ` • ${session.amount} oz`}
                                {session.duration && ` • ${session.duration} min`}
                                {session.side && ` (${session.side})`}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted">
                      <Milk size={32} className="mb-2 opacity-50" />
                      <div className="small">No feedings recorded today</div>
                    </div>
                  )}
                  {feedingSessions.length > 3 && (
                    <div className="text-center mt-3">
                      <a href="/baby-care" className="btn btn-sm btn-outline-primary">
                        View All Feedings
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                <div className="card-body p-4">
                  <h6 className="card-title mb-3 d-flex align-items-center">
                    <Clock size={18} className="me-2 text-success" />
                    Sleep Sessions
                  </h6>
                  {sleepSessions.length > 0 ? (
                    <div className="list-group list-group-flush">
                      {sleepSessions.slice(0, 3).map((session) => (
                        <div key={session.id} className="list-group-item border-0 px-0 py-2">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <div className="fw-medium small">😴 Sleep Session</div>
                              <div className="text-muted small">
                                {session.startTime && new Date(`1970-01-01T${session.startTime}`).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                {session.endTime && ` - ${new Date(`1970-01-01T${session.endTime}`).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`}
                                {session.sleepDuration && ` • ${Math.round(session.sleepDuration)} min`}
                                {session.sleepQuality && ` (${session.sleepQuality})`}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted">
                      <Clock size={32} className="mb-2 opacity-50" />
                      <div className="small">No sleep sessions recorded today</div>
                    </div>
                  )}
                  {sleepSessions.length > 3 && (
                    <div className="text-center mt-3">
                      <a href="/baby-care" className="btn btn-sm btn-outline-success">
                        View All Sleep
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Server-rendered quick actions */}
          <div className="card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
            <div className="card-body p-4">
              <h6 className="card-title mb-3">Quick Actions</h6>
              <div className="row g-3">
                <div className="col-md-3 col-6">
                  <a href="/baby-care" className="btn btn-outline-primary w-100 py-3 text-decoration-none">
                    <Milk size={20} className="mb-2 d-block mx-auto" />
                    <small className="d-block">Baby Care</small>
                  </a>
                </div>
                <div className="col-md-3 col-6">
                  <a href="/growth" className="btn btn-outline-success w-100 py-3 text-decoration-none">
                    <div style={{ fontSize: '20px' }} className="mb-2">📏</div>
                    <small className="d-block">Growth</small>
                  </a>
                </div>
                <div className="col-md-3 col-6">
                  <a href="/maternal-health" className="btn btn-outline-warning w-100 py-3 text-decoration-none">
                    <div style={{ fontSize: '20px' }} className="mb-2">🩺</div>
                    <small className="d-block">Health</small>
                  </a>
                </div>
                <div className="col-md-3 col-6">
                  <a href="/ai-assistant" className="btn btn-outline-info w-100 py-3 text-decoration-none">
                    <div style={{ fontSize: '20px' }} className="mb-2">🤖</div>
                    <small className="d-block">AI Assistant</small>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading overview data:', error);
    
    // Return error state
    return (
      <div className="container-xl py-4">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Error Loading Data</h4>
          <p>We're having trouble loading your baby's information. Please try refreshing the page.</p>
          <hr />
          <p className="mb-0">If the problem persists, please contact support.</p>
        </div>
      </div>
    );
  }
}