
import type { Timestamp } from 'firebase/firestore';

/**
 * Represents a single, saved reflection event for a user, based on the ReflectionSubmission schema.
 * This is the document stored in the `reflections` sub-collection for a user.
 */
export interface ReflectionSubmission {
  id: string; // The document ID
  userId: string; // The ID of the user who created it
  passageTitle: string; // e.g., "Psalm 23"
  passageText: string; // The full text of the scripture
  userReflection: string; // The user's initial written reflection
  aiAcknowledgment: string; // The AI's initial acknowledgment
  createdAt: Timestamp; // The server timestamp of when it was created
}
