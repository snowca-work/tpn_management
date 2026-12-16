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
import FormModal from "@/components/FormModal.vue";
import StatusTag from "@/components/StatusTag.vue";
import { ACTIVE_STATUS } from "@/utils/status";
import type { Account, Doctor, Role } from "@/types";
import {
  ROLE_LABEL,
  assignableRoles,
  canManage,
  canSee,
} from "@/utils/permission";

const store = useAppStore();
const message = useMessage();
const { t } = useI18n();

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
    message.warning(t("accounts.nameRequired"));
    return;
  }
  await createAccount({ ...createForm });
  message.success(t("common.created"));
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
  message.success(t("common.updated"));
  showEdit.value = false;
  load();
}

const columns = computed<DataTableColumns<Account>>(() => [
  { title: t("accounts.username"), key: "username" },
  {
    title: t("accounts.role"),
    key: "role",
    render: (row) =>
      h(
        NTag,
        { type: row.role === "system" ? "warning" : "info", size: "small" },
        () => ROLE_LABEL[row.role],
      ),
  },
  {
    title: t("common.status"),
    key: "isActive",
    render: (row) =>
      h(StatusTag, { value: row.isActive, map: ACTIVE_STATUS, size: "small" }),
  },
  {
    title: t("common.actions"),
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
            () => t("common.edit"),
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
      <h2 class="text-lg font-semibold">{{ t("accounts.title") }}</h2>
      <n-button v-if="roleOptions.length" type="primary" @click="openCreate">
        {{ t("accounts.add") }}
      </n-button>
    </div>

    <n-data-table
      :columns="columns"
      :data="visibleAccounts"
      :loading="loading"
      :row-key="(r: Account) => r.id"
    />

    <FormModal
      v-model:show="showCreate"
      :title="t('accounts.createTitle')"
      :submit-text="t('common.create')"
      @submit="submitCreate"
    >
      <n-form-item :label="t('accounts.name')">
        <n-input v-model:value="createForm.username" />
      </n-form-item>
      <n-form-item :label="t('accounts.role')">
        <n-select v-model:value="createForm.role" :options="roleOptions" />
      </n-form-item>
    </FormModal>

    <FormModal
      v-model:show="showEdit"
      :title="t('accounts.editTitle')"
      @submit="submitEdit"
    >
      <n-form-item :label="t('accounts.username')">
        <n-input v-model:value="editForm.username" />
      </n-form-item>
      <n-form-item :label="t('accounts.role')">
        <n-select v-model:value="editForm.role" :options="editRoleOptions" />
      </n-form-item>
      <n-form-item :label="t('accounts.active')">
        <n-switch v-model:value="editForm.isActive" />
      </n-form-item>
      <n-form-item
        v-if="editForm.role === 'admin'"
        :label="t('accounts.assigned')"
      >
        <div class="flex w-full flex-col gap-2">
          <div
            v-for="(_, i) in editForm.assignedDoctorIds"
            :key="i"
            class="flex items-center gap-2"
          >
            <n-select
              v-model:value="editForm.assignedDoctorIds[i]"
              :options="doctorOptions(i)"
              :placeholder="t('accounts.pickDoctor')"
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
    </FormModal>
  </div>
</template>
