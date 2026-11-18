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
              <el-form-item label="企业名称" prop="companyName">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.companyName }}
                </span>
                <el-input
                  v-else
                  v-model="newList.companyName"
                  placeholder="输入企业名称"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="联系人" prop="contacts">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.contacts }}
                </span>
                <el-input
                  v-else
                  v-model="newList.contacts"
                  placeholder="输入联系人"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="联系电话" prop="contactsPhone">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.contactsPhone }}
                </span>

                <el-input
                  v-else
                  v-model="newList.contactsPhone"
                  placeholder="输入联系电话"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="企业商户号" prop="cusId">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.cusId }}
                </span>

                <el-input
                  v-else
                  v-model="newList.cusId"
                  placeholder="输入企业商户号"
                  :disabled="pageType >1"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="终端ID" prop="termId">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.termId }}
                </span>

                <el-input
                  v-else
                  v-model="newList.termId"
                  placeholder="输入终端ID"
                  :disabled="pageType >1"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="备注" prop="remark">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.remark }}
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
  companyCheckNameUnique, //校验企业名称唯一性
  companySave, //新增企业管理
  companyUpdate //编辑企业
} from "@/api/systemset";


export default {
  components: {},
  data() {
    const validateEditCompanyName = (rule, value, callback) => {
      if (this.editCompanyName !== value) {
        let para = {
          companyName: value
        };
        companyCheckNameUnique(para).then(response => {
          if (response.data === false) {
            callback(new Error("企业名称已存在"));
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
      editCompanyName: null, //编辑泊位号
      editGeomagnetismId: null, //编辑地磁编号
      newList: {
        companyName: "", //企业名称
        contacts:"", //联系人
        contactsPhone: "", //联系电话
        cusId: "", //商户号
        termId: "", //终端ID
        remark: "", //备注
      }, //详情
      roleList: [],
      parkingList: [],
      merchantFilterText: "",
      rules: {
        companyName: [
          { required: true, message: "请输入企业名称", trigger: "blur" },
          {
            required: true,
            message: "企业名称已存在",
            trigger: "blur",
            validator: validateEditCompanyName
          }
        ],
        // contactsPhone: [
        //   // { required: true, message: "请输入联系电话", trigger: "blur" },
        //   {
        //     pattern: /^1\d{10}$/,
        //     message: "请输入正确手机号码",
        //     trigger: "blur"
        //   }
        // ],
        cusId: [
          { required: true, message: "请输入企业商户号", trigger: "blur" }
        ],
        termId: [
          { required: true, message: "请输入终端ID", trigger: "blur" }
        ],
      }
    };
  },
  created() {
  },
  methods: {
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
          companyName: "", //企业名称
        contacts:"", //联系人
        contactsPhone: "", //联系电话
        cusId: "", //商户号
        termId: "", //终端ID
        remark: "", //备注
        };
        this.editCompanyName = null;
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
      this.editCompanyName = e.companyName;
    },
    //关闭新增/编辑用户弹窗
    closeDialog() {
      this.isShow = false;
      this.$emit("openLoading", {});
      this.$emit("getList", {});
    },
    //点击保存按钮id
    toSave() {
      if (!this.newList.id) {
        this.toAdd();
      } else {
        this.toEidt();
      }
    },
    //添加用户
    toAdd() {
      this.$refs["userForm"].validate(valid => {
        if (valid) {
          this.$confirm("确认提交保存企业信息吗?", "提示", {
            type: "warning"
          }).then(() => {
            this.isShow = false;
            this.$emit("openLoading", {});
            let para = this.newList;
            companySave(para)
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
          this.$confirm("确认提交编辑的企业信息吗?", "提示", {
            type: "warning"
          }).then(() => {
            this.isShow = false;
            this.$emit("openLoading", {});
            let para = this.newList;
            companyUpdate(para)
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
