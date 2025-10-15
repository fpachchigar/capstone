import { allowMotherAndAnyFamilyMember } from "../../auth-helpers.js";
import FamilyClient from "./family-client";

export default async function FamilyPage() {
    // Check authentication and authorization - Mother and family members can access family features
    await allowMotherAndAnyFamilyMember();

    return <FamilyClient />;
}