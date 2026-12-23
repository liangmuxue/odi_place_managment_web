<template>
  <div class="commit_page emp-parking-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="车辆列表" name="list" />
      <el-tab-pane name="log">
        <span
          slot="label"
          class="log-tab-label"
          v-has="{ red: 'employeeParkingVehicleOperationLog', type: 1 }"
        >
          操作日志
          <span class="log-tab-count" :class="{ 'is-active': activeTab === 'log' }">{{ logTotal }}</span>
        </span>
      </el-tab-pane>
    </el-tabs>

    <template v-if="activeTab === 'list'">
      <div class="search_box emp-filter-grid">
        <span class="search_content">
          <div class="search_content_title">车牌号</div>
          <el-input v-model="listQuery.plate" clearable placeholder="请输入车牌号" />
        </span>
        <span class="search_content">
          <div class="search_content_title">车主姓名</div>
          <el-input v-model="listQuery.ownerName" clearable placeholder="请输入车主姓名" />
        </span>
        <span class="search_content">
          <div class="search_content_title">部门</div>
          <el-input v-model="listQuery.department" clearable placeholder="请输入部门" />
        </span>
        <span class="search_content">
          <div class="search_content_title">适用车场</div>
          <el-select
            v-model="listQuery.lotIdList"
            multiple
            collapse-tags
            clearable
            placeholder="请选择（可多选）"
            style="width: 72%"
          >
            <el-option v-for="lot in lotOptions" :key="lot.id" :label="lot.name" :value="lot.id" />
          </el-select>
        </span>
        <span class="search_content">
          <div class="search_content_title">状态</div>
          <el-select v-model="listQuery.enabled" clearable placeholder="全部" style="width: 72%">
            <el-option :value="1" label="启用" />
            <el-option :value="0" label="停用" />
          </el-select>
        </span>
        <span class="search_content2 emp-search-time">
          <div class="search_content_title">剩余时长</div>
          <div class="remain-range-box">
            <input
              v-model.number="listQuery.minRemainingHours"
              type="number"
              class="remain-range-input"
              min="0"
              step="0.5"
              placeholder="最小"
            />
            <span class="range-sep">至</span>
            <input
              v-model.number="listQuery.maxRemainingHours"
              type="number"
              class="remain-range-input"
              min="0"
              step="0.5"
              placeholder="最大"
            />
          </div>
        </span>
        <span class="search_content emp-filter-creator">
          <div class="search_content_title">创建人</div>
          <el-input v-model="listQuery.createdBy" clearable placeholder="请输入创建人" />
        </span>
        <span class="search_content2 emp-search-time emp-filter-created-at">
          <div class="search_content_title">创建时间</div>
          <el-date-picker
            v-model="createTimeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            :default-time="['00:00:00', '23:59:59']"
            style="width: 100%"
          />
        </span>
        <span class="filter-actions">
          <el-button icon="el-icon-refresh-right" @click="resetList">重置</el-button>
          <el-button type="primary" icon="el-icon-search" @click="toSearchList">查询</el-button>
        </span>
      </div>

      <div class="rule-strip">
        <span>全局默认月度优惠时长 <b>{{ globalDefaultHours }}</b> 小时</span>
        <el-button type="text" @click="openDefaultHours">修改默认值</el-button>
        <span>本月重置：<span>{{ monthResetText }}</span></span>
        <span>下次自动重置：<span>{{ nextResetText }}</span></span>
      </div>

      <div class="btn_box emp-toolbar">
        <el-button type="info" icon="el-icon-circle-plus-outline" @click="toAdd" v-has="{ red: 'employeeParkingVehicleAdd', type: 1 }"
        >新增</el-button>
        <el-button type="danger" icon="el-icon-delete" @click="toDel" v-has="{ red: 'employeeParkingVehicleDelete', type: 1 }" >删除</el-button>
        <el-button type="primary" icon="el-icon-edit" @click="toBatchAdjust" v-has="{ red: 'employeeParkingVehicleAdjustDuration', type: 1 }">批量调整剩余时长</el-button>
        <el-button type="info" icon="el-icon-download" @click="toTemplate" v-has="{ red: 'employeeParkingVehicleTemplate', type: 1 }">模板</el-button>
        <el-upload
          class="emp-import-upload"
          action=""
          :show-file-list="false"
          :http-request="toImport"
        >
          <el-button type="info" icon="el-icon-upload" v-has="{ red: 'employeeParkingVehiclemport', type: 1 }">导入</el-button>
        </el-upload>
        <span class="toolbar-hint">修改默认时长下月生效；本月剩余可通过「调整剩余 / 批量调整」即时变更。每月 1 日 00:00 自动按默认值重置</span>
      </div>

      <div class="content_box">
        <el-table
          :data="list"
          size="mini"
          stripe
          height="calc(100vh - 500px)"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="40" />
          <el-table-column type="index" label="序号" width="55" align="center" />
          <el-table-column prop="plate" label="车牌号" align="center" min-width="100" show-overflow-tooltip />
          <el-table-column label="车牌颜色" align="center" width="90" show-overflow-tooltip>
            <template slot-scope="scope">{{ plateColorLabel(scope.row) }}</template>
          </el-table-column>
          <el-table-column prop="ownerName" label="车主姓名" align="center" show-overflow-tooltip />
          <el-table-column prop="phone" label="车主手机" align="center" min-width="100" show-overflow-tooltip />
          <el-table-column prop="employeeNo" label="工号" align="center" show-overflow-tooltip />
          <el-table-column prop="department" label="部门" align="center" show-overflow-tooltip />
          <el-table-column label="适用车场" align="center" min-width="120" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ lotNames(row.lots) }}</template>
          </el-table-column>
          <el-table-column label="默认月度优惠(小时)" align="center" min-width="140">
            <template slot-scope="{ row }">
              {{ row.defaultHours != null ? row.defaultHours : '跟随全局' }}
            </template>
          </el-table-column>
          <el-table-column label="剩余(小时)" align="center" width="90">
            <template slot-scope="{ row }">
              <span :class="remainingHoursClass(row.remainingHours)">
                {{ displayRemainingHours(row.remainingHours) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="本月已用(小时)" align="center" width="110">
            <template slot-scope="{ row }">{{ formatHours(row.usedHours) }}</template>
          </el-table-column>
          <el-table-column label="状态" align="center" width="70">
            <template slot-scope="{ row }">
              <span :class="row.enabled === 1 ? 'status-on' : 'status-off'">
                {{ row.enabled === 1 ? '启用' : '停用' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="创建人" align="center" min-width="100" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ creatorName(row) }}</template>
          </el-table-column>
          <el-table-column label="创建时间" align="center" min-width="160" show-overflow-tooltip>
            <template slot-scope="{ row }">
              {{ row.createdAt | parseTime('{y}-{m}-{d} {h}:{i}:{s}') }}
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" align="center" show-overflow-tooltip />
          <el-table-column
            label="操作"
            align="center"
            fixed="right"
            min-width="280"
            class-name="emp-op-col"
          >
            <template slot-scope="{ row }">
              <div class="emp-row-ops">
                <span class="emp-op-link" @click="toEdit(row)" v-has="{ red: 'employeeParkingVehicleEdit', type: 1 }">编辑</span>
                <span class="emp-op-link" @click="toAdjust(row)" v-has="{ red: 'employeeParkingVehicleAdjustDuration', type: 1 }">调整剩余</span>
                <span class="emp-op-link" @click="toDetail(row)" v-has="{ red: 'employeeParkingVehicleDetails', type: 1 }">详情</span>
                <span class="emp-op-link emp-op-danger" @click="toDelOne(row)" v-has="{ red: 'employeeParkingVehicleDelete', type: 1 }">删除</span>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          :current-page="listQuery.pageNum"
          :page-sizes="[10, 20, 50]"
          :page-size="listQuery.pageSize"
          :total="listQuery.total"
          layout="total, sizes, prev, pager, next, jumper"
          style="float: right; margin: 10px"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </template>

    <OperationLog v-else @total-change="onLogTotalChange" />

    <EmployeeVehicleDialog
      ref="vehicleDialog"
      :lot-options="lotOptions"
      :global-default-hours="globalDefaultHours"
      @success="onVehicleSaved"
    />
    <AdjustRemainDialog ref="adjustDialog" @success="onVehicleSaved" />
    <DefaultHoursDialog ref="defaultDialog" @success="loadGlobalDefault" />
    <DetailDialog
      ref="detailDialog"
      :nick-map="nickMap"
      @edit="id => $refs.vehicleDialog.open(id)"
    />
  </div>
</template>

<script>
import {
  employeeParkingVehicleList,
  employeeParkingVehicleDelete,
  employeeParkingVehicleGetDefaultHours,
  employeeParkingVehicleOperations,
  employeeParkingVehicleImportTemplate,
  employeeParkingVehicleImportExcel
} from '@/api/employeeParkingVehicle'
import { lotSelect } from '@/api/yardManagement'
import EmployeeVehicleDialog from './components/EmployeeVehicleDialog'
import AdjustRemainDialog from './components/AdjustRemainDialog'
import DefaultHoursDialog from './components/DefaultHoursDialog'
import DetailDialog from './components/DetailDialog'
import OperationLog from './components/OperationLog'
import {
  formatEmpHours,
  pickCreatorName,
  loadUserNickMap,
  plateColorName
} from './empDisplay'

export default {
  name: 'EmployeeParkingVehicle',
  components: {
    EmployeeVehicleDialog,
    AdjustRemainDialog,
    DefaultHoursDialog,
    DetailDialog,
    OperationLog
  },
  data() {
    return {
      activeTab: 'list',
      listLoading: null,
      list: [],
      selection: [],
      lotOptions: [],
      globalDefaultHours: 0,
      createTimeRange: [],
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        plate: '',
        ownerName: '',
        department: '',
        lotIdList: [],
        enabled: '',
        minRemainingHours: undefined,
        maxRemainingHours: undefined,
        createdBy: ''
      },
      logTotal: 0,
      nickMap: {}
    }
  },
  computed: {
    monthResetText() {
      const d = new Date()
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      return `${y}-${m}-01 00:00`
    },
    nextResetText() {
      const d = new Date()
      d.setMonth(d.getMonth() + 1, 1)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      return `${y}-${m}-01 00:00`
    },
  },
  created() {
    lotSelect().then(res => {
      this.lotOptions = res.data || []
    })
    this.loadGlobalDefault()
    this.loadNickMap()
    this.toSearchList()
    this.fetchLogTotal()
  },
  methods: {
    lotNames(lots) {
      if (!lots || !lots.length) return '-'
      return lots.map(l => l.name).join('，')
    },
    formatHours(val) {
      return formatEmpHours(val)
    },
    displayRemainingHours(val) {
      return formatEmpHours(val)
    },
    creatorName(row) {
      return pickCreatorName(row, this.nickMap)
    },
    plateColorLabel(row) {
      return plateColorName(row && row.plateColor)
    },
    loadNickMap() {
      loadUserNickMap().then(map => {
        this.nickMap = map || {}
      })
    },
    remainingHoursClass(val) {
      const n = Number(val)
      if (val == null || val === '' || Number.isNaN(n)) {
        return 'remain-none'
      }
      return n > 0 ? 'remain-has' : 'remain-none'
    },
    openLoading() {
      const customClass = this.$store.getters.sidebar.opened ? 'hasSidebar' : 'noSidebar'
      this.listLoading = this.$loading({
        lock: true,
        text: '加载中...',
        customClass,
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
    },
    closeLoading() {
      if (this.listLoading) {
        this.listLoading.close()
        this.listLoading = null
      }
    },
    buildListParams() {
      const p = {
        pageNum: this.listQuery.pageNum,
        pageSize: this.listQuery.pageSize,
        plate: this.listQuery.plate || undefined,
        ownerName: this.listQuery.ownerName || undefined,
        department: this.listQuery.department || undefined,
        enabled: this.listQuery.enabled === '' ? undefined : this.listQuery.enabled,
        createdBy: this.listQuery.createdBy || undefined
      }
      if (this.listQuery.lotIdList && this.listQuery.lotIdList.length) {
        p.lotIds = this.listQuery.lotIdList.join(',')
      }
      if (this.listQuery.minRemainingHours != null && this.listQuery.minRemainingHours !== '') {
        p.minRemainingHours = this.listQuery.minRemainingHours
      }
      if (this.listQuery.maxRemainingHours != null && this.listQuery.maxRemainingHours !== '') {
        p.maxRemainingHours = this.listQuery.maxRemainingHours
      }
      if (this.createTimeRange && this.createTimeRange.length === 2) {
        p.startTime = this.createTimeRange[0]
        p.endTime = this.createTimeRange[1]
      }
      return p
    },
    getList() {
      this.openLoading()
      employeeParkingVehicleList(this.buildListParams())
        .then(res => {
          this.list = res.rows || []
          this.listQuery.total = res.total || 0
        })
        .finally(() => this.closeLoading())
    },
    toSearchList() {
      this.listQuery.pageNum = 1
      this.getList()
    },
    resetList() {
      this.listQuery = {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        plate: '',
        ownerName: '',
        department: '',
        lotIdList: [],
        enabled: '',
        minRemainingHours: undefined,
        maxRemainingHours: undefined,
        createdBy: ''
      }
      this.createTimeRange = []
      this.getList()
    },
    handleSizeChange(val) {
      this.listQuery.pageSize = val
      this.getList()
    },
    handleCurrentChange(val) {
      this.listQuery.pageNum = val
      this.getList()
    },
    handleSelectionChange(val) {
      this.selection = val
    },
    loadGlobalDefault() {
      employeeParkingVehicleGetDefaultHours().then(res => {
        this.globalDefaultHours = res.data != null ? res.data : 0
      })
    },
    openDefaultHours() {
      this.$refs.defaultDialog.open(this.globalDefaultHours)
    },
    toAdd() {
      this.$refs.vehicleDialog.open(null)
    },
    toEdit(row) {
      this.$refs.vehicleDialog.open(row.id)
    },
    toDetail(row) {
      this.$refs.detailDialog.open(row.id)
    },
    toAdjust(row) {
      this.$refs.adjustDialog.openSingle(row)
    },
    toBatchAdjust() {
      if (!this.selection.length) {
        this.$message.warning('请先选择车辆')
        return
      }
      this.$refs.adjustDialog.openBatch(this.selection)
    },
    toDelOne(row) {
      this.$confirm(`确认删除员工优惠车「${row.plate}」？`, '提示', { type: 'warning' })
        .then(() => employeeParkingVehicleDelete([row.id]))
        .then(() => {
          this.$message.success('删除成功')
          this.getList()
          this.fetchLogTotal()
        })
    },
    toDel() {
      if (!this.selection.length) {
        this.$message.warning('请先选择要删除的记录')
        return
      }
      this.$confirm(`确认删除所选 ${this.selection.length} 条员工优惠车？`, '提示', { type: 'warning' })
        .then(() => employeeParkingVehicleDelete(this.selection.map(s => s.id)))
        .then(() => {
          this.$message.success('删除成功')
          this.getList()
          this.fetchLogTotal()
        })
    },
    toTemplate() {
      this.openLoading()
      employeeParkingVehicleImportTemplate()
        .then(res => {
          const blob = new Blob([res.data])
          const link = document.createElement('a')
          link.download = `员工优惠车导入模板${Date.now()}.xlsx`
          link.href = URL.createObjectURL(blob)
          link.click()
        })
        .finally(() => this.closeLoading())
    },
    toImport({ file }) {
      const formData = new FormData()
      formData.append('file', file)
      this.openLoading()
      employeeParkingVehicleImportExcel(formData)
        .then(res => {
          const count = res.data
          this.$message.success(`导入成功${count != null ? `，共 ${count} 条` : ''}`)
          this.getList()
          this.fetchLogTotal()
        })
        .finally(() => this.closeLoading())
    },
    onVehicleSaved() {
      this.getList()
      this.fetchLogTotal()
    },
    onLogTotalChange(total) {
      this.logTotal = total || 0
    },
    fetchLogTotal() {
      employeeParkingVehicleOperations({ pageNum: 1, pageSize: 1 }).then(res => {
        this.logTotal = res.total || 0
      })
    }
  }
}
</script>

<style scoped src="./emp-number-input.scss" lang="scss"></style>
<style scoped>
.emp-parking-page {
  padding-top: 4px;
}
.rule-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: #606266;
  padding: 8px 12px;
  background: #f9fbf9;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 10px;
}
.rule-strip b {
  color: #009688;
}
.emp-filter-grid {
  display: grid !important;
  grid-template-columns: repeat(5, minmax(0, 1fr)) minmax(280px, 490px) auto;
  align-items: center;
  column-gap: 10px;
  row-gap: 10px;
  height: auto !important;
  min-height: 40px;
}
.emp-filter-grid .search_content,
.emp-filter-grid .search_content2 {
  flex: none;
  width: 100%;
  max-width: none;
  margin-right: 0;
  min-width: 0;
}
.emp-filter-creator {
  grid-column: 1;
}
.emp-filter-created-at {
  grid-column: 2 / 4;
}
.emp-filter-grid .filter-actions {
  grid-column: 4;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 0;
  flex-shrink: 0;
  white-space: nowrap;
}
.emp-search-time {
  min-width: 0;
}
.emp-toolbar {
  height: auto !important;
  min-height: 40px;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding-bottom: 4px;
}
.emp-import-upload {
  display: inline-block;
}
.emp-toolbar .toolbar-hint {
  flex: 1 1 320px;
  margin-left: auto;
  text-align: right;
  line-height: 1.5;
}
.toolbar-hint {
  font-size: 12px;
  color: #909399;
}
/* 剩余时长：单格宽度，框内最小-最大（对齐其它 search_content 输入框） */
.remain-range-box {
  flex: 1;
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  height: 36px;
  box-sizing: border-box;
  border: 1px solid #dcdfe6;
  border-radius: 0 4px 4px 0;
  background: #fff;
  padding: 0 11px;
}
.remain-range-box:focus-within {
  border-color: #009688;
}
.remain-range-input {
  flex: 1;
  min-width: 0;
  width: 0;
  height: 100%;
  border: none;
  outline: none;
  text-align: center;
  font-size: 14px;
  color: #606266;
  background: transparent;
  -moz-appearance: textfield;
}
.remain-range-input::placeholder {
  color: #c0c4cc;
}
.remain-range-input::-webkit-outer-spin-button,
.remain-range-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.remain-range-box .range-sep {
  flex-shrink: 0;
  padding: 0 4px;
  font-size: 14px;
  color: #909399;
  line-height: 1;
}
.status-on {
  color: #67c23a;
}
.status-off {
  color: #f56c6c;
}
.remain-has {
  color: #67c23a;
  font-weight: 500;
}
.remain-none {
  color: #f56c6c;
  font-weight: 500;
}
.emp-parking-page >>> .el-tabs__item {
  overflow: visible;
}
.log-tab-label {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
}
.log-tab-count {
  display: inline-block;
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  padding: 0 5px;
  margin-left: 4px;
  border-radius: 9px;
  background: #f0f2f5;
  color: #909399;
  font-size: 12px;
  font-weight: 500;
  text-align: center;
  box-sizing: border-box;
}
.log-tab-count.is-active {
  background: #e0f2f1;
  color: #009688;
}
.emp-parking-page >>> .emp-op-col .cell {
  overflow: visible;
  white-space: nowrap;
}
.emp-row-ops {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: 2px 8px;
  white-space: nowrap;
}
.emp-op-link {
  flex-shrink: 0;
  color: #009688;
  cursor: pointer;
  font-size: 13px;
  line-height: 1.5;
  white-space: nowrap;
}
.emp-op-link:hover {
  color: #26a69a;
}
.emp-op-link.emp-op-danger {
  color: #f56c6c;
}
.emp-op-link.emp-op-danger:hover {
  color: #f78989;
}
</style>