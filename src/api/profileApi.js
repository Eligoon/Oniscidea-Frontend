
import { apiRequest } from "./apiRequest.js";

export function getProfiles(token) {
    return apiRequest("/profiles", {
        method: "GET"
    }, token);
}
