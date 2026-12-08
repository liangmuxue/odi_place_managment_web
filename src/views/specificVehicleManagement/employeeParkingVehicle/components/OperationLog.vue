<template>
  <div class="emp-log-page">
    <div class="search_box emp-log-filter">
      <span class="search_content">
        <div class="search_content_title">操作类型</div>
        <el-select v-model="query.operation" clearable placeholder="全部" style="width: 72%">
          <el-option v-for="t in operationTypes" :key="t" :label="t" :value="t" />
        </el-select>
      </span>
      <span class="search_content">
        <div class="search_content_title">车牌号</div>
        <el-input v-model="query.plate" clearable placeholder="请输入车牌号" />
      </span>
      <span class="search_content">
        <div class="search_content_title">操作人</div>
        <el-input v-model="query.operator" clearable placeholder="请输入操作人" />
      </span>
      <span class="search_content2 emp-log-time">
        <div class="search_content_title">操作时间</div>
        <el-date-picker
          v-model="timeRange"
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
        <el-button icon="el-icon-refresh-right" @click="reset">重置</el-button>
        <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
      </span>
    </div>

    <div class="emp-log-toolbar">
      <span class="hint">
        记录员工优惠车相关操作：新增/编辑/删除、调整剩余、修改全局默认、导入等，便于审计追溯
      </span>
    </div>

    <div class="content_box emp-log-table-wrap">
      <el-table
        :data="list"
        size="small"
        stripe
        class="emp-log-table"
        height="calc(100vh - 360px)"
      >
        <el-table-column type="index" label="序号" width="60" align="center" :index="indexMethod" />
        <el-table-column label="操作时间" min-width="170" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="log-time">{{ formatOperatedAt(scope.row.operatedAt) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作类型" width="110" align="center">
          <template slot-scope="scope">
            <span :class="['op-type', opTypeClass(scope.row.operation)]">
              {{ displayText(scope.row.operation) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="车牌号" min-width="120" align="center" show-overflow-tooltip>
          <template slot-scope="scope">{{ displayText(scope.row.plate) }}</template>
        </el-table-column>
        <el-table-column label="操作内容" min-width="280" align="left">
          <template slot-scope="scope">
            <div class="log-content" :title="displayText(scope.row.content)">
              {{ displayText(scope.row.content) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作人" min-width="110" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ resolveOperator(scope.row) }}
          </template>
        </el-table-column>
        <el-table-column label="IP" min-width="130" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="log-ip">{{ displayText(scope.row.ip) }}</span>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        :current-page="query.pageNum"
        :page-sizes="[10, 20, 50]"
        :page-size="query.pageSize"
        :total="query.total"
        layout="total, sizes, prev, pager, next, jumper"
        style="float: right; margin: 10px"
        @size-change="onSizeChange"
        @current-change="onPageChange"
      />
    </div>
  </div>
</template>

<script>
import { employeeParkingVehicleOperations } from '@/api/employeeParkingVehicle'
import {
  formatOperatedAt,
  resolveLogOperatorName,
  loadUserNickMap
} from '../empDisplay'

const operationTypes = ['新增', '编辑', '删除', '调整剩余', '批量调整', '修改默认', '导入']

const OP_CLASS = {
  新增: 'add',
  编辑: 'edit',
  删除: 'del',
  调整剩余: 'adjust',
  批量调整: 'adjust',
  修改默认: 'cfg',
  导入: 'import'
}

export default {
  name: 'EmployeeParkingVehicleOperationLog',
  data() {
    return {
      operationTypes,
      timeRange: [],
      list: [],
      nickMap: {},
      loading: null,
      query: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        operation: '',
        plate: '',
        operator: ''
      }
    }
  },
  created() {
    this.loadNickMap()
    this.getList()
  },
  methods: {
    formatOperatedAt,
    displayText(val) {
      if (val == null || String(val).trim() === '') return '-'
      return String(val).trim()
    },
    resolveOperator(row) {
      return resolveLogOperatorName(row, this.nickMap)
    },
    opTypeClass(type) {
      return OP_CLASS[type] || 'cfg'
    },
    indexMethod(index) {
      return (this.query.pageNum - 1) * this.query.pageSize + index + 1
    },
    openLoading() {
      const customClass = this.$store.getters.sidebar.opened ? 'hasSidebar' : 'noSidebar'
      this.loading = this.$loading({
        lock: true,
        text: '加载中...',
        customClass,
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
    },
    closeLoading() {
      if (this.loading) {
        this.loading.close()
        this.loading = null
      }
    },
    loadNickMap() {
      loadUserNickMap().then(map => {
        this.nickMap = map || {}
      })
    },
    buildParams() {
      const p = {
        pageNum: this.query.pageNum,
        pageSize: this.query.pageSize,
        operation: this.query.operation || undefined,
        plate: this.query.plate || undefined,
        operator: this.query.operator || undefined
      }
      if (this.timeRange && this.timeRange.length === 2) {
        p.startTime = this.timeRange[0]
        p.endTime = this.timeRange[1]
      }
      return p
    },
    pickRows(res) {
      if (!res) return []
      if (Array.isArray(res.rows)) return res.rows
      if (res.data && Array.isArray(res.data.rows)) return res.data.rows
      if (Array.isArray(res.data)) return res.data
      return []
    },
    pickTotal(res) {
      if (!res) return 0
      if (res.total != null) return Number(res.total) || 0
      if (res.data && res.data.total != null) return Number(res.data.total) || 0
      return 0
    },
    getList() {
      this.openLoading()
      employeeParkingVehicleOperations(this.buildParams())
        .then(res => {
          this.list = this.pickRows(res)
          this.query.total = this.pickTotal(res)
          this.$emit('total-change', this.query.total)
        })
        .finally(() => this.closeLoading())
    },
    search() {
      this.query.pageNum = 1
      this.getList()
    },
    reset() {
      this.query = {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        operation: '',
        plate: '',
        operator: ''
      }
      this.timeRange = []
      this.getList()
    },
    onSizeChange(size) {
      this.query.pageSize = size
      this.query.pageNum = 1
      this.getList()
    },
    onPageChange(page) {
      this.query.pageNum = page
      this.getList()
    }
  }
}
</script>

<style scoped>
.emp-log-filter {
  height: auto !important;
  min-height: 40px;
  flex-wrap: wrap;
  align-items: center;
  row-gap: 10px;
}
.emp-log-filter .filter-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  flex-shrink: 0;
}
.emp-log-time {
  flex: 1 1 420px;
  max-width: 520px;
}
.emp-log-toolbar {
  display: flex;
  align-items: center;
  padding: 4px 10px 12px;
}
.emp-log-toolbar .hint {
  margin-left: auto;
  font-size: 12px;
  color: #909399;
  line-height: 1.55;
}
.emp-log-table-wrap {
  margin-top: 0;
}
.emp-log-table >>> th {
  background: #f5f7fa;
  color: #606266;
  font-weight: 500;
  padding: 10px 12px;
}
.emp-log-table >>> td {
  padding: 10px 12px;
  font-size: 13px;
}
.emp-log-table >>> .cell {
  line-height: 1.45;
}
.log-time {
  white-space: nowrap;
}
.log-content {
  max-width: 420px;
  white-space: normal;
  line-height: 1.45;
  color: #606266;
  word-break: break-word;
}
.log-ip {
  color: #909399;
}
.op-type {
  display: inline-block;
  padding: 0 8px;
  height: 22px;
  line-height: 20px;
  border-radius: 2px;
  font-size: 12px;
  border: 1px solid transparent;
}
.op-type.add {
  background: #f0f9eb;
  border-color: #e1f3d8;
  color: #67c23a;
}
.op-type.edit {
  background: #ecf5ff;
  border-color: #d9ecff;
  color: #409eff;
}
.op-type.adjust {
  background: #fdf6ec;
  border-color: #faecd8;
  color: #e6a23c;
}
.op-type.del {
  background: #fef0f0;
  border-color: #fde2e2;
  color: #f56c6c;
}
.op-type.cfg {
  background: #f4f4f5;
  border-color: #e9e9eb;
  color: #909399;
}
.op-type.import {
  background: #e8f5e9;
  border-color: #c8e6c9;
  color: #43a047;
}
</style>
