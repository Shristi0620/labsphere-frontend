export type AccessibilityStatus = 'yes' | 'no' | 'unknown';

export type ResourceCategory =
  | 'Room'
  | 'Laboratory'
  | 'Equipment'
  | 'Reusable Component'
  | 'Consumable';

export interface AccessibilityInfo {
  stepFreeEntry: AccessibilityStatus;
  adjustableWorkstations: AccessibilityStatus;
  notes?: string;
}

export interface LabResource {
  id: string;
  name: string;
  category: ResourceCategory;
  labLocation: string;
  specifications: string;
  totalQuantity: number;
  availableQuantity: number;
  requiresApproval: boolean;
  accessibility: AccessibilityInfo;
}

export interface BookingItem {
  id: string;
  resourceId: string;
  resourceName: string;
  labLocation: string;
  date: string;
  timeSlot: string;
  quantity: number;
  status: 'Confirmed' | 'Pending Approval';
}

export interface ApprovalRequest {
  id: string;
  studentName: string;
  resourceId: string;
  resourceName: string;
  date: string;
  timeSlot: string;
  quantity: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface BookingPolicy {
  openingHours: string;
  maxBookingHoursPerDay: number;
  maxActiveBookingsPerStudent: number;
  maintenanceWindow: string;
}