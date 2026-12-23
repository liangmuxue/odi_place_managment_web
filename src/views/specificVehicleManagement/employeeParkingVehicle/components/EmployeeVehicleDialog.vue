<template>
  <el-dialog
    :title="isEdit ? '编辑员工优惠车' : '新增员工优惠车'"
    :visible.sync="visible"
    width="560px"
    :close-on-click-modal="false"
    @closed="onClosed"
  >
    <el-form ref="form" :model="form" :rules="rules" label-width="130px" size="small">
      <el-form-item label="车牌号" prop="plate">
        <el-input v-model="form.plate" maxlength="12" placeholder="请输入车牌号" />
      </el-form-item>
      <el-form-item label="车牌颜色" prop="plateColor">
        <el-select v-model="form.plateColor" placeholder="请选择车牌颜色" style="width:100%">
          <el-option
            v-for="item in plateColorOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="车主姓名" prop="ownerName">
        <el-input v-model="form.ownerName" placeholder="请输入车主姓名" />
      </el-form-item>
      <el-form-item label="车主手机" prop="phone">
        <el-input v-model="form.phone" maxlength="11" placeholder="请输入手机号" />
      </el-form-item>
      <el-form-item label="工号" prop="employeeNo">
        <el-input v-model="form.employeeNo" placeholder="请输入工号" />
      </el-form-item>
      <el-form-item label="部门" prop="department">
        <el-input v-model="form.department" placeholder="请输入部门" />
      </el-form-item>
      <el-form-item label="适用车场" prop="lotIdList">
        <el-select
          v-model="form.lotIdList"
          multiple
          filterable
          collapse-tags
          placeholder="请选择（可多选 / 全选）"
          style="width:100%"
          @change="selectAllLots"
        >
          <el-option
            v-for="lot in lotSelectOptions"
            :key="lot.id"
            :label="lot.name"
            :value="lot.id"
          />
        </el-select>
        <div class="form-tip">支持多选与全选，车辆在所选车场均可享受优惠</div>
      </el-form-item>
      <el-form-item label="默认月度优惠时长">
        <el-input-number
          v-model="form.defaultHours"
          :min="0"
          :step="0.5"
          :precision="1"
          controls-position="right"
          class="emp-input-number"
          @change="onDefaultHoursInput"
        />
        <div class="form-tip">
          单位：小时。不填则跟随全局默认。修改后下月 1 日重置时生效，不影响本月剩余时长；本月如需变更请用「调整剩余」。
        </div>
      </el-form-item>
      <el-form-item v-if="!isEdit" label="剩余优惠时长">
        <el-input-number
          v-model="form.remainingHours"
          :min="0"
          :step="0.5"
          :precision="1"
          controls-position="right"
          class="emp-input-number"
          @change="onRemainHoursInput"
        />
        <div class="form-tip">仅新增时填写，即时下发本月可用时长；默认同上方默认时长或全局默认</div>
      </el-form-item>
      <el-form-item label="状态" prop="enabled">
        <el-select v-model="form.enabled" style="width:100%">
          <el-option :value="1" label="启用" />
          <el-option :value="0" label="停用" />
        </el-select>
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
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
  employeeParkingVehicleAdd,
  employeeParkingVehicleDetail,
  employeeParkingVehicleUpdate
} from '@/api/employeeParkingVehicle'
import { PLATE_COLOR_OPTIONS } from '../empDisplay'
const emptyForm = () => ({
  plate: '',
  plateColor: 4,
  ownerName: '',
  phone: '',
  employeeNo: '',
  department: '',
  lotIdList: [],
  defaultHours: undefined,
  remainingHours: undefined,
  enabled: 1,
  remark: ''
})

export default {
  name: 'EmployeeVehicleDialog',
  props: {
    lotOptions: { type: Array, default: () => [] },
    globalDefaultHours: { type: Number, default: 0 }
  },
  data() {
    return {
      visible: false,
      isEdit: false,
      editId: null,
      submitting: false,
      remainTouched: false,
      oldLotOptions: [],
      plateColorOptions: PLATE_COLOR_OPTIONS,
      form: emptyForm(),
      rules: {
        plate: [{ required: true, message: '请输入车牌号', trigger: 'blur' }],
        plateColor: [{ required: true, message: '请选择车牌颜色', trigger: 'change' }],
        ownerName: [{ required: true, message: '请输入车主姓名', trigger: 'blur' }],
        phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
        lotIdList: [{ type: 'array', required: true, min: 1, message: '请选择适用车场', trigger: 'change' }],
        enabled: [{ required: true, message: '请选择状态', trigger: 'change' }]
      }
    }
  },
  computed: {
    lotSelectOptions() {
      const list = (this.lotOptions || []).slice()
      const hasAll = list.some(item => item.id === 0)
      if (!hasAll) {
        list.unshift({ id: 0, name: '全选' })
      }
      return list
    }
  },
  methods: {
    /** 适用车场全选（与内部临停车等页面一致，0 表示全选） */
    selectAllLots(val) {
      const allValues = this.lotSelectOptions.map(item => item.id)
      const hasSelectAll = val.some(item => item === 0)
      if (hasSelectAll) {
        this.form.lotIdList = allValues.slice()
      }
      const oldHadAll = this.oldLotOptions.some(item => item === 0)
      if (oldHadAll && !hasSelectAll) {
        this.form.lotIdList = []
      }
      if (oldHadAll && hasSelectAll) {
        const next = val.filter(item => item !== 0)
        this.form.lotIdList = next
      }
      if (!oldHadAll && !hasSelectAll) {
        if (val.length === allValues.length - 1) {
          this.form.lotIdList = [0].concat(val)
        }
      }
      this.oldLotOptions = (this.form.lotIdList || []).slice()
    },
    syncLotSelectAllState(ids) {
      const list = ids ? ids.slice() : []
      const realIds = (this.lotOptions || []).map(l => l.id)
      if (realIds.length && list.length === realIds.length) {
        return [0].concat(list)
      }
      return list
    },
    resolveLotIdsForSubmit() {
      return (this.form.lotIdList || []).filter(id => id !== 0).join(',')
    },
    resolveDefaultRemain() {
      const d = this.form.defaultHours
      if (d !== '' && d != null && !Number.isNaN(Number(d))) {
        return Number(d)
      }
      const g = Number(this.globalDefaultHours)
      return Number.isNaN(g) ? 0 : g
    },
    onDefaultHoursInput() {
      if (this.isEdit || this.remainTouched) return
      this.form.remainingHours = this.resolveDefaultRemain()
    },
    onRemainHoursInput() {
      this.remainTouched = true
    },
    open(id) {
      this.isEdit = !!id
      this.editId = id
      if (id) {
        this.remainTouched = false
        employeeParkingVehicleDetail(id).then(res => {
          const d = res.data || {}
          this.form = {
            plate: d.plate || '',
            plateColor: d.plateColor != null && d.plateColor !== '' ? Number(d.plateColor) : 4,
            ownerName: d.ownerName || '',
            phone: d.phone || '',
            employeeNo: d.employeeNo || '',
            department: d.department || '',
            lotIdList: this.syncLotSelectAllState((d.lots || []).map(l => l.id)),
            defaultHours: d.defaultHours,
            remainingHours: undefined,
            enabled: d.enabled != null ? d.enabled : 1,
            remark: d.remark || ''
          }
          this.oldLotOptions = (this.form.lotIdList || []).slice()
          this.visible = true
          this.$nextTick(() => this.$refs.form && this.$refs.form.clearValidate())
        })
      } else {
        this.remainTouched = false
        this.form = emptyForm()
        this.form.remainingHours = this.resolveDefaultRemain()
        this.oldLotOptions = []
        this.visible = true
        this.$nextTick(() => this.$refs.form && this.$refs.form.clearValidate())
      }
    },
    buildPayload() {
      const payload = {
        plate: this.form.plate,
        plateColor: this.form.plateColor,
        ownerName: this.form.ownerName,
        phone: this.form.phone,
        employeeNo: this.form.employeeNo,
        department: this.form.department,
        lotIds: this.resolveLotIdsForSubmit(),
        enabled: this.form.enabled,
        remark: this.form.remark
      }
      if (this.form.defaultHours !== '' && this.form.defaultHours != null && !Number.isNaN(this.form.defaultHours)) {
        payload.defaultHours = Number(this.form.defaultHours)
      }
      if (!this.isEdit && this.form.remainingHours !== '' && this.form.remainingHours != null) {
        payload.remainingHours = Number(this.form.remainingHours)
      }
      return payload
    },
    submit() {
      this.$refs.form.validate(valid => {
        if (!valid) return
        this.submitting = true
        const payload = this.buildPayload()
        const req = this.isEdit
          ? employeeParkingVehicleUpdate(this.editId, payload)
          : employeeParkingVehicleAdd(payload)
        req
          .then(() => {
            this.$message.success(this.isEdit ? '编辑成功' : '新增成功')
            this.visible = false
            this.$emit('success')
          })
          .finally(() => {
            this.submitting = false
          })
      })
    },
    onClosed() {
      this.form = emptyForm()
      this.editId = null
      this.remainTouched = false
      this.oldLotOptions = []
    }
  }
}
</script>

<style scoped src="../emp-number-input.scss" lang="scss"></style>
<style scoped>
.form-tip {
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
  margin-top: 4px;
}
</style>