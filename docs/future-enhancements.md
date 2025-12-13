# Future Enhancements for Psalm Reading Club

This document outlines potential high-impact features that can be developed after the core application functionality, including the user dashboard, is complete and stable.

## 1. Sermon & Content Integration

### a. Vision: The "Connected Sunday to Monday" Experience

To transform the app from a general spiritual tool into a true extension of a specific church's ministry, we can integrate the church's own teachings directly into the reflection experience.

Imagine a church member reflects on a passage about forgiveness, and the AI gently responds by saying, "This reminds me of the point Pastor John made in his sermon last Sunday about letting go of resentment..." This creates a seamless spiritual journey from the Sunday service into the user's daily life, reinforcing the church's message and deepening its impact.

### b. High-Level Implementation Plan

This is a multi-part feature requiring a backend for pastors and an updated AI flow.

1.  **Pastor's Dashboard (Backend):**
    *   **Objective:** Create a simple, secure web interface for church leaders.
    *   **Process:**
        *   Pastors can log in and upload sermon transcripts, notes, or Bible study materials for the week.
        *   They could also create "custom reflection tracks" for specific seasons (like Advent or Lent) or for small groups.

2.  **AI Model Enhancement (Backend):**
    *   **Objective:** Update the AI flows to use the pastor's content as a primary source of context.
    *   **Process:**
        *   When a user from a partner church begins a reflection, the AI flow will first retrieve the latest content uploaded by their pastor.
        *   The prompt will be updated to instruct the AI to reference these specific teachings when relevant, creating a highly personalized and integrated reflection.

3.  **Community Connection Hub (Frontend/Backend):**
    *   **Objective:** Use the app as a gentle touchpoint for the church community.
    *   **Process:**
        *   The app can send reminders for upcoming services or special events.
        *   For members who are unable to attend in person, it can provide a direct link to the livestream or a recording, ensuring they always feel connected and part of the flock.

### c. Status & Priority

-   **Status:** **Idea Parked.**
-   **Priority:** **High** (Post-MVP for Church Partnerships).
-   **Reasoning:** This feature is the key differentiator for the church-facing business model. It provides a unique and powerful reason for a church to partner with the platform, as it directly extends the reach and impact of their own ministry. This will be a central part of the pitch to potential church partners.
