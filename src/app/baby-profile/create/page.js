import { allowMotherOnly } from "../../../auth-helpers.js";
import CreateBabyProfileClient from "./create-baby-profile-client.js";

export default async function CreateBabyProfilePage() {
    // Check authentication and authorization - Mother only
    const session = await allowMotherOnly();
    
    // Pass user ID to client component
    const userId = session.user.id;

    return <CreateBabyProfileClient userId={userId} />;
}