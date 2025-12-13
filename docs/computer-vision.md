# Computer Vision Strategy: From Image to Insight

This document outlines the strategic vision and high-level implementation plan for a potential future computer vision feature that could enhance the Psalm Reading Club platform.

## 1. The Core Vision: Data, Not Images

Our primary goal is to transition from processing and storing user-submitted images to a more sophisticated, private, and powerful model: **real-time data extraction**.

Instead of treating a user's photo as the primary input for a reflection, we could use a specialized computer vision AI model to instantly analyze the image, extract key symbolic features (e.g., patterns of light, shadow, or composition), and then **immediately discard the image**.

The AI that generates the reflection would never see the user's photo. It would only receive structured data representing the symbolic patterns within the image.

## 2. Strategic Benefits

This approach would offer three transformative advantages:

### a. Unparalleled Privacy & Trust
This is the most significant benefit. By not storing the user's image, we eliminate a major privacy concern. We could confidently and truthfully state that the user's personal photo is not saved, which would dramatically increase user trust and willingness to engage with the platform. It moves us from "private by policy" to "private by design."

### b. Superior AI Input
Structured data is a far more reliable and efficient input for a Large Language Model (LLM) than a raw image. Instead of asking the AI to "find meaning in this image," we can provide it with a precise set of data points. This allows for more abstract, creative, and consistent analysis, as the AI can work with symbolic data rather than interpreting pixels from scratch each time.

### c. The "Magic" of Dynamic Highlighting
Once we have the coordinates of key features, we can unlock a powerful new UI feature. We could use these coordinates to draw and animate SVG paths directly on top of the user's image in real-time. As the AI report discusses a "path of light," that exact area could illuminate on the user's photo on screen. This interactive feedback loop would be a massive "wow" factor, making the experience feel truly personal and technologically advanced.

## 3. High-Level Implementation Plan

This is a two-part feature requiring parallel backend and frontend development.

### a. Backend: The "Symbol-Extractor" Flow
- **Objective:** Create a new, specialized Genkit flow that acts as a computer vision service.
- **Technology:** This flow will use a powerful multimodal AI model (like Gemini) capable of advanced image analysis.
- **Process:**
    1. The flow receives the image data URI.
    2. The prompt instructs the model to act as an image analysis expert and return a structured JSON object containing the coordinates or data of key symbolic features (e.g., "brightest_path", "darkest_region").
    3. The flow returns **only the JSON data**. The image is not passed on.
- **Example JSON Output:**
  ```json
  {
    "brightestPath": [
      {"x": 120, "y": 250}, {"x": 150, "y": 240}, {"x": 200, "y": 235}
    ],
    "shadowArea": [
      {"x": 110, "y": 280}, {"x": 180, "y": 275}
    ]
  }
  ```

### b. Frontend: The "Data-to-Reflection" Integration
- **Process:**
    1. The user uploads their image.
    2. The image is sent to the new "Symbol-Extractor" flow, which returns the JSON coordinate data.
    3. This JSON data (along with other user-provided context) is sent to the main `generateReflection` flow.
    4. The original image and the coordinate JSON are passed to the `/reflection` page to enable dynamic highlighting.

## 4. Status and Priority

- **Status:** **Planned**. Not yet implemented.
- **Priority:** **Low**. This is a potential future direction that could be explored after the core user journey (reflection generation, conversation, and user history) is fully stabilized and bug-free.
- **Reasoning:** While technologically interesting, the core value of the application currently resides in scripture and text-based reflection. This feature would be a significant enhancement but is not critical to the primary mission.
