<template>
  <el-dialog
    title="修改车牌"
    :visible.sync="visible"
    width="420px"
    append-to-body
  >
    <el-form label-width="80px">
      <el-form-item label="车牌号码">
        <el-input v-model="plate" maxlength="12" placeholder="请输入车牌号码" />
      </el-form-item>
      <div class="hint">修改后将按新车牌重新匹配在场记录并计费</div>
    </el-form>
    <span slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="confirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { cloudBoothUpdatePlate } from '@/api/cloudBooth'

export default {
  name: 'CloudBoothPlateDialog',
  data() {
    return {
      visible: false,
      loading: false,
      payload: {},
      plate: ''
    }
  },
  methods: {
    open(payload) {
      this.payload = payload || {}
      this.plate = payload.licensePlate || payload.plate || ''
      this.visible = true
    },
    confirm() {
      const plate = (this.plate || '')
        .trim()
        .toUpperCase()
        .replace(/[\s·•\u00B7]/g, '')
      if (!plate) {
        this.$message.warning('请输入车牌号码')
        return
      }
      this.loading = true
      cloudBoothUpdatePlate({
        deviceNumber: this.payload.deviceNumber || this.payload.barrierNumber,
        recordId: this.payload.recordId != null ? this.payload.recordId : this.payload.entryRecordId,
        plate
      })
        .then(res => {
          this.$message.success('车牌已修改为 ' + plate)
          this.visible = false
          this.$emit('success', plate, (res && res.data) || null)
        })
        .finally(() => {
          this.loading = false
        })
    }
  }
}
</script>

<style scoped>
.hint {
  font-size: 12px;
  color: #909399;
  padding-left: 80px;
}
</style>
