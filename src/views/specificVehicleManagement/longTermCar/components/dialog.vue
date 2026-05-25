<template>
  <div class="base_dialog" v-if="isShow">
    <div class="base_dialog_top">
      {{ title }}
      <div class="base_dialog_close" @click="closeDialog">
        <i class="el-icon-close"></i>
      </div>
    </div>
    <div class="base_dialog_main">
      <el-form :model="newList" :rules="rules" ref="vehicleWaiverForm">
        <div class="base_dialog_main_content">
          <div class="base_dialog_main_left">
            <span class="base_dialog_condit" style="position: relative;">
              <span
                style="position: absolute;color:#e84c3d;left:75px;top:10px;font-size:14px"
                >*</span
              >
              <div
                style="position: absolute;color:#8e8989;width:100px;left:68px;top:46px;font-size:14px;font-weight:bold;"
              >
                车牌颜色
              </div>
              <div
                style="position: absolute;color:#8e8989;width:120px;left:54px;top:78px;font-size:14px;font-weight:bold;"
              >
                行驶证照片
              </div>
              <el-form-item label="车牌号" prop="vehicle">
                <div style="display:flex;width:72%">
                  <div class="licensePlateBox">
                    <div
                      v-show="pageType == 3"
                      v-for="(item, index) in newList.photos"
                      :key="index"
                      style="width:120px"
                    >
                      <span class="base_dialog_condit_text">
                        {{ item.vehicle }}</span
                      >
                      <span class="base_dialog_condit_text">
                        {{ getColor(item.colorType) }}</span
                      >
                      <div class="photos_div">
                        <el-image
                          style="width: 100px;height: 100px;background: #def8f2;"
                          v-if="item.drivingLicense"
                          :src="item.drivingLicense"
                          fit="contain"
                          :preview-src-list="getPhotoList2(item.drivingLicense)"
                        >
                        </el-image>
                        <ImgPortrait3
                          v-else
                          :PicSrc="item.drivingLicense"
                          type="3"
                          style="width: 100px;height: 100px;"
                        ></ImgPortrait3>
                      </div>
                    </div>
                    <div
                      v-show="pageType != 3"
                      v-for="(item, indexP) in newList.photos"
                      :key="'photo' + indexP"
                      style="position: relative;"
                    >
                      <el-input
                        v-model="item.vehicle"
                        placeholder="输入车牌号"
                        style="width: 100px"
                        class="filter-item"
                        size="small"
                      />
                      <i
                        class="el-icon-circle-close carDel"
                        v-if="indexP > 0"
                        @click="toDelCar(indexP)"
                      ></i>
                      <div>
                        <el-select
                          v-model="item.colorType"
                          placeholder="选择车牌颜色"
                          class="filter-item"
                          style="width: 100px"
                          size="small"
                        >
                          <el-option
                            v-for="item in enumsData.LICENSE_PLATE_COLOR"
                            :key="item.enumValue"
                            :label="item.enumName"
                            :value="item.enumValue"
                          />
                        </el-select>
                      </div>
                      <div class="photos_div" v-show="item.drivingLicense">
                        <div class="photos_close" @click="delCarPic(indexP)">
                          <i class="el-icon-close"></i>
                        </div>
                        <ImgPortrait3
                          :PicSrc="item.drivingLicense"
                          type="3"
                          class="photos_p"
                        ></ImgPortrait3>
                      </div>

                      <el-upload
                        v-show="!item.drivingLicense"
                        class="avatar-uploader photos_div"
                        action="String"
                        accept="image/jpeg, image/jpg, image/png, image/bmp"
                        :http-request="uploadCarPic"
                        :show-file-list="false"
                        :before-upload="beforeAvatarUpload"
                        :data="{ index: indexP }"
                        element-loading-text="图像校验中"
                      >
                        <i class="el-icon-plus avatar-uploader-icon"></i>
                      </el-upload>
                    </div>
                  </div>
                  <div v-if="pageType != 3" class="addBtn" @click="toAddCar">
                    <i
                      class="el-icon-circle-plus-outline"
                      style="font-size:20px"
                    ></i>
                  </div>
                </div>
              </el-form-item>
            </span>
            <span class="base_dialog_condit bdc">
              <el-form-item label="停车场名称" prop="park">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  <div>
                    <span>
                      {{ newList.park ? newList.parkName : "" }}
                    </span>
                  </div>
                </span>
                <el-select
                  v-else
                  v-model="newList.park"
                  placeholder="选择停车场"
                  clearable
                  :disabled="pageType > 1"
                  class="filter-item"
                  style="width: 72%"
                  size="small"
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
            <span class="base_dialog_condit bdc">
              <el-form-item label="地上/地下长租" prop="land">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  <div>
                    <span>
                      {{ getLandName(newList.land) }}
                    </span>
                  </div>
                </span>
                <el-select
                  v-else
                  v-model="newList.land"
                  placeholder="请选择"
                  class="filter-item"
                  style="width: 72%"
                  size="small"
                >
                  <el-option
                    v-for="item in landList"
                    :key="item.enumValue"
                    :label="item.enumName"
                    :value="item.enumValue"
                  />
                </el-select>
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="长租时间" prop="dueTime">
                <el-input
                  v-show="false"
                  v-model="newList.beginTime"
                  placeholder="输入"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
                <el-date-picker
                  v-if="pageType == 1"
                  style="width: 72%"
                  size="small"
                  v-model="time"
                  type="datetimerange"
                  :disabled="pageType > 1"
                  range-separator="-"
                  start-placeholder="请选择时间"
                  end-placeholder
                  :default-time="['00:00:00', '23:59:59']"
                ></el-date-picker>
                <span v-if="pageType == 2">
                  <el-date-picker
                    v-model="newList.beginTime"
                    type="datetime"
                    style="width: 35%"
                    disabled
                    placeholder="请选择长租开始时间"
                  >
                    -
                  </el-date-picker>
                  -
                  <el-date-picker
                    v-model="newList.dueTime"
                    style="width: 35%"
                    type="datetime"
                    placeholder="请选择长租结束时间"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                    <!-- @change="dueTimeChange" -->
                    <!-- value-format="timestamp" -->
                  </el-date-picker>
                </span>
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.beginTime | parseTime("{y}-{m}-{d} {h}:{i}:{s}") }}
                  -
                  {{
                    newList.dueTime | parseTime("{y}-{m}-{d} {h}:{i}:{s}")
                  }}</span
                >

                <!-- :picker-options="pickerOptions" -->
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="用户类型" prop="userType">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  <span class="content" v-if="newList.userType == 1"
                    >普通用户
                  </span>
                  <span class="content" v-if="newList.userType == 2"
                    >企业员工
                  </span></span
                >
                <el-select
                  v-else
                  v-model="newList.userType"
                  placeholder="选择用户类型"
                  class="filter-item"
                  style="width: 72%"
                  size="small"
                >
                  <el-option
                    v-for="item in userTypeList"
                    :key="item.enumValue"
                    :label="item.enumName"
                    :value="item.enumValue"
                  />
                </el-select>
              </el-form-item>
            </span>

            <span class="base_dialog_condit">
              <el-form-item label="车辆类型" prop="vehicleType">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ getVehicleTypeName(newList.vehicleType) }}</span
                >
                <el-select
                  v-else
                  v-model="newList.vehicleType"
                  placeholder="选择车辆类型"
                  class="filter-item"
                  style="width: 72%"
                  size="small"
                >
                  <el-option
                    v-for="item in enumsData.VEHICLE_TYPE"
                    :key="item.enumValue"
                    :label="item.enumName"
                    :value="item.enumValue"
                  />
                </el-select>
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="备注" prop="remark">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.remark }}</span
                >
                <el-input
                  v-model="newList.remark"
                  v-else
                  type="textarea"
                  :rows="3"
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
          <div class="base_dialog_main_right">
            <span class="base_dialog_condit">
              <el-form-item label="车主姓名" prop="name">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.name }}</span
                >
                <el-input
                  v-else
                  v-model="newList.name"
                  placeholder="输入车主姓名"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>

            <span class="base_dialog_condit">
              <el-form-item label="车主手机" prop="phone">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.phone }}</span
                >
                <el-input
                  v-else
                  v-model="newList.phone"
                  placeholder="输入车主手机"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="车主身份证" prop="idcard">
                <span class="base_dialog_condit_text" v-if="pageType == 3">
                  {{ newList.idcard }}</span
                >
                <el-input
                  v-else
                  v-model="newList.idcard"
                  placeholder="输入车主身份证"
                  style="width: 72%"
                  class="filter-item"
                  size="small"
                />
              </el-form-item>
            </span>
            <span class="base_dialog_condit">
              <el-form-item label="身份证人面像" prop="idcardPhoto">
                <el-input
                  v-show="false"
                  v-model="newList.idcardPhoto"
                  placeholder="图片"
                  class="filter-item"
                  size="mini"
                />
                <div class="uploaddiv" v-if="pageType == 3">
                  <div class="photos_div">
                    <el-image
                      style="width: 100px;height: 100px;background: #def8f2;"
                      v-if="newList.idcardPhoto"
                      :src="newList.idcardPhoto"
                      fit="contain"
                      :preview-src-list="getPhotoList2(newList.idcardPhoto)"
                    >
                    </el-image>

                    <ImgPortrait3
                      v-else
                      :PicSrc="newList.idcardPhoto"
                      type="3"
                      class="photos_p"
                    ></ImgPortrait3>
                  </div>
                </div>
                <div class="uploaddiv" v-if="pageType < 3">
                  <div class="photos_div" v-show="newList.idcardPhoto">
                    <div class="photos_close" @click="delCardPic">
                      <i class="el-icon-close"></i>
                    </div>
                    <ImgPortrait3
                      :PicSrc="newList.idcardPhoto"
                      type="3"
                      class="photos_p"
                    ></ImgPortrait3>
                  </div>
                  <el-upload
                    class="avatar-uploader photos_div"
                    action="String"
                    accept="image/jpeg, image/jpg, image/png, image/bmp"
                    :http-request="uploadCardPic"
                    :show-file-list="false"
                    :before-upload="beforeAvatarUpload"
                    v-show="!newList.idcardPhoto"
                    element-loading-text="图像校验中"
                  >
                    <i class="el-icon-plus avatar-uploader-icon"></i>
                  </el-upload>
                </div>
              </el-form-item>
            </span>

            <span class="base_dialog_condit" v-if="newList.userType == 2">
              <el-form-item label="企业盖章申请" prop="enterpriseSeal">
                <el-input
                  v-show="false"
                  v-model="newList.enterpriseSeal"
                  placeholder="图片"
                  class="filter-item"
                  size="mini"
                />
                <div class="uploaddiv" v-if="pageType == 3">
                  <div class="photos_div">
                    <el-image
                      style="width: 100px;height: 100px;background: #def8f2;"
                      v-if="newList.enterpriseSeal"
                      :src="newList.enterpriseSeal"
                      :preview-src-list="getPhotoList2(newList.enterpriseSeal)"
                    >
                    </el-image>

                    <ImgPortrait3
                      v-else
                      :PicSrc="newList.enterpriseSeal"
                      type="3"
                      class="photos_p"
                    ></ImgPortrait3>
                  </div>
                </div>
                <div class="uploaddiv" v-if="pageType < 3">
                  <div class="photos_div" v-show="newList.enterpriseSeal">
                    <div class="photos_close" @click="delPic">
                      <i class="el-icon-close"></i>
                    </div>
                    <ImgPortrait3
                      :PicSrc="newList.enterpriseSeal"
                      type="3"
                      class="photos_p"
                    ></ImgPortrait3>
                  </div>
                  <el-upload
                    class="avatar-uploader photos_div"
                    action="String"
                    accept="image/jpeg, image/jpg, image/png, image/bmp"
                    :http-request="uploadPic"
                    :show-file-list="false"
                    :before-upload="beforeAvatarUpload"
                    v-show="!newList.enterpriseSeal"
                    element-loading-text="图像校验中"
                  >
                    <i class="el-icon-plus avatar-uploader-icon"></i>
                  </el-upload>
                </div>
              </el-form-item>
            </span>
          </div>
        </div>
      </el-form>
      <div class="base_dialog_main_btnBox" v-if="pageType !== 3">
        <el-button type="info" @click="toSave">保存</el-button
        ><el-button type="danger" @click="closeDialog">取消</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import {
  vehiclesUpdateCheckRentalTime, //长租车长租时间校验
  vehiclesUpdateGetInfo, //长租车详情
  vehiclesUpdateAdd, //长租车新增
  vehiclesUpdateEdit //长租车修改
} from "@/api/specificVehicleManagement";
import {
  lotSelect //获取车场下拉框
} from "@/api/yardManagement";
import { fieldTable, UploadImage } from "@/api/common";

export default {
  components: {},
  data() {
    const validateEditLicensePlate = (rule, value, callback) => {
      let list = this.newList.photos;
      let text = "";
      const regex = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]$/; // 匹配数字和最多一位小数的数字

      list.forEach(el => {
        if (!el.vehicle) {
          text = "车牌号不能为空";
          return;
        } else if (!regex.test(el.vehicle)) {
          text = "请输入正确车牌号";
          return;
        }
      });
      if (text) {
        callback(text);
      } else {
        callback();
      }
      // if (this.editLicensePlate !== value) {
      //   let para = {
      //     licensePlate: value
      //   };
      //   vehiclesUpdateCheckRentalTime(para).then(response => {
      //     if (response.data === 1) {
      //       callback(new Error("车牌号重复不可用"));
      //     } else {
      //       callback();
      //     }
      //   });
      // } else {
      //   callback();
      // }
    };
    const validateDueTime = (rule, value, callback) => {
      // console.log(111, value);
      // console.log(222, new Date(value).getTime());
      let time = new Date(value).getTime();
      // if (value.getTime) {
      //   time = value.getTime();
      // } else {
      //   time = value;
      // }
      let now = new Date().getTime();
      if (!time) {
        callback(new Error("请选择长租结束时间"));
      } else if (this.pageType == 2 && time < now) {
        callback(new Error("长租结束时间不能早于当前时间"));
      } else if (this.newList.beginTime > time) {
        callback(new Error("长租结束时间应晚于长租开始时间"));
      } else {
        callback();
      }
    };

    return {
      pageType: 1,
      title: "新增",
      isShow: false,
      editLicensePlate: null, //编辑车牌号
      parkingLots: "", //使用中的停车场
      newList: {
        photos: [{ vehicle: "", drivingLicense: "", colorType: 4 }], //车辆信息对象集合
        park: "", //开始时间
        land: 0, //地上地下
        beginTime: "", //开始时间
        dueTime: "", //开始时间
        userType: 1, //用户类型
        vehicleType: 3, //车辆类型,
        remark: "", //备注
        name: "", //车主姓名
        phone: "", //车主手机
        idcard: "", //身份证
        idcardPhoto: "", //身份证照片URL
        enterpriseSeal: "" //企业盖章URL
      }, //车位详情
      curCar: null,
      parkingList: [],
      plateList: [{ licensePlate: "", pic: "" }],
      oldOptions: [], //
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < Date.now() - 86400000; // 禁止选择今天之前的日期，86400000 等于 24 * 60 * 60 * 1000，即一天的毫秒数
        },
        minDate: new Date() // 直接设置最大日期为当前日期
      },

      time: [],
      rules: {
        vehicle: [
          // {
          //   pattern: /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]$/,
          //   message: "请输入正确车牌号",
          //   trigger: "blur"
          // },
          {
            required: false,
            message: "",
            trigger: "blur",
            validator: validateEditLicensePlate
          }
        ],
        park: [{ required: true, message: "请选择停车场", trigger: "change" }],
        land: [
          { required: true, message: "请选择地上/地下长租", trigger: "change" }
        ],
        dueTime: [
          { required: true, message: "请选择长租时间", trigger: "blur" },
          {
            required: true,
            message: "",
            trigger: "blur",
            validator: validateDueTime
          }
        ],
        userType: [
          { required: true, message: "请选择用户类型", trigger: "change" }
        ],
        vehicleType: [
          { required: true, message: "请选择车辆类型", trigger: "change" }
        ],
        name: [{ required: true, message: "请选择停车场", trigger: "blur" }],

        phone: [
          {
            pattern: /^1\d{10}$/,
            message: "请输入正确手机号码",
            trigger: "blur"
          }
        ]
      },
      userTypeList: [
        { enumValue: 1, enumName: "普通用户" },
        { enumValue: 2, enumName: "企业员工" }
      ],
      landList: [
        { enumValue: 0, enumName: "不限" },
        { enumValue: 1, enumName: "地上" },
        { enumValue: 2, enumName: "地下" }
      ],
      Dictionaries: {
        enumTypes: "LICENSE_PLATE_COLOR,VEHICLE_TYPE"
      },
      enumsData: {} //字典表返回数据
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
    this.getparking();
    this.getFieldTable();
  },
  methods: {
    getPhotoList2(url) {
      let arr = [];
      arr.push(url);
      return arr;
    },

    getColor(value) {
      let colorName;
      let list = this.enumsData.LICENSE_PLATE_COLOR;
      list.forEach(el => {
        if (el.enumValue == value) {
          colorName = el.enumName;
        }
      });
      return colorName;
    },
    getFieldTable() {
      fieldTable(this.Dictionaries).then(response => {
        this.enumsData = response.data;
        let list = response.data.VEHICLE_TYPE;
        [list[0], list[1]] = [list[1], list[0]];
        this.enumsData.VEHICLE_TYPE = list;
      });
    },
    toAddCar() {
      let newCar = { vehicle: "", drivingLicense: "", colorType: 4 };
      this.newList.photos.push(newCar);
    },
    toDelCar(i) {
      this.newList.photos.splice(i, 1);
    },
    //图片验证
    beforeAvatarUpload(file) {
      const isLt100M = file.size / 1024 < 10000;
      if (!isLt100M) {
        this.$message.error("上传图片大小不能超过10M!");
      }
      return isLt100M;
    },
    delCarPic(i) {
      this.newList.photos[i].drivingLicense = "";
    },
    //上传行驶证图片
    uploadCarPic(item) {
      console.log(123, item);
      let formData = new FormData();
      formData.append("file", item.file);
      let i = item.data.index;
      UploadImage(formData).then(response => {
        this.newList.photos[i].drivingLicense = response.url;
        this.$refs.parkingForm.validateField("photos");
      });
    },
    //上传身份证图片
    uploadCardPic(item) {
      let formData = new FormData();
      formData.append("file", item.file);

      UploadImage(formData).then(response => {
        this.newList.idcardPhoto = response.url;
      });
    },
    //删除企业盖章图片
    delCardPic() {
      this.newList.idcardPhoto = "";
    },

    //上传企业盖章图片
    uploadPic(item) {
      let formData = new FormData();
      formData.append("file", item.file);

      UploadImage(formData).then(response => {
        this.newList.enterpriseSeal = response.url;
      });
    },
    //删除企业盖章图片
    delPic() {
      this.newList.enterpriseSeal = "";
    },
    freeTimeTypeChange(e) {
      if (e === 1) {
        this.newList.freeTime = "";
      } else {
        this.newList.freeTime = -1;
      }
    },
    handleInput(value) {
      // 限制输入为大于等于0
      this.newList.freeTime = value.toString().replace(/[^0-9]/g, "");
      if (this.newList.freeTime < 0) {
        this.newList.freeTime = 0; // 如果小于0，设置为0
      } else {
        this.newList.freeTime = this.newList.freeTime * 1;
      }
    },

    changeTime() {
      // let now = new Date().getTime();

      // if (this.time[0] && now > this.time[0].getTime()) {
      //   this.time = [];
      //   this.$message({
      //     type: "warning",
      //     message: "长租车有效期限不得早于当前时间"
      //   });
      // } else
      if (this.time[0].getTime) {
        this.newList.beginTime = this.time[0].getTime();
        this.newList.dueTime = this.time[1].getTime();
      }
    },

    getparking() {
      lotSelect().then(response => {
        this.parkingList = response.data;
        // this.parkingList.unshift({ id: 0, name: "全部" });
      });
    },

    handleInput1(value) {
      // 限制输入为0到999之间的整数
      this.newList.maxBuy = value.toString().replace(/[^0-9]/g, "");
      if (this.newList.maxBuy > 999) {
        this.newList.maxBuy = 999; // 如果超过999，设置为999
      } else if (this.newList.maxBuy < 0) {
        this.newList.maxBuy = 0; // 如果小于0，设置为0
      }
    },
    handleInput2(value) {
      // 限制输入为大于等于0
      this.newList.unitPrice = value.toString().replace(/[^0-9]/g, "");
      if (this.newList.unitPrice < 0) {
        this.newList.unitPrice = 0; // 如果小于0，设置为0
      }
    },
    dueTimeChange() {
      console.log(111, this.newList.dueTime);
    },
    //打开注册、编辑弹窗
    showDialog(id, pageType) {
      this.isShow = true;
      this.pageType = pageType;
      if (this.$refs["vehicleWaiverForm"]) {
        this.$refs["vehicleWaiverForm"].resetFields();
      }

      if (pageType == 2) {
        this.title = "编辑";
        this.getDetials(id);
      } else if (pageType == 3) {
        this.title = "详情";
        this.getDetials(id);
      } else {
        this.title = "新增";
        this.newList = {
          photos: [{ vehicle: "", drivingLicense: "", colorType: 4 }], //车辆信息对象集合
          park: "", //停车场
          land: 0, //地上地下
          beginTime: "", //开始时间
          dueTime: "", //开始时间
          userType: 1, //用户类型
          vehicleType: 3, //车辆类型,
          remark: "", //备注
          name: "", //车主姓名
          phone: "", //车主手机
          idcard: "", //身份证
          idcardPhoto: "", //身份证照片URL
          enterpriseSeal: "" //企业盖章URL
        };
        this.time = [];
        this.editLicensePlate = null;
        if (this.$refs["vehicleWaiverForm"]) {
          this.$nextTick(() => {
            this.$refs["vehicleWaiverForm"].clearValidate();
          });
        }
      }
    },
    //获取详情
    getDetials(id) {
      let para = { id: id };
      vehiclesUpdateGetInfo(para).then(response => {
        this.newList = response.data;
        this.newList.park = response.data.park * 1;
        this.newList.vehicleType = response.data.vehicleType * 1;
        let photos = this.newList.photos;
        photos.forEach(el => {
          if (!el.colorType) {
            el.colorType = 4;
          }
        });
        this.time = [this.newList.beginTime, this.newList.dueTime];
        this.editLicensePlate = response.data.licensePlate;
      });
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

    //关闭新增/编辑弹窗
    closeDialog() {
      this.isShow = false;
      this.$emit("openLoading", {});
      this.$emit("getList", {});
    },
    //点击保存按钮
    toSave() {
      console.log(this.newList);
      this.$refs["vehicleWaiverForm"].validate(valid => {
        if (valid) {
          this.tocheckRentalTime();
        }
      });
    },
    // 保存前校验时间是否冲突
    tocheckRentalTime() {
      function formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = addZero(date.getMonth() + 1);
        const day = addZero(date.getDate());
        const hours = addZero(date.getHours());
        const minutes = addZero(date.getMinutes());
        const seconds = addZero(date.getSeconds());
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      }

      function addZero(value) {
        return value < 10 ? `0${value}` : value;
      }

      let para = {
        id: this.pageType > 1 ? this.newList.id : null,
        plateList: this.newList.photos,
        park: this.newList.park,
        land: this.newList.land,
        beginTime: formatTimestamp(this.newList.beginTime),
        dueTime: formatTimestamp(this.newList.dueTime)
      };
      vehiclesUpdateCheckRentalTime(para).then(response => {
        console.log(123, response);
        let list = response.data;
        let carList = [];
        list.forEach(el => {
          if (!el.canSave) {
            carList.push(el.vehicle);
          }
        });
        this.toNext(carList);
        // if (!response.data) {
        //   carList.push(el.vehicle);
        // }
      });
    },

    toNext(carList) {
      console.log(223, carList);

      if (carList.length > 0) {
        this.$alert(
          carList.toString() +
            "同车场、同地上/地下存在时间重叠的长租信息,无法提交",
          "消息提醒",
          {
            confirmButtonText: "确定"
            // callback: action => {
            //   this.$message({
            //     type: "info",
            //     message: `action: ${action}`
            //   });
            // }
          }
        );
      } else {
        let user = this.newList.userType == 1 ? "普通用户" : "企业员工";
        let title =
          "长租套餐（" +
          this.getVehicleTypeName(this.newList.vehicleType) +
          "/" +
          user +
          "/" +
          this.getLandName(this.newList.land) +
          ")";
        this.newList.title = title;
        if (!this.newList.id) {
          this.toAdd();
        } else {
          this.toEidt();
        }
      }
    },
    //添加长租车
    toAdd() {
      this.$confirm("确认提交保存长租车吗?", "提示", {
        type: "warning"
      }).then(() => {
        this.isShow = false;
        this.$emit("openLoading", {});
        let para = JSON.parse(JSON.stringify(this.newList));

        vehiclesUpdateAdd(para)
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
    },
    //编辑长租车
    toEidt() {
      this.$confirm("确认提交编辑的长租车吗?", "提示", {
        type: "warning"
      }).then(() => {
        this.isShow = false;
        this.$emit("openLoading", {});
        let para = JSON.parse(JSON.stringify(this.newList));

        vehiclesUpdateEdit(para)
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
    }
  }
};
</script>

<style lang="scss" scoped>
.a {
  padding-left: 160px;
}
.base_dialog_main_prompt {
  width: 72%;
  height: 24px;
  line-height: 24px;
  text-align: center;
  margin-left: 136px;
  background: rgba($color: #ffd986, $alpha: 0.3);
  color: #f50e0e;
  margin-top: -24px;
  margin-bottom: 10px;
  font-size: 12px;
}
.bdc {
  position: relative;
}
.bdcp {
  position: absolute;
  top: 0;
  left: 300px;
  width: 500px;
}
.base_dialog_condit {
  .photos_div {
    margin-right: 10px;
    width: 100px;
    height: 100px;
    line-height: 100px;
    text-align: center;
    border: 1px solid #999;
    background: #def8f2;
    border-radius: 6px;
    overflow: hidden;
    position: relative;
    .photos_close {
      position: absolute;
      right: 3px;
      top: 3px;
      width: 20px;
      height: 20px;
      line-height: 20px;
      border-radius: 10px;
      padding-top: 1px;
      background: rgba($color: #000, $alpha: 0.7);
      font-size: 16px;
      text-align: center;
      color: #fff;
      cursor: pointer;
    }
    .photos_p {
      width: 100px;
      height: 100px;
    }
  }
  .wenzi {
    position: absolute;
    top: 155px;
    width: 112px;
    height: 12px;
    font-size: 12px;
    text-align: center;
    line-height: 12px;
    color: #fff;
  }
  .avatar-uploader .el-upload {
    width: 100px;
    height: 100px;
    line-height: 100px;
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  .avatar-uploader {
    height: 100px;
  }
  .avatar-uploader .el-upload:hover {
    border-color: #409eff;
  }
  .avatar-uploader-icon {
    font-size: 24px;
    font-weight: bold;
    color: #999;
    width: 100px;
    height: 100px;
    line-height: 100px;
    text-align: center;
  }
  .avatar-text {
    width: 100px;
    height: 20px;
    line-height: 20px;
    text-align: center;
    color: #999;
  }
  .avatar-uploader .avatar {
    width: 100px;
    height: 100px;
  }
  .addBtn {
    width: 32px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    font-size: 20px;
    color: #999;
    cursor: pointer;
  }
  .carDel {
    position: absolute;
    top: 0px;
    right: 4px;
    cursor: pointer;
  }
}
.licensePlateBox {
  position: relative;
  display: flex;
  max-width: 100%;
  height: 180px;
  overflow-y: scroll;
}
</style>
