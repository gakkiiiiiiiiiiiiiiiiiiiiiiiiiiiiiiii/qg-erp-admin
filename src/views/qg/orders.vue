<script setup lang="ts">
import { ref } from "vue";
import { useDashboardData } from "@/composables/useDashboardData";
import { api } from "@/services/api";

defineOptions({
  name: "QGOrders"
});

const search = ref("");
const detailVisible = ref(false);
const detail = ref<any>(null);
const { filteredProducts, orders, setSearch } = useDashboardData();

async function openDetail(id: string) {
  detail.value = await api.orderDetail(id);
  detailVisible.value = true;
}
</script>

<template>
  <div class="qg-page">
    <div class="header-row">
      <div>
        <p class="qg-kicker">Orders</p>
        <h2 class="qg-title">送货单订单</h2>
      </div>
      <el-input
        v-model="search"
        placeholder="搜索品名、规格、供应商"
        style="max-width: 320px"
        @input="setSearch(search)"
      />
    </div>

    <div class="content-grid">
      <el-card shadow="never">
        <template #header>商品库</template>
        <el-table :data="filteredProducts" border>
          <el-table-column prop="name" label="品名" />
          <el-table-column prop="specification" label="规格" />
          <el-table-column prop="latestCostPrice" label="成本价" width="120" />
          <el-table-column prop="defaultSalePrice" label="销售价" width="120" />
          <el-table-column prop="supplierName" label="供应商" />
        </el-table>
      </el-card>

      <el-card shadow="never">
        <template #header>最近订单</template>
        <el-table :data="orders.state.value" border>
          <el-table-column prop="orderNo" label="订单号" width="170" />
          <el-table-column prop="customerName" label="客户" />
          <el-table-column prop="totalAmount" label="金额" width="120" />
          <el-table-column prop="totalAmountUppercase" label="大写金额" />
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="primary" @click="openDetail(row.id)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-drawer v-model="detailVisible" title="订单详情" size="55%">
      <div v-if="detail" class="qg-page">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="订单号">{{ detail.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ detail.customerName }}</el-descriptions-item>
          <el-descriptions-item label="收货地址">{{ detail.deliveryAddress }}</el-descriptions-item>
          <el-descriptions-item label="总金额">{{ detail.totalAmount }}</el-descriptions-item>
          <el-descriptions-item label="金额大写">{{ detail.totalAmountUppercase }}</el-descriptions-item>
        </el-descriptions>
        <el-table :data="detail.items || []" border>
          <el-table-column prop="productName" label="品名" />
          <el-table-column prop="specification" label="规格" />
          <el-table-column prop="unit" label="单位" width="90" />
          <el-table-column prop="quantity" label="数量" width="100" />
          <el-table-column prop="salePrice" label="单价" width="100" />
          <el-table-column prop="amount" label="金额" width="120" />
        </el-table>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.qg-page {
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

.qg-title {
  margin: 0;
}

.header-row,
.content-grid {
  display: grid;
  gap: 16px;
}

.header-row {
  grid-template-columns: 1fr auto;
  align-items: center;
}

.content-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (max-width: 1200px) {
  .header-row,
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
