<template>
  <el-dialog
    title="修改全局默认优惠时长"
    :visible.sync="visible"
    width="480px"
    custom-class="emp-default-hours-dialog"
    :close-on-click-modal="false"
    @closed="onClosed"
  >
    <div class="default-hero">
      <div>
        <div class="label">当前全局默认</div>
        <div class="cur">
          <span>{{ displayCurrentHours }}</span>
          <small>小时 / 车 / 月</small>
        </div>
      </div>
      <div class="badge">下月重置生效</div>
    </div>

    <el-form ref="form" :model="form" :rules="rules" size="small" @submit.native.prevent>
      <div class="default-field">
        <label class="lbl">
          <span class="req">*</span>新的默认时长
        </label>
        <div class="default-input-wrap" :class="{ 'is-error': hoursInvalid }">
          <el-input-number
            v-model="form.hours"
            :min="0"
            :step="0.5"
            :precision="1"
            :controls="false"
            placeholder="请输入"
            class="default-hours-number"
            @blur="touchHours"
          />
          <span class="unit">小时 / 车 / 月</span>
        </div>
        <div v-if="hoursInvalid" class="field-error">{{ hoursErrorText }}</div>
      </div>

      <div class="default-tips">
        <div class="default-tip-card">
          <div class="ico">i</div>
          <div>
            默认于<strong>下月 1 日</strong>自动重置时生效，不影响本月已下发的剩余时长。
          </div>
        </div>
        <div class="default-tip-card">
          <div class="ico">i</div>
          <div>
            仅作用于<strong>未单独设置「本车默认时长」</strong>的车辆；已单独设置的车辆不受影响。
          </div>
        </div>
      </div>

      <div
        class="default-sync"
        :class="{ 'is-checked': form.immediate }"
        role="button"
        tabindex="0"
        @click="form.immediate = !form.immediate"
        @keydown.enter.space.prevent="form.immediate = !form.immediate"
      >
        <el-checkbox
          v-model="form.immediate"
          class="default-sync-checkbox"
          @click.native.stop
        />
        <div class="sync-body">
          <div class="sync-title">例外：立即生效</div>
          <div class="sync-desc">
            勾选后，将「沿用全局默认」的启用车辆，本月剩余一并重置为新默认值（需二次确认）。
          </div>
        </div>
      </div>
    </el-form>

    <span slot="footer" class="dialog-footer-btns">
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { employeeParkingVehicleSetDefaultHours } from '@/api/employeeParkingVehicle'

export default {
  name: 'DefaultHoursDialog',
  data() {
    return {
      visible: false,
      currentHours: 0,
      submitting: false,
      hoursTouched: false,
      form: { hours: undefined, immediate: false },
      rules: {}
    }
  },
  computed: {
    displayCurrentHours() {
      const n = Number(this.currentHours)
      return Number.isNaN(n) ? 0 : n
    },
    hoursInvalid() {
      if (!this.hoursTouched) return false
      return !this.isHoursValid(this.form.hours)
    },
    hoursErrorText() {
      if (this.form.hours === '' || this.form.hours === null || this.form.hours === undefined) {
        return '请输入默认时长'
      }
      const n = Number(this.form.hours)
      if (Number.isNaN(n) || n < 0) {
        return '请输入有效默认时长'
      }
      return ''
    }
  },
  methods: {
    isHoursValid(v) {
      if (v === '' || v === null || v === undefined) return false
      const n = Number(v)
      return !Number.isNaN(n) && n >= 0
    },
    touchHours() {
      this.hoursTouched = true
    },
    open(currentHours) {
      this.currentHours = currentHours != null ? currentHours : 0
      const h = Number(this.currentHours)
      this.form = {
        hours: Number.isNaN(h) ? 0 : h,
        immediate: false
      }
      this.hoursTouched = false
      this.visible = true
    },
    onClosed() {
      this.hoursTouched = false
      this.form.immediate = false
    },
    submit() {
      this.hoursTouched = true
      if (!this.isHoursValid(this.form.hours)) {
        return
      }
      const v = Number(this.form.hours)
      const doSave = () => {
        this.submitting = true
        employeeParkingVehicleSetDefaultHours({
          hours: v,
          immediate: !!this.form.immediate
        })
          .then(() => {
            this.$message.success(
              this.form.immediate
                ? '全局默认已更新，并已立即同步本月剩余'
                : '全局默认已更新，将于下月 1 日重置时生效'
            )
            this.visible = false
            this.$emit('success')
          })
          .finally(() => {
            this.submitting = false
          })
      }
      if (this.form.immediate) {
        this.$confirm(
          `确认立即生效？将把沿用全局默认的启用车辆，本月剩余重置为 ${v} 小时。`,
          '提示',
          { type: 'warning' }
        ).then(doSave)
      } else {
        doSave()
      }
    }
  }
}
</script>

<style scoped src="../emp-number-input.scss" lang="scss"></style>
<style scoped>
.default-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  margin-bottom: 18px;
  background: linear-gradient(135deg, #e0f2f1 0%, #f1f8f7 100%);
  border: 1px solid #c8e6e3;
  border-radius: 8px;
}
.default-hero .label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}
.default-hero .cur {
  font-size: 26px;
  font-weight: 700;
  color: #009688;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.default-hero .cur small {
  font-size: 13px;
  font-weight: 500;
  color: #606266;
  margin-left: 4px;
}
.default-hero .badge {
  font-size: 12px;
  color: #009688;
  background: #fff;
  border: 1px solid #b2dfdb;
  border-radius: 12px;
  padding: 4px 10px;
  white-space: nowrap;
}

.default-field {
  margin-bottom: 14px;
}
.default-field > .lbl {
  display: block;
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}
.default-field > .lbl .req {
  color: #f56c6c;
  margin-right: 2px;
}
.default-input-wrap {
  display: flex;
  align-items: center;
  height: 40px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  background: #fff;
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.default-input-wrap:focus-within {
  border-color: #009688;
  box-shadow: 0 0 0 2px rgba(0, 150, 136, 0.12);
}
.default-input-wrap.is-error {
  border-color: #f56c6c;
}
.default-input-wrap .unit {
  padding: 0 14px;
  height: 100%;
  display: flex;
  align-items: center;
  background: #f5f7fa;
  color: #909399;
  font-size: 13px;
  border-left: 1px solid #ebeef5;
  white-space: nowrap;
}
.default-hours-number {
  flex: 1;
  width: 100%;
  min-width: 0;
}
.default-hours-number ::v-deep .el-input__inner {
  height: 38px;
  line-height: 38px;
  border: none;
  padding: 0 14px;
  font-size: 18px;
  font-weight: 600;
  text-align: left;
  background: transparent;
  font-variant-numeric: tabular-nums;
}
.field-error {
  font-size: 12px;
  color: #f56c6c;
  margin-top: 4px;
}

.default-tips {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}
.default-tip-card {
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 6px;
  background: #f7f9fa;
  border: 1px solid #ebeef5;
  font-size: 12px;
  color: #606266;
  line-height: 1.55;
}
.default-tip-card .ico {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #e0f2f1;
  color: #009688;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
  margin-top: 1px;
}
.default-tip-card strong {
  color: #303133;
  font-weight: 600;
}

.default-sync {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 6px;
  border: 1px dashed #ffcc80;
  background: #fff8e1;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
  margin-bottom: 4px;
}
.default-sync:hover,
.default-sync.is-checked {
  border-color: #ffb74d;
  background: #fff3cd;
}
.default-sync-checkbox {
  margin-top: 2px;
}
.default-sync-checkbox ::v-deep .el-checkbox__label {
  display: none;
}
.sync-body {
  flex: 1;
  min-width: 0;
}
.sync-title {
  font-size: 13px;
  font-weight: 600;
  color: #e65100;
  margin-bottom: 4px;
}
.sync-desc {
  font-size: 12px;
  color: #8d6e63;
  line-height: 1.5;
}

.dialog-footer-btns ::v-deep .el-button + .el-button {
  margin-left: 10px;
}
</style>

<style>
.emp-default-hours-dialog .el-dialog__body {
  padding: 16px 20px 10px;
}
</style>