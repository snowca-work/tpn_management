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
import { DOCTOR_STATUS, toOptions } from "@/utils/status";

const store = useAppStore();
const route = useRoute();
const router = useRouter();
const message = useMessage();
const { t } = useI18n();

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

const statusOptions = computed(() => toOptions(DOCTOR_STATUS, t));

async function save() {
  if (!model.value.memberNameEn || !model.value.mail) {
    message.warning(t("doctors.requiredHint"));
    return;
  }
  saving.value = true;
  try {
    if (id.value) await updateDoctor(id.value, model.value);
    else await createDoctor(model.value);
    message.success(t("common.saved"));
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
    :title="
      id
        ? readonly
          ? t('doctors.viewTitle')
          : t('doctors.editTitle')
        : t('doctors.createTitle')
    "
    :bordered="false"
  >
    <DoctorProfileForm
      v-model="model"
      :fields="fields"
      :readonly="readonly"
      :disabledIsMember="disabledIsMember"
    >
      <template v-if="store.isAdminUp" #basic-extra>
        <n-form-item-gi :label="t('common.status')">
          <n-select v-model:value="model.status" :options="statusOptions" />
        </n-form-item-gi>
      </template>
    </DoctorProfileForm>

    <template #action>
      <div class="flex justify-end gap-2">
        <n-button @click="router.back()">{{
          readonly ? t("common.back") : t("common.cancel")
        }}</n-button>
        <n-button
          v-if="!readonly"
          type="primary"
          :loading="saving"
          @click="save"
        >
          {{ t("common.save") }}
        </n-button>
      </div>
    </template>
  </n-card>
</template>
