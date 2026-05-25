<template>
  <div class="commit_page">
    <div class="search_box">
      <span class="search_content">
        <div class="search_content_title">停车场</div>
        <el-select
          v-model="listQuery.parkingLotIds"
          placeholder="请选择停车场"
          multiple
          class="filter-item"
          style="width: 72%"
        >
          <!-- clearable -->
          <el-option
            v-for="item in parkingList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </span>
      <span class="search_content2">
        <div class="search_content_title">日期</div>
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
      </span>

      <el-button icon="el-icon-refresh-right" @click="resetList"
        >重置</el-button
      >
      <el-button type="primary" icon="el-icon-search" @click="toSearchList"
        >查询</el-button
      >
    </div>
    <div class="btn_box">
      <el-button type="info" icon="el-icon-upload2" @click="toExport"
        >导出</el-button
      >
    </div>

    <div class="content_box">
      <el-table
        :data="list"
        highlight-current-row
        size="mini"
        stripe
        height="560"
      >
        <el-table-column
          label="序号"
          type="index"
          min-width="60px"
          align="center"
        ></el-table-column>
        <el-table-column
          label="停车场名称"
          align="center"
          min-width="120px"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.parkingLotName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="日期"
          align="center"
          show-overflow-tooltip
          width="100px"
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.date }}</span>
          </template>
        </el-table-column>
        <el-table-column
          v-for="(item, index) in titleList"
          :key="index"
          :label="item"
          :prop="item"
          align="center"
          width="60"
        >
          <template slot-scope="scope">
            <span class="content">{{
              scope.row.hourlyCounts[index] || "--"
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="合计"
          align="center"
          width="100px"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.totalCount }}</span>
          </template>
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
    <div class="search_box">
      <span class="search_content">
        <div class="search_content_title">停车场</div>
        <el-select
          v-model="listQuery2.parkingLotId"
          placeholder="请选择停车场"
          class="filter-item"
          style="width: 72%"
        >
          <!-- clearable -->
          <el-option
            v-for="item in parkingList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </span>
      <span class="search_content2">
        <div class="search_content_title">日期</div>
        <el-date-picker
          style="width: 72%"
          v-model="time2"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          :picker-options="pickerOptions"
          start-placeholder="请选择日期"
          end-placeholder
        ></el-date-picker>
      </span>

      <el-button icon="el-icon-refresh-right" @click="resetList2"
        >重置</el-button
      >
      <el-button type="primary" icon="el-icon-search" @click="getList2"
        >查询</el-button
      >
    </div>
    <div>
      <div class="chartTitle">车流量分时折线图</div>
      <VehicleFlowChart height="100%" width="100%" ref="vehicleFlowChart" />
    </div>
    <div class="search_box">
      <span class="search_content">
        <div class="search_content_title">停车场</div>
        <el-select
          v-model="listQuery3.parkingLotId"
          placeholder="请选择停车场"
          class="filter-item"
          style="width: 72%"
        >
          <!-- clearable -->
          <el-option
            v-for="item in parkingList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </span>
      <span class="search_content2">
        <div class="search_content_title">日期</div>
        <el-date-picker
          style="width: 72%"
          v-model="time3"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="请选择日期"
          :picker-options="pickerOptions"
          end-placeholder
        ></el-date-picker>
      </span>

      <el-button icon="el-icon-refresh-right" @click="resetList3"
        >重置</el-button
      >
      <el-button type="primary" icon="el-icon-search" @click="getList3"
        >查询</el-button
      >
    </div>
    <div>
      <div class="chartTitle">日车流量柱状图</div>
      <VehicleFlowBarChart
        height="100%"
        width="100%"
        ref="vehicleFlowBarChart"
      />
    </div>
  </div>
</template>

<script>
import {
  hourlyEntryStatistics, //数据报表分页
  hourlyEntryStatisticsExport, //车流统计数据导出
  hourlyEntryLineChart, //车流统计折线图
  hourlyEntryBarChart // 车流统计柱状图
} from "@/api/statisticalAnalysis";
import {
  lotSelect //获取车场下拉框
} from "@/api/yardManagement";
import VehicleFlowChart from "@/components/Charts/vehicleFlowChart1"; //车榴莲分时折线图
import VehicleFlowBarChart from "@/components/Charts/vehicleFlowChart2"; //日车流量柱状图

export default {
  name: "dataReport",
  components: { VehicleFlowChart, VehicleFlowBarChart },
  data() {
    return {
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        startTime: "", //开始时间
        endTime: "", //结束时间
        parkingLotIds: [] //停车场
      },
      listQuery2: {
        startDate: "", //开始时间
        endDate: "", //结束时间
        parkingLotId: null //停车场
      },
      listQuery3: {
        startDate: "", //开始时间
        endDate: "", //结束时间
        parkingLotId: null //停车场
      },
      pickerOptions: {
        disabledDate(time) {
          // 获取今天的日期
          const today = new Date();
          today.setHours(0, 0, 0, 0); // 清除时分秒，确保比较时不考虑时间部分

          // 比较选中日期与今天，如果今天之后的日期被选中，则返回true（禁用）
          return time.getTime() > today.getTime();
        }
      },
      parkingList: [],
      totalMoneyList: null, //收款金额数据
      selGateway: null,
      time: [],
      time2: [],
      time3: [],
      listLoading: false, //加载
      list: [], //信息
      titleList: [] //表头信息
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
      const now = new Date();
      if (value === null) {
        this.time2 = [this.getstartTime(6, now), this.getTodayLastTime()];
      }
      this.changeTime2();
    },
    time3(value) {
      const now = new Date();
      if (value === null) {
        this.time3 = [this.getstartTime(29, now), this.getTodayLastTime()];
      }
      this.changeTime3();
    }
  },

  created() {
    this.getparking();
  },
  methods: {
    getparking() {
      lotSelect().then(response => {
        this.parkingList = response.data;
        this.listQuery2.parkingLotId = this.parkingList[0].id;
        this.listQuery3.parkingLotId = this.parkingList[0].id;
        const now = new Date();
        const now2 = new Date();
        this.time2 = [this.getstartTime(6, now), this.getTodayLastTime()];
        this.time3 = [this.getstartTime(29, now2), this.getTodayLastTime()];

        this.toSearchList();
        this.getList2();
        this.getList3();
      });
    },
    getTodayLastTime() {
      const date = new Date();
      const year = date.getFullYear();
      const month = date.getMonth() + 1; // 月份是从0开始的，所以需要+1
      const day = date.getDate();
      const today = `${year}-${month < 10 ? "0" + month : month}-${
        day < 10 ? "0" + day : day
      }`;

      return today;
    },
    getstartTime(time, lastTime) {
      // let lastTime = new Date();
      let newTime = lastTime;
      newTime.setDate(lastTime.getDate() - time);
      const year = newTime.getFullYear();
      const month = newTime.getMonth() + 1; // 月份是从0开始的，所以需要+1
      const day = newTime.getDate();
      const newday = `${year}-${month < 10 ? "0" + month : month}-${
        day < 10 ? "0" + day : day
      }`;

      return newday;
    },
    changeTime() {
      this.listQuery.startTime = this.time[0];
      this.listQuery.endTime = this.time[1];
    },
    changeTime2() {
      let dayNo = this.calculateDaysDifference(this.time2[1], this.time2[0]);
      this.listQuery2.startDate = this.time2[0];
      this.listQuery2.endDate = this.time2[1];
      if (dayNo >= 7) {
        this.$message({
          type: "error",
          message: "车流量分时折线图不得大于7天"
        });

        // this.listQuery2.startDate = this.time2[0];
        let newTime = this.getstartTime(6, new Date(this.time2[1]));
        this.listQuery2.startDate = newTime;
        this.time2[0] = newTime;
      }
    },
    changeTime3() {
      let dayNo = this.calculateDaysDifference(this.time3[1], this.time3[0]);
      this.listQuery3.startDate = this.time3[0];
      this.listQuery3.endDate = this.time3[1];
      if (dayNo >= 30) {
        this.$message({
          type: "error",
          message: "日车流量柱状图时间不得大于30天"
        });

        // this.listQuery3.startDate = this.time3[0];
        let newime = this.getstartTime(29, new Date(this.time3[1]));
        this.listQuery3.startDate = newime;
        this.time3[0] = newime;
      }
    },
    calculateDaysDifference(dateStr1, dateStr2) {
      const date1 = new Date(dateStr1);
      const date2 = new Date(dateStr2);
      const diffTime = Math.abs(date2.getTime() - date1.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // 一天的毫秒数
      return diffDays;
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
        startTime: "", //开始时间
        endTime: "", //结束时间
        parkingLotIds: [] //停车场
      };

      this.time = [];
      this.openLoading();
      this.getList();
    },
    //重置查询条件
    resetList2() {
      this.listQuery2.parkingLotId = this.parkingList[0].id;
      const now = new Date();
      this.time2 = [this.getstartTime(6, now), this.getTodayLastTime()];

      this.getList2();
    },
    //重置查询条件
    resetList3() {
      this.listQuery3.parkingLotId = this.parkingList[0].id;
      const now = new Date();
      this.time3 = [this.getstartTime(29, now), this.getTodayLastTime()];
      this.getList3();
    },
    openLoading() {
      let claeeName = "noSidebar";
      // if (this.$store.getters.sidebar.opened) {
      //   claeeName = "hasSidebar";
      // } else {
      //   claeeName = "noSidebar";
      // }
      this.listLoading = this.$loading({
        lock: true,
        text: "数据加载中...",
        customClass: claeeName, // *这里设置他的class名称,这里最重要
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
    },
    getNo(num) {
      return Math.round(num * 100);
    },
    //获取数据列表
    getList() {
      let para = this.listQuery;
      hourlyEntryStatistics(para)
        .then(response => {
          this.list = response.data.rows;
          this.titleList = response.data.hourLabels;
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
    //获取折线图数据
    getList2() {
      let para = this.listQuery2;
      hourlyEntryLineChart(para)
        .then(response => {
          let data = response.data;
          this.$refs.vehicleFlowChart.getList(data);
        })
        .catch(() => {});
    },
    //获取折线图数据
    getList3() {
      let para = this.listQuery3;
      hourlyEntryBarChart(para)
        .then(response => {
          let data = response.data;
          this.$refs.vehicleFlowBarChart.getList(data);
        })
        .catch(() => {});
    },

    //选择复选框
    handleSelectionChange(val) {
      this.selGateway = val;
    },
    //导出
    toExport() {
      let para = {
        parkingLotIds: this.listQuery.parkingLotIds,
        startTime: this.listQuery.startTime,
        endTime: this.listQuery.endTime
      };
      hourlyEntryStatisticsExport(para).then(res => {
        var content = res.data;
        var elink = document.createElement("a");
        elink.download = "车流统计" + new Date().getTime() + ".xls";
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
  height: calc(100vh - 140px);
  overflow-y: scroll;
}
.chartTitle {
  text-align: center;
  height: 40px;
  line-height: 40px;
  font-size: 16px;
  font-weight: bold;
}
.content_box {
  height: 620px;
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
