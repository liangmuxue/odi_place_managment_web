<template>
  <div class="commit_page">
    <div class="search_box">
      <span class="search_content">
        <div class="search_content_title">车牌号</div>
        <el-input v-model="listQuery.licensePlate" placeholder="请输入">
        </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title2">适用车场</div>
        <el-input v-model="listQuery.parkingLotName" placeholder="请输入">
        </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title">车主姓名</div>
        <el-input v-model="listQuery.masterName" placeholder="请输入">
        </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title_long">创建商户</div>
        <el-input
          v-model="listQuery.merchantName"
          placeholder="请输入"
          clearable
        >
        </el-input>
      </span>
      <!-- <span class="search_content">
        <div class="search_content_title">来源</div>
        <el-select
          v-model="listQuery.sourceType"
          placeholder="全部"
          clearable
          style="width: 100%"
        >
          <el-option label="平台" :value="0" />
          <el-option label="商户" :value="1" />
        </el-select>
      </span> -->
      <span class="search_content2">
        <div class="search_content_title">创建时间</div>
        <el-date-picker
          style="width: 72%"
          v-model="time"
          type="datetimerange"
          range-separator="-"
          start-placeholder="请选择时间"
          end-placeholder
          value-format="yyyy-MM-dd HH:mm:ss"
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
      <el-button
        type="info"
        icon="el-icon-circle-plus-outline"
        @click="toAdd"
        v-has="{ red: 'internalCarAdd', type: 1 }"
        >新增</el-button
      >
      <el-button
        type="danger"
        icon="el-icon-circle-close"
        @click="toDel"
        v-has="{ red: 'internalCarDelete', type: 1 }"
        >删除</el-button
      >
      <el-button
        type="info"
        icon="el-icon-download"
        @click="toDownLoad"
        v-has="{ red: 'internalCarTemplate', type: 1 }"
        >模板</el-button
      >
      <el-upload
        style="margin-left:10px"
        action="String"
        :http-request="toImport"
        v-has="{ red: 'internalCarImport', type: 1 }"
      >
        <!-- <img v-if="newList.facePicFull" :src="newList.facePicFull" class="avatar" /> -->
        <!-- <i class="el-icon-plus avatar-uploader-icon"></i> -->
        <el-button type="info" icon="el-icon-upload">导入</el-button>
      </el-upload>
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
        <el-table-column label="车牌号" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.licensePlate }}</span>
          </template>
        </el-table-column>
        <el-table-column label="车牌颜色" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.licenseColorName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="车辆类型" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.vehicleTypeName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="车主手机" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.phoneNumber }}</span>
          </template>
        </el-table-column>
        <el-table-column label="车主姓名" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.masterName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="适用车场"
          min-width="130px"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ getNames(scope.row.parkingLots) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建人" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.userName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="创建商户"
          min-width="120px"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ formatCreateMerchant(scope.row) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="创建时间"
          min-width="130px"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{
              scope.row.createTime | parseTime("{y}-{m}-{d} {h}:{i}:{s}")
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="备注"
          min-width="130px"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.remark }}</span>
          </template>
        </el-table-column>

        <el-table-column
          label="操作"
          align="center"
          min-width="100px"
          header-align="center"
          class-name="small-padding fixed-width"
        >
          <template slot-scope="scope">
            <span
              class="operation_button update_btn"
              @click="toEdit(scope.row)"
              v-has="{ red: 'internalCarEdit', type: 1 }"
            >
              编辑
            </span>
            <span
              class="operation_button update_btn"
              @click="toDetails(scope.row)"
              v-has="{ red: 'internalCarDetails', type: 1 }"
            >
              详情
            </span>
            <!-- v-has="{ red: 'editBox', type: 1 }" -->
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
    <Dialog ref="dialog" @getList="getList" @openLoading="openLoading"></Dialog>
  </div>
</template>

<script>
import {
  internalCarList, //内部临停车列表
  internalCarTemplate, //内部临停车列表
  internalCarDelete //内部临停车删除
} from "@/api/specificVehicleManagement";
import Dialog from "./components/dialog";

export default {
  name: "internalCar",
  components: { Dialog },
  data() {
    return {
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        parkingLotName: "", //停车场名
        masterName: "", //车主姓名
        licensePlate: "", //车牌号
        merchantName: "", // 创建商户，名称模糊检索（按商户筛）
        sourceType: null, // 按来源筛 0-平台 1-商户
        startTime: "", //开始时间
        endTime: "" //结束时间
      },
      selGateway: null,
      time: [],
      listLoading: false, //加载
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
    }
  },

  created() {
    this.toSearchList();
  },
  methods: {
    getNames(arr) {
      let names = [];
      arr.forEach(el => {
        names.push(el.name);
      });
      return names.toString();
    },
    formatCreateMerchant(row) {
      const name = row.merchantName;
      if (name !== null && name !== undefined && String(name).trim() !== "") {
        return name;
      }
      return "无";
    },
    buildListParams() {
      const q = this.listQuery;
      const para = {
        pageNum: q.pageNum,
        pageSize: q.pageSize,
        parkingLotName: q.parkingLotName,
        masterName: q.masterName,
        licensePlate: q.licensePlate,
        startTime: q.startTime,
        endTime: q.endTime
      };
      const merchantName = (q.merchantName || "").trim();
      if (merchantName) {
        para.merchantName = merchantName;
      }
      if (q.sourceType !== null && q.sourceType !== undefined && q.sourceType !== "") {
        para.sourceType = Number(q.sourceType);
      }
      return para;
    },
    changeTime() {
      console.log(this.time);
      this.listQuery.startTime = this.time[0];
      this.listQuery.endTime = this.time[1];
    },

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
        parkingLotName: "", //停车场名
        masterName: "", //车主姓名
        licensePlate: "", //车牌号
        merchantName: "",
        sourceType: null,
        startTime: "", //开始时间
        endTime: "" //结束时间
      };
      this.time = [];
      this.openLoading();
      this.getList();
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
    //模板
    toDownLoad() {
      let claeeName;
      if (this.$store.getters.sidebar.opened) {
        claeeName = "hasSidebar";
      } else {
        claeeName = "noSidebar";
      }
      const loading = this.$loading({
        lock: true,
        text: "导出中...",
        customClass: claeeName, // *这里设置他的class名称,这里最重要
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      // let para = {
      //   currentPage: 1,
      //   pageSize: 1000,
      //   visitorName: this.listQuery.visitorName,
      //   targetPeopleName: this.listQuery.targetPeopleName,
      //   visitStart: this.listQuery.visitStart,
      //   visitEnd: this.listQuery.visitEnd,
      //   visitorMobile: this.listQuery.visitorMobile,
      //   createdTimeStart: this.listQuery.createdTimeStart,
      //   createdTimeEnd: this.listQuery.createdTimeEnd,
      //   visitReason: this.listQuery.visitReason,
      //   bookStatus: this.listQuery.bookStatus,
      //   source: this.listQuery.source
      // };
      let para = { code: 0 };
      internalCarTemplate(para)
        .then(res => {
          var content = res.data;
          var elink = document.createElement("a");
          elink.download = "内部临停车导入模板" + new Date().getTime() + ".xls";
          elink.style.display = "none";
          var blob = new Blob([content]);
          elink.href = URL.createObjectURL(blob);
          document.body.appendChild(elink);
          elink.click();
          document.body.removeChild(elink);
          loading.close();
        })
        .catch(() => {
          loading.close();
        });
    },
    //导入
    toImport() {
      // let formData = new FormData();
      // formData.append("file", data.file);
      // this.upLoadingShow = true;
      // importData(formData, this.tenantId)
      //   .then(response => {
      //     if (response.code == "00000000") {
      //       this.$message({
      //         type: "success",
      //         message: "上传成功"
      //       });
      //     }
      //     this.dialogFormVisible3 = false;
      //     this.upLoadingShow = false;
      //     this.getList();
      //   })
      //   .catch(response => {
      //     this.dialogFormVisible3 = false;
      //     this.upLoadingShow = false;
      //     this.getList();
      //   });
    },
    //获取数据列表
    getList() {
      const para = this.buildListParams();
      internalCarList(para)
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
        let text = "确认批量删除内部临停车吗?";
        if (this.selGateway.length == 1) {
          text = "确认删除该内部临停车吗?";
        }

        this.$confirm(text, "提示", {
          type: "warning"
        }).then(() => {
          let para = {
            ids: arr.toString()
          };
          internalCarDelete(para).then(response => {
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
          message: "请选择删除内部临停车"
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
</style>
