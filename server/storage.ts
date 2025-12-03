import { type User, type InsertUser, type TimeEntry, type InsertTimeEntry, type UpdateTimeEntry, type Break, type InsertBreak, type UpdateBreak, users, timeEntries, breaks } from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Time entry methods
  getTimeEntries(userId: string): Promise<TimeEntry[]>;
  getTimeEntry(id: string): Promise<TimeEntry | undefined>;
  getTodayEntry(userId: string, date: string): Promise<TimeEntry | undefined>;
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
  updateTimeEntry(entry: UpdateTimeEntry): Promise<TimeEntry>;
  
  // Break methods
  getBreaks(timeEntryId: string): Promise<Break[]>;
  getActiveBreak(timeEntryId: string): Promise<Break | undefined>;
  createBreak(breakEntry: InsertBreak): Promise<Break>;
  updateBreak(breakEntry: UpdateBreak): Promise<Break>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Time entry methods
  async getTimeEntries(userId: string): Promise<TimeEntry[]> {
    return await db
      .select()
      .from(timeEntries)
      .where(eq(timeEntries.userId, userId))
      .orderBy(desc(timeEntries.date));
  }

  async getTimeEntry(id: string): Promise<TimeEntry | undefined> {
    const [entry] = await db
      .select()
      .from(timeEntries)
      .where(eq(timeEntries.id, id));
    return entry || undefined;
  }

  async getTodayEntry(userId: string, date: string): Promise<TimeEntry | undefined> {
    const [entry] = await db
      .select()
      .from(timeEntries)
      .where(
        and(
          eq(timeEntries.userId, userId),
          eq(timeEntries.date, date)
        )
      );
    return entry || undefined;
  }

  async createTimeEntry(insertEntry: InsertTimeEntry): Promise<TimeEntry> {
    const [entry] = await db
      .insert(timeEntries)
      .values(insertEntry)
      .returning();
    return entry;
  }

  async updateTimeEntry(updateEntry: UpdateTimeEntry): Promise<TimeEntry> {
    const { id, ...data } = updateEntry;
    const [entry] = await db
      .update(timeEntries)
      .set(data)
      .where(eq(timeEntries.id, id))
      .returning();
    return entry;
  }

  // Break methods
  async getBreaks(timeEntryId: string): Promise<Break[]> {
    return await db
      .select()
      .from(breaks)
      .where(eq(breaks.timeEntryId, timeEntryId))
      .orderBy(desc(breaks.startTime));
  }

  async getActiveBreak(timeEntryId: string): Promise<Break | undefined> {
    const allBreaks = await this.getBreaks(timeEntryId);
    // Find a break that has no endTime (active break)
    return allBreaks.find(b => b.endTime === null);
  }

  async createBreak(insertBreak: InsertBreak): Promise<Break> {
    const [breakEntry] = await db
      .insert(breaks)
      .values({
        timeEntryId: insertBreak.timeEntryId,
        startTime: insertBreak.startTime!,
        endTime: insertBreak.endTime ?? undefined,
      })
      .returning();
    return breakEntry;
  }

  async updateBreak(updateBreak: UpdateBreak): Promise<Break> {
    const { id, ...data } = updateBreak;
    const updateData: any = {};
    if (data.startTime !== undefined) updateData.startTime = data.startTime;
    if (data.endTime !== undefined) updateData.endTime = data.endTime;
    if (data.timeEntryId !== undefined) updateData.timeEntryId = data.timeEntryId;
    
    const [breakEntry] = await db
      .update(breaks)
      .set(updateData)
      .where(eq(breaks.id, id))
      .returning();
    return breakEntry;
  }
}

export const storage = new DatabaseStorage();
