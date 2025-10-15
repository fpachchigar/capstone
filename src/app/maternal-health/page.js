import { allowMotherOnly } from "../../auth-helpers.js";
import MaternalHealthClient from "./maternal-health-client";

export default async function MaternalHealthPage() {
    // Check authentication and authorization - Mother only (personal health data)
    await allowMotherOnly();

    return <MaternalHealthClient />;
}