<script setup lang="ts">
import { computed } from "vue";
import MetricCard from "@/components/MetricCard.vue";
import { useDashboardData } from "@/composables/useDashboardData";

defineOptions({
  name: "QGOverview"
});

const { summary, quotationImports, refreshAll } = useDashboardData();

const latestQuotation = computed(() => quotationImports.state.value[0]);
</script>

<template>
  <div class="qg-page">
    <div class="qg-header">
      <div>
        <p class="qg-kicker">QG ERP</p>
        <h2 class="qg-title">业务概览</h2>
        <p class="qg-desc">报价识别、基础资料、送货单订单和价格策略的统一工作台。</p>
      </div>
      <el-button type="primary" @click="refreshAll">刷新数据</el-button>
    </div>

    <div class="metric-grid">
      <MetricCard title="供应商" :value="summary.state.value?.supplierCount ?? '--'" description="多来源报价和历史追踪" />
      <MetricCard title="客户" :value="summary.state.value?.customerCount ?? '--'" description="联系人、地址和结算信息统一维护" />
      <MetricCard title="商品" :value="summary.state.value?.productCount ?? '--'" description="从报价导入沉淀为商品主数据" />
      <MetricCard title="订单" :value="summary.state.value?.orderCount ?? '--'" description="已生成送货单并可追溯图片记录" />
    </div>

    <div class="content-grid">
      <el-card shadow="never">
        <template #header>关键规则</template>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="默认利润率">
            {{ (((summary.state.value?.defaultProfitRate ?? 0) * 100).toFixed(0)) }}%
          </el-descriptions-item>
          <el-descriptions-item label="最新订单号">
            {{ summary.state.value?.latestOrderNo ?? "--" }}
          </el-descriptions-item>
          <el-descriptions-item label="订单规则">
            QG + 日期 + 四位递增序号
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-card shadow="never">
        <template #header>最新报价导入</template>
        <template v-if="latestQuotation">
          <div class="info-stack">
            <strong>{{ latestQuotation.sourceFileName }}</strong>
            <span>{{ latestQuotation.supplierName }}</span>
            <span>{{ latestQuotation.importedAt }}</span>
            <div class="tag-row">
              <el-tag>{{ latestQuotation.sourceFileType }}</el-tag>
              <el-tag type="success">{{ latestQuotation.ocrStatus }}</el-tag>
            </div>
          </div>
        </template>
        <el-empty v-else description="暂无报价导入记录" />
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.qg-page,
.info-stack {
  display: grid;
  gap: 16px;
}

.qg-header,
.tag-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
  font-size: 28px;
}

.qg-desc {
  margin: 8px 0 0;
  color: #64748b;
}

.metric-grid,
.content-grid {
  display: grid;
  gap: 16px;
}

.metric-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.content-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (max-width: 1200px) {
  .metric-grid,
  .content-grid {
    grid-template-columns: 1fr;
  }

  .qg-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
