<template>
  <el-dialog
    :visible.sync="visible"
    width="560px"
    append-to-body
    custom-class="cloud-booth-mi-dialog"
    :show-close="false"
    @closed="onClosed"
  >
    <div slot="title" class="mi-hd">
      <span>手动入场</span>
      <button type="button" class="mi-hd-close" title="关闭" @click="visible = false">×</button>
    </div>

    <el-form ref="form" :model="form" :rules="rules" class="mi-form" label-width="0">
      <div class="mi-row">
        <label>停车场名称</label>
        <div class="mi-readonly">{{ form.parkingLotName || '—' }}</div>
      </div>
      <div class="mi-row">
        <label>入场设备</label>
        <div class="mi-readonly">{{ form.barrierName || '—' }}</div>
      </div>
      <div class="mi-divider" role="presentation" />

      <div class="mi-row">
        <label>
          <span class="req">*</span>
          <span>{{ noPlate ? '车主手机' : '车牌号' }}</span>
        </label>
        <div class="mi-plate-wrap">
          <el-form-item prop="plateInput" class="mi-field-item">
            <el-input
              v-model="form.plateInput"
              :maxlength="noPlate ? 11 : 12"
              :placeholder="noPlate ? '输入车主手机' : '请输入车牌号'"
              size="small"
            />
          </el-form-item>
          <button
            type="button"
            class="mi-plate-toggle"
            :class="{ 'is-none': noPlate }"
            @click="toggleNoPlate"
          >
            {{ noPlate ? '有牌' : '无牌' }}
          </button>
        </div>
      </div>

      <div class="mi-row">
        <label><span class="req">*</span>车辆类型</label>
        <el-form-item prop="vehicleType" class="mi-field-item">
          <el-select
            v-model="form.vehicleType"
            placeholder="选择车辆类型"
            size="small"
            @change="vehicleTypeChange"
          >
            <el-option
              v-for="item in vehicleTypeOptions"
              :key="item.enumValue"
              :label="item.enumName"
              :value="item.enumValue"
            />
          </el-select>
        </el-form-item>
      </div>

      <div class="mi-row">
        <label><span class="req">*</span>车牌颜色</label>
        <el-form-item prop="vehicleColor" class="mi-field-item">
          <el-select v-model="form.vehicleColor" placeholder="选择车牌颜色" size="small">
            <el-option
              v-for="item in colorOptions"
              :key="item.enumValue"
              :label="item.enumName"
              :value="item.enumValue"
            />
          </el-select>
        </el-form-item>
      </div>

      <div class="mi-row">
        <label><span class="req">*</span>入场时间</label>
        <el-form-item prop="entryTime" class="mi-field-item">
          <el-date-picker
            v-model="form.entryTime"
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

      <div class="mi-row is-top">
        <label>入场图片</label>
        <div>
          <div class="mi-upload-tip">
            选填，默认带入当前窗口抓拍，最多 1 张，支持 jpg/jpeg/png/bmp，可更换
          </div>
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

    <div slot="footer" class="mi-ft">
      <el-button class="mi-btn-cancel" @click="visible = false">取消</el-button>
      <el-button type="primary" class="mi-btn-primary" :loading="loading" @click="confirm">
        确认入场
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { insertInto } from '@/api/operationManagement'
import { fieldTable, UploadImage } from '@/api/common'

const emptyForm = () => ({
  parkingLotId: null,
  parkingLotName: '',
  barrierNumber: '',
  barrierName: '',
  barrierType: '',
  plateInput: '',
  vehicleType: null,
  vehicleColor: null,
  entryTime: null,
  entryImg: '',
  type: 1,
  licensePlate: '',
  phoneNumber: ''
})

export default {
  name: 'CloudBoothManualEntryDialog',
  data() {
    const platePattern =
      /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]$/
    return {
      visible: false,
      loading: false,
      noPlate: false,
      previewUrl: '',
      snapshotIsDefault: false,
      enumsData: {},
      form: emptyForm(),
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
        }
      },
      rules: {
        plateInput: [
          {
            validator: (rule, value, callback) => {
              const v = (value || '').trim()
              if (!v) {
                callback(new Error(this.noPlate ? '请输入车主手机' : '请输入车牌号'))
                return
              }
              if (this.noPlate) {
                if (!/^1\d{10}$/.test(v)) {
                  callback(new Error('请输入正确手机号码'))
                  return
                }
              } else if (!platePattern.test(v)) {
                callback(new Error('请输入正确车牌号'))
                return
              }
              callback()
            },
            trigger: 'blur'
          }
        ],
        vehicleType: [{ required: true, message: '请选择车辆类型', trigger: 'change' }],
        vehicleColor: [{ required: true, message: '请选择车牌颜色', trigger: 'change' }],
        entryTime: [{ required: true, message: '请选择入场时间', trigger: 'change' }]
      }
    }
  },
  computed: {
    vehicleTypeOptions() {
      return (this.enumsData.VEHICLE_TYPE || []).slice()
    },
    colorOptions() {
      return this.enumsData.LICENSE_PLATE_COLOR || []
    }
  },
  created() {
    fieldTable({ enumTypes: 'LICENSE_PLATE_COLOR,VEHICLE_TYPE' }).then(res => {
      const data = res.data || {}
      const list = (data.VEHICLE_TYPE || []).slice()
      if (list.length > 1) {
        [list[0], list[1]] = [list[1], list[0]]
      }
      this.enumsData = { ...data, VEHICLE_TYPE: list }
    })
  },
  methods: {
    open(payload = {}) {
      this.noPlate = false
      this.form = {
        ...emptyForm(),
        parkingLotId: payload.parkingLotId || null,
        parkingLotName: payload.parkingLotName || '',
        barrierNumber: payload.barrierNumber || '',
        barrierName: payload.barrierName || '',
        barrierType: payload.barrierType != null ? payload.barrierType : '',
        plateInput: payload.licensePlate || '',
        entryTime: Date.now(),
        type: 1
      }
      if (payload.vehicleType != null) {
        this.form.vehicleType = payload.vehicleType
      } else if (this.vehicleTypeOptions.length) {
        this.form.vehicleType = this.vehicleTypeOptions[0].enumValue
        this.vehicleTypeChange(this.form.vehicleType)
      }
      if (payload.vehicleColor != null) {
        this.form.vehicleColor = payload.vehicleColor
      }

      const shot = payload.snapshotUrl || ''
      if (shot) {
        this.previewUrl = shot
        this.form.entryImg = shot
        this.snapshotIsDefault = true
      } else {
        this.clearPhoto(false)
      }

      this.visible = true
      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.clearValidate()
        }
      })
    },
    toggleNoPlate() {
      this.noPlate = !this.noPlate
      this.form.plateInput = ''
      this.form.type = this.noPlate ? 2 : 1
      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.clearValidate(['plateInput'])
        }
      })
    },
    vehicleTypeChange(e) {
      if (e == 3) {
        this.form.vehicleColor = 4
      } else if (e == 2) {
        this.form.vehicleColor = 4
      } else if (e == 4) {
        this.form.vehicleColor = 5
      }
    },
    selTime(e) {
      if (e > Date.now()) {
        this.form.entryTime = null
        this.$message.warning('入场时间不得晚于当前时间')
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
        this.form.entryImg = res.url
        this.previewUrl = res.url
        this.snapshotIsDefault = false
      })
    },
    clearPhoto(clearInput = true) {
      this.previewUrl = ''
      this.form.entryImg = ''
      this.snapshotIsDefault = false
      if (clearInput && this.$refs.fileInput) {
        this.$refs.fileInput.value = ''
      }
    },
    buildSubmitPayload() {
      const raw = (this.form.plateInput || '').trim()
      const payload = {
        parkingLotId: this.form.parkingLotId,
        parkingLotName: this.form.parkingLotName,
        barrierNumber: this.form.barrierNumber,
        barrierName: this.form.barrierName,
        barrierType: this.form.barrierType,
        vehicleType: this.form.vehicleType,
        vehicleColor: this.form.vehicleColor,
        entryTime: this.form.entryTime,
        entryImg: this.form.entryImg,
        type: this.noPlate ? 2 : 1,
        licensePlate: '',
        phoneNumber: ''
      }
      if (this.noPlate) {
        payload.phoneNumber = raw
      } else {
        payload.licensePlate = raw.toUpperCase().replace(/[\s·•\u00B7]/g, '')
      }
      return payload
    },
    confirm() {
      if (!this.form.parkingLotId) {
        this.$message.warning('请选择停车场')
        return
      }
      if (!this.form.barrierNumber) {
        this.$message.warning('请选择入场设备')
        return
      }
      this.$refs.form.validate(valid => {
        if (!valid) return
        this.$confirm('确认提交手动入场吗?', '提示', { type: 'warning' }).then(() => {
          this.loading = true
          insertInto(this.buildSubmitPayload())
            .then(() => {
              this.$message.success('入场成功')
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
      this.form = emptyForm()
    }
  }
}
</script>

<style lang="scss" scoped>
$primary: #009688;
$primary-hover: #00897b;

.mi-hd {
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
.mi-hd-close {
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
  transition: 0.15s;
  &:hover {
    background: #f2f4f7;
    color: #606266;
  }
}

.mi-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 440px;
  margin: 0 auto;
  padding: 4px 0 12px;
}
.mi-row {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
  &.is-top {
    align-items: start;
    label {
      line-height: 22px;
      padding-top: 2px;
    }
  }
  label {
    text-align: right;
    font-size: 13px;
    color: #606266;
    line-height: 36px;
    margin: 0;
  }
  .req {
    color: #f56c6c;
    margin-right: 3px;
  }
}
.mi-field-item {
  margin-bottom: 0;
  width: 100%;
  ::v-deep .el-form-item__content {
    margin-left: 0 !important;
    line-height: 36px;
  }
  ::v-deep .el-select {
    width: 100%;
  }
  ::v-deep .el-input__inner,
  ::v-deep .el-input__inner:focus {
    height: 36px;
    line-height: 36px;
    border-radius: 6px;
  }
  ::v-deep .el-date-editor.el-input {
    width: 100%;
  }
}
.mi-readonly {
  min-height: 36px;
  line-height: 36px;
  color: #303133;
  font-size: 14px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mi-divider {
  height: 1px;
  margin: 4px 0;
  background: linear-gradient(90deg, transparent, #ebeef5 8%, #ebeef5 92%, transparent);
}
.mi-plate-wrap {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  .mi-field-item {
    flex: 1;
    min-width: 0;
  }
}
.mi-plate-toggle {
  height: 36px;
  padding: 0 14px;
  border: 1px solid #b7eb8f;
  border-radius: 6px;
  background: #f6ffed;
  color: #52c41a;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  transition: 0.15s;
  &:hover {
    background: #edf9e0;
    border-color: #95de64;
  }
  &.is-none {
    border-color: #dcdfe6;
    background: #fff;
    color: #606266;
    &:hover {
      border-color: #c0c4cc;
      background: #fafafa;
    }
  }
}
.mi-upload-tip {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
  line-height: 1.5;
}
.me-upload {
  width: 120px;
  height: 90px;
  border: 1px dashed #d9dde5;
  border-radius: 8px;
  background: #fafbfc;
  display: grid;
  place-items: center;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  color: #c0c4cc;
  font-size: 26px;
  line-height: 1;
  transition: 0.15s;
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
  display: block;
  z-index: 2;
  padding: 0;
}
.mi-ft {
  display: flex;
  justify-content: center;
  gap: 12px;
  ::v-deep .el-button {
    min-width: 116px;
    height: 36px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    padding: 0 20px;
  }
  .mi-btn-primary {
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
.cloud-booth-mi-dialog {
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 16px 48px rgba(15, 35, 52, 0.28);
  .el-dialog__header {
    padding: 16px 22px;
    border-bottom: 1px solid #eef1f5;
    background: linear-gradient(180deg, #fbfcfd, #fff);
  }
  .el-dialog__body {
    padding: 20px 28px 8px;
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
