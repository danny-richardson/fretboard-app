export * from './schema';
export { db } from './client';
// Re-export drizzle query helpers so dependents use the same drizzle-orm instance
export { eq, and, or, desc, asc, inArray, isNull, not, sql } from 'drizzle-orm';
