import request from "./request";
import type {
  Account,
  CustomFieldDefinition,
  Doctor,
  Role,
  Submission,
} from "@/types";
import doctorsJson from "@/mock/doctors.json";
import customFieldsJson from "@/mock/custom-fields.json";
import submissionsJson from "@/mock/submissions.json";
import accountsJson from "@/mock/accounts.json";

// 開發環境且未設定後端網址時，使用 src/mock 內的 JSON 資料
const USE_MOCK = import.meta.env.DEV && !import.meta.env.VITE_API_BASE_URL;
const mockDoctors = doctorsJson as unknown as Doctor[];
const mockCustomFields = customFieldsJson as unknown as CustomFieldDefinition[];
const mockSubmissions = submissionsJson as unknown as Submission[];
const mockAccounts = accountsJson as unknown as Account[];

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
  data: { username: string; role: Role; isActive: boolean },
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

// ---- Settings ----
export const getSettings = () =>
  request.get<unknown, Record<string, Record<string, unknown>>>(
    "/admin/settings",
  );
export const updateSetting = (key: string, value: Record<string, unknown>) =>
  request.put(`/admin/settings/${key}`, value);

// ---- Avatar upload ----
export const uploadAvatar = (file: Blob) => {
  const fd = new FormData();
  fd.append("file", file, "avatar.webp");
  return request.post<unknown, { url: string }>("/public/upload-avatar", fd);
};
