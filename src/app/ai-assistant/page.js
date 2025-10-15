import { allowMotherAndAnyFamilyMember } from "../../auth-helpers.js";
import AIAssistantClient from "./ai-assistant-client";

export default async function AIAssistantPage() {
    // Check authentication and authorization - Mother and family members can ask questions
    await allowMotherAndAnyFamilyMember();

    return <AIAssistantClient />;
}