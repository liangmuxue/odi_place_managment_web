<template>
  <!-- 车流量分时折线图  -->
  <section class="chart-container">
    <div id="vehicleFlowChart" style="width:100%; height:350px;"></div>
  </section>
</template>

<script>
import echarts from "echarts";

export default {
  data() {
    return {
      resizeTimer: null,
      vehicleFlowChart: null,
      timeList: [],
      vehicleFlow: [],
      vehicleFlowNameList: []
    };
  },
  mounted: function() {
    //控制图标随窗口变化
    let that = this;
    window.addEventListener("resize", function() {
      if (that.resizeTimer) clearTimeout(that.resizeTimer);
      that.resizeTimer = setTimeout(function() {
        that.vehicleFlowChart.resize();
      }, 100);
    });
  },

  methods: {
    drawPieChart() {
      let that = this;
      this.vehicleFlowChart = echarts.init(
        document.getElementById("vehicleFlowChart")
      );

      this.vehicleFlowChart.setOption({
        tooltip: {
          trigger: "axis",
          formatter: function(params) {
            // params 是当前鼠标所在的数据点的信息数组
            let res = params[0].name + "时<br/>"; // 这里显示X轴的名称
            params.forEach(function(item) {
              res += item.seriesName + " : " + item.value + "次<br/>"; // 显示系列名称和Y轴的数值
            });
            return res;
          }
        },
        legend: {
          right: "10%",
          data: that.vehicleFlowNameList
        },
        xAxis: {
          type: "category",
          name: "",
          data: that.timeList
        },
        yAxis: {
          type: "value",
          name: "(次)"
        },
        series: that.vehicleFlow
      });
    },
    //获取数据
    getList(data) {
      let timeList = data.hourLabels;
      let series = data.series;
      let seriesList = [];
      let nameList = [];
      series.forEach(el => {
        for (let i = 0; i < el.data.length; i++) {
          let e = el.data[i];
          if (!e) {
            el.data[i] = 0;
          }
        }
        let obj = {
          name: el.seriesName,
          type: "line",
          stack: "Total",
          data: el.data
        };
        seriesList.push(obj);
        nameList.push(el.seriesName);
      });
      this.timeList = timeList;
      this.vehicleFlow = seriesList;
      this.vehicleFlowNameList = nameList;
      this.drawCharts();
    },
    //绘制
    drawCharts() {
      this.drawPieChart();
    }
  }
};
</script>

<style scoped>
.chart-container {
  width: 100%;
}

.el-col {
  padding: 30px 20px;
}
</style>
