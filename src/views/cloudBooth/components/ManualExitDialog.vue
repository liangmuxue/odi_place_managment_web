<template>
  <el-dialog
    :visible.sync="visible"
    width="760px"
    append-to-body
    custom-class="cloud-booth-mo-dialog"
    :show-close="false"
    @closed="onClosed"
  >
    <div slot="title" class="mo-hd">
      <span>手动出场</span>
      <button type="button" class="mo-hd-close" title="关闭" @click="visible = false">×</button>
    </div>

    <div v-loading="detailLoading" class="mo-body">
      <div class="me-block">
        <div class="me-sec-title">查询信息</div>
        <div class="me-view">
          <div class="me-kv">
            <div class="me-kv-row span2">
              <span class="k">停车场</span>
              <span class="v" :title="detail.parkingLotName">{{ detail.parkingLotName || '—' }}</span>
            </div>
            <div class="me-kv-row">
              <span class="k">车辆分类</span>
              <span class="v">{{ categoryLabel }}</span>
            </div>
            <div class="me-kv-row">
              <span class="k">车辆类型</span>
              <span class="v">{{ detail.vehicleTypeName || '—' }}</span>
            </div>
            <div class="me-kv-row">
              <span class="k">车牌颜色</span>
              <span class="v">{{ detail.vehicleColorName || '—' }}</span>
            </div>
            <div class="me-kv-row">
              <span class="k">是否出场</span>
              <span class="v">{{ detail.isLeave == 1 ? '是' : '否' }}</span>
            </div>
            <div class="me-kv-row">
              <span class="k">缴费状态</span>
              <span class="v">
                <span
                  class="me-tag"
                  :class="detail.payStatus == 0 ? 'danger' : 'success'"
                >
                  {{ detail.payStatusName || '—' }}
                </span>
              </span>
            </div>
            <div class="me-kv-row">
              <span class="k">停车时长</span>
              <span class="v">{{ durationLabel }}</span>
            </div>
            <div class="me-kv-row">
              <span class="k">入场时间</span>
              <span class="v">{{ entryTimeLabel }}</span>
            </div>
            <div class="me-kv-row">
              <span class="k">入场设备</span>
              <span class="v" :title="detail.barrierName">{{ detail.barrierName || '—' }}</span>
            </div>
          </div>
          <div class="me-photo-block">
            <div class="me-k">入场图片</div>
            <div class="me-img">
              <img v-if="detail.entryImg" :src="detail.entryImg" alt="入场图片" />
              <span v-else>暂无图片</span>
            </div>
          </div>
        </div>
      </div>

      <div class="me-block">
        <div class="me-sec-title">出场办理</div>
        <el-form ref="form" :model="form" :rules="rules" class="me-edit-form">
          <div class="me-edit">
            <div class="me-edit-fields">
              <div class="me-form-item">
                <label>车牌号</label>
                <div class="mo-plate-readonly" :title="displayPlate">
                  {{ displayPlate }}
                </div>
              </div>
              <div class="me-form-item">
                <label><span class="req">*</span>出场设备</label>
                <el-form-item prop="leaveBarrierNumber" class="mo-field-item">
                  <el-select
                    v-model="form.leaveBarrierNumber"
                    placeholder="选择出场设备"
                    size="small"
                    @change="onBarrierChange"
                  >
                    <el-option
                      v-for="item in equipmentList"
                      :key="item.barrierNumber"
                      :label="item.name"
                      :value="item.barrierNumber"
                    />
                  </el-select>
                </el-form-item>
              </div>
              <div class="me-form-item">
                <label><span class="req">*</span>出场时间</label>
                <el-form-item prop="leaveTime" class="mo-field-item">
                  <el-date-picker
                    v-model="form.leaveTime"
                    type="datetime"
                    value-format="timestamp"
                    placeholder="请选择时间"
                    :picker-options="pickerOptions"
                    size="small"
                    style="width: 100%"
                    @change="selTime"
                  />
                </el-form-item>
              </div>
              <p class="me-upload-tip">
                出场图片默认当前窗口抓拍，最多 1 张，支持 jpg/jpeg/png/bmp，可更换
              </p>
            </div>
            <div class="me-photo-block">
              <div class="me-k">出场图片</div>
              <div
                class="me-upload"
                :class="{ 'has-img': !!previewUrl }"
                @click="triggerFile"
              >
                <span v-if="!previewUrl" class="plus">+</span>
                <img v-if="previewUrl" :src="previewUrl" alt="" />
                <button
                  v-if="previewUrl"
                  type="button"
                  class="me-upload-clear"
                  title="移除"
                  @click.stop="clearPhoto"
                >
                  ×
                </button>
                <input
                  ref="fileInput"
                  type="file"
                  accept=".jpg,.jpeg,.png,.bmp,image/jpeg,image/png,image/bmp"
                  @change="onFileChange"
                />
              </div>
            </div>
          </div>
        </el-form>
      </div>
    </div>

    <div slot="footer" class="mo-ft">
      <el-button class="mo-btn-cancel" @click="visible = false">取消</el-button>
      <el-button type="primary" class="mo-btn-primary" :loading="loading" @click="confirm">
        确认出场
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { parseTime } from '@/utils'
import { getVehicleCategoryLabel } from '@/utils/vehicleCategory'
import {
  vehicleEntryDetail,
  updateLeave,
  getGateByParkId
} from '@/api/operationManagement'
import { UploadImage } from '@/api/common'

function parseEntryTimestamp(time) {
  if (time == null || time === '') return null
  if (typeof time === 'number') {
    return String(time).length === 10 ? time * 1000 : time
  }
  if (typeof time === 'string' && /^[0-9]+$/.test(time)) {
    const n = parseInt(time, 10)
    return String(n).length === 10 ? n * 1000 : n
  }
  const ts = new Date(time).getTime()
  return Number.isNaN(ts) ? null : ts
}

/** 入场至当前时刻的停车时长，格式与原型一致：1小时53分 */
function formatParkingDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '—'
  if (ms < 60000) return '不足1分钟'
  const totalMinutes = Math.floor(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0 && minutes > 0) return `${hours}小时${minutes}分`
  if (hours > 0) return `${hours}小时`
  return `${minutes}分钟`
}

export default {
  name: 'CloudBoothManualExitDialog',
  data() {
    return {
      visible: false,
      detailLoading: false,
      loading: false,
      detail: {},
      equipmentList: [],
      previewUrl: '',
      /** 用于停车时长计算的时刻（打开弹窗/加载详情时取当前时间） */
      durationNowMs: 0,
      form: {
        leaveBarrierNumber: '',
        leaveBarrierName: '',
        leaveBarrierType: '',
        leaveTime: null,
        leaveImg: ''
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
        }
      },
      rules: {
        leaveBarrierNumber: [
          { required: true, message: '请选择出场设备', trigger: 'change' }
        ],
        leaveTime: [{ required: true, message: '请选择出场时间', trigger: 'change' }]
      }
    }
  },
  computed: {
    categoryLabel() {
      return getVehicleCategoryLabel(this.detail)
    },
    durationLabel() {
      const entryMs = parseEntryTimestamp(this.detail.entryTime)
      if (!entryMs) return '—'
      const endMs = this.durationNowMs || Date.now()
      return formatParkingDuration(endMs - entryMs)
    },
    entryTimeLabel() {
      const t = this.detail.entryTime
      if (!t) return '—'
      return parseTime(t, '{y}-{m}-{d} {h}:{i}:{s}')
    },
    displayPlate() {
      return this.detail.licensePlate || '—'
    }
  },
  methods: {
    open(payload = {}) {
      const recordId = payload.recordId
      if (!recordId) {
        this.$message.warning('缺少入场记录')
        return
      }
      this.visible = true
      this.detailLoading = true
      this.previewUrl = ''
      this.durationNowMs = Date.now()
      this.form.leaveTime = this.durationNowMs
      vehicleEntryDetail({ id: recordId })
        .then(res => {
          this.detail = res.data || {}
          this.durationNowMs = Date.now()
          this.form.leaveImg = payload.snapshotUrl || ''
          this.previewUrl = this.form.leaveImg || ''
          this.applyLeaveTimePicker()
          return this.loadExitGates(payload)
        })
        .finally(() => {
          this.detailLoading = false
          this.$nextTick(() => {
            if (this.$refs.form) {
              this.$refs.form.clearValidate()
            }
          })
        })
    },
    applyLeaveTimePicker() {
      const entryTime = this.detail.entryTime
      if (!entryTime) return
      const entryDay = new Date(entryTime)
      entryDay.setHours(0, 0, 0, 0)
      const minTs = entryDay.getTime()
      this.pickerOptions = {
        disabledDate(time) {
          if (time.getTime() > Date.now()) return true
          return time.getTime() < minTs
        }
      }
    },
    loadExitGates(payload) {
      const parkId = this.detail.parkingLotId
      if (!parkId) return Promise.resolve()
      return getGateByParkId({ parkId, type: 2 }).then(res => {
        const arr = res.data || []
        let list = arr
        if (this.detail.barrierType == 1) {
          list = arr.filter(a => a.type == 3)
        } else if (this.detail.barrierType == 2) {
          list = arr.filter(a => a.type == 4)
        }
        this.equipmentList = list
        const bn = payload.leaveBarrierNumber
        if (bn && list.some(g => g.barrierNumber === bn)) {
          this.form.leaveBarrierNumber = bn
          this.onBarrierChange(bn)
        } else if (list.length === 1) {
          this.form.leaveBarrierNumber = list[0].barrierNumber
          this.onBarrierChange(list[0].barrierNumber)
        }
      })
    },
    onBarrierChange(e) {
      const item = this.equipmentList.find(g => g.barrierNumber === e)
      if (item) {
        this.form.leaveBarrierName = item.name
        this.form.leaveBarrierType = item.type
      }
    },
    selTime(e) {
      const now = Date.now()
      if (e > now) {
        this.form.leaveTime = null
        this.$message.warning('出场时间不得晚于当前时间')
      } else if (this.detail.entryTime && this.detail.entryTime > e) {
        this.form.leaveTime = null
        this.$message.warning('出场时间不得早于入场时间')
      }
    },
    triggerFile() {
      if (this.$refs.fileInput) {
        this.$refs.fileInput.click()
      }
    },
    onFileChange(e) {
      const file = e.target.files && e.target.files[0]
      e.target.value = ''
      if (!file) return
      const ok =
        /\.(jpe?g|png|bmp)$/i.test(file.name) ||
        /image\/(jpeg|png|bmp)/i.test(file.type)
      if (!ok) {
        this.$message.error('仅支持 jpg/jpeg/png/bmp 格式')
        return
      }
      if (file.size / 1024 >= 10000) {
        this.$message.error('上传图片大小不能超过10M!')
        return
      }
      const fd = new FormData()
      fd.append('file', file)
      UploadImage(fd).then(res => {
        this.form.leaveImg = res.url
        this.previewUrl = res.url
      })
    },
    clearPhoto() {
      this.previewUrl = ''
      this.form.leaveImg = ''
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = ''
      }
    },
    buildLeavePayload() {
      return {
        id: this.detail.id,
        parkingLotId: this.detail.parkingLotId,
        leaveTime: this.form.leaveTime,
        leaveBarrierNumber: this.form.leaveBarrierNumber,
        leaveBarrierName: this.form.leaveBarrierName,
        leaveBarrierType: this.form.leaveBarrierType,
        leaveImg: this.form.leaveImg || ''
      }
    },
    confirm() {
      if (!this.detail.licensePlate) {
        this.$message.warning('缺少车牌信息')
        return
      }
      this.$refs.form.validate(valid => {
        if (!valid) return
        this.$confirm('确认提交手动出场吗?', '提示', { type: 'warning' }).then(() => {
          this.loading = true
          updateLeave(this.buildLeavePayload())
            .then(() => {
              this.$message.success('出场成功')
              this.visible = false
              this.$emit('success')
            })
            .finally(() => {
              this.loading = false
            })
        })
      })
    },
    onClosed() {
      this.clearPhoto()
      this.detail = {}
      this.equipmentList = []
      this.durationNowMs = 0
      this.form = {
        leaveBarrierNumber: '',
        leaveBarrierName: '',
        leaveBarrierType: '',
        leaveTime: null,
        leaveImg: ''
      }
    }
  }
}
</script>

<style lang="scss" scoped>
$primary: #009688;
$primary-hover: #00897b;

.mo-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    font-weight: 650;
    color: #1f2d3d;
    &::before {
      content: '';
      width: 3px;
      height: 16px;
      border-radius: 2px;
      background: $primary;
      flex-shrink: 0;
    }
  }
}
.mo-hd-close {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  font-size: 18px;
  line-height: 28px;
  color: #909399;
  background: transparent;
  cursor: pointer;
  padding: 0;
  &:hover {
    background: #f2f4f7;
    color: #606266;
  }
}

.mo-body {
  min-height: 120px;
}
.me-block + .me-block {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}
.me-sec-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 10px;
  padding-left: 8px;
  border-left: 3px solid $primary;
  line-height: 1.2;
}
.me-view {
  display: grid;
  grid-template-columns: 1fr 108px;
  gap: 10px 14px;
  align-items: start;
}
.me-kv {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px 16px;
}
.me-kv-row {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 6px;
  align-items: center;
  min-height: 24px;
  font-size: 13px;
  &.span2 {
    grid-column: 1 / -1;
    grid-template-columns: 64px 1fr;
  }
  .k {
    color: #909399;
    white-space: nowrap;
  }
  .v {
    color: #303133;
    min-width: 0;
    word-break: break-all;
    line-height: 1.4;
  }
}
.me-tag {
  display: inline-block;
  padding: 0 6px;
  height: 20px;
  line-height: 18px;
  border-radius: 2px;
  font-size: 12px;
  border: 1px solid transparent;
  vertical-align: middle;
  &.danger {
    color: #f56c6c;
    background: #fef0f0;
    border-color: #fde2e2;
  }
  &.success {
    color: #67c23a;
    background: #f0f9eb;
    border-color: #e1f3d8;
  }
}
.me-img {
  width: 108px;
  height: 72px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background: #f5f7fa;
  display: grid;
  place-items: center;
  color: #c0c4cc;
  font-size: 12px;
  overflow: hidden;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.me-photo-block .me-k {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}
.me-edit-form {
  margin: 0;
}
.me-edit {
  display: grid;
  grid-template-columns: 1fr 108px;
  gap: 10px 14px;
  align-items: start;
}
.me-edit-fields {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px 12px;
}
.me-form-item label {
  display: block;
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
  line-height: 1.2;
  .req {
    color: #f56c6c;
    margin-right: 2px;
  }
}
.mo-plate-readonly {
  height: 30px;
  line-height: 30px;
  padding: 0 8px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #f5f7fa;
  color: #303133;
  font-size: 13px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mo-field-item {
  margin-bottom: 0;
  ::v-deep .el-form-item__content {
    margin-left: 0 !important;
    line-height: 30px;
  }
  ::v-deep .el-input__inner {
    height: 30px;
    line-height: 30px;
    border-radius: 4px;
  }
  ::v-deep .el-select {
    width: 100%;
  }
  ::v-deep .el-date-editor.el-input {
    width: 100%;
  }
}
.me-upload-tip {
  grid-column: 1 / -1;
  font-size: 12px;
  color: #909399;
  line-height: 1.35;
  margin: 0;
}
.me-upload {
  width: 108px;
  height: 72px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  background: #fafafa;
  display: grid;
  place-items: center;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  color: #909399;
  font-size: 24px;
  line-height: 1;
  flex-shrink: 0;
  &:hover {
    border-color: $primary;
    color: $primary;
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
    width: 100%;
    height: 100%;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    position: absolute;
    inset: 0;
  }
  &.has-img .plus {
    display: none;
  }
}
.me-upload-clear {
  position: absolute;
  right: 2px;
  top: 2px;
  width: 16px;
  height: 16px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
  z-index: 2;
  padding: 0;
}
.mo-ft {
  display: flex;
  justify-content: center;
  gap: 12px;
  ::v-deep .el-button {
    min-width: 108px;
    height: 36px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    padding: 0 20px;
  }
  .mo-btn-primary {
    background: $primary;
    border-color: $primary;
    box-shadow: 0 4px 12px rgba(0, 150, 136, 0.28);
    &:hover,
    &:focus {
      background: $primary-hover;
      border-color: $primary-hover;
    }
  }
}
</style>

<style lang="scss">
.cloud-booth-mo-dialog {
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 16px 48px rgba(15, 35, 52, 0.28);
  max-width: calc(100vw - 48px);
  .el-dialog__header {
    padding: 16px 22px;
    border-bottom: 1px solid #eef1f5;
    background: linear-gradient(180deg, #fbfcfd, #fff);
  }
  .el-dialog__body {
    padding: 12px 16px 14px;
    max-height: calc(100vh - 200px);
    overflow: auto;
  }
  .el-dialog__footer {
    padding: 14px 22px 18px;
    border-top: 1px solid #eef1f5;
    background: #fafbfc;
  }
  .el-dialog__headerbtn {
    display: none;
  }
}
</style>
