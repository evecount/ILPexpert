import type { Timestamp } from 'firebase/firestore';

export interface ConversationTurn {
  role: 'user' | 'model';
  content: string;
}

/**
 * Represents a single, saved reflection event for a user, based on the ReflectionSubmission schema.
 * This is the document stored in the `reflections` sub-collection for a user.
 */
export interface ReflectionSubmission {
  id: string; // The document ID
  userId: string; // The ID of the user who created it
  passageTitle: string; // e.g., "Psalm 23"
  passageText: string; // The full text of the scripture
  conversationHistory: ConversationTurn[]; // The full conversation history
  createdAt: Timestamp; // The server timestamp of when it was created
}
