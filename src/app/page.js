// Import the server-side overview page
import OverviewPage from "./page-overview-server.js";
import { allowMotherOnly } from "../auth-helpers.js";

export default async function HomePage() {

    // Check authentication and authorization
    // This will redirect user to resticted page if doesn't have 'mother' role
    await allowMotherOnly();

    // Render the server-side overview page as the home page
    return <OverviewPage />;
}