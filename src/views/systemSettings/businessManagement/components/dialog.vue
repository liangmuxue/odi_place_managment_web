<template>
  <div class="base_dialog" v-if="isShow">
    <div class="base_dialog_top">
      {{ title }}
      <div class="base_dialog_close" @click="closeDialog">
        <i class="el-icon-close"></i>
      </div>
    </div>
    <div class="base_dialog_main">
      <el-form :model="newList" :rules="rules" ref="userForm">
        <div class="base_dialog_main_content">
          <div class="base_dialog_main_left" style="padding:100px">
            <span class="base_dialog_condit">
              <el-form-item label="企业名称" prop="userName">
                <span class="base_dialog_condit_text" v-if="pageType > 1">
                  {{ newList.userName }}
                </span>
                <el-input
                  v-else
                  v-model="newList.userName"
                  placeholder="输入企业名称"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="联系人" prop="nickName">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.userName }}
                </span>
                <el-input
                  v-else
                  v-model="newList.nickName"
                  placeholder="输入联系人"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="联系电话" prop="phone">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.phone }}
                </span>

                <el-input
                  v-else
                  v-model="newList.phone"
                  placeholder="输入联系电话"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="企业商户号" prop="nickName">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.nickName }}
                </span>

                <el-input
                  v-else
                  v-model="newList.nickName"
                  placeholder="输入企业商户号"
                  :disabled="pageType == 2"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="企业分成比例上限" prop="criticalValue">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.criticalValue }}
                </span>

                <el-input
                  v-else
                  v-model="newList.criticalValue"
                  @input="handleInput2"
                  placeholder="输入比例"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="关联车场" prop="parkingLotId">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  <div
                    v-for="item in newList.vehicleWaiverParkingLots"
                    :key="item.parkingLotId"
                  >
                    <span>
                      {{ item.parkingLot ? item.parkingLot.name : "" }}
                    </span>
                  </div>
                </span>
                <el-select
                  v-else
                  v-model="newList.parkingLotId"
                  placeholder="选择停车场"
                  clearable
                  multiple
                  collapse-tags
                  class="filter-item"
                  style="width: 72%"
                  size="small"
                  @change="selectAll"
                >
                  <el-option
                    v-for="item in parkingList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="备注" prop="remark">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.userName }}
                </span>

                <el-input
                  v-else
                  v-model="newList.remark"
                  type="textarea"
                  :rows="2"
                  placeholder="请输入备注"
                  style="width: 72%"
                  class="filter-item"
                  maxlength="200"
                  show-word-limit
                  size="small"
                />
              </el-form-item>
            </span>
          </div>
        </div>
      </el-form>
      <div class="base_dialog_main_btnBox">
        <el-button type="info" @click="toSave">保存</el-button
        ><el-button type="danger" @click="closeDialog">取消</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import {
  roleGetAll, //查询所有角色
  userCheckLoginName, //检查用户名存在
  userInsert, //新增用户
  userUpdate //编辑用户
} from "@/api/systemset";
import { merchantList } from "@/api/merchantManagement";
import {
  lotSelect //获取车场下拉框
} from "@/api/yardManagement";

export default {
  components: {},
  data() {
    const validateEditUserName = (rule, value, callback) => {
      if (this.editUserName !== value) {
        let para = {
          userName: value
        };
        userCheckLoginName(para).then(response => {
          if (response.data === 1) {
            callback(new Error("用户名已存在"));
          } else {
            callback();
          }
        });
      } else {
        callback();
      }
    };
    return {
      pageType: 1,
      title: "新增",
      isShow: false,
      editUserName: null, //编辑泊位号
      editGeomagnetismId: null, //编辑地磁编号
      newList: {
        userName: null, //用户名
        phone: null, //电话号
        criticalValue: null, //临界值
        roleIds: [], //角色ID
        roleId: "", //角色ID
        status: "0", //状态 0-正常 1-停用
        remark: "", //备注
        nickName: "", //真实姓名
        merchantId: null // 商户ID（数据权限）
      }, //详情
      roleList: [],
      parkingList: [],
      merchantList: [],
      merchantFilterText: "",
      isMerchantRole: false,
      rules: {
        userName: [
          { required: true, message: "请输入用户名", trigger: "blur" },
          {
            pattern: /^[a-zA-Z0-9_-]{4,16}$/,
            message:
              "用户名只能为英文字母、数字、下划线或者短横线组成并且长度为4-16",
            trigger: "blur"
          },
          {
            required: true,
            message: "用户名已存在",
            trigger: "blur",
            validator: validateEditUserName
          }
        ],
        phone: [
          { required: true, message: "请输入联系电话", trigger: "blur" },
          {
            pattern: /^1\d{10}$/,
            message: "请输入正确手机号码",
            trigger: "blur"
          }
        ],
        criticalValue: [
          {
            required: true,
            message: "请输入企业分成比例上限",
            trigger: "blur"
          }
        ],
        nickName: [
          { required: true, message: "请选择真实姓名", trigger: "blur" }
        ],
        roleId: [{ required: true, message: "请选择角色", trigger: "change" }],
        merchantId: [
          {
            required: true,
            message: "请选择数据权限",
            trigger: "change",
            validator: (rule, value, callback) => {
              if (!this.isMerchantRole) {
                callback();
              } else if (value) {
                callback();
              } else {
                callback(new Error("请选择数据权限"));
              }
            }
          }
        ],
        status: [{ required: true, message: "请选择状态", trigger: "blur" }]
      }
    };
  },
  created() {
    this.getparking();
    this.getFieldTable();
  },
  methods: {
    getFieldTable() {
      let para = { isConditionQuery: 0 };
      roleGetAll(para)
        .then(response => {
          this.roleList = response.data;
        })
        .catch(() => {});
    },
    getparking() {
      lotSelect().then(response => {
        this.parkingList = response.data;
        this.parkingList.unshift({ id: 0, name: "全部" });
      });
    },
    /**
     * 车场 全选
     */
    selectAll(val) {
      console.log(666, val);
      // 上一次的选中数据
      let allValues = [];
      //保留所有值
      this.parkingList.forEach(item => {
        allValues.push(item.id);
      });
      // 若是全部选择
      var tem = val.some(item => {
        return item == 0;
      });
      if (tem) {
        this.newList.parkingLotId = allValues;
      }

      // 用来储存上一次的值，可以进行对比
      const oldVal = this.oldOptions.some(item => {
        return item == 0;
      });

      // 取消全部选中  上次有 当前没有 表示取消全选
      if (oldVal && !tem) this.newList.parkingLotId = [];

      if (oldVal && tem) {
        const index = val.indexOf(0);
        val.splice(index, 1); // 排除全选选项
        this.newList.parkingLotId = val;
      }

      //全选未选 但是其他选项全部选上 则全选选上 上次和当前 都没有全选
      if (!oldVal && !tem) {
        if (val.length === allValues.length - 1)
          this.newList.parkingLotId = [0].concat(val);
      }
      const newArr = this.newList.parkingLotId.map(id =>
        this.parkingList.find(item => item.id === id)
      );
      this.newList.vehicleWaiverParkingLots = newArr;
      this.oldOptions = this.newList.parkingLotId;
    },

    handleInput2(value) {
      // 限制输入为0到100之间的一位小数
      this.newList.criticalValue = value
        .toString()
        .replace(/[^\d.]/g, "")
        .replace(/\.{2,}/g, ".")
        .replace(/^\./g, "")
        .replace(".", "$#$")
        .replace(/\./g, "")
        .replace("$#$", ".")
        .replace(/^(\-)*(\d+)\.(\d).*$/, "$1$2.$3");
      if (this.newList.criticalValue > 100) {
        this.newList.criticalValue = 100; // 如果超过100，设置为100
      } else if (this.newList.criticalValue < 0) {
        this.newList.criticalValue = 0; // 如果小于0，设置为0
      }
    },

    onRoleChange(val) {
      const role = this.roleList.find(item => item.roleId === val);
      const rightType =
        role && role.rightType != null ? Number(role.rightType) : 1;
      this.isMerchantRole = rightType === 2;
      if (this.isMerchantRole) {
        this.loadMerchantList();
      } else {
        this.newList.merchantId = null;
      }
    },
    loadMerchantList() {
      if (this.merchantList && this.merchantList.length) {
        this.$nextTick(() => {
          this.restoreMerchantSelection();
        });
        return;
      }
      const para = {
        pageNum: 1,
        pageSize: 1000
      };
      merchantList(para)
        .then(response => {
          this.merchantList = response.rows || [];
          this.$nextTick(() => {
            this.restoreMerchantSelection();
          });
        })
        .catch(() => {});
    },
    handleMerchantSelectionChange(selection) {
      if (!selection || !selection.length) {
        // 不在这里清空 merchantId，避免由于表格重绘等间接原因导致用户已选择的数据权限被意外清空
        return;
      }
      if (selection.length === 1) {
        // 正常单选场景，直接记录当前选中行
        this.newList.merchantId = selection[0].merchantId;
        return;
      }
      // 多选时，只保留最后一次选中的一行，实现单选效果
      const latest = selection[selection.length - 1];
      this.newList.merchantId = latest.merchantId;
      if (!this.$refs.merchantTable) return;
      this.$nextTick(() => {
        if (!this.$refs.merchantTable) return;
        this.$refs.merchantTable.clearSelection();
        this.$refs.merchantTable.toggleRowSelection(latest, true);
      });
    },
    restoreMerchantSelection() {
      if (!this.$refs.merchantTable || !this.newList.merchantId) {
        return;
      }
      const row = this.merchantList.find(
        item => item.merchantId === this.newList.merchantId
      );
      if (row) {
        this.$nextTick(() => {
          if (!this.$refs.merchantTable) return;
          this.$refs.merchantTable.clearSelection();
          this.$refs.merchantTable.toggleRowSelection(row, true);
        });
      }
    },
    //打开注册、编辑用户弹窗
    showDialog(e, pageType) {
      this.isShow = true;
      this.pageType = pageType;
      if (this.$refs["userForm"]) {
        this.$refs["userForm"].resetFields();
      }
      if (pageType == 2) {
        this.title = "编辑";
        this.getDetials(e);
      } else if (pageType == 3) {
        this.title = "详情";
        this.getDetials(e);
      } else {
        this.title = "新增";
        this.newList = {
          userName: null, //用户名
          phone: null, //电话号
          criticalValue: null, //临界值
          roleIds: [], //角色ID
          roleId: "", //角色ID
          status: "0", //状态 0-正常 1-停用
          remark: "", //备注
          nickName: "", //真实姓名
          merchantId: null // 商户ID（数据权限）
        };
        this.isMerchantRole = false;
        this.editUserName = null;
        if (this.$refs["userForm"]) {
          this.$nextTick(() => {
            this.$refs["userForm"].clearValidate();
          });
        }
      }
    },
    //获取详情
    getDetials(e) {
      this.newList = e;
      this.newList.roleId = e.roles[0].roleId;
      this.newList.merchantId = e.merchantId || null;
      this.editUserName = e.userName;
      this.$nextTick(() => {
        this.onRoleChange(this.newList.roleId);
      });
    },
    //关闭新增/编辑用户弹窗
    closeDialog() {
      this.isShow = false;
      this.$emit("openLoading", {});
      this.$emit("getList", {});
    },
    //点击保存按钮
    toSave() {
      if (!this.newList.userId) {
        this.toAdd();
      } else {
        this.toEidt();
      }
    },
    //添加用户
    toAdd() {
      this.$refs["userForm"].validate(valid => {
        if (valid) {
          this.$confirm("确认提交保存用户信息吗?", "提示", {
            type: "warning"
          }).then(() => {
            this.isShow = false;
            this.$emit("openLoading", {});
            let para = this.newList;
            para.roleIds = [para.roleId];
            userInsert(para)
              .then(response => {
                if (response.code == "200") {
                  this.$message({
                    type: "success",
                    message: "提交成功"
                  });
                  // this.getDetials(response.id);
                } else {
                  // this.$message({
                  //   type: "error",
                  //   message: "提交失败"
                  // });
                }
                setTimeout(() => {
                  this.$emit("getList", {});
                }, 300);
              })
              .catch(() => {
                // this.$message({
                //   type: "error",
                //   message: "提交失败"
                // });
                setTimeout(() => {
                  this.$emit("getList", {});
                }, 300);
              });
          });
        }
      });
    },
    //编辑用户
    toEidt() {
      this.$refs["userForm"].validate(valid => {
        if (valid) {
          this.$confirm("确认提交编辑的用户信息吗?", "提示", {
            type: "warning"
          }).then(() => {
            this.isShow = false;
            this.$emit("openLoading", {});
            let para = this.newList;
            para.roleIds = [para.roleId];
            userUpdate(para)
              .then(response => {
                if (response.code == "200") {
                  this.$message({
                    type: "success",
                    message: "提交成功"
                  });
                } else {
                  // this.$message({
                  //   type: "error",
                  //   message: "提交失败"
                  // });
                }
                setTimeout(() => {
                  this.$emit("getList", {});
                }, 300);
              })
              .catch(() => {
                // this.$message({
                //   type: "error",
                //   message: "提交失败"
                // });
                setTimeout(() => {
                  this.$emit("getList", {});
                }, 300);
              });
          });
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.user_condit_text {
  height: 40px;
  line-height: 40px;
  color: #ccc;
  padding-left: 120px;
}
.reloBox {
  margin-top: 5px;
  height: 300px;
  border: 1px solid #dcdfe6;
  padding: 10px;
  overflow: auto;
}
</style>
