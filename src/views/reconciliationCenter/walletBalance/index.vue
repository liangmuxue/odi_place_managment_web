<template>
  <div class="commit_page">
    <div class="search_box">
      <span class="search_content2">
        <div class="search_content_title">日期</div>
        <el-date-picker
          style="width: 72%"
          v-model="time"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </span>

      <el-button icon="el-icon-refresh-right" @click="resetList"
        >重置</el-button
      >
      <el-button type="primary" icon="el-icon-search" @click="toSearchList"
        >查询</el-button
      >
    </div>
    <div class="btn_box">
      <el-button
        type="info"
        icon="el-icon-upload2"
        @click="toExport"
        v-has="{ red: 'walletBalanceExport', type: 1 }"
        >导出</el-button
      >
    </div>

    <div class="content_box">
      <el-table
        ref="walletTable"
        :data="tableData"
        size="mini"
        border
        class="wallet-balance-table teble-noPadding"
        align="left"
      >
        <el-table-column align="center" min-width="160" label=" ">
          <template slot="header">
            <div class="wallet-balance-cell wallet-balance-header-corner"></div>
          </template>
          <template slot-scope="scope">
            <div class="wallet-balance-cell">{{ scope.row.label }}</div>
          </template>
        </el-table-column>
        <el-table-column
          v-for="date in dateColumns"
          :key="date"
          :label="date"
          align="center"
          min-width="120"
        >
          <template slot-scope="scope">
            <div class="wallet-balance-cell">
              {{ formatBalance(scope.row.balanceMap[date]) }}
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import {
  wxuserBalanceDailyList //查询钱包余额报表
} from "@/api/reconciliationCenter";
import { parseTime, getMoney } from "@/utils";
import { export_json_to_excel } from "@/vendor/Export2Excel";

export default {
  name: "walletBalance",
  components: {},
  data() {
    return {
      listQuery: {
        startDate: "", //开始时间
        endDate: "" //结束时间
      },
      time: [],
      dateColumns: [],
      tableData: []
    };
  },
  watch: {
    time(value) {
      if (value === null) {
        this.time = ["", ""];
      }
      this.changeTime();
    }
  },

  created() {
    this.getDefaultTime();
    this.toSearchList();
  },
  methods: {
    getDefaultTime() {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 6);
      this.time = [
        parseTime(start, "{y}-{m}-{d}"),
        parseTime(end, "{y}-{m}-{d}")
      ];
    },
    changeTime() {
      this.listQuery.startDate = this.time[0];
      this.listQuery.endDate = this.time[1];
    },
    buildDateColumns() {
      const columns = [];
      if (!this.listQuery.startDate || !this.listQuery.endDate) {
        return columns;
      }
      const start = new Date(this.listQuery.startDate);
      const end = new Date(this.listQuery.endDate);
      const current = new Date(start);
      while (current <= end) {
        columns.push(parseTime(current, "{y}-{m}-{d}"));
        current.setDate(current.getDate() + 1);
      }
      return columns;
    },
    getRowDate(item) {
      if (item.date) {
        return item.date.slice(0, 10);
      }
      if (item.statDate) {
        return item.statDate.slice(0, 10);
      }
      if (item.payTime) {
        return item.payTime.slice(0, 10);
      }
      return "";
    },
    buildTableData(list) {
      const dateColumns = this.buildDateColumns();
      const balanceMap = {};
      dateColumns.forEach(date => {
        balanceMap[date] = 0;
      });
      (list || []).forEach(item => {
        const date = this.getRowDate(item);
        if (date) {
          balanceMap[date] =
            item.totalBalance === null || item.totalBalance === undefined
              ? 0
              : item.totalBalance;
        }
      });
      this.dateColumns = dateColumns;
      this.tableData = [
        {
          label: "平台钱包余额汇总",
          balanceMap
        }
      ];
      this.$nextTick(() => {
        if (this.$refs.walletTable) {
          this.$refs.walletTable.doLayout();
        }
      });
    },
    formatBalance(value) {
      if (value === null || value === undefined || value === "") {
        return getMoney(0);
      }
      const num = Number(value);
      return getMoney(isNaN(num) ? 0 : num);
    },
    toExport() {
      if (!this.tableData.length || !this.dateColumns.length) {
        this.$message.warning("暂无可导出数据");
        return;
      }
      const row = this.tableData[0];
      const header = ["", ...this.dateColumns];
      const data = [
        [
          row.label,
          ...this.dateColumns.map(date => this.formatBalance(row.balanceMap[date]))
        ]
      ];
      export_json_to_excel({
        header,
        data,
        filename: "平台钱包余额汇总-" + new Date().getTime(),
        bookType: "xlsx"
      });
    },

    //查询列表
    toSearchList() {
      this.openLoading();
      this.getList();
    },
    //重置查询条件
    resetList() {
      this.listQuery = {
        startDate: "",
        endDate: ""
      };

      this.getDefaultTime();
      this.openLoading();
      this.getList();
    },
    openLoading() {
      let claeeName;
      if (this.$store.getters.sidebar.opened) {
        claeeName = "hasSidebar";
      } else {
        claeeName = "noSidebar";
      }
      this.listLoading = this.$loading({
        lock: true,
        text: "数据加载中...",
        customClass: claeeName,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
    },

    //获取数据列表
    getList() {
      let para = this.listQuery;
      wxuserBalanceDailyList(para)
        .then(response => {
          const list = response.data.list || response.data || [];
          this.buildTableData(list);

          setTimeout(() => {
            this.listLoading.close();
          }, 300);
        })
        .catch(() => {
          this.buildTableData([]);
          setTimeout(() => {
            this.listLoading.close();
          }, 300);
        });
    }
  }
};
</script>

<style lang="scss" scoped>
.commit_page {
  position: relative;
}
.content_box {
  .content_row {
    position: relative;
    height: 32px;
    line-height: 32px;
    .content_boxId {
      color: #8c8787;
      font-size: 14px;
      font-weight: bold;
    }
    .content_num {
      color: #8c8787;
      font-size: 12px;
      font-weight: bold;
    }
    .content_title {
      color: rgba($color: #828484, $alpha: 0.5);
      font-size: 14px;
      padding-right: 5px;
    }
  }
}
.wallet-balance-header-corner {
  background: linear-gradient(
    to top right,
    transparent calc(50% - 0.5px),
    #dcdfe6 calc(50% - 0.5px),
    #dcdfe6 calc(50% + 0.5px),
    transparent calc(50% + 0.5px)
  );
}
.wallet-balance-cell {
  box-sizing: border-box;
  width: 100%;
  height: 36px;
  line-height: 36px;
  text-align: center;
  border: 1px solid #ebeef5;
}
::v-deep .wallet-balance-table {
  .el-table__header th,
  .el-table__body td {
    padding: 0 !important;
  }
  .el-table__header th .cell,
  .el-table__body td .cell {
    padding: 0 !important;
    line-height: 36px;
  }
}
</style>
