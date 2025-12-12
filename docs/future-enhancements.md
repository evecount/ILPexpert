# Future Enhancements for Palm Reading Club

This document outlines potential high-impact features that can be developed after the core application functionality, including the user dashboard, is complete and stable.

## 1. Dynamic Palm Line Highlighting

### a. Vision: The "Wow" Factor

To dramatically increase user engagement and the perceived "magic" of the reading, we can dynamically highlight the specific palm lines (e.g., Heart Line, Head Line, Life Line) on the user's uploaded image as the AI report discusses them.

Imagine the user is reading about their Heart Line, and at that exact moment, an animated SVG path draws itself over that line on their palm photo. This would make the experience feel incredibly personal, interactive, and technologically advanced.

### b. High-Level Implementation Plan

This is a two-part feature requiring both backend AI work and frontend development.

1.  **AI Model Enhancement (Backend):**
    *   **Objective:** Create a new, specialized Genkit flow that can identify the coordinates of key palm lines within an image.
    *   **Process:**
        *   The flow would take the user's palm image URI as input.
        *   The prompt would instruct the AI model (Gemini) to act as an image analysis expert. Its task would be to return a structured JSON object, not a text report.
        *   **Example JSON Output:**
            ```json
            {
              "heartLine": [
                {"x": 120, "y": 250},
                {"x": 150, "y": 240},
                {"x": 200, "y": 235},
                ...
              ],
              "headLine": [ ... ],
              "lifeLine": [ ... ]
            }
            ```
    *   This flow would be called *in addition* to the text-generation flows.

2.  **UI/UX Implementation (Frontend):**
    *   **Objective:** Overlay the coordinates from the AI onto the palm image as SVG paths.
    *   **Process:**
        *   On the `/reading` page, the component displaying the palm image would be wrapped in a container with a relative position.
        *   An `<svg>` element would be positioned absolutely over the image.
        *   As the main report text is streamed or displayed, the application would parse the content for keywords (e.g., "Heart Line").
        *   When a keyword is detected, the corresponding array of coordinates from the AI's JSON output would be used to render or animate a `<path>` element within the SVG, visually highlighting the line on the user's palm.

### c. Status & Priority

-   **Status:** **Idea Parked.**
-   **Priority:** **High** (Post-MVP).
-   **Reasoning:** While this feature offers a significant enhancement to the user experience, it introduces complexity. The immediate priority is to complete the core user journey and the financial planner's dashboard. We will revisit this feature once the primary objectives are met.
