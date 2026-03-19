<script setup lang="ts">
import { reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useDashboardData } from "@/composables/useDashboardData";
import { api } from "@/services/api";

defineOptions({
  name: "QGSuppliers"
});

const { suppliers, refreshAll } = useDashboardData();
const dialogVisible = ref(false);
const detailVisible = ref(false);
const editingId = ref("");
const detail = ref<any>(null);

const form = reactive({
  name: "",
  contactName: "",
  contactPhone: "",
  address: "",
  settlementMethod: "",
  remark: "",
});

async function submitSupplier() {
  if (!form.name || !form.contactName || !form.contactPhone) {
    ElMessage.warning("请填写供应商名称、联系人和联系电话");
    return;
  }

  const payload = {
    name: form.name,
    contactName: form.contactName,
    contactPhone: form.contactPhone,
    address: form.address,
    settlementMethod: form.settlementMethod,
    remark: form.remark,
    status: "active" as const
  };

  if (editingId.value) {
    await api.updateSupplier(editingId.value, payload);
  } else {
    await api.createSupplier(payload);
  }

  form.name = "";
  form.contactName = "";
  form.contactPhone = "";
  form.address = "";
  form.settlementMethod = "";
  form.remark = "";
  editingId.value = "";
  dialogVisible.value = false;
  await refreshAll();
  ElMessage.success("供应商已保存");
}

async function openDetail(id: string) {
  detail.value = await api.supplierDetail(id);
  detailVisible.value = true;
}

function openCreate() {
  editingId.value = "";
  form.name = "";
  form.contactName = "";
  form.contactPhone = "";
  form.address = "";
  form.settlementMethod = "";
  form.remark = "";
  dialogVisible.value = true;
}

function openEdit(row: any) {
  editingId.value = row.id;
  form.name = row.name;
  form.contactName = row.contactName;
  form.contactPhone = row.contactPhone;
  form.address = row.address;
  form.settlementMethod = row.settlementMethod;
  form.remark = row.remark;
  dialogVisible.value = true;
}
</script>

<template>
  <div class="qg-page">
    <el-card shadow="never">
      <template #header>
        <div class="header-row">
          <span>供应商列表</span>
          <el-button type="primary" @click="openCreate">新增供应商</el-button>
        </div>
      </template>
      <el-table :data="suppliers.state.value" border>
        <el-table-column prop="code" label="编号" width="120" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="contactName" label="联系人" width="120" />
        <el-table-column prop="contactPhone" label="电话" width="140" />
        <el-table-column prop="settlementMethod" label="结算方式" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row.id)">详情</el-button>
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑供应商' : '新增供应商'" width="560px">
      <el-form label-position="top">
        <el-form-item label="供应商名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="联系人"><el-input v-model="form.contactName" /></el-form-item>
        <el-form-item label="联系电话"><el-input v-model="form.contactPhone" /></el-form-item>
        <el-form-item label="地址"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="结算方式"><el-input v-model="form.settlementMethod" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitSupplier">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="detailVisible" title="供应商详情" size="50%">
      <div v-if="detail" class="drawer-stack">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="名称">{{ detail.name }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ detail.contactName }}</el-descriptions-item>
          <el-descriptions-item label="电话">{{ detail.contactPhone }}</el-descriptions-item>
          <el-descriptions-item label="地址">{{ detail.address }}</el-descriptions-item>
          <el-descriptions-item label="结算方式">{{ detail.settlementMethod }}</el-descriptions-item>
          <el-descriptions-item label="备注">{{ detail.remark }}</el-descriptions-item>
        </el-descriptions>
        <el-card shadow="never">
          <template #header>报价记录</template>
          <el-table :data="detail.quotationImports || []" border>
            <el-table-column prop="sourceFileName" label="文件" />
            <el-table-column prop="quotationDate" label="报价日期" width="120" />
            <el-table-column prop="ocrStatus" label="识别状态" width="120" />
          </el-table>
        </el-card>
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

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
</style>
