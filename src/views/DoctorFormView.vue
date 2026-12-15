<script setup lang="ts">
import {
  createDoctor,
  getCustomFields,
  getDoctor,
  updateDoctor,
} from "@/api/admin.api";
import DoctorProfileForm from "@/components/DoctorProfileForm.vue";
import type { CustomFieldDefinition, Doctor } from "@/types";
import { useAppStore } from "@/stores/useAppStore";

const store = useAppStore();
const route = useRoute();
const router = useRouter();
const message = useMessage();

const id = computed(() => route.params.id as string | undefined);
// member 僅能編輯自己的資料，其餘唯讀
const readonly = computed(() => !!id.value && !store.canEditDoctor(id.value));
// member 能看到但不能改「是否為會員」
const disabledIsMember = computed(
  (): boolean =>
    !!(store.isMember && id.value && store.canEditDoctor(id.value)),
);
const saving = ref(false);
const fields = ref<CustomFieldDefinition[]>([]);
const model = ref<Partial<Doctor>>({
  memberNameEn: "",
  memberNameCh: "",
  avatarUrl: "",
  mail: "",
  isMember: false,
  descent: false,
  status: "draft",
  customData: {},
});

const statusOptions = [
  { label: "已上架", value: "published" },
  { label: "草稿", value: "draft" },
  { label: "隱藏", value: "hidden" },
];

async function save() {
  if (!model.value.memberNameEn || !model.value.mail) {
    message.warning("請填寫英文姓名與 Email");
    return;
  }
  saving.value = true;
  try {
    if (id.value) await updateDoctor(id.value, model.value);
    else await createDoctor(model.value);
    message.success("已儲存");
    router.push("/doctors");
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  fields.value = await getCustomFields();
  if (id.value) {
    const d = await getDoctor(id.value);
    if (d) model.value = { ...model.value, ...d };
  }
});
</script>

<template>
  <n-card
    :title="id ? (readonly ? '檢視醫師' : '編輯醫師') : '新增醫師'"
    :bordered="false"
  >
    <DoctorProfileForm
      v-model="model"
      :fields="fields"
      :readonly="readonly"
      :disabledIsMember="disabledIsMember"
    >
      <template v-if="store.isAdminUp" #basic-extra>
        <n-form-item-gi label="狀態">
          <n-select v-model:value="model.status" :options="statusOptions" />
        </n-form-item-gi>
      </template>
    </DoctorProfileForm>

    <template #action>
      <div class="flex justify-end gap-2">
        <n-button @click="router.back()">{{
          readonly ? "返回" : "取消"
        }}</n-button>
        <n-button
          v-if="!readonly"
          type="primary"
          :loading="saving"
          @click="save"
        >
          儲存
        </n-button>
      </div>
    </template>
  </n-card>
</template>
