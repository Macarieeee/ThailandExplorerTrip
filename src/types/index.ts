export type Kind =
  | "destination"
  | "activity"
  | "itinerary"
  | "accommodation"
  | "transport"
  | "expense"
  | "gear"
  | "luggage"
  | "work"
  | "task"
  | "journal"
  | "photo"
  | "diving"
  | "hiking"
  | "document"
  | "contact"
  | "bucket"
  | "food"
  | "coworking"
  | "internet"
  | "client"
  | "project";
export type Status =
  | "Idea"
  | "Planned"
  | "Booked"
  | "Completed"
  | "Cancelled"
  | "Postponed";
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  tripId: string;
}
export interface RecordItem extends BaseEntity {
  kind: Kind;
  title: string;
  category: string;
  destination: string;
  date: string;
  endDate: string;
  startTime: string;
  endTime: string;
  status: Status;
  notes: string;
  description: string;
  estimated: number;
  actual: number;
  currency: string;
  paid: boolean;
  favorite: boolean;
  selected: boolean;
  packed: boolean;
  quantity: number;
  weight: number;
  volume: number;
  priority: string;
  nights: number;
  rate: number;
  order: number;
  image: string;
  url: string;
  tags: string;
  luggageId: string;
  sourceId: string;
  lat: number | null;
  lng: number | null;
  rating: number;
  difficulty: string;
  hours: number;
  distance: number;
  elevation: number;
  limit: number;
  transit: boolean;
  details: Record<string, string>;
}
export interface Trip extends BaseEntity {
  name: string;
  departure: string;
  startDate: string;
  travelers: number;
  budget: number;
  gearBudget: number;
  mode: string;
}
export interface UserSettings {
  theme: "light" | "dark" | "system";
  accent: string;
  language: "ro" | "en";
  currency: string;
  units: "metric" | "imperial";
  rates: Record<string, number>;
  ratesUpdated: string;
  collapsed: boolean;
  hiddenModules: string[];
  buffer: number;
}
export interface Database {
  version: number;
  trips: Trip[];
  activeTripId: string;
  records: RecordItem[];
  settings: UserSettings;
}
export type Destination = RecordItem & { kind: "destination" };
export type Accommodation = RecordItem & { kind: "accommodation" };
export type Transport = RecordItem & { kind: "transport" };
export type Activity = RecordItem & { kind: "activity" };
export type ItineraryItem = RecordItem & { kind: "itinerary" };
export interface ItineraryDay {
  date: string;
  items: ItineraryItem[];
}
export type Expense = RecordItem & { kind: "expense" };
export interface BudgetCategory {
  name: string;
  allocated: number;
}
export type GearItem = RecordItem & { kind: "gear" };
export type PackingItem = GearItem;
export type Luggage = RecordItem & { kind: "luggage" };
export type WorkSession = RecordItem & { kind: "work" };
export type Client = RecordItem & { kind: "client" };
export type Project = RecordItem & { kind: "project" };
export type Task = RecordItem & { kind: "task" };
export type JournalEntry = RecordItem & { kind: "journal" };
export type Photo = RecordItem & { kind: "photo" };
export type DivingLog = RecordItem & { kind: "diving" };
export type HikingLog = RecordItem & { kind: "hiking" };
export type DocumentMetadata = RecordItem & { kind: "document" };
export type EmergencyContact = RecordItem & { kind: "contact" };
export interface Favorite {
  recordId: string;
  tripId: string;
}
export type BucketListItem = RecordItem & { kind: "bucket" };
export interface Notification {
  id: string;
  message: string;
  recordId?: string;
}
