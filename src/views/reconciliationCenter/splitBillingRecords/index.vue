<template>
  <div class="commit_page">
    <div class="totalMoney_box">
      <span>分账金额统计：{{ totalMoney | getMoney }}元</span>
      <span style="margin-left:20px"
        >回退金额统计：{{ totalMoney | getMoney }}元</span
      >
    </div>
    <div class="search_box">
      <span class="search_content">
        <div class="search_content_title">订单号</div>
        <el-input v-model="listQuery.orderNum" placeholder="请输入"> </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title">停车场</div>
        <el-input v-model="listQuery.parkName" placeholder="请输入"> </el-input>
      </span>

      <span class="search_content">
        <div class="search_content_title3">
          商户分账/回退单号
        </div>
        <el-input v-model="listQuery.refundNum" placeholder="请输入">
        </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title">类型</div>
        <el-select
          v-model="listQuery.type"
          placeholder="请选择"
          clearable
          class="filter-item"
          style="width: 72%"
        >
          <el-option
            v-for="item in typeList"
            :key="item.enumValue"
            :label="item.enumName"
            :value="item.enumValue"
          />
        </el-select>
      </span>

      <span class="search_content">
        <div class="search_content_title2">接收方商户号</div>
        <el-input v-model="listQuery.acceptNum" placeholder="请输入">
        </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title">状态</div>
        <el-select
          v-model="listQuery.state"
          placeholder="请选择"
          clearable
          class="filter-item"
          style="width: 72%"
        >
          <el-option
            v-for="item in stateList"
            :key="item.enumValue"
            :label="item.enumName"
            :value="item.enumValue"
          />
        </el-select>
      </span>
    </div>
    <div class="search_box">
      <span class="search_content2">
        <div class="search_content_title">支付时间</div>
        <el-date-picker
          style="width: 72%"
          v-model="time"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetimerange"
          range-separator="-"
          start-placeholder="请选择时间"
          end-placeholder
          :default-time="['00:00:00', '23:59:59']"
        ></el-date-picker>
        <!-- :default-time="['00:00:00', '23:59:59']" -->
      </span>
      <span class="search_content2">
        <div class="search_content_title2">分账/回退时间</div>
        <el-date-picker
          style="width: 72%"
          v-model="time2"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetimerange"
          range-separator="-"
          start-placeholder="请选择时间"
          end-placeholder
          :default-time="['00:00:00', '23:59:59']"
        ></el-date-picker>
        <!-- :default-time="['00:00:00', '23:59:59']" -->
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
        v-has="{ red: 'splitBillingRecordExport', type: 1 }"
        >导出</el-button
      >
    </div>

    <div class="content_box">
      <el-table
        :data="list"
        highlight-current-row
        size="mini"
        stripe
        height="calc(100vh - 320px)"
        @selection-change="handleSelectionChange"
        align="left"
      >
        <el-table-column type="selection" width="34"></el-table-column>
        <el-table-column
          label="序号"
          type="index"
          min-width="60px"
          align="center"
        ></el-table-column>
        <el-table-column
          label="订单号"
          align="center"
          min-width="120px"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.orderNum }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="实收金额(元)"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.orderMoney }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="支付时间"
          align="center"
          min-width="140px"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.refundTime }}</span></template
          >
        </el-table-column>
        <el-table-column
          label="停车场名称"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.parkName }}</span>
          </template>
        </el-table-column>

        <el-table-column
          label="商户分账/回退订单 "
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.goodsName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="类型" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.vehicle }}</span>
          </template>
        </el-table-column>

        <el-table-column
          label="接收方商户号"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.refundNum }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="接收方企业名称"
          align="center"
          min-width="140px"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.vehicle }}</span>
          </template>
        </el-table-column>
        <el-table-column label="比例(%)" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.refundMoney | getMoney }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="分账/回退金额(分)"
          align="center"
          min-width="140px"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.refundMoney | getMoney }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="分账/回退时间"
          align="center"
          min-width="140px"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.refundTime }}</span></template
          >
        </el-table-column>

        <el-table-column label="描述" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.refundReason }}</span></template
          >
        </el-table-column>
        <el-table-column label="状态" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.operator }}</span></template
          >
        </el-table-column>
      </el-table>
      <el-pagination
        :current-page="listQuery.pageNum"
        :page-sizes="[10, 20, 30, 40, 50]"
        :page-size="listQuery.pageSize"
        :total="listQuery.total"
        style="float: right;;margin: 10px"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script>
import {
  refundRecordPageList, //退款记录分页
  refundRecordExport // 退款记录导出
} from "@/api/reconciliationCenter";
import { fieldTable } from "@/api/common";

export default {
  name: "refundRecord",
  components: {},
  data() {
    return {
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        orderNum: "", //订单号
        parkName: "", //停车场
        refundNum: "", // 商户分账/回退单号
        type: null, //类型
        acceptNum: "", //接收方商户号
        state: null, //状态
        payStartTime: "", //支付开始时间
        payEndTime: "", //支付结束时间
        rollbackStartTime: "", //回退开始时间
        rollbackEndTime: "" //回退结束时间
      },
      totalMoney: null, //收款统计
      selGateway: null,
      time: [],
      time2: [],
      typeList: [
        { enumName: "分账", enumValue: "分账" },
        { enumName: "回退", enumValue: "回退" }
      ],
      stateList: [
        { enumName: "待分账", enumValue: "待分账" },
        { enumName: "分账中", enumValue: "分账中" },
        { enumName: "分账完成", enumValue: "分账完成" },
        { enumName: "分账失败", enumValue: "分账失败" },
        { enumName: "待回退", enumValue: "待回退" },
        { enumName: "回退中", enumValue: "回退中" },
        { enumName: "回退完成", enumValue: "回退完成" },
        { enumName: "回退失败", enumValue: "回退失败" }
      ],

      Dictionaries: {
        enumTypes: "STATUS"
      },
      enumsData: {}, //字典表返回数据
      listLoading: false, //加载
      list: [] //信息
    };
  },
  watch: {
    time(value) {
      if (value === null) {
        this.time = ["", ""];
      }
      this.changeTime();
    },
    time2(value) {
      if (value === null) {
        this.time = ["", ""];
      }
      this.changeTime2();
    }
  },

  created() {
    this.toSearchList();
    // this.getFieldTable();
  },
  methods: {
    changeTime() {
      console.log(111, this.time);
      this.listQuery.payStartTime = this.time[0];
      this.listQuery.payEndTime = this.time[1];
    },
    changeTime2() {
      console.log(111, this.time);
      this.listQuery.rollbackStartTime = this.time[0];
      this.listQuery.rollbackEndTime = this.time[1];
    },
    getFieldTable() {
      fieldTable(this.Dictionaries).then(response => {
        this.enumsData = response.data;
      });
    },

    //查询列表
    toSearchList() {
      this.listQuery.pageNum = 1;
      this.openLoading();
      this.getList();
    },
    //重置查询条件
    resetList() {
      this.listQuery = {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        orderNum: "", //订单号
        parkName: "", //停车场
        refundNum: "", // 商户分账/回退单号
        type: null, //类型
        acceptNum: "", //接收方商户号
        state: null, //状态
        payStartTime: "", //支付开始时间
        payEndTime: "", //支付结束时间
        rollbackStartTime: "", //回退开始时间
        rollbackEndTime: "" //回退结束时间
      };
      this.time = [];
      this.time2 = [];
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
        customClass: claeeName, // *这里设置他的class名称,这里最重要
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
    },

    //获取数据列表
    getList() {
      let para = this.listQuery;
      refundRecordPageList(para)
        .then(response => {
          this.list = response.data.list;
          this.totalMoney = response.data.totalMoney;
          if (response.data.total > 0) {
            this.listQuery.total = response.data.total; // 数据总条数
          } else {
            this.listQuery.pageSize = 40; //每页数量
            this.listQuery.total = 0; // 数据总条数
            this.listQuery.pageNum = 1; // 当前页
          }
          this.total = response.data.total;

          // Just to simulate the time of the request
          setTimeout(() => {
            this.listLoading.close();
          }, 300);
        })
        .catch(() => {
          setTimeout(() => {
            this.listLoading.close();
          }, 300);
        });
    },

    //选择复选框
    handleSelectionChange(val) {
      this.selGateway = val;
    },
    //导出
    toExport() {
      let para = {
        orderNum: this.listQuery.orderNum, //订单号
        parkName: this.listQuery.parkName, //停车场
        refundNum: this.listQuery.refundNum, // 商户分账/回退单号
        type: this.listQuery.type, //类型
        acceptNum: this.listQuery.acceptNum, //接收方商户号
        state: this.listQuery.state, //状态
        payStartTime: this.listQuery.payStartTime, //支付开始时间
        payEndTime: this.listQuery.payEndTime, //支付结束时间
        rollbackStartTime: this.listQuery.rollbackStartTime, //回退开始时间
        rollbackEndTime: this.listQuery.rollbackEndTime //回退结束时间
      };
      refundRecordExport(para).then(res => {
        var content = res.data;
        var elink = document.createElement("a");
        elink.download = "分账记录" + new Date().getTime() + ".xls";
        elink.style.display = "none";

        var blob = new Blob([content]);
        elink.href = URL.createObjectURL(blob);

        document.body.appendChild(elink);
        elink.click();

        document.body.removeChild(elink);
      });
    },
    // 切换页码方法
    handleSizeChange(val) {
      this.listQuery.pageNum = 1;
      this.listQuery.pageSize = val;
      this.openLoading();
      this.getList();
    },
    // 切换每页显示的方法
    handleCurrentChange(val) {
      this.listQuery.pageNum = val;
      this.openLoading();
      this.getList();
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
</style>
