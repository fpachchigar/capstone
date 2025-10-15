import { allowMotherAndAnyFamilyMember } from "../../auth-helpers.js";
import BabyController from "../../lib/controllers/BabyController.js";
import GrowthController from "../../lib/controllers/GrowthController.js";
import GrowthWrapper from "./GrowthWrapper.js";
import AddMeasurementButton from "./AddMeasurementButton.js";
import AppHeader from "../../components/AppHeader.js";
import Link from 'next/link';
import { Baby, TrendingUp, Weight, Ruler, Calendar } from "lucide-react";

export default async function GrowthPage() {
    // Check authentication and authorization - Mother and family members
    const session = await allowMotherAndAnyFamilyMember();
    
    // Get user's babies
    const babyController = new BabyController();
    const growthController = new GrowthController();
    
    const babies = await babyController.getBabiesByUserId(session.user.id);
    
    // For now, use the first baby or null if none exist
    const selectedBaby = babies.length > 0 ? babies[0] : null;
    
    // Fetch growth records for the selected baby
    let growthRecords = [];
    let latestRecord = null;
    if (selectedBaby?.id) {
        growthRecords = await growthController.getGrowthRecordsByBabyId(selectedBaby.id);
        latestRecord = growthRecords.length > 0 ? growthRecords[0] : null;
    }

    // Calculate baby's age
    const calculateAge = (birthDate) => {
        const birth = new Date(birthDate);
        const now = new Date();
        const diffTime = Math.abs(now - birth);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const weeks = Math.floor(diffDays / 7);
        const days = diffDays % 7;
        return `${weeks}w ${days}d`;
    };

    // Show baby selection if no baby exists
    if (!selectedBaby) {
        return (
            <div className="container-xl py-4">
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-5 text-center">
                        <Baby size={48} className="text-primary mb-3" />
                        <h3>No Baby Profile Found</h3>
                        <p className="text-muted mb-4">Create a baby profile to start tracking growth.</p>
                        <Link href="/baby-profile/create" className="btn btn-primary">
                            Create Baby Profile
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const babyAge = calculateAge(selectedBaby.birthDate);

    return (
        <GrowthWrapper
            userId={session.user.id}
            babies={babies}
            selectedBaby={selectedBaby}
        >
            <div className="container-xl py-4">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <AppHeader 
                        title="Growth Tracking"
                        description="Monitor your baby's physical development"
                    />
                    <AddMeasurementButton />
                </div>

            <div className="row g-4">
                {/* Growth Summary Cards */}
                <div className="col-md-4">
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
                            {latestRecord ? (
                                <>
                                    <h3 className="mb-1">{latestRecord.weight} lbs</h3>
                                    {growthRecords.length > 1 && (
                                        <small className="text-success">
                                            <TrendingUp size={14} className="me-1" />
                                            +{(latestRecord.weight - growthRecords[1].weight).toFixed(1)} lbs from last measurement
                                        </small>
                                    )}
                                </>
                            ) : (
                                <p className="text-muted mb-0">No measurements yet</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body p-4">
                            <div className="d-flex align-items-center mb-3">
                                <div className="rounded-3 bg-success bg-opacity-10 p-2 me-3">
                                    <Ruler className="text-success" size={20} />
                                </div>
                                <div>
                                    <h6 className="mb-0">Current Length</h6>
                                    <small className="text-muted">Latest measurement</small>
                                </div>
                            </div>
                            {latestRecord ? (
                                <>
                                    <h3 className="mb-1">{latestRecord.length} in</h3>
                                    {growthRecords.length > 1 && (
                                        <small className="text-success">
                                            <TrendingUp size={14} className="me-1" />
                                            +{(latestRecord.length - growthRecords[1].length).toFixed(1)} in from last measurement
                                        </small>
                                    )}
                                </>
                            ) : (
                                <p className="text-muted mb-0">No measurements yet</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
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
                            <h3 className="mb-1">{babyAge}</h3>
                            <small className="text-muted">
                                Born {new Date(selectedBaby.birthDate).toLocaleDateString('en-US', { 
                                    month: 'long', 
                                    day: 'numeric', 
                                    year: 'numeric' 
                                })}
                            </small>
                        </div>
                    </div>
                </div>

                {/* Growth Chart */}
                <div className="col-12">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body p-4">
                            <h5 className="card-title mb-4">Growth Chart</h5>
                            {growthRecords.length > 0 ? (
                                <div className="row">
                                    <div className="col-lg-8">
                                        {/* Simplified chart representation */}
                                        <div className="position-relative" style={{ height: '300px' }}>
                                            <div className="d-flex align-items-end justify-content-between h-100">
                                                {growthRecords.slice(-5).reverse().map((point, index) => (
                                                    <div key={point.id || index} className="d-flex flex-column align-items-center">
                                                        <div 
                                                            className="bg-primary rounded-top"
                                                            style={{ 
                                                                width: '30px',
                                                                height: `${(point.weight / 15) * 200}px`,
                                                                marginBottom: '10px'
                                                            }}
                                                        ></div>
                                                        <small className="text-muted text-center">
                                                            <div>{new Date(point.measurementDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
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
                                            {growthRecords.slice(0, 3).map((measurement) => (
                                                <div key={measurement.id} className="list-group-item border-0 px-0">
                                                    <div className="d-flex justify-content-between">
                                                        <div>
                                                            <div className="fw-medium">
                                                                {new Date(measurement.measurementDate).toLocaleDateString('en-US', { 
                                                                    month: 'short', 
                                                                    day: 'numeric',
                                                                    year: 'numeric'
                                                                })}
                                                            </div>
                                                            <small className="text-muted">
                                                                {measurement.weight} lbs • {measurement.length} in
                                                                {measurement.headCircumference && ` • ${measurement.headCircumference} in head`}
                                                            </small>
                                                        </div>
                                                    </div>
                                                    {measurement.notes && (
                                                        <small className="text-muted d-block mt-1">{measurement.notes}</small>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-5 text-muted">
                                    <Ruler size={48} className="mb-3 opacity-50" />
                                    <p>No growth measurements recorded yet</p>
                                    <p className="small">Add your first measurement to start tracking</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Growth Percentiles */}
                {latestRecord && (latestRecord.weightPercentile || latestRecord.lengthPercentile) && (
                    <div className="col-12">
                        <div className="card border-0 shadow-sm">
                            <div className="card-body p-4">
                                <h5 className="card-title mb-4">Growth Percentiles</h5>
                                <div className="row g-4">
                                    {latestRecord.weightPercentile && (
                                        <div className="col-md-6">
                                            <h6>Weight Percentile</h6>
                                            <div className="progress mb-2" style={{ height: '20px' }}>
                                                <div 
                                                    className="progress-bar bg-primary" 
                                                    role="progressbar" 
                                                    style={{ width: `${latestRecord.weightPercentile}%` }}
                                                    aria-valuenow={latestRecord.weightPercentile} 
                                                    aria-valuemin="0" 
                                                    aria-valuemax="100"
                                                >
                                                    {latestRecord.weightPercentile}th
                                                </div>
                                            </div>
                                            <small className="text-muted">
                                                Your baby is in the {latestRecord.weightPercentile}th percentile for weight
                                            </small>
                                        </div>
                                    )}
                                    {latestRecord.lengthPercentile && (
                                        <div className="col-md-6">
                                            <h6>Length Percentile</h6>
                                            <div className="progress mb-2" style={{ height: '20px' }}>
                                                <div 
                                                    className="progress-bar bg-success" 
                                                    role="progressbar" 
                                                    style={{ width: `${latestRecord.lengthPercentile}%` }}
                                                    aria-valuenow={latestRecord.lengthPercentile} 
                                                    aria-valuemin="0" 
                                                    aria-valuemax="100"
                                                >
                                                    {latestRecord.lengthPercentile}th
                                                </div>
                                            </div>
                                            <small className="text-muted">
                                                Your baby is in the {latestRecord.lengthPercentile}th percentile for length
                                            </small>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            </div>
        </GrowthWrapper>
    );
}