import request from "./request";
import doctorsJson from "@/mock/doctors.json";

export interface LoginPayload {
  username: string;
  password: string;
}

// 僅開發環境使用的模擬帳號（密碼為空白）；正式環境不會啟用
const MOCK_MEMBER_DOCTOR_ID = "7c1b5a40-3f6e-4a7e-9d1a-0c2f6b8e0001";
const DEV_ACCOUNTS: Record<
  string,
  { password: string; role: "system" | "admin" | "member"; doctorId?: string }
> = {
  system: { password: "", role: "system" },
  admin: { password: "", role: "admin" },
  member: { password: "", role: "member", doctorId: MOCK_MEMBER_DOCTOR_ID },
};

function b64url(obj: object) {
  return btoa(JSON.stringify(obj))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function devLogin(data: LoginPayload): Promise<{ token: string }> {
  let acc = DEV_ACCOUNTS[data.username];
  // 已審核上架的醫師（member）可用 Email 登入；待接上 DB 後改由後端驗證
  if (!acc) {
    const doctor = (
      doctorsJson as { id: string; mail: string; status: string }[]
    ).find(
      (d) =>
        d.status === "published" &&
        d.mail.toLowerCase() === data.username.trim().toLowerCase(),
    );
    if (doctor) acc = { password: "", role: "member", doctorId: doctor.id };
  }
  if (!acc || acc.password !== data.password) {
    return Promise.reject(new Error("invalid credentials"));
  }
  const now = Math.floor(Date.now() / 1000);
  const token = [
    b64url({ alg: "none", typ: "JWT" }),
    b64url({
      sub: `dev-${acc.role}`,
      role: acc.role,
      doctorId: acc.doctorId,
      exp: now + 8 * 3600,
    }),
    "dev",
  ].join(".");
  return Promise.resolve({ token });
}

export function login(data: LoginPayload) {
  if (import.meta.env.DEV && !import.meta.env.VITE_API_BASE_URL) {
    return devLogin(data);
  }
  return request.post<unknown, { token: string }>("/auth/login", data);
}
