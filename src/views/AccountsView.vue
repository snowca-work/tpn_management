<script setup lang="ts">
import { h } from "vue";
import { NButton, NTag } from "naive-ui";
import type { DataTableColumns } from "naive-ui";
import {
  getAccounts,
  createAccount,
  updateAccount,
  getDoctors,
} from "@/api/admin.api";
import { useAppStore } from "@/stores/useAppStore";
import type { Account, Doctor, Role } from "@/types";
import {
  ROLE_LABEL,
  assignableRoles,
  canManage,
  canSee,
} from "@/utils/permission";

const store = useAppStore();
const message = useMessage();

const loading = ref(false);
const accounts = ref<Account[]>([]);

// 下層身分不能看到上層身分
const visibleAccounts = computed(() =>
  accounts.value.filter((a) => canSee(store.userRole, a.role)),
);

const roleOptions = computed(() =>
  assignableRoles(store.userRole).map((r) => ({
    label: ROLE_LABEL[r],
    value: r,
  })),
);

async function load() {
  loading.value = true;
  try {
    accounts.value = await getAccounts();
  } finally {
    loading.value = false;
  }
}
onMounted(load);

// ---- 建立 ----
const showCreate = ref(false);
const createForm = reactive<{ username: string; role: Role }>({
  username: "",
  role: "member",
});
function openCreate() {
  createForm.username = "";
  createForm.role = roleOptions.value[0]?.value ?? "member";
  showCreate.value = true;
}
async function submitCreate() {
  if (!createForm.username) {
    message.warning("請填寫身分名稱");
    return;
  }
  await createAccount({ ...createForm });
  message.success("已建立");
  showCreate.value = false;
  load();
}

// ---- 編輯 ----
const showEdit = ref(false);
const editForm = reactive({
  id: "",
  username: "",
  role: "member" as Role,
  isActive: true,
  assignedDoctorIds: [] as (string | null)[],
});
// 已審核並出現在醫師管理的人員（上架中）
const doctorList = ref<Doctor[]>([]);
async function loadDoctors() {
  doctorList.value = await getDoctors({ status: "published" });
}
onMounted(loadDoctors);
function doctorOptions(index: number) {
  const picked = editForm.assignedDoctorIds.filter(
    (id, i) => id && i !== index,
  );
  return doctorList.value
    .filter((d) => !picked.includes(d.id))
    .map((d) => ({
      label: `${d.memberNameEn}${d.memberNameCh ? ` ${d.memberNameCh}` : ""} (${d.mail})`,
      value: d.id,
    }));
}
function addAssigned() {
  editForm.assignedDoctorIds.push(null);
}
function removeAssigned(index: number) {
  editForm.assignedDoctorIds.splice(index, 1);
}
function openEdit(row: Account) {
  Object.assign(editForm, {
    id: row.id,
    username: row.username,
    role: row.role,
    isActive: row.isActive,
    assignedDoctorIds: [...(row.assignedDoctorIds ?? [])],
  });
  showEdit.value = true;
}
const editRoleOptions = computed(() => {
  const opts = new Set<Role>([
    ...assignableRoles(store.userRole),
    editForm.role,
  ]);
  return [...opts].map((r) => ({ label: ROLE_LABEL[r], value: r }));
});
async function submitEdit() {
  await updateAccount(editForm.id, {
    username: editForm.username,
    role: editForm.role,
    isActive: editForm.isActive,
    assignedDoctorIds:
      editForm.role === "admin"
        ? editForm.assignedDoctorIds.filter((id): id is string => !!id)
        : undefined,
  });
  message.success("已更新");
  showEdit.value = false;
  load();
}

const columns = computed<DataTableColumns<Account>>(() => [
  { title: "帳號", key: "username" },
  {
    title: "身分",
    key: "role",
    render: (row) =>
      h(
        NTag,
        { type: row.role === "system" ? "warning" : "info", size: "small" },
        () => ROLE_LABEL[row.role],
      ),
  },
  {
    title: "狀態",
    key: "isActive",
    render: (row) =>
      h(
        NTag,
        { type: row.isActive ? "success" : "default", size: "small" },
        () => (row.isActive ? "啟用" : "停用"),
      ),
  },
  {
    title: "操作",
    key: "actions",
    render: (row) => {
      const btns = [];
      const isSelf = row.id && row.role === store.userRole;
      // system 與 admin 皆提供編輯按鈕（需有權管理該身分，或為自己）
      if (
        (store.userRole === "system" || store.userRole === "admin") &&
        (canManage(store.userRole, row.role) || isSelf)
      ) {
        btns.push(
          h(
            NButton,
            { size: "small", onClick: () => openEdit(row) },
            () => "編輯",
          ),
        );
      }
      return h("div", { class: "flex gap-2" }, btns);
    },
  },
]);
</script>

<template>
  <div>
    <div class="mb-4 flex items-center justify-between">
      <h2 class="text-lg font-semibold">身分管理</h2>
      <n-button v-if="roleOptions.length" type="primary" @click="openCreate">
        新增身分
      </n-button>
    </div>

    <n-data-table
      :columns="columns"
      :data="visibleAccounts"
      :loading="loading"
      :row-key="(r: Account) => r.id"
    />

    <n-modal
      v-model:show="showCreate"
      preset="card"
      title="新增身分"
      class="max-w-md"
    >
      <n-form label-placement="left" label-width="80">
        <n-form-item label="名稱">
          <n-input v-model:value="createForm.username" />
        </n-form-item>
        <n-form-item label="身分">
          <n-select v-model:value="createForm.role" :options="roleOptions" />
        </n-form-item>
      </n-form>
      <div class="flex justify-end gap-2">
        <n-button @click="showCreate = false">取消</n-button>
        <n-button type="primary" @click="submitCreate">建立</n-button>
      </div>
    </n-modal>

    <n-modal
      v-model:show="showEdit"
      preset="card"
      title="編輯帳號"
      class="max-w-md"
    >
      <n-form label-placement="left" label-width="80">
        <n-form-item label="帳號">
          <n-input v-model:value="editForm.username" />
        </n-form-item>
        <n-form-item label="身分">
          <n-select v-model:value="editForm.role" :options="editRoleOptions" />
        </n-form-item>
        <n-form-item label="啟用">
          <n-switch v-model:value="editForm.isActive" />
        </n-form-item>
        <n-form-item v-if="editForm.role === 'admin'" label="指派人員">
          <div class="flex w-full flex-col gap-2">
            <div
              v-for="(_, i) in editForm.assignedDoctorIds"
              :key="i"
              class="flex items-center gap-2"
            >
              <n-select
                v-model:value="editForm.assignedDoctorIds[i]"
                :options="doctorOptions(i)"
                placeholder="選擇已審核的醫師"
                filterable
                class="flex-1"
              />
              <n-button quaternary type="error" @click="removeAssigned(i)">
                🗑
              </n-button>
            </div>
            <div>
              <n-button size="small" @click="addAssigned">＋</n-button>
            </div>
          </div>
        </n-form-item>
      </n-form>
      <div class="flex justify-end gap-2">
        <n-button @click="showEdit = false">取消</n-button>
        <n-button type="primary" @click="submitEdit">儲存</n-button>
      </div>
    </n-modal>
  </div>
</template>
