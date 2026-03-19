<script setup lang="ts">
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useDashboardData } from "@/composables/useDashboardData";
import { api } from "@/services/api";

defineOptions({
  name: "QGQuotation"
});

const { quotationImports, suppliers, refreshAll } = useDashboardData();
const uploadVisible = ref(false);
const detailVisible = ref(false);
const selectedId = ref("");
const uploadForm = ref({
  supplierId: "",
  quotationDate: new Date().toISOString().slice(0, 10),
});
const currentDetail = ref<any>(null);

async function openDetail(id: string) {
  selectedId.value = id;
  currentDetail.value = await api.quotationDetail(id);
  detailVisible.value = true;
}

async function onFileChange(uploadFile: any) {
  if (!uploadForm.value.supplierId || !uploadFile.raw) {
    ElMessage.warning("请先选择供应商，再上传报价文件");
    return false;
  }

  await api.uploadQuotationImport({
    supplierId: uploadForm.value.supplierId,
    quotationDate: uploadForm.value.quotationDate,
    file: uploadFile.raw,
  });

  ElMessage.success("报价单已导入");
  uploadVisible.value = false;
  await refreshAll();
  return false;
}
</script>

<template>
  <div class="qg-page">
    <div class="header-row">
      <div>
      <p class="qg-kicker">OCR Import</p>
      <h2 class="qg-title">报价导入预览</h2>
      </div>
      <el-button type="primary" @click="uploadVisible = true">导入报价单</el-button>
    </div>

    <el-card v-for="quotation in quotationImports.state.value" :key="quotation.id" shadow="never">
      <template #header>
        <div class="header-row">
          <div>
            <strong>{{ quotation.sourceFileName }}</strong>
            <p>{{ quotation.supplierName }} · {{ quotation.quotationDate }}</p>
          </div>
          <div class="tag-row">
            <el-tag>{{ quotation.sourceFileType }}</el-tag>
            <el-tag type="success">{{ quotation.reviewStatus }}</el-tag>
            <el-button link type="primary" @click="openDetail(quotation.id)">查看详情</el-button>
          </div>
        </div>
      </template>

      <el-table :data="quotation.items" border>
        <el-table-column prop="productName" label="品名" />
        <el-table-column prop="specification" label="规格" />
        <el-table-column prop="unit" label="单位" width="90" />
        <el-table-column prop="costPrice" label="成本价" width="120" />
        <el-table-column prop="remark" label="备注" />
      </el-table>
    </el-card>

    <el-dialog v-model="uploadVisible" title="导入供应商报价单" width="560px">
      <el-form label-position="top">
        <el-form-item label="供应商">
          <el-select v-model="uploadForm.supplierId" placeholder="请选择供应商" style="width: 100%">
            <el-option
              v-for="supplier in suppliers.state.value"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="报价日期">
          <el-date-picker v-model="uploadForm.quotationDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="报价文件">
          <el-upload :auto-upload="false" :show-file-list="true" :on-change="onFileChange" accept=".pdf,.xls,.xlsx,.png,.jpg,.jpeg">
            <el-button type="primary">选择文件并导入</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
    </el-dialog>

    <el-drawer v-model="detailVisible" :title="currentDetail?.sourceFileName || '报价详情'" size="55%">
      <div v-if="currentDetail" class="drawer-stack">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="供应商">{{ currentDetail.supplierName }}</el-descriptions-item>
          <el-descriptions-item label="识别状态">{{ currentDetail.ocrStatus }}</el-descriptions-item>
          <el-descriptions-item label="备注">{{ currentDetail.remark }}</el-descriptions-item>
          <el-descriptions-item label="原文件">
            <a :href="currentDetail.sourceFileUrl" target="_blank">查看附件</a>
          </el-descriptions-item>
        </el-descriptions>
        <el-table :data="currentDetail.items" border>
          <el-table-column prop="productName" label="品名" />
          <el-table-column prop="specification" label="规格" />
          <el-table-column prop="unit" label="单位" width="90" />
          <el-table-column prop="costPrice" label="成本价" width="120" />
          <el-table-column prop="remark" label="备注" />
        </el-table>
        <el-input v-model="currentDetail.rawText" type="textarea" :rows="10" readonly />
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.qg-page,
.drawer-stack {
  display: grid;
  gap: 16px;
}

.qg-kicker {
  margin: 0 0 8px;
  color: #f97316;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.qg-title,
.header-row p {
  margin: 0;
}

.header-row,
.tag-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
</style>
