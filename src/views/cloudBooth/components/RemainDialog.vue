<template>
  <el-dialog
    title="修改道闸屏显余位数"
    :visible.sync="visible"
    width="420px"
    append-to-body
    @closed="$emit('closed')"
  >
    <el-form label-width="120px">
      <el-form-item label="道闸屏显余位数">
        <el-input-number
          v-model="form.remainNum"
          :min="0"
          :max="maxTotal"
          :step="1"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
      <div class="hint">修改后将同步至当前车场道闸显示屏</div>
    </el-form>
    <span slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="confirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { cloudBoothUpdateRemain } from '@/api/cloudBooth'
import { spaceReamingUpdateByFreeNum } from '@/api/yardManagement'

export default {
  name: 'CloudBoothRemainDialog',
  data() {
    return {
      visible: false,
      loading: false,
      parkId: null,
      maxTotal: 99999,
      form: { remainNum: 0 }
    }
  },
  methods: {
    open({ parkId, freeNum, remainNum, totalSpaces }) {
      this.parkId = parkId
      this.maxTotal = totalSpaces || 99999
      const n = remainNum != null ? remainNum : freeNum
      this.form.remainNum = n != null ? Number(n) : 0
      this.visible = true
    },
    confirm() {
      if (this.form.remainNum == null || this.form.remainNum < 0) {
        this.$message.warning('请输入有效的非负整数')
        return
      }
      if (this.form.remainNum > this.maxTotal) {
        this.$message.warning('余位数不能大于总车位 ' + this.maxTotal)
        return
      }
      this.loading = true
      cloudBoothUpdateRemain({
        parkId: this.parkId,
        remainNum: this.form.remainNum
      })
        .catch(() =>
          spaceReamingUpdateByFreeNum({
            parkingLotId: this.parkId,
            freeNum: this.form.remainNum
          })
        )
        .then(res => {
          this.$message.success('道闸屏显余位数已更新')
          this.visible = false
          this.$emit('success', this.form.remainNum, (res && res.data) || null)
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
  padding-left: 120px;
}
</style>
