<template>
  <div class="commit_page">
    <div class="search_box">
      <span class="search_content">
        <div class="search_content_title">企业名称</div>
        <el-input v-model="listQuery.companyName" placeholder="请输入"> </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title2">企业商户号</div>
        <el-input v-model="listQuery.cusId" placeholder="请输入"> </el-input>
      </span>
      <span class="search_content">
        <div class="search_content_title">终端ID</div>
        <el-input v-model="listQuery.termId" placeholder="请输入"> </el-input>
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
        v-has="{ red: 'businessAdd', type: 1 }"
        >新增</el-button
      >
      <el-button
        type="danger"
        icon="el-icon-circle-close"
        @click="toDel"
        v-has="{ red: 'businessDelete', type: 1 }"
        >删除</el-button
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
        <el-table-column
          type="selection"
          width="34"
          :selectable="selectable"
        ></el-table-column>
        <el-table-column
          label="序号"
          type="index"
          min-width="60px"
          align="center"
        ></el-table-column>
        <!-- <el-table-column label="企业编号" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.companyName }}</span>
          </template>
        </el-table-column> -->
        <el-table-column label="企业名称" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.companyName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="联系人" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.contacts }}</span>
          </template>
        </el-table-column>
        <el-table-column label="联系电话" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.contactsPhone }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="企业商户号"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.cusId }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="终端ID"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.termId }}</span>
          </template>
        </el-table-column>
        <!-- <el-table-column
          label="企业分成比例上线(%)"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <span class="content">{{ scope.row.roles[0].roleName }}</span>
          </template>
        </el-table-column> -->
        <el-table-column label="关联车场" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ getParkingName(scope.row.parkingQueryVOList) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="备注"
          min-width="90px"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <div class="content">
              {{ scope.row.remark }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="content">{{ scope.row.createTime | parseTime("{y}-{m}-{d} {h}:{i}:{s}") }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          align="center"
          header-align="center"
          class-name="small-padding fixed-width"
        >
          <template slot-scope="scope">
            <span
              v-if="!scope.row.admin"
              class="operation_button update_btn"
              @click="toEdit(scope.row)"
              v-has="{ red: 'businessEdit', type: 1 }"
            >
              编辑
            </span>
            <span
              v-if="!scope.row.admin"
              class="operation_button update_btn"
              @click="toDetial(scope.row)"
              v-has="{ red: 'businessDetails', type: 1 }"
            >
              详情
            </span>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        :current-page="listQuery.current"
        :page-sizes="[10, 20, 30, 40, 50]"
        :page-size="listQuery.size"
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
  companyList, //分页查询企业管理列表
  companyRemove //删除企业
} from "@/api/systemset";
import Dialog from "./components/dialog";

export default {
  name: "UserManagement",
  components: { Dialog },
  data() {
    return {
      listQuery: {
        current: 1,
        size: 10,
        total: 0,
        companyName: "", //企业名称
        cusId: null, //商户号
        termId: null //终端ID
      },
      selGateway: null,
      roleList: [],
      Dictionaries: {
        enumTypes: "termId"
      },
      enumsData: {}, //字典表返回数据
      listLoading: false, //加载
      list: [] //信息
    };
  },
  created() {
    this.toSearchList();
  },
  methods: {
    //判断是否可选
    selectable(e) {
      if (!e.admin) {
        return true;
      } else {
        return false;
      }
    },

    //查询用户列表
    toSearchList() {
      this.listQuery.current = 1;
      this.openLoading();
      this.getList();
    },
    //重置查询条件
    resetList() {
      this.listQuery = {
        current: 1,
        size: 10,
        total: 0,
        companyName: "", //企业名称
        cusId: null, //商户号
        termId: null //终端ID
      };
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
    getParkingName(list){
      let arr = [];
      list.forEach(el => {
        arr.push(el.parkingName);
      });
      return arr.join(",");

    },
    //获取用户列表
    getList() {
      let para = this.listQuery;
      companyList(para)
        .then(response => {
          console.log(response);
          this.list = response.rows;
          if (response.total > 0) {
            this.listQuery.total = response.total; // 数据总条数
          } else {
            this.listQuery.size = 40; //每页数量
            this.listQuery.total = 0; // 数据总条数
            this.listQuery.current = 1; // 当前页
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

    //打开添加用户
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
        let text = "确认批量删除企业吗?";
        if (this.selGateway.length == 1) {
          text = "确认删除该企业吗?";
        }

        this.$confirm(text, "提示", {
          type: "warning"
        }).then(() => {
          let para = arr
          
          companyRemove(para).then(response => {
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
          message: "请选择删除的用户"
        });
      }
    },

    //打开编辑用户
    toEdit(e) {
      let pageType = 2;
      this.$refs.dialog.showDialog(e, pageType);
    },
    //打开详情用户
    toDetial(e) {
      let pageType = 3;
      this.$refs.dialog.showDialog(e, pageType);
    },
    // 切换页码方法
    handleSizeChange(val) {
      this.listQuery.current = 1;
      this.listQuery.size = val;
      this.openLoading();
      this.getList();
    },
    // 切换每页显示的方法
    handleCurrentChange(val) {
      this.listQuery.current = val;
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
  margin: 0 5px;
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
