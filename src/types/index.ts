export type Role = "system" | "admin" | "member";
export type DoctorStatus = "published" | "draft" | "hidden";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type FieldType =
  | "text"
  | "textarea"
  | "url"
  | "boolean"
  | "select"
  | "multiselect";

export interface Account {
  id: string;
  username: string;
  role: Role;
  isActive: boolean;
  lastLoginAt?: string | null;
  /** member 角色對應的醫師資料 id（僅能編輯此筆） */
  doctorId?: string | null;
  createdAt: string;
}

export interface CustomFieldDefinition {
  id: string;
  fieldKey: string;
  section: string;
  label: string;
  fieldType: FieldType;
  options: string[];
  dependsOn?: { field_key: string; value: unknown } | null;
  placeholder?: string | null;
  isRequired: boolean;
  showInForm: boolean;
  isPublic: boolean;
  isFilterable: boolean;
  filterGroup?: string | null;
  sortOrder: number;
  isActive: boolean;
}

// 醫師 / 申請單共用的基本資料欄位（供 DoctorProfileForm 使用）
export interface ProfileFields {
  memberNameEn?: string;
  memberNameCh?: string | null;
  avatarUrl?: string | null;
  mail?: string;
  isMember?: boolean;
  descent?: boolean;
  customData?: Record<string, unknown>;
}

export interface Doctor {
  id: string;
  memberNameEn: string;
  memberNameCh?: string | null;
  avatarUrl?: string | null;
  mail: string;
  isMember: boolean;
  descent: boolean;
  status: DoctorStatus;
  customData: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  id: string;
  memberNameEn: string;
  memberNameCh?: string | null;
  avatarUrl?: string | null;
  mail: string;
  isMember: boolean;
  descent: boolean;
  customData: Record<string, unknown>;
  reviewStatus: ReviewStatus;
  rejectReason?: string | null;
  reviewedAt?: string | null;
  submittedAt: string;
}

export interface SiteInfo {
  title: string;
  slogan: string;
  contactEmail: string;
}

export interface FormConfig {
  isOpen: boolean;
  welcomeTitle: string;
  welcomeDescription: string;
}
