<template>
  <!-- 日车流量柱状图  -->
  <section class="chart-container">
    <div id="vehicleFlowBarChart" style="width:100%; height:350px;"></div>
  </section>
</template>

<script>
import echarts from "echarts";

export default {
  data() {
    return {
      resizeTimer: null,
      vehicleFlowBarChart: null,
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
        that.vehicleFlowBarChart.resize();
      }, 100);
    });
  },

  methods: {
    drawPieChart() {
      let that = this;
      this.vehicleFlowBarChart = echarts.init(
        document.getElementById("vehicleFlowBarChart")
      );

      this.vehicleFlowBarChart.setOption({
        tooltip: {
          trigger: "axis",
          formatter: function(params) {
            // params 是当前鼠标所在的数据点的信息数组
            let res = params[0].name + "<br/>"; // 这里显示X轴的名称
            params.forEach(function(item) {
              res += "车流量" + " : " + item.value + "次<br/>"; // 显示系列名称和Y轴的数值
            });
            return res;
          }
        },
        // legend: {
        //   right: "10%",
        //   data: that.vehicleFlowNameList
        // },
        xAxis: {
          type: "category",
          name: "",
          data: that.timeList
        },
        yAxis: {
          type: "value",
          name: "(次)"
        },
        series: {
          data: that.vehicleFlow,
          type: "bar",
          barWidth: "20%",
          itemStyle: {
            normal: {
              barBorderRadius: [10, 10, 0, 0],
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "#79cfbb" },
                { offset: 0.5, color: "#c29460" },
                { offset: 1, color: "#f76a1e" }
              ])
            },
            emphasis: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "#0dfefe" },
                { offset: 0.7, color: "#06aea9" },
                { offset: 1, color: "#006e65  " }
              ])
            }
          }
        }
      });
    },
    //获取数据
    getList(data) {
      let timeList = data.dateLabels;
      // let series = data.series;
      let seriesList = data.data;
      // let nameList = [];
      // series.forEach(el => {
      //   let obj = {
      //     name: el.seriesName,
      //     type: "line",
      //     stack: "Total",
      //     data: el.data
      //   };
      //   seriesList.push(obj);
      //   nameList.push(el.seriesName);
      // });
      this.timeList = timeList;
      this.vehicleFlow = seriesList;
      // this.vehicleFlowNameList = nameList;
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
