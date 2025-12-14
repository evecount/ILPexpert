# Genesis Protocol: Fork Cleanup & Initialization

This document outlines the formal, two-phase protocol to be executed by the AI assistant immediately upon starting a new project that has been forked from the original Psalm Reading Club codebase. The objective is to systematically scrub the project of all previous Firebase configurations, transforming it into a clean, reusable template ready for new provisioning.

---

## Phase 1: Configuration Wipe (Automated & Immediate)

As soon as the new forked project is loaded, my first and only initial action will be to perform a "configuration wipe." This involves resetting or clearing all files that contain project-specific Firebase identifiers and settings.

This ensures that the new project does not inherit any connections or rules from its parent, preventing provisioning errors and conflicts when a new Firebase backend is created.

I will perform the following file modifications:

1.  **Clear Firebase Hosting Config (`apphosting.yaml`):**
    *   **Action:** Remove the `projectId` and any other project-specific settings.
    *   **Reason:** To disconnect the codebase from the original Firebase App Hosting backend.

2.  **Clear Environment Variables (`.env`):**
    *   **Action:** Ensure the file is empty.
    *   **Reason:** To remove any API keys or secrets tied to the original project.

3.  **Clear Database Config (`database.json`):**
    *   **Action:** Empty the JSON object.
    *   **Reason:** To remove the link to the original project's Realtime Database or Firestore Native instance.

4.  **Reset Firebase SDK Config (`src/firebase/config.ts`):**
    *   **Action:** Replace the specific Firebase project keys with placeholder values.
    *   **Reason:** To sever the client-side SDK's connection to the original Firebase project.

**Upon completion of Phase 1, I will stop all actions and await your explicit signal to proceed.**

---

## Phase 2: Connection & Verification (Manual Trigger by You)

This phase will only begin after you have:

1.  Created the new, forked Studio project.
2.  Provisioned a new Firebase project within the Google Cloud console.
3.  Enabled **Firestore** and **Firebase Authentication** (with the desired providers, e.g., Anonymous, Email/Password) for the new project.
4.  Given me the explicit go-ahead to proceed.

**My Objective:** To run a diagnostic test that confirms the new Firebase backend is correctly linked to the application and that core services are ready.

My plan for this verification test will be as follows:

1.  **Implement Basic Security Rules:** I will update `firestore.rules` with a foundational rule set, such as allowing authenticated users to write to their own documents. This is a safe, necessary first step for any user-specific functionality.

2.  **Build a Test Feature:** I will implement a simple feature that requires both Authentication and Firestore to function correctly. A user "Sign In" or "Sign Up" page is the perfect candidate. This provides a real-world test case.

3.  **Confirm Success:** If a user can be created via the new UI, and their corresponding data is correctly handled by the new Firestore rules, the connection is verified. The Genesis Protocol is complete.

This structured protocol ensures a clean, reliable, and repeatable process for forking the project, giving us a solid foundation to build upon for any new vertical or adaptation of the core platform.
