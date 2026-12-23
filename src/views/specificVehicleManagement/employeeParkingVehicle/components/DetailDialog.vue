<template>
  <el-dialog
    title="员工优惠车详情"
    :visible.sync="visible"
    width="680px"
    custom-class="emp-parking-detail-dialog"
    :close-on-click-modal="false"
  >
    <div v-if="detail" class="detail-body">
      <div class="detail-hero">
        <div class="detail-hero-main">
          <div class="detail-plate">{{ detail.plate }}</div>
          <div class="detail-sub">
            <span :class="detail.enabled === 1 ? 'tag tag-success' : 'tag tag-info'">
              {{ detail.enabled === 1 ? '启用' : '停用' }}
            </span>
            <span>{{ detail.ownerName }}</span>
            <span class="dot">·</span>
            <span>{{ detail.phone }}</span>
            <span class="dot">·</span>
            <span>{{ detail.department || '未填部门' }}</span>
          </div>
        </div>
        <div class="detail-hero-stats">
          <div class="detail-stat">
            <div class="num" :class="remainStatClass(detail.remainingHours)">
              {{ formatHour(detail.remainingHours) }}
            </div>
            <div class="lbl">剩余时长(小时)</div>
          </div>
          <div class="detail-stat">
            <div class="num muted">{{ formatHour(detail.usedHours) }}</div>
            <div class="lbl">本月已用(小时)</div>
          </div>
          <div class="detail-stat">
            <div class="num ok">{{ effectiveDefaultHours }}</div>
            <div class="lbl">默认时长({{ defaultSource }})</div>
          </div>
        </div>
      </div>

      <div class="detail-sec">
        <div class="detail-sec-title">基本信息</div>
        <div class="detail-grid">
          <div class="detail-item">
            <div class="k">车牌号</div>
            <div class="v">{{ detail.plate }}</div>
          </div>
          <div class="detail-item">
            <div class="k">车牌颜色</div>
            <div class="v">{{ plateColorLabel }}</div>
          </div>
          <div class="detail-item">
            <div class="k">车主姓名</div>
            <div class="v">{{ detail.ownerName }}</div>
          </div>
          <div class="detail-item">
            <div class="k">车主手机</div>
            <div class="v">{{ detail.phone }}</div>
          </div>
          <div class="detail-item">
            <div class="k">工号</div>
            <div class="v">{{ detail.employeeNo || '-' }}</div>
          </div>
          <div class="detail-item">
            <div class="k">部门</div>
            <div class="v">{{ detail.department || '-' }}</div>
          </div>
          <div class="detail-item">
            <div class="k">状态</div>
            <div class="v">
              <span :class="detail.enabled === 1 ? 'tag tag-success' : 'tag tag-info'">
                {{ detail.enabled === 1 ? '启用' : '停用' }}
              </span>
            </div>
          </div>
          <div class="detail-item full">
            <div class="k">适用车场</div>
            <div class="v">{{ lotNames(detail.lots) }}</div>
          </div>
        </div>
      </div>

      <div class="detail-sec">
        <div class="detail-sec-title">优惠信息</div>
        <div class="detail-grid">
          <div class="detail-item">
            <div class="k">默认月度时长</div>
            <div class="v">{{ effectiveDefaultHours }} 小时（{{ defaultSource }}）</div>
          </div>
          <div class="detail-item">
            <div class="k">剩余优惠时长</div>
            <div class="v">
              <b class="remain-highlight">{{ formatHour(detail.remainingHours) }}</b> 小时
            </div>
          </div>
          <div class="detail-item">
            <div class="k">本月已用</div>
            <div class="v">{{ formatHour(detail.usedHours) }} 小时</div>
          </div>
          <div class="detail-item">
            <div class="k">下次重置</div>
            <div class="v">{{ nextResetText }}</div>
          </div>
        </div>
        <div class="detail-tip">
          说明：修改默认时长于下月 1 日重置时生效；本月剩余变更请使用「调整剩余」。临停出场将实时扣减剩余时长。
        </div>
      </div>

      <div class="detail-sec">
        <div class="detail-sec-title">其他信息</div>
        <div class="detail-grid">
          <div class="detail-item">
            <div class="k">创建人</div>
            <div class="v">{{ creatorName }}</div>
          </div>
          <div class="detail-item">
            <div class="k">创建时间</div>
            <div class="v">{{ detail.createdAt | parseTime('{y}-{m}-{d} {h}:{i}:{s}') }}</div>
          </div>
          <div class="detail-item full">
            <div class="k">备注</div>
            <div class="v">{{ detail.remark || '-' }}</div>
          </div>
        </div>
      </div>
    </div>
    <span slot="footer">
      <el-button @click="visible = false">关 闭</el-button>
      <el-button type="primary" @click="toEdit">编 辑</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { employeeParkingVehicleDetail } from '@/api/employeeParkingVehicle'
import { formatEmpHours, pickCreatorName, plateColorName } from '../empDisplay'

export default {
  name: 'DetailDialog',
  props: {
    nickMap: {
      type: Object,
      default() {
        return {}
      }
    }
  },
  data() {
    return {
      visible: false,
      detail: null,
      detailId: null
    }
  },
  computed: {
    defaultSource() {
      if (!this.detail) return ''
      if (this.detail.defaultHours == null || this.detail.defaultHours === '') {
        return '全局默认'
      }
      return '本车默认'
    },
    effectiveDefaultHours() {
      if (!this.detail) return '-'
      const h = this.detail.effectiveDefaultHours
      if (h == null || h === '') return '-'
      return formatEmpHours(h)
    },
    creatorName() {
      return pickCreatorName(this.detail, this.nickMap)
    },
    plateColorLabel() {
      return plateColorName(this.detail && this.detail.plateColor)
    },
    nextResetText() {
      const d = new Date()
      d.setMonth(d.getMonth() + 1, 1)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      return `${y}-${m}-01 00:00:00`
    }
  },
  methods: {
    lotNames(lots) {
      if (!lots || !lots.length) return '-'
      return lots.map(l => l.name).join('，')
    },
    formatHour(val) {
      return formatEmpHours(val)
    },
    remainStatClass(val) {
      const n = Number(val)
      if (Number.isNaN(n) || n <= 0) return 'zero'
      if (n < 5) return 'low'
      return 'ok'
    },
    open(id) {
      this.detailId = id
      employeeParkingVehicleDetail(id).then(res => {
        this.detail = res.data
        this.visible = true
      })
    },
    toEdit() {
      this.visible = false
      this.$emit('edit', this.detailId)
    }
  }
}
</script>

<style scoped>
.detail-body {
  padding-bottom: 4px;
}
.detail-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px;
  margin: -4px 0 16px;
  background: linear-gradient(135deg, #e0f2f1 0%, #f0faf9 55%, #fff 100%);
  border: 1px solid #d0ebe8;
  border-radius: 6px;
}
.detail-hero-main {
  min-width: 0;
}
.detail-plate {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #303133;
  font-family: Consolas, Menlo, 'Microsoft YaHei', monospace;
  line-height: 1.3;
}
.detail-sub {
  margin-top: 6px;
  font-size: 13px;
  color: #606266;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.detail-sub .dot {
  color: #c0c4cc;
}
.detail-hero-stats {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}
.detail-stat {
  min-width: 96px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #d0ebe8;
  border-radius: 6px;
  text-align: center;
}
.detail-stat .num {
  font-size: 20px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}
.detail-stat .num.ok {
  color: #009688;
}
.detail-stat .num.low {
  color: #e6a23c;
}
.detail-stat .num.zero {
  color: #f56c6c;
}
.detail-stat .num.muted {
  color: #606266;
}
.detail-stat .lbl {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}
.tag {
  display: inline-block;
  padding: 0 8px;
  height: 22px;
  line-height: 20px;
  font-size: 12px;
  border-radius: 2px;
  border: 1px solid transparent;
}
.tag-success {
  background: #f0f9eb;
  border-color: #e1f3d8;
  color: #67c23a;
}
.tag-info {
  background: #f4f4f5;
  border-color: #e9e9eb;
  color: #909399;
}
.detail-sec {
  margin-bottom: 14px;
}
.detail-sec:last-child {
  margin-bottom: 0;
}
.detail-sec-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 10px;
  padding-left: 8px;
  border-left: 3px solid #009688;
  line-height: 1.2;
}
.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
  background: #fff;
}
.detail-item {
  display: flex;
  min-height: 40px;
  border-bottom: 1px solid #ebeef5;
  border-right: 1px solid #ebeef5;
  font-size: 13px;
}
.detail-item:nth-child(2n) {
  border-right: none;
}
.detail-item.full {
  grid-column: 1 / -1;
  border-right: none;
}
.detail-grid .detail-item:nth-last-child(-n + 2) {
  border-bottom: none;
}
.detail-grid .detail-item.full:last-child {
  border-bottom: none;
}
.detail-item .k {
  width: 120px;
  flex-shrink: 0;
  background: #fafbfc;
  color: #909399;
  padding: 10px 12px;
  display: flex;
  align-items: center;
}
.detail-item .v {
  flex: 1;
  padding: 10px 14px;
  color: #303133;
  display: flex;
  align-items: center;
  word-break: break-all;
  line-height: 1.5;
}
.remain-highlight {
  color: #009688;
  font-weight: 600;
}
.detail-tip {
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
  line-height: 1.6;
  background: #f5f7fa;
  border-radius: 4px;
  padding: 8px 12px;
}
@media (max-width: 640px) {
  .detail-hero {
    flex-direction: column;
    align-items: flex-start;
  }
  .detail-hero-stats {
    width: 100%;
  }
  .detail-stat {
    flex: 1;
  }
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .detail-item {
    border-right: none;
  }
}
</style>

<style lang="scss">
.emp-parking-detail-dialog .el-dialog__body {
  padding: 16px 20px 8px;
}
</style>