<template>
  <el-dialog
    :title="batch ? '批量调整剩余优惠时长' : '调整剩余优惠时长'"
    :visible.sync="visible"
    width="480px"
    :close-on-click-modal="false"
  >
    <p v-if="batch && hintHtml" class="adjust-hint" v-html="hintHtml" />
    <p v-else-if="hint" class="adjust-hint">{{ hint }}</p>
    <el-form ref="form" :model="form" :rules="rules" label-width="100px" size="small">
      <el-form-item label="调整方式" prop="mode">
        <el-select v-model="form.mode" style="width:100%">
          <el-option value="SET" label="直接设置为" />
          <el-option value="ADD" label="增加（补发）" />
          <el-option value="SUBTRACT" label="扣减" />
        </el-select>
      </el-form-item>
      <el-form-item label="小时数" prop="hours">
        <el-input-number
          v-model="form.hours"
          :min="0"
          :step="0.1"
          :precision="1"
          controls-position="right"
          class="emp-input-number"
        />
        <div class="form-tip">最多一位小数</div>
      </el-form-item>
      <el-form-item label="原因说明">
        <el-input v-model="form.reason" placeholder="如：本月额外申请 / 纠错" />
      </el-form-item>
    </el-form>
    <span slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import {
  employeeParkingVehicleAdjustBatch,
  employeeParkingVehicleAdjustOne
} from '@/api/employeeParkingVehicle'

export default {
  name: 'AdjustRemainDialog',
  data() {
    return {
      visible: false,
      batch: false,
      ids: [],
      hint: '',
      hintHtml: '',
      submitting: false,
      form: { mode: 'SET', hours: undefined, reason: '' },
      rules: {
        mode: [{ required: true, message: '请选择调整方式', trigger: 'change' }],
        hours: [{ required: true, message: '请输入小时数', trigger: 'blur' }]
      }
    }
  },
  methods: {
    openSingle(row) {
      this.batch = false
      this.hintHtml = ''
      this.ids = [row.id]
      const remainText =
        row.remainingHours != null && !Number.isNaN(Number(row.remainingHours))
          ? Number(row.remainingHours)
          : '-'
      this.hint = `车牌：${row.plate}，当前剩余 ${remainText} 小时`
      const hours =
        row.remainingHours != null && !Number.isNaN(Number(row.remainingHours))
          ? Number(row.remainingHours)
          : undefined
      this.form = { mode: 'SET', hours, reason: '' }
      this.visible = true
      this.$nextTick(() => this.$refs.form && this.$refs.form.clearValidate())
    },
    openBatch(rows) {
      this.batch = true
      this.hint = ''
      this.ids = rows.map(r => r.id)
      const n = rows.length
      this.hintHtml =
        `已选中 <b class="hint-em">${n}</b> 辆车，将按同一规则调整各自剩余优惠时长`
      this.form = { mode: 'SET', hours: undefined, reason: '' }
      this.visible = true
      this.$nextTick(() => this.$refs.form && this.$refs.form.clearValidate())
    },
    submit() {
      this.$refs.form.validate(valid => {
        if (!valid) return
        this.submitting = true
        const body = {
          mode: this.form.mode,
          hours: Number(this.form.hours),
          reason: this.form.reason
        }
        const req = this.batch
          ? employeeParkingVehicleAdjustBatch({ ...body, ids: this.ids })
          : employeeParkingVehicleAdjustOne(this.ids[0], body)
        req
          .then(() => {
            this.$message.success('调整成功')
            this.visible = false
            this.$emit('success')
          })
          .finally(() => {
            this.submitting = false
          })
      })
    }
  }
}
</script>

<style scoped src="../emp-number-input.scss" lang="scss"></style>
<style scoped>
.adjust-hint {
  font-size: 13px;
  color: #606266;
  margin-bottom: 16px;
  line-height: 1.5;
}
.adjust-hint ::v-deep b {
  font-weight: 600;
}
.adjust-hint ::v-deep .hint-em {
  color: #009688;
}
.form-tip {
  font-size: 12px;
  color: #909399;
}
</style>