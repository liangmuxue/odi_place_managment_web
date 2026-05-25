<template>
  <div class="commit_page">
    <div class="search_box">
      <span class="search_content">
        <div class="search_content_title">停车场</div>
        <el-input v-model="listQuery.parkName" placeholder="请输入"> </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title">车牌号</div>
        <el-input v-model="listQuery.vehicle" placeholder="请输入"> </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title">车主姓名</div>
        <el-input v-model="listQuery.name" placeholder="请输入"> </el-input>
      </span>
      <span class="search_content2">
        <div class="search_content_title">长租时间</div>
        <el-date-picker
          style="width: 72%"
          v-model="time"
          type="datetimerange"
          range-separator="-"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          :default-time="['00:00:00', '23:59:59']"
        ></el-date-picker>
      </span>

      <span class="search_content">
        <div class="search_content_title">状态</div>
        <el-select
          v-model="listQuery.status"
          placeholder="选择状态"
          clearable
          class="filter-item"
          style="width: 72%"
        >
          <el-option
            v-for="item in statusList"
            :key="item.enumValue"
            :label="item.enumName"
            :value="item.enumValue"
          />
        </el-select>
      </span>
    </div>
    <div class="search_box">
      <span class="search_content2">
        <div class="search_content_title">更新时间</div>
        <el-date-picker
          style="width: 72%"
          v-model="time2"
          type="datetimerange"
          range-separator="-"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          :default-time="['00:00:00', '23:59:59']"
        ></el-date-picker>
      </span>

      <span class="search_content">
        <div class="search_content_title">备注</div>
        <el-input v-model="listQuery.remark" placeholder="请输入"> </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title2" style="width:230px">
          距离长租到期天数
        </div>
        <el-input v-model="listQuery.dueInDays" placeholder="请输入整数">
          <!-- type="number" -->
        </el-input>
      </span>
      <!-- <span class="search_content">
        <div class="search_content_title_long">
          距离长租到期时间少于三天
          <el-switch
            v-model="listQuery.dueInThreeDays"
            :active-value="1"
            :inactive-value="null"
          >
          </el-switch>
        </div>
      </span> -->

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
        icon="el-icon-circle-plus-outline"
        @click="toAdd"
        v-has="{ red: 'longTermCarAdd', type: 1 }"
        >新增</el-button
      >
      <el-button
        type="danger"
        icon="el-icon-circle-close"
        @click="toDel"
        v-has="{ red: 'longTermCarDelete', type: 1 }"
        >删除</el-button
      >
      <!-- <el-button
        type="info"
        icon="el-icon-download"
        @click="toDownLoad"
        v-has="{ red: 'longTermCarTemplate', type: 1 }"
        >模板</el-button
      >
      <el-upload
        style="margin:0 10px"
        action="String"
        :http-request="toImport"
        v-has="{ red: 'longTermCarImport', type: 1 }"
      >
        <el-button type="info" icon="el-icon-upload">导入</el-button>
      </el-upload> -->
      <el-button
        type="info"
        icon="el-icon-upload2"
        @click="toExport"
        v-has="{ red: 'longTermCarExport', type: 1 }"
        >导出</el-button
      >
      <el-dropdown
        @command="toStartStop"
        style="margin-left:10px"
        v-has="{ red: 'longTermCarEnable', type: 1 }"
      >
        <el-button type="primary">
          批量启停<i class="el-icon-arrow-down el-icon--right"></i>
        </el-button>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item :command="1"> 批量启用</el-dropdown-item>
          <el-dropdown-item :command="0">批量停用</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>

    <div class="content_box">
      <el-table
        :data="list"
        highlight-current-row
        size="mini"
        stripe
        height="calc(100vh - 360px)"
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
        <el-table-column label="车牌号" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">
              <div v-for="(item, i) in getVehicle(scope.row.vehicle)" :key="i">
                {{ item }}
              </div>
            </span>
          </template>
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

        <el-table-column label="车辆类型" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{
              getVehicleTypeName(scope.row.vehicleType)
            }}</span>
          </template>
        </el-table-column>
        <el-table-column label="用户类型" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content" v-if="scope.row.userType == 1"
              >普通用户
            </span>
            <span class="content" v-if="scope.row.userType == 2"
              >企业员工
            </span>
          </template>
        </el-table-column>
        <el-table-column label="地上/地下" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ getLandName(scope.row.land) }}</span>
          </template>
        </el-table-column>

        <el-table-column label="车主姓名" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column label="车主手机" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.phone }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="车主身份证"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.idcard }}</span>
          </template>
        </el-table-column>

        <el-table-column
          label="长租时间"
          min-width="130px"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <div class="content">
              {{ scope.row.beginTime | parseTime("{y}-{m}-{d} {h}:{i}:{s}") }} -
              {{ scope.row.dueTime | parseTime("{y}-{m}-{d} {h}:{i}:{s}") }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作人" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.operatorName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="更新时间"
          min-width="130px"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{
              scope.row.updateTime | parseTime("{y}-{m}-{d} {h}:{i}:{s}")
            }}</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.remark }}</span>
          </template>
        </el-table-column>

        <el-table-column label="状态" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="errLine_ball" v-show="scope.row.status == 0"></span>
            <span v-show="scope.row.status == 0" class="errLine"> 已禁用</span>
            <span class="offLine_ball" v-show="scope.row.status == -1"></span>
            <span v-show="scope.row.status == -1" class="offLine"> 已过期</span>
            <span class="onLine_ball" v-show="scope.row.status == 1"></span>
            <span v-show="scope.row.status == 1" class="onLine"> 使用中</span>
            <span class="offLine_ball" v-show="scope.row.status == 2"></span>
            <span v-show="scope.row.status == 2" class="offLine"> 未开始</span>
            <span class="offLine_ball" v-show="scope.row.status == 3"></span>
            <span v-show="scope.row.status == 3" class="offLine"> 未开始</span>
            <span v-show="scope.row.status == 3" class="errLine">
              (已禁用)</span
            >
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          align="center"
          min-width="140px"
          header-align="center"
          class-name="small-padding fixed-width"
        >
          <template slot-scope="scope">
            <span
              class="operation_button update_btn"
              @click="toDetails(scope.row)"
              v-has="{ red: 'longTermCarDetails', type: 1 }"
            >
              详情
            </span>
            <span
              class="operation_button update_btn"
              v-if="scope.row.status == 0 || scope.row.status == 3"
              v-has="{ red: 'longTermCarEnable', type: 1 }"
              @click="toEnable(scope.row)"
            >
              启用
            </span>
            <span
              class="operation_button update_btn"
              v-if="scope.row.status == 1 || scope.row.status == 2"
              v-has="{ red: 'longTermCarEnable', type: 1 }"
              @click="toDeactivate(scope.row)"
            >
              停用
            </span>
            <span
              class="operation_button update_btn"
              @click="toEdit(scope.row)"
              v-has="{ red: 'longTermCarEdit', type: 1 }"
            >
              编辑
            </span>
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
    <el-dialog title="提示" :visible.sync="expireSoonListShow" width="30%">
      <div class="expireSoonListBox">
        <div class="expireSoonListBox_text" @click="noToday">当天不再提示</div>
        <el-table
          :data="expireSoonList"
          highlight-current-row
          size="mini"
          height="500"
          stripe
          align="left"
        >
          <el-table-column label="车牌号" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.vehicle }}
            </template>
          </el-table-column>
          <el-table-column
            label="长租到期时间"
            align="center"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              {{ scope.row.dueTime }}
            </template>
          </el-table-column>
          <el-table-column
            label="距离长租到期时间"
            align="center"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              {{ scope.row.remainingDays }}
            </template>
          </el-table-column>
          <el-table-column
            label="停车场名称"
            align="center"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              {{ scope.row.parkName }}
            </template>
          </el-table-column>
        </el-table>
        <div class="expireSoonListText">
          以上是车辆长租即将到期，请您关注！
          <span>{{ curTime }}</span>
          <el-button
            type="info"
            icon="el-icon-upload2"
            @click="toExpireSoonListExport"
            v-has="{ red: 'longTermCarExport', type: 1 }"
            >导出</el-button
          >
        </div>
      </div>
    </el-dialog>
    <Dialog ref="dialog" @getList="getList" @openLoading="openLoading"></Dialog>
  </div>
</template>

<script>
import {
  vehiclesUpdateSearch, //长租列表
  vehiclesUpdateBatchDelete, //长租批量删除
  vehiclesUpdateBatchSwitch, //长租车批量启停
  vehiclesUpdateExpireSoonList, //长租车长租到期时间<=3天车辆查询
  vehiclesUpdateExportExpireSoon, //导出长租到期时间<=3天车辆Excel
  vehiclesUpdateExport //长租车导出
} from "@/api/specificVehicleManagement";
import Dialog from "./components/dialog";
import { fieldTable } from "@/api/common";

export default {
  name: "longTermCar",
  components: { Dialog },
  data() {
    return {
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        vehicle: "", //车牌号
        parkName: "", //停车场名
        beginTime: "", //长租开始时间
        dueTime: "", //长租结束时间
        updateStartTime: "", //更新开始时间
        updateEndTime: "", //更新结束时间
        remark: "", //备注
        // dueInThreeDays: null,
        dueInDays: null,
        status: null //使用状态
      },
      selGateway: null,
      statusList: [
        { enumName: "已禁用", enumValue: 0 },
        { enumName: "使用中", enumValue: 1 },
        { enumName: "未开始", enumValue: 2 },
        { enumName: "未开始(已禁用)", enumValue: 3 },
        { enumName: "已到期", enumValue: -1 }
      ],
      Dictionaries: {
        enumTypes: "RULE_VEHICLE_TYPE,RULE_PARKING_DIRECTION,VEHICLE_TYPE"
      },
      enumsData: {}, //字典表返回数据
      time: [], //长租时间
      time2: [], //更新时间
      listLoading: false, //加载
      expireSoonList: [], //三天到期列表
      expireSoonListShow: false, //三天到期展示
      curTime: null,
      list: [] //信息
    };
  },
  watch: {
    time(value) {
      if (value === null) {
        this.time = ["", ""];
      } else if (value.length === 0) {
        this.time = ["", ""];
      }
      this.changeTime();
    },
    time2(value) {
      if (value === null) {
        this.time2 = ["", ""];
      } else if (value.length === 0) {
        this.time2 = ["", ""];
      }
      this.changeTime2();
    }
  },

  created() {
    this.toSearchList();
    this.getFieldTable();
    this.getExpireSoonList();
  },
  methods: {
    //今天不再提示
    noToday() {
      const date = new Date();
      const year = date.getFullYear();
      const month = addZero(date.getMonth() + 1);
      const day = addZero(date.getDate());
      let today = `${year}-${month}-${day} `;
      function addZero(value) {
        return value < 10 ? `0${value}` : value;
      }
      localStorage.setItem("selday", today);
      this.expireSoonListShow = false;
    },
    getExpireSoonList() {
      const date = new Date();
      const year = date.getFullYear();
      const month = addZero(date.getMonth() + 1);
      const day = addZero(date.getDate());
      const hours = addZero(date.getHours());
      const minutes = addZero(date.getMinutes());
      const seconds = addZero(date.getSeconds());
      this.curTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

      function addZero(value) {
        return value < 10 ? `0${value}` : value;
      }
      let selday = localStorage.getItem("selday");
      let today = `${year}-${month}-${day} `;

      vehiclesUpdateExpireSoonList().then(response => {
        if (response.data && response.data.length > 0 && selday != today) {
          this.expireSoonListShow = true;
          this.expireSoonList = response.data;
        }
      });
    },

    getFieldTable() {
      fieldTable(this.Dictionaries).then(response => {
        this.enumsData = response.data;
      });
    },
    changeTime() {
      this.listQuery.beginTime = this.time[0] ? this.time[0].getTime() : "";
      this.listQuery.dueTime = this.time[1] ? this.time[1].getTime() : "";
    },
    changeTime2() {
      this.listQuery.updateStartTime = this.time2[0]
        ? this.time2[0].getTime()
        : "";
      this.listQuery.updateEndTime = this.time2[1]
        ? this.time2[1].getTime()
        : "";
    },
    //获取车辆类型
    getVehicleTypeName(type) {
      let name;
      this.enumsData.VEHICLE_TYPE.forEach(el => {
        if (type == el.enumValue) {
          name = el.enumName;
        }
      });
      return name;
    },
    //获取地上地下
    getLandName(type) {
      let name = "不限";
      if (type == 1) {
        name = "地上";
      } else if (type == 2) {
        name = "地下";
      }
      return name;
    },
    //获取车牌号
    getVehicle(vehicle) {
      let arr = vehicle.split(",");
      return arr;
    },
    //导入
    toImport() {},
    //导出
    toExport() {
      let para = {
        parkName: this.listQuery.parkName,
        vehicle: this.listQuery.vehicle,
        name: this.listQuery.name,
        beginTime: this.listQuery.beginTime,
        dueTime: this.listQuery.dueTime,
        endTime: this.listQuery.endTime,
        updateStartTime: this.listQuery.updateStartTime,
        updateEndTime: this.listQuery.updateEndTime,
        status: this.listQuery.status,
        remark: this.listQuery.remark,
        // dueInThreeDays: this.listQuery.dueInThreeDays
        dueInDays: this.listQuery.dueInDays
      };
      vehiclesUpdateExport(para).then(res => {
        var content = res.data;
        var elink = document.createElement("a");
        elink.download = "长租车" + new Date().getTime() + ".xls";
        elink.style.display = "none";

        var blob = new Blob([content]);
        elink.href = URL.createObjectURL(blob);

        document.body.appendChild(elink);
        elink.click();

        document.body.removeChild(elink);
      });
    },
    toExpireSoonListExport() {
      vehiclesUpdateExportExpireSoon().then(res => {
        var content = res.data;
        var elink = document.createElement("a");
        elink.download = "长租车即将到期" + new Date().getTime() + ".xls";
        elink.style.display = "none";

        var blob = new Blob([content]);
        elink.href = URL.createObjectURL(blob);

        document.body.appendChild(elink);
        elink.click();

        document.body.removeChild(elink);
      });
    },
    //模板
    toDownLoad() {},
    //查询泊位列表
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
        vehicle: "", //车牌号
        parkName: "", //停车场名
        beginTime: "", //长租开始时间
        dueTime: "", //长租结束时间
        updateStartTime: "", //更新开始时间
        updateEndTime: "", //更新结束时间
        remark: "", //备注
        // dueInThreeDays: null,
        dueInDays: null,
        status: null //使用状态
      };
      this.time = [];
      this.time2 = [];
      this.openLoading();
      this.getList();
    },
    //启用
    toEnable(e) {
      let para = {
        ids: [e.id],
        status: 1
      };
      vehiclesUpdateBatchSwitch(para).then(response => {
        if (response.code == "200") {
          this.$message({
            type: "success",
            message: "操作成功"
          });
          this.openLoading();
          this.getList();
        } else {
          // this.$message({
          //   type: "error",
          //   message: "操作失败"
          // });
        }
      });
    },
    //停用
    toDeactivate(e) {
      let para = {
        ids: [e.id],
        status: 0
      };
      vehiclesUpdateBatchSwitch(para).then(response => {
        if (response.code == "200") {
          this.$message({
            type: "success",
            message: "操作成功"
          });
          this.openLoading();
          this.getList();
        } else {
          // this.$message({
          //   type: "error",
          //   message: "操作失败"
          // });
        }
      });
    },
    //批量启停
    toStartStop(e) {
      let name;
      if (e == 1) {
        name = "启用";
      } else {
        name = "禁用";
      }
      let arr = [];
      this.selGateway.forEach(el => {
        arr.push(el.id);
      });
      if (this.selGateway.length > 0) {
        this.$confirm("是否批量" + name + "长租车", "提示", {
          type: "warning",
          center: true
        })
          .then(() => {
            let para = {
              ids: arr,
              status: e
            };
            vehiclesUpdateBatchSwitch(para).then(response => {
              if (response.code == "200") {
                this.$message({
                  type: "success",
                  message: "操作成功"
                });
                this.openLoading();
                this.getList();
              } else {
                // this.$message({
                //   type: "error",
                //   message: "操作失败"
                // });
              }
            });
          })
          .catch(() => {});
      } else {
        this.$message({
          type: "warning",
          message: "请选择操作数据"
        });
      }
    },

    //显示溢出隐藏
    showTips(obj, row) {
      /*obj为鼠标移入时的事件对象*/
      /*currentWidth 为文本在页面中所占的宽度，创建标签，加入到页面，获取currentWidth ,最后在移除*/
      let TemporaryTag = document.createElement("span");
      TemporaryTag.innerText = row.note;
      TemporaryTag.className = "getTextWidth";
      document.querySelector("body").appendChild(TemporaryTag);
      let currentWidth = document.querySelector(".getTextWidth").offsetWidth;
      document.querySelector(".getTextWidth").remove();

      /*cellWidth为表格容器的宽度*/
      const cellWidth = obj.target.offsetWidth;

      /*当文本宽度小于||等于容器宽度两倍时，代表文本显示未超过两行*/
      currentWidth <= 2 * cellWidth
        ? (row.showTooltip = false)
        : (row.showTooltip = true);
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
      vehiclesUpdateSearch(para)
        .then(response => {
          this.list = response.rows;
          if (response.total > 0) {
            this.listQuery.total = response.total; // 数据总条数
          } else {
            this.listQuery.pageSize = 40; //每页数量
            this.listQuery.total = 0; // 数据总条数
            this.listQuery.pageNum = 1; // 当前页
          }
          this.total = response.total;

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

    //打开添加长租规则
    toAdd() {
      let id = null;
      let pageType = 1;
      this.$refs.dialog.showDialog(id, pageType);
    },

    //选择复选框
    handleSelectionChange(val) {
      this.selGateway = val;
    },

    //批量删除
    toDel() {
      if (this.selGateway.length > 0) {
        let arr = [];
        this.selGateway.forEach(el => {
          arr.push(el.id);
        });
        let text = "确认批量删除长租吗?";
        if (this.selGateway.length == 1) {
          text = "确认删除该长租吗?";
        }

        this.$confirm(text, "提示", {
          type: "warning"
        }).then(() => {
          // let para = {
          //   ids: arr.toString()
          // };
          let para = arr;
          vehiclesUpdateBatchDelete(para).then(response => {
            if (response.code == "200") {
              this.$message({
                type: "success",
                message: "删除成功"
              });
              this.openLoading();
              this.getList();
            } else {
              // this.$message({
              //   type: "error",
              //   message: "删除失败"
              // });
            }
          });
        });
      } else {
        this.$message({
          type: "warning",
          message: "请选择删除长租"
        });
      }
    },

    //打开编辑长租规则
    toEdit(e) {
      let id = e.id;
      let pageType = 2;
      this.$refs.dialog.showDialog(id, pageType);
    },
    //打开长租规则详情
    toDetails(e) {
      let id = e.id;
      let pageType = 3;
      this.$refs.dialog.showDialog(id, pageType);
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

.operation_button {
  display: inline-block;
  height: 30px;
  line-height: 30px;
  width: 45px;
  margin: 0 2px;
  cursor: pointer;
  text-align: center;
  i {
    margin-right: 2px;
  }
  .circle {
    display: inline-block;
    width: 14px;
    height: 14px;
    border-radius: 9px;
    border: 1px solid #6ca6e8;
    font-size: 12px;
  }
}
.expireSoonListBox {
  position: relative;
  .expireSoonListBox_text {
    position: absolute;
    top: -60px;
    right: 40px;
    color: #999;
    cursor: pointer;
  }
  .expireSoonListText {
    display: flex;
    justify-content: space-between;
    margin-top: 50px;
    height: 40px;
    line-height: 40px;
    font-size: 14px;
    span {
      font-size: 12px;
    }
  }
}
</style>
