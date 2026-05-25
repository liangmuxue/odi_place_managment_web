<template>
  <div>
    <el-dialog
      :visible.sync="dialogTableVisible"
      width="800px"
      center
      title="录像下载"
      class="dialog1"
    >
      <!-- :show-close="false" -->
      <div class="dialog_body">
        <!-- <div class="dialog_tittle">录像下载</div>
        <div class="dialog_close" @click="dialogTableVisible = false"></div> -->
        <div class="dialog_content">
          <el-table
            :data="videoList"
            v-if="dialogTableVisible"
            fit
            highlight-current-row
            style="width: 99%"
            size="mini"
            height="410"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="55"> </el-table-column>
            <el-table-column
              label="视频名称"
              min-width="60px"
              align="center"
              show-overflow-tooltip
            >
              <template slot-scope="scope">
                <span class="content">{{ getName(scope.row.videoPath) }}</span>
              </template>
            </el-table-column>
          </el-table>
          <div class="base_dialog_main_btnBox">
            <el-button
              type="info"
              style="padding:10px 20px"
              @click="downloadVideo"
              >下载</el-button
            >
            <!-- <a
              href="https://jizhi-pay.ss-cas.com:4433/file/7043/amd_2_201/2026-04-19/2026-04-19-23-50-13-713.mp4"
              download="save"
              >下载视频</a
            > -->
            <el-button
              type="danger"
              style="padding:10px 20px"
              @click="closeDialog"
              >取消</el-button
            >
          </div>

          <!-- <div class="dialog_footer">
            <div class="footer_button1" @click="closeDialog">取消</div>
            <div class="footer_button2" @click="downloadVideo">下载</div>
          </div> -->
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  videoDownload //设备树形列表
} from "@/api/videoManagement";

export default {
  // props: ["ParentComponentParam"],
  data() {
    return {
      dialogTableVisible: false, //详情弹窗
      videoList: [],
      selVideoList: []
    };
  },
  created() {},
  methods: {
    getName(path) {
      let lastIndex = path.lastIndexOf("/");
      let result = path.substring(lastIndex + 1);
      // console.log(result); // 输出: resource
      return result;
    },
    handleSelectionChange(data) {
      this.selVideoList = data;
    },
    showDialog(list) {
      this.videoList = [];
      this.selVideoList = [];
      this.dialogTableVisible = true;
      this.videoList = list;
    },
    //关闭弹窗
    closeDialog() {
      this.dialogTableVisible = false;
    },
    //下载视频
    downloadVideo() {
      let videoList = this.selVideoList;
      console.log(123, videoList);
      if (videoList.length > 0) {
        let arr = [];
        videoList.forEach(el => {
          arr.push(el.videoPath);
        });
        let para = { fileUrls: arr };
        videoDownload(para).then(response => {
          // this.$message({
          //   type: "error",
          //   message: "提交失败"
          // });
          // 3. 创建 Blob 对象
          const blob = new Blob([response.data], {
            type: response.headers["content-type"] || "application/octet-stream"
          });

          // 4. 创建临时 URL
          const url = window.URL.createObjectURL(blob);

          // 5. 创建 a 标签并触发下载
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", "测试");
          document.body.appendChild(link);
          link.click();

          // 6. 清理资源
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        });
      } else {
        this.$message({
          type: "error",
          message: "请选择下载视频"
        });
      }

      // // // this.dialogTableVisible = false;
      // // // this.GLOBAL.downloadVideo(vieloList);
      // let ajax = new XMLHttpRequest();
      // ajax.open("GET", {}, true);
      // ajax.responseType = "blob";
      // ajax.withCredentials = true; //如果跨域
      // ajax.onload = function(oEvent) {
      //   let content = ajax.response;
      //   let a = document.createElement("a");
      //   a.download =
      //     "https://jizhi-pay.ss-cas.com:4433/file/7043/amd_2_201/2026-04-19/2026-04-19-23-50-13-713.mp4";
      //   a.style.display = "none";
      //   let blob = new Blob([content]);
      //   a.href = URL.createObjectURL(blob);
      //   document.body.appendChild(a);
      //   a.click();
      //   document.body.removeChild(a);
      // };
      // ajax.send();
    }
  }
};
</script>

<style lang="scss" scoped>
.dialog_body {
  position: relative;
  // background-image: url("../../../../assets/images/addEquipment/bg_header.png");
  // background-size: 348px 206px;
  // background-repeat: no-repeat;
  padding: 0 12px;
  width: 99%;
  .dialog_tittle {
    font-size: 18px;
    width: 196px;
    text-align: center;
    color: #fff;
    float: left;
    margin-top: -24px;
  }
  .dialog_close {
    display: block;
    position: absolute;
    right: 10px;
    margin: 0px;
    width: 16px;
    height: 16px;
    // background-image: url("../../../../assets/images/equipmentList/close_white.png");
    // background-size: 100% 100%;
    // background-repeat: no-repeat;
    cursor: pointer;
  }
  .dialog_content {
    height: 520px;
    // background-image: url("../../../../assets/images/addEquipment/bg.png");
    // background-size: 100% 520px;
    // background-repeat: no-repeat;
    padding: 30px 30px 0;
    .base_dialog_main_btnBox {
      margin: 20px auto 0;
      height: 54px;
      width: 180px;
      display: flex;
      justify-content: space-between;
    }
  }
}
</style>
