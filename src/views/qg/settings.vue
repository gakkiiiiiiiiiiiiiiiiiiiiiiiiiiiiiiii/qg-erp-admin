<script setup lang="ts">
import { ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { useDashboardData } from "@/composables/useDashboardData";
import { api } from "@/services/api";

defineOptions({
  name: "QGSettings"
});

const { settings, refreshAll } = useDashboardData();
const draft = ref(0.18);

watch(
  () => settings.state.value.profitRate,
  value => {
    draft.value = value;
  },
  { immediate: true }
);

async function submit() {
  await api.updateProfitRate(draft.value);
  await refreshAll();
  ElMessage.success("利润率已更新");
}
</script>

<template>
  <div class="qg-page">
    <el-card shadow="never" style="max-width: 520px">
      <template #header>默认利润率</template>
      <el-form label-position="top">
        <el-form-item label="利润率">
          <el-input-number v-model="draft" :min="0" :step="0.01" style="width: 100%" />
        </el-form-item>
        <el-alert
          title="销售价 = 成本价 × (1 + 利润率)"
          type="info"
          :closable="false"
          show-icon
          style="margin-bottom: 16px"
        />
        <el-button type="primary" @click="submit">保存配置</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.qg-page {
  display: grid;
  gap: 16px;
}
</style>
