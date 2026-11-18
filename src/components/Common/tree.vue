<template>
  <!-- 行政区划树 -->
  <el-select
    :value="valueTitle"
    :clearable="clearable"
    @clear="clearHandle"
    :filter-method="filter"
    filterable
  >
    <el-option :value="valueId" :label="valueTitle" class="options">
      <el-tree
        id="tree-option"
        ref="selectTree"
        :accordion="accordion"
        :data="options"
        :props="props"
        :node-key="props.value"
        :default-expanded-keys="defaultExpandedKey"
        @node-click="handleNodeClick"
        size="mini"
        :filter-node-method="filterNode"
      ></el-tree>
    </el-option>
  </el-select>
</template>

<script>
export default {
  name: "el-tree-select",
  props: {
    // 配置项
    props: {
      type: Object,
      default: () => ({
        value: "regionCode", // ID字段名
        label: "regionName", // 显示名称
        children: "children" // 子级字段名
      })
    },

    // 选项列表数据(树形结构的对象数组)
    options: { type: Array, default: () => [] },

    // 初始值
    value: { type: String, default: null },

    // 可清空选项
    clearable: { type: Boolean, default: true },

    // 自动收起
    accordion: { type: Boolean, default: false }
  },
  data() {
    return {
      filterText: "",
      valueId: null,
      valueTitle: "",
      defaultExpandedKey: []
    };
  },
  mounted() {
    this.valueId = this.value; // 初始值
    // this.initHandle()
  },
  methods: {
    // 初始化值
    // initHandle(){
    //   if(this.valueId){
    //     this.valueTitle = this.$refs.selectTree.getNode(this.valueId).data[this.props.label]     // 初始化显示
    //     this.$refs.selectTree.setCurrentKey(this.valueId)       // 设置默认选中
    //     this.defaultExpandedKey = [this.valueId]      // 设置默认展开
    //   }
    //   this.initScroll()
    // },
    clearInfo() {
      this.valueTitle = "";
    },
    filter(v) {
      // console.log(">>>>>" + v);
      this.$emit("showpro", v);
      this.$refs.selectTree.filter(v);
    },
    //地图选择小区
    selectVillageTree(data) {
      console.log(10023, data);
      let villageCode = [data.villageCode];
      this.$refs.selectTree.setCheckedKeys(villageCode);
      this.valueTitle = data.villageName;
      this.$emit("getValue", data.villageCode);
    },
    // 初始化滚动条
    initScroll() {
      this.$nextTick(() => {
        let scrollWrap = document.querySelectorAll(
          ".el-scrollbar .el-select-dropdown__wrap"
        )[0];
        let scrollBar = document.querySelectorAll(
          ".el-scrollbar .el-scrollbar__bar"
        );
        scrollWrap.style.cssText =
          "margin: 0px; max-height: none; overflow: hidden;";
        scrollBar.forEach(ele => (ele.style.width = 0));
      });
    },

    // 切换选项
    handleNodeClick(node) {
      var gis = { lat: node.lat, lon: node.lon };
      this.valueTitle = node[this.props.label];
      this.valueId = node[this.props.value];
      this.$emit("getValue", this.valueId);
      this.$emit("getGis", gis);
      this.defaultExpandedKey = [];
    },

    // 清除选中
    clearHandle() {
      this.valueTitle = "";
      this.valueId = null;
      this.defaultExpandedKey = [];
      this.clearSelected();
      this.$emit("getValue", null);
    },
    //搜索功能
    filterNode(value, data) {
      // console.log(2222222,value)
      // console.log(3333333,data)
      if (!value) return true;
      return data.regionName.indexOf(value) !== -1;
    },
    // 清空选中样式
    clearSelected() {
      let allNode = document.querySelectorAll("#tree-option .el-tree-node");
      allNode.forEach(element => element.classList.remove("is-current"));
    }
  },

  watch: {
    value() {
      this.valueId = this.value;
      // this.initHandle()
    }
  }
};
</script>

<style scoped>
.el-scrollbar .el-scrollbar__view .el-select-dropdown__item {
  height: auto;
  max-height: 274px;
  padding: 0;
  overflow: hidden;
  overflow-y: auto;
}
.el-select-dropdown__item.selected {
  font-weight: normal;
}
ul li ::v-deep .el-tree .el-tree-node__content {
  height: auto;
  padding: 0 20px;
}
.el-tree-node__label {
  font-weight: normal;
}
.el-tree ::v-deep .is-current .el-tree-node__label {
  color: #409eff;
  font-weight: 700;
}
.el-tree ::v-deep .is-current .el-tree-node__children .el-tree-node__label {
  color: #606266;
  font-weight: normal;
}
</style>
