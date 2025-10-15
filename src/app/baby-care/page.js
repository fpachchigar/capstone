import { allowMotherOnly } from "../../auth-helpers.js";
import BabyController from "../../lib/controllers/BabyController.js";
import ActivityController from "../../lib/controllers/ActivityController.js";
import BabyCareWrapper from "./BabyCareWrapper.js";
import QuickActions from "./QuickActions.js";
import AddActivityButton from "./AddActivityButton.js";
import AppHeader from "../../components/AppHeader.js";
import Link from 'next/link';
import { Baby, Clock, Milk } from "lucide-react";

export default async function BabyCarePage() {
    // Check authentication and authorization - Mother only
    const session = await allowMotherOnly();
    
    // Get user's babies
    const babyController = new BabyController();
    const activityController = new ActivityController();
    
    const babies = await babyController.getBabiesByUserId(session.user.id);
    
    // For now, use the first baby or null if none exist
    const selectedBaby = babies.length > 0 ? babies[0] : null;
    
    // Fetch activities for the selected baby
    let activities = [];
    if (selectedBaby?.id) {
        activities = await activityController.getRecentActivities(selectedBaby.id, 20);
    }

    // Separate activities by type for display
    const feedingSessions = activities.filter(activity => activity.type === 'feeding');
    const sleepSessions = activities.filter(activity => activity.type === 'sleep');
    const diaperChanges = activities.filter(activity => activity.type === 'diaper');
    const milestones = activities.filter(activity => activity.type === 'milestone');

    // Show baby selection if no baby exists
    if (!selectedBaby) {
        return (
            <div className="container-xl py-4">
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-5 text-center">
                        <Baby size={48} className="text-primary mb-3" />
                        <h3>No Baby Profile Found</h3>
                        <p className="text-muted mb-4">Create a baby profile to start tracking activities.</p>
                        <Link href="/baby-profile/create" className="btn btn-primary">
                            Create Baby Profile
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <BabyCareWrapper 
            userId={session.user.id} 
            babies={babies}
            selectedBaby={selectedBaby}
        >
            <div className="container-xl py-4">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <AppHeader 
                        title={`Baby Care - ${selectedBaby.name}`}
                        description="Track feeding, sleeping, and diaper changes"
                    />
                    <AddActivityButton />
                </div>

                <div className="row g-4">
                    {/* Quick Actions */}
                    <QuickActions />

                    {/* Recent Feedings */}
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm">
                            <div className="card-body p-4">
                                <h5 className="card-title d-flex align-items-center mb-3">
                                    🍼 Recent Feedings
                                </h5>
                                <div className="list-group list-group-flush">
                                    {feedingSessions.length > 0 ? (
                                        feedingSessions.slice(0, 5).map((session) => (
                                            <div key={session.id} className="list-group-item border-0 px-0">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <div>
                                                        <div className="fw-medium">
                                                            {session.feedingType === 'bottle' ? 'Bottle' : 
                                                             session.feedingType === 'breast' ? 'Breastfeeding' : 'Solid Food'}
                                                        </div>
                                                        <small className="text-muted">
                                                            {new Date(session.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} •
                                                            {session.amount && ` ${session.amount} oz`}
                                                            {session.duration && ` ${session.duration} min`}
                                                        </small>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-4 text-muted">
                                            <Milk size={32} className="mb-2 opacity-50" />
                                            <p>No feeding sessions logged yet</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sleep Sessions */}
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm">
                            <div className="card-body p-4">
                                <h5 className="card-title d-flex align-items-center mb-3">
                                    😴 Sleep Sessions
                                </h5>
                                <div className="list-group list-group-flush">
                                    {sleepSessions.length > 0 ? (
                                        sleepSessions.slice(0, 5).map((session) => (
                                            <div key={session.id} className="list-group-item border-0 px-0">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <div>
                                                        <div className="fw-medium">Sleep Session</div>
                                                        <small className="text-muted">
                                                            {session.startTime && new Date(`1970-01-01T${session.startTime}`).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                            {session.endTime && ` - ${new Date(`1970-01-01T${session.endTime}`).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`}
                                                            {session.sleepDuration && ` • ${Math.round(session.sleepDuration)} min`}
                                                            {session.sleepQuality && ` (${session.sleepQuality})`}
                                                        </small>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-4 text-muted">
                                            <Clock size={32} className="mb-2 opacity-50" />
                                            <p>No sleep sessions logged yet</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Diaper Changes */}
                    <div className="col-12">
                        <div className="card border-0 shadow-sm">
                            <div className="card-body p-4">
                                <h5 className="card-title d-flex align-items-center mb-3">
                                    ✨ Diaper Changes
                                </h5>
                                <div className="row g-3">
                                    {diaperChanges.length > 0 ? (
                                        diaperChanges.slice(0, 6).map((change) => (
                                            <div key={change.id} className="col-md-4">
                                                <div className="border rounded p-3">
                                                    <div className="d-flex justify-content-between align-items-center">
                                                        <div>
                                                            <div className="fw-medium text-capitalize">{change.diaperType}</div>
                                                            <small className="text-muted">
                                                                {new Date(change.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                            </small>
                                                            {change.notes && (
                                                                <div className="small text-muted mt-1">{change.notes}</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="col-12 text-center py-4 text-muted">
                                            <Baby size={32} className="mb-2 opacity-50" />
                                            <p>No diaper changes logged yet</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </BabyCareWrapper>
    );
}