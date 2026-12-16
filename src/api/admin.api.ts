import request from "./request";
import type {
  Account,
  CustomFieldDefinition,
  Doctor,
  Language,
  Role,
  Submission,
  SurveyConfig,
} from "@/types";
import doctorsJson from "@/mock/doctors.json";
import customFieldsJson from "@/mock/custom-fields.json";
import submissionsJson from "@/mock/submissions.json";
import accountsJson from "@/mock/accounts.json";
import regionsJson from "@/mock/regions.json";
import surveyConfigJson from "@/mock/survey-config.json";

// 由 .env.dev / .env.prd 的 VITE_USE_MOCK 控制：true 時使用 src/mock 內的 JSON 資料
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const mockDoctors = doctorsJson as unknown as Doctor[];
const mockCustomFields = customFieldsJson as unknown as CustomFieldDefinition[];
const mockSubmissions = submissionsJson as unknown as Submission[];
const mockAccounts = accountsJson as unknown as Account[];
const mockSurveyConfigs = surveyConfigJson as unknown as SurveyConfig[];
const mockRegions = regionsJson as unknown as Array<{
  code: string;
  enName: string;
  chName: string;
  country: string;
}>;

// ---- Auth ----
export const changePassword = (data: {
  oldPassword: string;
  newPassword: string;
}) => request.put("/auth/change-password", data);

// ---- Accounts (System) ----
export const getAccounts = () =>
  USE_MOCK
    ? Promise.resolve(mockAccounts)
    : request.get<unknown, Account[]>("/system/accounts");
export const createAccount = (data: { username: string; role?: Role }) =>
  request.post("/system/accounts", data);
export const updateAccount = (
  id: string,
  data: {
    username: string;
    role: Role;
    isActive: boolean;
    assignedDoctorIds?: string[];
  },
) => {
  if (USE_MOCK) {
    const acc = mockAccounts.find((a) => a.id === id);
    if (acc) Object.assign(acc, data);
    return Promise.resolve(acc);
  }
  return request.put(`/system/accounts/${id}`, data);
};
export const resetPassword = (id: string, newPassword: string) =>
  request.put(`/system/accounts/${id}/reset-password`, { newPassword });

// ---- Doctors ----
export const getDoctors = (params?: { keyword?: string; status?: string }) => {
  if (USE_MOCK) {
    const kw = params?.keyword?.toLowerCase();
    return Promise.resolve(
      mockDoctors.filter(
        (d) =>
          (!params?.status || d.status === params.status) &&
          (!kw ||
            [d.memberNameEn, d.memberNameCh, d.mail]
              .join(" ")
              .toLowerCase()
              .includes(kw)),
      ),
    );
  }
  return request.get<unknown, Doctor[]>("/admin/doctors", { params });
};
export const getDoctor = async (id: string) => {
  const list = await getDoctors();
  return list.find((d) => d.id === id);
};
export const createDoctor = (data: Partial<Doctor>) =>
  request.post("/admin/doctors", data);
export const updateDoctor = (id: string, data: Partial<Doctor>) =>
  request.put(`/admin/doctors/${id}`, data);
export const deleteDoctor = (id: string) =>
  request.delete(`/admin/doctors/${id}`);

// ---- Profile (member 個人設定) ----
export interface MyProfile {
  /** 登入用 Email；初期由審核通過的醫師 Email 自動帶入 */
  email: string;
  /** 是否已設定登入密碼 */
  hasPassword: boolean;
}
const mockProfile: { email?: string; hasPassword: boolean } = {
  hasPassword: false,
};
export const getMyProfile = async (
  doctorId: string | null,
): Promise<MyProfile> => {
  if (USE_MOCK) {
    if (mockProfile.email === undefined) {
      const d = doctorId ? await getDoctor(doctorId) : undefined;
      mockProfile.email = d?.mail ?? "";
    }
    return { email: mockProfile.email, hasPassword: mockProfile.hasPassword };
  }
  return request.get<unknown, MyProfile>("/me/profile");
};
export const updateMyProfile = (data: { email: string; password?: string }) => {
  if (USE_MOCK) {
    mockProfile.email = data.email;
    if (data.password) mockProfile.hasPassword = true;
    return Promise.resolve();
  }
  return request.put("/me/profile", data);
};

// ---- Submissions ----
export const getSubmissions = () =>
  USE_MOCK
    ? Promise.resolve(mockSubmissions)
    : request.get<unknown, Submission[]>("/admin/submissions");
export const getSubmission = async (id: string) =>
  (await getSubmissions()).find((s) => s.id === id);
export const approveSubmission = (id: string) =>
  request.post(`/admin/submissions/${id}/approve`);
export const rejectSubmission = (id: string, rejectReason: string) =>
  request.post(`/admin/submissions/${id}/reject`, { rejectReason });

// ---- Custom fields ----
export const getCustomFields = () =>
  USE_MOCK
    ? Promise.resolve(mockCustomFields)
    : request.get<unknown, CustomFieldDefinition[]>("/admin/custom-fields");
export const createCustomField = (data: Partial<CustomFieldDefinition>) =>
  request.post("/admin/custom-fields", data);
export const updateCustomField = (
  id: string,
  data: Partial<CustomFieldDefinition>,
) => request.put(`/admin/custom-fields/${id}`, data);
export const reorderCustomFields = (ids: string[]) =>
  request.patch("/admin/custom-fields/reorder", ids);

// ---- Survey Config ----
export const getSurveyConfigs = () =>
  USE_MOCK
    ? Promise.resolve(mockSurveyConfigs)
    : request.get<unknown, SurveyConfig[]>("/admin/survey-configs");
export const getSurveyConfig = async (id: string) => {
  const list = await getSurveyConfigs();
  return list.find((s) => s.id === id);
};
export const createSurveyConfig = (data: Partial<SurveyConfig>) =>
  request.post("/admin/survey-configs", data);
export const updateSurveyConfig = (id: string, data: Partial<SurveyConfig>) =>
  request.put(`/admin/survey-configs/${id}`, data);
export const deleteSurveyConfig = (id: string) =>
  request.delete(`/admin/survey-configs/${id}`);

// ---- Settings ----
export const getSettings = () =>
  request.get<unknown, Record<string, Record<string, unknown>>>(
    "/admin/settings",
  );
export const updateSetting = (key: string, value: Record<string, unknown>) =>
  request.put(`/admin/settings/${key}`, value);

// ---- Regions & Locations ----
export const getRegions = () => Promise.resolve(mockRegions);
export interface RegionGroup {
  type: "group";
  label: string;
  key: string;
  children: Array<{ label: string; value: string }>;
}
export const getRegionSelectOptions = (): RegionGroup[] => {
  const usa = mockRegions.filter((r) => r.country === "USA");
  const taiwan = mockRegions.filter((r) => r.country === "Taiwan");
  return [
    {
      type: "group",
      label: "USA",
      key: "usa",
      children: usa.map((r) => ({ label: r.enName, value: r.code })),
    },
    {
      type: "group",
      label: "Taiwan",
      key: "taiwan",
      children: taiwan.map((r) => ({ label: r.chName, value: r.code })),
    },
  ];
};

// Return region codes only for custom-fields.json options (storage format)
export const getRegionCodes = (country?: "USA" | "Taiwan"): string[] => {
  const regions = country
    ? mockRegions.filter((r) => r.country === country)
    : mockRegions;
  return regions.map((r) => r.code);
};
export const getUSAStateCodes = (): string[] => getRegionCodes("USA");
export const getTaiwanCountyCodes = (): string[] => getRegionCodes("Taiwan");

// Return region options in Naive UI format: {label, value}
// language: 'en' shows enName, 'zh' shows chName
export interface RegionOption {
  label: string;
  value: string;
}

export const getRegionOptions = (
  language: Language = "en",
  country?: "USA" | "Taiwan",
): RegionOption[] => {
  const regions = country
    ? mockRegions.filter((r) => r.country === country)
    : mockRegions;
  return regions.map((r) => ({
    label: language === "zh" ? r.chName : r.enName,
    value: r.code,
  }));
};

export const getUSAStateOptions = (language: Language = "en"): RegionOption[] =>
  getRegionOptions(language, "USA");

export const getTaiwanCountyOptions = (
  language: Language = "en",
): RegionOption[] => getRegionOptions(language, "Taiwan");

// ---- Avatar upload ----
export const uploadAvatar = (file: Blob) => {
  const fd = new FormData();
  fd.append("file", file, "avatar.webp");
  return request.post<unknown, { url: string }>("/public/upload-avatar", fd);
};
